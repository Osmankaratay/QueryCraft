import type { DatasetDefinition, TableSchema } from '../types';

export type SqlAutocompleteKind =
  | 'table'
  | 'column'
  | 'keyword'
  | 'function'
  | 'cte'
  | 'alias';

export interface SqlAutocompleteSchemaTarget {
  tableName: string;
  columnName?: string;
}

export interface SqlAutocompleteItem {
  id: string;
  label: string;
  insertText: string;
  kind: SqlAutocompleteKind;
  detail?: string;
  cursorOffset?: number;
  lessonId?: string;
  schemaTarget?: SqlAutocompleteSchemaTarget;
}

export interface SqlAutocompleteResult {
  items: SqlAutocompleteItem[];
  replaceStart: number;
  replaceEnd: number;
  prefix: string;
}

const SQL_KEYWORDS = [
  'SELECT',
  'FROM',
  'WHERE',
  'INNER JOIN',
  'LEFT JOIN',
  'RIGHT JOIN',
  'CROSS JOIN',
  'JOIN',
  'ON',
  'USING',
  'GROUP BY',
  'HAVING',
  'ORDER BY',
  'ASC',
  'DESC',
  'LIMIT',
  'OFFSET',
  'DISTINCT',
  'AS',
  'AND',
  'OR',
  'NOT',
  'IN',
  'NOT IN',
  'BETWEEN',
  'LIKE',
  'IS NULL',
  'IS NOT NULL',
  'CASE',
  'WHEN',
  'THEN',
  'ELSE',
  'END',
  'WITH',
  'WITH RECURSIVE',
  'UNION',
  'UNION ALL',
  'INTERSECT',
  'EXCEPT',
  'EXISTS',
  'NOT EXISTS',
  'OVER',
  'PARTITION BY',
  'ROWS BETWEEN',
  'UNBOUNDED PRECEDING',
  'CURRENT ROW',
  'CREATE INDEX',
  'CREATE TEMP TABLE',
  'INSERT INTO',
  'VALUES',
  'UPDATE',
  'SET',
  'DELETE FROM',
  'ON CONFLICT',
  'DO UPDATE SET',
  'PRIMARY KEY',
  'CHECK',
  'NULL',
];

const KEYWORD_LESSON_MAP: Record<string, string> = {
  FROM: 'l01',
  SELECT: 'l02',
  AS: 'l02',
  DISTINCT: 'l03',
  WHERE: 'l04',
  'ORDER BY': 'l05',
  ASC: 'l05',
  DESC: 'l05',
  LIMIT: 'l05',
  OFFSET: 'l05',
  AND: 'l06',
  OR: 'l06',
  NOT: 'l06',
  IN: 'l07',
  'NOT IN': 'l07',
  BETWEEN: 'l07',
  LIKE: 'l08',
  'IS NULL': 'l09',
  'IS NOT NULL': 'l09',
  NULL: 'l09',
  'GROUP BY': 'l15',
  HAVING: 'l16',
  CASE: 'l17',
  WHEN: 'l17',
  THEN: 'l17',
  ELSE: 'l17',
  END: 'l17',
  'INNER JOIN': 'l19',
  JOIN: 'l19',
  ON: 'l19',
  USING: 'l19',
  'LEFT JOIN': 'l20',
  'RIGHT JOIN': 'l20',
  'CROSS JOIN': 'l20',
  UNION: 'l23',
  'UNION ALL': 'l23',
  INTERSECT: 'l24',
  EXCEPT: 'l24',
  EXISTS: 'l27',
  'NOT EXISTS': 'l27',
  WITH: 'l28',
  'WITH RECURSIVE': 'l35',
  OVER: 'l29',
  'PARTITION BY': 'l29',
  'ROWS BETWEEN': 'l32',
  'UNBOUNDED PRECEDING': 'l32',
  'CURRENT ROW': 'l32',
  'CREATE INDEX': 'l33',
  'PRIMARY KEY': 'l34',
  CHECK: 'l34',
  'CREATE TEMP TABLE': 'l36',
  'INSERT INTO': 'l36',
  VALUES: 'l36',
  UPDATE: 'l36',
  SET: 'l36',
  'DELETE FROM': 'l36',
  'ON CONFLICT': 'l36',
  'DO UPDATE SET': 'l36',
};

