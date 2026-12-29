import type { SqlDialectId } from '../data/sqlTypes';

export interface TranspileResult {
  sql: string;
  appliedTransforms: string[];
}

interface ProtectedSegment {
  placeholder: string;
  original: string;
}

/**
 * Replaces single-quoted string literals and comments with placeholders so
 * dialect rewrites only touch executable SQL code, then restores them cleanly.
 */
function maskProtectedSegments(sql: string): {
  masked: string;
  segments: ProtectedSegment[];
} {
  let masked = '';
  const segments: ProtectedSegment[] = [];
  let i = 0;

  const pushSegment = (original: string) => {
    const placeholder = `__QCP_${segments.length}__`;
    segments.push({ placeholder, original });
    masked += placeholder;
  };

  while (i < sql.length) {
    const ch = sql[i];

    // Line comment --
    if (ch === '-' && sql[i + 1] === '-') {
      let j = i + 2;
      while (j < sql.length && sql[j] !== '\n') j++;
      pushSegment(sql.slice(i, j));
      i = j;
      continue;
    }

    // Block comment /* ... */
    if (ch === '/' && sql[i + 1] === '*') {
      let j = i + 2;
      while (j < sql.length && !(sql[j] === '*' && sql[j + 1] === '/')) j++;
      j = Math.min(sql.length, j + 2);
      pushSegment(sql.slice(i, j));
      i = j;
      continue;
    }

    // Single-quoted literal
    if (ch === "'") {
      let j = i + 1;
      while (j < sql.length) {
        if (sql[j] === "'" && sql[j + 1] === "'") {
          j += 2;
        } else if (sql[j] === "'") {
          j++;
          break;
        } else {
          j++;
        }
      }
      pushSegment(sql.slice(i, j));
      i = j;
      continue;
    }

    masked += ch;
    i++;
  }

  return { masked, segments };
}

function restoreProtectedSegments(sql: string, segments: ProtectedSegment[]): string {
  let out = sql;
  for (let i = segments.length - 1; i >= 0; i--) {
    out = out.split(segments[i].placeholder).join(segments[i].original);
  }
  return out;
}

function unquoteSingleLiteral(token: string, segments: ProtectedSegment[]): string {
  const restored = restoreProtectedSegments(token.trim(), segments);
  if (restored.startsWith("'") && restored.endsWith("'") && restored.length >= 2) {
    return restored.slice(1, -1).toLowerCase();
  }
  return restored.toLowerCase();
}

function splitTopLevelArgs(argStr: string): string[] {
  const args: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < argStr.length; i++) {
    const ch = argStr[i];
    if (ch === '(') depth++;
    else if (ch === ')') depth = Math.max(0, depth - 1);
    else if (ch === ',' && depth === 0) {
      args.push(argStr.slice(start, i).trim());
      start = i + 1;
    }
  }
  const tail = argStr.slice(start).trim();
  if (tail) args.push(tail);
  return args;
}

function rewriteFunctionCalls(
  sql: string,
  fnName: string,
  replacer: (args: string[], rawInner: string) => string | null
): string {
  const regex = new RegExp(`\\b${fnName}\\s*\\(`, 'gi');
  let out = sql;
  let safety = 0;

  while (safety < 40) {
    safety++;
    regex.lastIndex = 0;
    const match = regex.exec(out);
    if (!match) break;

    const openParenIdx = match.index + match[0].length - 1;
    let depth = 1;
    let j = openParenIdx + 1;
    while (j < out.length && depth > 0) {
      if (out[j] === '(') depth++;
      else if (out[j] === ')') depth--;
      j++;
    }
    if (depth !== 0) break;

    const inner = out.slice(openParenIdx + 1, j - 1);
    const args = splitTopLevelArgs(inner);
    const replacement = replacer(args, inner);
    if (replacement === null) break;

    out = out.slice(0, match.index) + replacement + out.slice(j);
  }

  return out;
}