const SQL_FUNCTIONS: Array<{
  name: string;
  signature: string;
  insertText: string;
  cursorOffset: number;
  lessonId: string;
}> = [
  { name: 'COUNT', signature: 'COUNT(expr)', insertText: 'COUNT()', cursorOffset: 6, lessonId: 'l13' },
  { name: 'SUM', signature: 'SUM(expr)', insertText: 'SUM()', cursorOffset: 4, lessonId: 'l14' },
  { name: 'AVG', signature: 'AVG(expr)', insertText: 'AVG()', cursorOffset: 4, lessonId: 'l14' },
  { name: 'MIN', signature: 'MIN(expr)', insertText: 'MIN()', cursorOffset: 4, lessonId: 'l14' },
  { name: 'MAX', signature: 'MAX(expr)', insertText: 'MAX()', cursorOffset: 4, lessonId: 'l14' },
  { name: 'ROUND', signature: 'ROUND(val, n)', insertText: 'ROUND(, 2)', cursorOffset: 6, lessonId: 'l12' },
  { name: 'COALESCE', signature: 'COALESCE(a, b)', insertText: 'COALESCE(, 0)', cursorOffset: 9, lessonId: 'l10' },
  { name: 'NULLIF', signature: 'NULLIF(a, b)', insertText: 'NULLIF(, 0)', cursorOffset: 7, lessonId: 'l10' },
  { name: 'CAST', signature: 'CAST(expr AS type)', insertText: 'CAST( AS REAL)', cursorOffset: 5, lessonId: 'l12' },
  { name: 'ABS', signature: 'ABS(val)', insertText: 'ABS()', cursorOffset: 4, lessonId: 'l12' },
  { name: 'LOWER', signature: 'LOWER(str)', insertText: 'LOWER()', cursorOffset: 6, lessonId: 'l11' },
  { name: 'UPPER', signature: 'UPPER(str)', insertText: 'UPPER()', cursorOffset: 6, lessonId: 'l11' },
  { name: 'TRIM', signature: 'TRIM(str)', insertText: 'TRIM()', cursorOffset: 5, lessonId: 'l11' },
  { name: 'LENGTH', signature: 'LENGTH(str)', insertText: 'LENGTH()', cursorOffset: 7, lessonId: 'l11' },
  { name: 'SUBSTR', signature: 'SUBSTR(str, pos, len)', insertText: 'SUBSTR(, 1, )', cursorOffset: 7, lessonId: 'l11' },
  { name: 'STRFTIME', signature: "STRFTIME('%Y-%m', date)", insertText: "STRFTIME('%Y-%m', )", cursorOffset: 18, lessonId: 'l18' },
  { name: 'JULIANDAY', signature: 'JULIANDAY(date)', insertText: 'JULIANDAY()', cursorOffset: 10, lessonId: 'l18' },
  { name: 'DATE', signature: 'DATE(expr)', insertText: 'DATE()', cursorOffset: 5, lessonId: 'l18' },
  { name: 'ROW_NUMBER', signature: 'ROW_NUMBER() OVER (...)', insertText: 'ROW_NUMBER() OVER ()', cursorOffset: 19, lessonId: 'l30' },
  { name: 'RANK', signature: 'RANK() OVER (...)', insertText: 'RANK() OVER ()', cursorOffset: 13, lessonId: 'l30' },
  { name: 'DENSE_RANK', signature: 'DENSE_RANK() OVER (...)', insertText: 'DENSE_RANK() OVER ()', cursorOffset: 19, lessonId: 'l30' },
  { name: 'LAG', signature: 'LAG(expr) OVER (...)', insertText: 'LAG() OVER ()', cursorOffset: 4, lessonId: 'l31' },
  { name: 'LEAD', signature: 'LEAD(expr) OVER (...)', insertText: 'LEAD() OVER ()', cursorOffset: 5, lessonId: 'l31' },
  { name: 'NTILE', signature: 'NTILE(n) OVER (...)', insertText: 'NTILE(4) OVER ()', cursorOffset: 15, lessonId: 'l30' },
  { name: 'FIRST_VALUE', signature: 'FIRST_VALUE(expr) OVER (...)', insertText: 'FIRST_VALUE() OVER ()', cursorOffset: 12, lessonId: 'l30' },
  { name: 'LAST_VALUE', signature: 'LAST_VALUE(expr) OVER (...)', insertText: 'LAST_VALUE() OVER ()', cursorOffset: 11, lessonId: 'l30' },
];

const RESERVED_ALIAS_WORDS = new Set([
  'WHERE',
  'ON',
  'USING',
  'JOIN',
  'INNER',
  'LEFT',
  'RIGHT',
  'FULL',
  'OUTER',
  'CROSS',
  'GROUP',
  'ORDER',
  'HAVING',
  'LIMIT',
  'OFFSET',
  'UNION',
  'INTERSECT',
  'EXCEPT',
  'SET',
  'VALUES',
  'SELECT',
  'FROM',
  'WHEN',
  'THEN',
  'ELSE',
  'END',
  'AND',
  'OR',
]);

function isCursorInStringOrComment(sql: string, cursorPos: number): boolean {
  let inSingle = false;
  let inDouble = false;
  let inLineComment = false;
  let inBlockComment = false;

  for (let i = 0; i < cursorPos && i < sql.length; i++) {
    const ch = sql[i];
    const next = sql[i + 1];

    if (inLineComment) {
      if (ch === '\n') inLineComment = false;
      continue;
    }
    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        i++;
      }
      continue;
    }
    if (inSingle) {
      if (ch === "'" && next === "'") {
        i++;
      } else if (ch === "'") {
        inSingle = false;
      }
      continue;
    }
    if (inDouble) {
      if (ch === '"' && next === '"') {
        i++;
      } else if (ch === '"') {
        inDouble = false;
      }
      continue;
    }

    if (ch === '-' && next === '-') {
      inLineComment = true;
      i++;
    } else if (ch === '/' && next === '*') {
      inBlockComment = true;
      i++;
    } else if (ch === "'") {
      inSingle = true;
    } else if (ch === '"') {
      inDouble = true;
    }
  }

  return inSingle || inDouble || inLineComment || inBlockComment;
}