function mapTypeToSqlite(rawType: string): string {
  const upper = rawType.trim().toUpperCase();
  if (/^(INT|INTEGER|BIGINT|SMALLINT|TINYINT|BIT|BOOLEAN|BOOL)/.test(upper)) return 'INTEGER';
  if (/^(NUMERIC|DECIMAL|REAL|FLOAT|DOUBLE|NUMBER)/.test(upper)) return 'REAL';
  if (/^(BLOB|BYTEA)/.test(upper)) return 'BLOB';
  return 'TEXT';
}

function rewritePgCasts(sql: string): { sql: string; changed: boolean } {
  let changed = false;
  // Support parenthesized expressions `(a + b)::INTEGER` and simple identifiers/functions `COUNT(*)::INTEGER`
  let out = sql.replace(
    /(\b[a-zA-Z_][a-zA-Z0-9_.]*(?:\([^()]*\))?|\b__QCP_\d+__|\b\d+(?:\.\d+)?)\s*::\s*(DOUBLE\s+PRECISION|[A-Za-z_][A-Za-z0-9_]*(?:\s*\([^)]*\))?)/gi,
    (_m, expr, typeName) => {
      changed = true;
      const upperType = String(typeName).trim().toUpperCase();
      if (upperType === 'DATE') return `DATE(${expr})`;
      if (upperType.startsWith('TIMESTAMP')) return `DATETIME(${expr})`;
      return `CAST(${expr} AS ${mapTypeToSqlite(upperType)})`;
    }
  );
  return { sql: out, changed };
}

function rewriteTopN(sql: string): { sql: string; changed: boolean } {
  // Rewrite `SELECT TOP N [DISTINCT] ...` inside single/semi-colon separated statements
  const statements = sql.split(';');
  let changed = false;
  const rewritten = statements.map((stmt) => {
    const topMatch = /\bSELECT\s+(DISTINCT\s+)?TOP\s+(?:\(\s*(\d+)\s*\)|(\d+))\s+/i.exec(stmt);
    if (!topMatch) return stmt;
    const count = topMatch[2] || topMatch[3];
    const distinct = topMatch[1] ? 'DISTINCT ' : '';
    changed = true;
    const withoutTop =
      stmt.slice(0, topMatch.index) +
      `SELECT ${distinct}` +
      stmt.slice(topMatch.index + topMatch[0].length);
    if (/\bLIMIT\s+\d+/i.test(withoutTop)) {
      return withoutTop;
    }
    return `${withoutTop.trimEnd()} LIMIT ${count}`;
  });
  return { sql: rewritten.join(';'), changed };
}

function mapDateFormatPattern(fmt: string): string {
  return fmt
    .replace(/%i/g, '%M')
    .replace(/%s/g, '%S')
    .replace(/%b/g, '%m');
}

function mapOracleFormatPattern(fmt: string): string {
  return fmt
    .replace(/YYYY/gi, '%Y')
    .replace(/MM/gi, '%m')
    .replace(/DD/gi, '%d')
    .replace(/HH24/gi, '%H')
    .replace(/MI/gi, '%M')
    .replace(/SS/gi, '%S');
}