function extractQueryReferences(
  sql: string,
  tablesByLower: Map<string, TableSchema>
): {
  aliasToTable: Map<string, TableSchema>;
  referencedTables: Set<string>;
  cteNames: string[];
} {
  const aliasToTable = new Map<string, TableSchema>();
  const referencedTables = new Set<string>();
  const cteNames: string[] = [];

  const cteRegex = /\b(?:WITH(?:\s+RECURSIVE)?|,)\s*([a-zA-Z_][a-zA-Z0-9_]*)\s+AS\s*\(/gi;
  let cteMatch: RegExpExecArray | null;
  while ((cteMatch = cteRegex.exec(sql)) !== null) {
    const cteName = cteMatch[1];
    if (!cteNames.includes(cteName)) {
      cteNames.push(cteName);
    }
  }

  const fromJoinRegex = /\b(?:FROM|JOIN|UPDATE|INTO)\s+([a-zA-Z_][a-zA-Z0-9_]*)(?:\s+(?:AS\s+)?([a-zA-Z_][a-zA-Z0-9_]*))?/gi;
  let match: RegExpExecArray | null;
  while ((match = fromJoinRegex.exec(sql)) !== null) {
    const rawTable = match[1];
    const tableSchema = tablesByLower.get(rawTable.toLowerCase());
    if (tableSchema) {
      referencedTables.add(tableSchema.name);
      const rawAlias = match[2];
      if (rawAlias && !RESERVED_ALIAS_WORDS.has(rawAlias.toUpperCase())) {
        aliasToTable.set(rawAlias.toLowerCase(), tableSchema);
      }
    }
  }

  return { aliasToTable, referencedTables, cteNames };
}

function formatColumnDetail(tableName: string, col: TableSchema['columns'][number], includeTable: boolean): string {
  const flags: string[] = [col.type];
  if (col.isPrimaryKey) flags.push('PK');
  if (col.foreignKey) flags.push(`FK→${col.foreignKey.table}`);
  return includeTable ? `${tableName} · ${flags.join(' ')}` : flags.join(' ');
}

function scoreMatch(candidate: string, prefixLower: string): number {
  if (!prefixLower) return 1;
  const candLower = candidate.toLowerCase();
  if (candLower === prefixLower) return 3;
  if (candLower.startsWith(prefixLower)) return 2;
  if (candLower.includes(prefixLower)) return 1;
  return 0;
}

export function getSqlAutocompleteSuggestions(
  sql: string,
  cursorPos: number,
  dataset?: DatasetDefinition,
  force = false
): SqlAutocompleteResult | null {
  if (cursorPos < 0 || cursorPos > sql.length) return null;
  if (isCursorInStringOrComment(sql, cursorPos)) return null;

  const beforeCursor = sql.slice(0, cursorPos);
  const tables = dataset?.tables ?? [];
  const tablesByLower = new Map<string, TableSchema>();
  for (const t of tables) {
    tablesByLower.set(t.name.toLowerCase(), t);
  }

  const { aliasToTable, referencedTables, cteNames } = extractQueryReferences(sql, tablesByLower);

  // 1. Check dot-qualified completion: alias.prefix or table.prefix
  const dotMatch = beforeCursor.match(/([a-zA-Z_][a-zA-Z0-9_]*)\.([a-zA-Z0-9_]*)$/);
  if (dotMatch) {
    const qualifier = dotMatch[1].toLowerCase();
    const colPrefix = dotMatch[2];
    const colPrefixLower = colPrefix.toLowerCase();
    const targetTable = aliasToTable.get(qualifier) ?? tablesByLower.get(qualifier);

    if (!targetTable) return null;

    const replaceStart = cursorPos - colPrefix.length;
    const matchedCols = targetTable.columns
      .map((col) => ({ col, score: scoreMatch(col.name, colPrefixLower) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score || a.col.name.localeCompare(b.col.name))
      .map(({ col }): SqlAutocompleteItem => ({
        id: `col:${targetTable.name}.${col.name}`,
        label: col.name,
        insertText: col.name,
        kind: 'column',
        detail: formatColumnDetail(targetTable.name, col, false),
        schemaTarget: { tableName: targetTable.name, columnName: col.name },
      }));

    if (matchedCols.length === 0) return null;
    if (
      !force &&
      colPrefix.length > 0 &&
      matchedCols.length === 1 &&
      matchedCols[0].label.toLowerCase() === colPrefixLower
    ) {
      return null;
    }

    return {
      items: matchedCols.slice(0, 12),
      replaceStart,
      replaceEnd: cursorPos,
      prefix: colPrefix,
    };
  }

  // 2. Standard identifier/keyword token completion
  const wordMatch = beforeCursor.match(/([a-zA-Z_][a-zA-Z0-9_]*)$/);
  const prefix = wordMatch ? wordMatch[1] : '';
  const prefixLower = prefix.toLowerCase();

  if (!force && prefix.length < 1) {
    return null;
  }

  const replaceStart = cursorPos - prefix.length;
  const textBeforeToken = beforeCursor.slice(0, replaceStart).trimEnd();
  const prevWordMatch = textBeforeToken.match(/([a-zA-Z_]+|[(),=<>+\-*/])$/);
  const prevToken = prevWordMatch ? prevWordMatch[1].toUpperCase() : '';

  const isTableContext = ['FROM', 'JOIN', 'INTO', 'UPDATE', 'TABLE'].includes(prevToken);
  const isColumnContext = [
    'SELECT',
    'WHERE',
    'ON',
    'AND',
    'OR',
    'BY',
    'HAVING',
    'SET',
    'WHEN',
    'THEN',
    'ELSE',
    'DISTINCT',
    'CASE',
    '(',
    ',',
    '=',
    '<',
    '>',
    '+',
    '-',
    '*',
    '/',
  ].includes(prevToken);

  type RankedItem = { item: SqlAutocompleteItem; priority: number; matchScore: number };
  const candidates: RankedItem[] = [];
  const seen = new Set<string>();

  const pushCandidate = (item: SqlAutocompleteItem, priority: number) => {
    const score = scoreMatch(item.label, prefixLower);
    if (score === 0) return;
    const dedupeKey = `${item.kind}:${item.label.toLowerCase()}`;
    if (seen.has(dedupeKey)) return;
    seen.add(dedupeKey);
    candidates.push({ item, priority, matchScore: score });
  };

  // Tables & CTEs
  const tablePriority = isTableContext ? 100 : isColumnContext ? 45 : 70;
  for (const cte of cteNames) {
    pushCandidate(
      {
        id: `cte:${cte}`,
        label: cte,
        insertText: cte,
        kind: 'cte',
        detail: 'CTE',
        lessonId: 'l28',
      },
      tablePriority + 5
    );
  }
  for (const t of tables) {
    pushCandidate(
      {
        id: `tbl:${t.name}`,
        label: t.name,
        insertText: t.name,
        kind: 'table',
        detail: `${t.columns.length} cols`,
        schemaTarget: { tableName: t.name },
      },
      tablePriority
    );
  }

  // Table aliases
  if (!isTableContext) {
    for (const [alias, t] of aliasToTable.entries()) {
      pushCandidate(
        {
          id: `alias:${alias}`,
          label: alias,
          insertText: `${alias}.`,
          kind: 'alias',
          detail: t.name,
          schemaTarget: { tableName: t.name },
        },
        isColumnContext ? 96 : 55
      );
    }
  }

  // Columns
  if (!isTableContext) {
    const orderedTables = [
      ...tables.filter((t) => referencedTables.has(t.name)),
      ...tables.filter((t) => !referencedTables.has(t.name)),
    ];
    for (const t of orderedTables) {
      const isRef = referencedTables.has(t.name);
      const colPriority = isColumnContext ? (isRef ? 95 : 65) : isRef ? 60 : 35;
      for (const col of t.columns) {
        pushCandidate(
          {
            id: `col:${t.name}.${col.name}`,
            label: col.name,
            insertText: col.name,
            kind: 'column',
            detail: formatColumnDetail(t.name, col, true),
            schemaTarget: { tableName: t.name, columnName: col.name },
          },
          colPriority
        );
      }
    }
  }

  // Functions
  if (!isTableContext) {
    const fnPriority = isColumnContext ? 78 : 50;
    for (const fn of SQL_FUNCTIONS) {
      pushCandidate(
        {
          id: `fn:${fn.name}`,
          label: fn.name,
          insertText: fn.insertText,
          kind: 'function',
          detail: fn.signature,
          cursorOffset: fn.cursorOffset,
          lessonId: fn.lessonId,
        },
        fnPriority
      );
    }
  }

  // Keywords
  const kwPriority = isTableContext ? 30 : isColumnContext ? 55 : 85;
  for (const kw of SQL_KEYWORDS) {
    pushCandidate(
      {
        id: `kw:${kw}`,
        label: kw,
        insertText: kw,
        kind: 'keyword',
        detail: 'SQL',
        lessonId: KEYWORD_LESSON_MAP[kw],
      },
      kwPriority
    );
  }

  candidates.sort((a, b) => {
    const aStarts = a.matchScore >= 2 ? 1 : 0;
    const bStarts = b.matchScore >= 2 ? 1 : 0;
    if (bStarts !== aStarts) return bStarts - aStarts;
    if (b.priority !== a.priority) return b.priority - a.priority;
    if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
    return a.item.label.length - b.item.label.length || a.item.label.localeCompare(b.item.label);
  });

  const topItems = candidates.slice(0, 12).map((c) => c.item);
  if (topItems.length === 0) return null;

  if (
    !force &&
    prefix.length > 0 &&
    topItems.length === 1 &&
    topItems[0].label.toLowerCase() === prefixLower
  ) {
    return null;
  }

  return {
    items: topItems,
    replaceStart,
    replaceEnd: cursorPos,
    prefix,
  };
}