export function transpileSqlForDialect(
  inputSql: string,
  dialect: SqlDialectId
): TranspileResult {
  if (!inputSql.trim() || dialect === 'sqlite') {
    return { sql: inputSql, appliedTransforms: [] };
  }

  const { masked, segments } = maskProtectedSegments(inputSql);
  let out = masked;
  const notes = new Set<string>();

  // Common ANSI / Cross-dialect FETCH FIRST / OFFSET FETCH NEXT
  const offsetFetchRegex = /\bOFFSET\s+(\d+)\s+ROWS?\s+FETCH\s+(?:FIRST|NEXT)\s+(\d+)\s+ROWS?\s+ONLY\b/gi;
  if (offsetFetchRegex.test(out)) {
    notes.add('OFFSET/FETCH -> LIMIT/OFFSET');
    out = out.replace(offsetFetchRegex, 'LIMIT $2 OFFSET $1');
  }

  const fetchFirstRegex = /\bFETCH\s+(?:FIRST|NEXT)\s+(\d+)\s+ROWS?\s+ONLY\b/gi;
  if (fetchFirstRegex.test(out)) {
    notes.add('FETCH FIRST/NEXT -> LIMIT');
    out = out.replace(fetchFirstRegex, 'LIMIT $1');
  }

  // PostgreSQL
  if (dialect === 'postgresql') {
    const castRes = rewritePgCasts(out);
    if (castRes.changed) {
      out = castRes.sql;
      notes.add('::type cast -> CAST()');
    }

    if (/\bILIKE\b/i.test(out)) {
      notes.add('ILIKE -> LOWER() LIKE LOWER()');
      out = out.replace(
        /(\S+)\s+ILIKE\s+(\S+)/gi,
        'LOWER($1) LIKE LOWER($2)'
      );
    }

    const beforeDateTrunc = out;
    out = rewriteFunctionCalls(out, 'DATE_TRUNC', (args) => {
      if (args.length < 2) return null;
      const unit = unquoteSingleLiteral(args[0], segments);
      const expr = args[1];
      if (unit === 'year') return `STRFTIME('%Y-01-01', ${expr})`;
      if (unit === 'day') return `DATE(${expr})`;
      if (unit === 'hour') return `STRFTIME('%Y-%m-%d %H:00:00', ${expr})`;
      return `STRFTIME('%Y-%m-01', ${expr})`;
    });
    if (out !== beforeDateTrunc) notes.add('DATE_TRUNC -> STRFTIME');

    const beforeExtract = out;
    out = out.replace(
      /\bEXTRACT\s*\(\s*(YEAR|MONTH|DAY)\s+FROM\s+([^)]+)\)/gi,
      (_m, part, expr) => {
        const fmt = part.toUpperCase() === 'YEAR' ? '%Y' : part.toUpperCase() === 'MONTH' ? '%m' : '%d';
        return `CAST(STRFTIME('${fmt}', ${expr.trim()}) AS INTEGER)`;
      }
    );
    if (out !== beforeExtract) notes.add('EXTRACT -> STRFTIME');

    const beforeStrAgg = out;
    out = rewriteFunctionCalls(out, 'STRING_AGG', (args) => {
      if (args.length < 2) return null;
      if (/^\s*DISTINCT\b/i.test(args[0])) {
        return `REPLACE(GROUP_CONCAT(${args[0]}), ',', ${args[1]})`;
      }
      return `GROUP_CONCAT(${args[0]}, ${args[1]})`;
    });
    if (out !== beforeStrAgg) notes.add('STRING_AGG -> GROUP_CONCAT');

    if (/\bNOW\s*\(\s*\)/i.test(out)) {
      notes.add('NOW() -> CURRENT_TIMESTAMP');
      out = out.replace(/\bNOW\s*\(\s*\)/gi, 'CURRENT_TIMESTAMP');
    }

    if (/\bCHAR_LENGTH\s*\(/i.test(out)) {
      out = out.replace(/\bCHAR_LENGTH\s*\(/gi, 'LENGTH(');
    }

    if (/\b(?:BIG)?SERIAL\b|\bGENERATED\s+ALWAYS\s+AS\s+IDENTITY\b/i.test(out)) {
      notes.add('SERIAL / IDENTITY -> AUTOINCREMENT');
      out = out
        .replace(/\b(?:BIG)?SERIAL\s+PRIMARY\s+KEY\b/gi, 'INTEGER PRIMARY KEY AUTOINCREMENT')
        .replace(/\b(?:INTEGER|INT|BIGINT)\s+GENERATED\s+(?:ALWAYS|BY\s+DEFAULT)\s+AS\s+IDENTITY(?:\s+PRIMARY\s+KEY)?/gi, 'INTEGER PRIMARY KEY AUTOINCREMENT');
    }
    out = out.replace(/\b(JSONB|TIMESTAMPTZ|UUID)\b/gi, 'TEXT').replace(/\bBOOLEAN\b/gi, 'INTEGER');
  }

  // MySQL
  if (dialect === 'mysql') {
    if (/^\s*SHOW\s+TABLES\b/i.test(out)) {
      notes.add('SHOW TABLES -> sqlite_master');
      out = out.replace(
        /^\s*SHOW\s+TABLES\b/i,
        "SELECT name AS table_name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
      );
    }

    if (/^\s*(?:DESCRIBE|DESC)\s+([a-zA-Z_][a-zA-Z0-9_]*)/i.test(out)) {
      notes.add('DESCRIBE -> PRAGMA table_info');
      out = out.replace(/^\s*(?:DESCRIBE|DESC)\s+([a-zA-Z_][a-zA-Z0-9_]*)/i, 'PRAGMA table_info($1)');
    }

    const beforeFmt = out;
    out = rewriteFunctionCalls(out, 'DATE_FORMAT', (args) => {
      if (args.length < 2) return null;
      const pattern = restoreProtectedSegments(args[1], segments);
      const mapped = mapDateFormatPattern(pattern);
      return `STRFTIME(${mapped}, ${args[0]})`;
    });
    if (out !== beforeFmt) notes.add('DATE_FORMAT -> STRFTIME');

    const beforeConcat = out;
    out = rewriteFunctionCalls(out, 'CONCAT', (args) => {
      if (args.length === 0) return "''";
      return `(${args.map((a) => `COALESCE(${a}, '')`).join(' || ')})`;
    });
    if (out !== beforeConcat) notes.add('CONCAT -> ||');

    const beforeYmd = out;
    out = rewriteFunctionCalls(out, 'YEAR', (args) =>
      args[0] ? `CAST(STRFTIME('%Y', ${args[0]}) AS INTEGER)` : null
    );
    out = rewriteFunctionCalls(out, 'MONTH', (args) =>
      args[0] ? `CAST(STRFTIME('%m', ${args[0]}) AS INTEGER)` : null
    );
    out = rewriteFunctionCalls(out, 'DAY', (args) =>
      args[0] ? `CAST(STRFTIME('%d', ${args[0]}) AS INTEGER)` : null
    );
    if (out !== beforeYmd) notes.add('YEAR/MONTH/DAY -> STRFTIME');

    const beforeDiff = out;
    out = rewriteFunctionCalls(out, 'DATEDIFF', (args) => {
      if (args.length !== 2) return null;
      return `CAST(JULIANDAY(${args[0]}) - JULIANDAY(${args[1]}) AS INTEGER)`;
    });
    if (out !== beforeDiff) notes.add('DATEDIFF -> JULIANDAY');

    if (/\bNOW\s*\(\s*\)/i.test(out)) {
      notes.add('NOW() -> CURRENT_TIMESTAMP');
      out = out.replace(/\bNOW\s*\(\s*\)/gi, 'CURRENT_TIMESTAMP');
    }
    if (/\bCURDATE\s*\(\s*\)/i.test(out)) {
      notes.add('CURDATE() -> CURRENT_DATE');
      out = out.replace(/\bCURDATE\s*\(\s*\)/gi, 'CURRENT_DATE');
    }
    if (/\bCHAR_LENGTH\s*\(/i.test(out)) {
      out = out.replace(/\bCHAR_LENGTH\s*\(/gi, 'LENGTH(');
    }
    if (/\bAUTO_INCREMENT\b/i.test(out)) {
      notes.add('AUTO_INCREMENT -> AUTOINCREMENT');
      out = out
        .replace(/\b(?:INT|BIGINT)\s+AUTO_INCREMENT\s+PRIMARY\s+KEY\b/gi, 'INTEGER PRIMARY KEY AUTOINCREMENT')
        .replace(/\bAUTO_INCREMENT\b/gi, 'AUTOINCREMENT');
    }
    out = out.replace(/\bTINYINT\s*\(\s*1\s*\)/gi, 'INTEGER').replace(/\bVARCHAR\s*\(\s*\d+\s*\)/gi, 'TEXT');
  }

  // SQL Server (T-SQL)
  if (dialect === 'tsql') {
    const topRes = rewriteTopN(out);
    if (topRes.changed) {
      out = topRes.sql;
      notes.add('TOP N -> LIMIT N');
    }

    const beforeDateTrunc = out;
    out = rewriteFunctionCalls(out, 'DATETRUNC', (args) => {
      if (args.length < 2) return null;
      const unit = args[0].trim().toLowerCase();
      const expr = args[1];
      if (unit === 'year') return `STRFTIME('%Y-01-01', ${expr})`;
      if (unit === 'day') return `DATE(${expr})`;
      return `STRFTIME('%Y-%m-01', ${expr})`;
    });
    if (out !== beforeDateTrunc) notes.add('DATETRUNC -> STRFTIME');

    const beforeIsNull = out;
    out = rewriteFunctionCalls(out, 'ISNULL', (args) => {
      if (args.length !== 2) return null;
      return `COALESCE(${args[0]}, ${args[1]})`;
    });
    if (out !== beforeIsNull) notes.add('ISNULL -> COALESCE');

    const beforeConcat = out;
    out = rewriteFunctionCalls(out, 'CONCAT', (args) => {
      if (args.length === 0) return "''";
      return `(${args.map((a) => `COALESCE(${a}, '')`).join(' || ')})`;
    });
    if (out !== beforeConcat) notes.add('CONCAT -> ||');

    const beforeStrAgg = out;
    out = rewriteFunctionCalls(out, 'STRING_AGG', (args) => {
      if (args.length < 2) return null;
      if (/^\s*DISTINCT\b/i.test(args[0])) {
        return `REPLACE(GROUP_CONCAT(${args[0]}), ',', ${args[1]})`;
      }
      return `GROUP_CONCAT(${args[0]}, ${args[1]})`;
    });
    if (out !== beforeStrAgg) notes.add('STRING_AGG -> GROUP_CONCAT');

    const beforeDateDiff = out;
    out = rewriteFunctionCalls(out, 'DATEDIFF', (args) => {
      if (args.length === 3) {
        return `CAST(JULIANDAY(${args[2]}) - JULIANDAY(${args[1]}) AS INTEGER)`;
      }
      if (args.length === 2) {
        return `CAST(JULIANDAY(${args[0]}) - JULIANDAY(${args[1]}) AS INTEGER)`;
      }
      return null;
    });
    if (out !== beforeDateDiff) notes.add('DATEDIFF -> JULIANDAY');

    const beforeEoMonth = out;
    out = rewriteFunctionCalls(out, 'EOMONTH', (args) => {
      if (!args[0]) return null;
      return `DATE(${args[0]}, 'start of month', '+1 month', '-1 day')`;
    });
    if (out !== beforeEoMonth) notes.add('EOMONTH -> DATE()');

    const beforeStrFn = out;
    out = out.replace(/\bLEN\s*\(/gi, 'LENGTH(');
    out = rewriteFunctionCalls(out, 'LEFT', (args) =>
      args.length === 2 ? `SUBSTR(${args[0]}, 1, ${args[1]})` : null
    );
    out = rewriteFunctionCalls(out, 'RIGHT', (args) =>
      args.length === 2 ? `SUBSTR(${args[0]}, -(${args[1]}))` : null
    );
    if (out !== beforeStrFn) notes.add('LEN/LEFT/RIGHT -> LENGTH/SUBSTR');

    out = rewriteFunctionCalls(out, 'YEAR', (args) =>
      args[0] ? `CAST(STRFTIME('%Y', ${args[0]}) AS INTEGER)` : null
    );
    out = rewriteFunctionCalls(out, 'MONTH', (args) =>
      args[0] ? `CAST(STRFTIME('%m', ${args[0]}) AS INTEGER)` : null
    );
    out = rewriteFunctionCalls(out, 'DAY', (args) =>
      args[0] ? `CAST(STRFTIME('%d', ${args[0]}) AS INTEGER)` : null
    );

    if (/\b(?:GETDATE|SYSDATETIME)\s*\(\s*\)/i.test(out)) {
      notes.add('GETDATE() -> CURRENT_TIMESTAMP');
      out = out.replace(/\b(?:GETDATE|SYSDATETIME)\s*\(\s*\)/gi, 'CURRENT_TIMESTAMP');
    }

    if (/\bIDENTITY\s*\(\s*\d+\s*,\s*\d+\s*\)/i.test(out)) {
      notes.add('IDENTITY -> AUTOINCREMENT');
      out = out.replace(
        /\b(?:INT|INTEGER|BIGINT)\s+IDENTITY\s*\(\s*\d+\s*,\s*\d+\s*\)\s+PRIMARY\s+KEY\b/gi,
        'INTEGER PRIMARY KEY AUTOINCREMENT'
      );
    }
    out = out
      .replace(/\bN?VARCHAR\s*\(\s*(?:MAX|\d+)\s*\)/gi, 'TEXT')
      .replace(/\bBIT\b/gi, 'INTEGER');
  }

  // Oracle SQL
  if (dialect === 'oracle') {
    if (/\bFROM\s+DUAL\b/i.test(out)) {
      notes.add('FROM DUAL -> inline SELECT');
      out = out.replace(/\bFROM\s+DUAL\b/gi, '');
    }

    const beforeNvl = out;
    out = rewriteFunctionCalls(out, 'NVL', (args) =>
      args.length === 2 ? `COALESCE(${args[0]}, ${args[1]})` : null
    );
    out = rewriteFunctionCalls(out, 'NVL2', (args) =>
      args.length === 3 ? `CASE WHEN ${args[0]} IS NOT NULL THEN ${args[1]} ELSE ${args[2]} END` : null
    );
    if (out !== beforeNvl) notes.add('NVL/NVL2 -> COALESCE/CASE');

    const beforeToChar = out;
    out = rewriteFunctionCalls(out, 'TO_CHAR', (args) => {
      if (args.length < 2) return null;
      const pattern = restoreProtectedSegments(args[1], segments);
      const mapped = mapOracleFormatPattern(pattern);
      return `STRFTIME(${mapped}, ${args[0]})`;
    });
    if (out !== beforeToChar) notes.add('TO_CHAR -> STRFTIME');

    const beforeTrunc = out;
    out = rewriteFunctionCalls(out, 'TRUNC', (args) => {
      if (args.length < 2) return null;
      const unit = unquoteSingleLiteral(args[1], segments);
      if (unit === 'yyyy' || unit === 'year') return `STRFTIME('%Y-01-01', ${args[0]})`;
      if (unit === 'mm' || unit === 'month') return `STRFTIME('%Y-%m-01', ${args[0]})`;
      return `DATE(${args[0]})`;
    });
    if (out !== beforeTrunc) notes.add('TRUNC(date) -> STRFTIME');

    const beforeListAgg = out;
    out = out.replace(
      /\bLISTAGG\s*\(([^)]+)\)\s+WITHIN\s+GROUP\s*\([^)]*\)/gi,
      (_m, inner) => {
        const args = splitTopLevelArgs(inner);
        if (args.length >= 2 && /^\s*DISTINCT\b/i.test(args[0])) {
          return `REPLACE(GROUP_CONCAT(${args[0]}), ',', ${args[1]})`;
        }
        return `GROUP_CONCAT(${inner})`;
      }
    );
    if (out !== beforeListAgg) notes.add('LISTAGG -> GROUP_CONCAT');

    if (/\b(?:SYSDATE|SYSTIMESTAMP)\b/i.test(out)) {
      notes.add('SYSDATE -> CURRENT_TIMESTAMP');
      out = out.replace(/\b(?:SYSDATE|SYSTIMESTAMP)\b/gi, 'CURRENT_TIMESTAMP');
    }
    out = out
      .replace(/\bN?VARCHAR2\s*\(\s*\d+\s*\)/gi, 'TEXT')
      .replace(/\bNUMBER(?:\s*\([^)]*\))?\b/gi, 'REAL');
  }

  return {
    sql: restoreProtectedSegments(out, segments),
    appliedTransforms: Array.from(notes),
  };
}
