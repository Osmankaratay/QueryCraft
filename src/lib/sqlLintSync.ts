import { DATASETS } from '../data/datasets';
import type { SqlDialectId } from '../data/sqlTypes';
import type { Locale } from '../i18n/types';
import type { DatasetId } from '../types';

export type SqlLintCategory = 'syntax' | 'efficiency' | 'correctness';

export interface SqlLintQuickFix {
  label: string;
  labelTr: string;
  start: number;
  end: number;
  replacement: string;
}

export interface SqlLintIssue {
  id: string;
  severity: 'error' | 'warning';
  category: SqlLintCategory;
  code:
    | 'UNCLOSED_STRING'
    | 'UNCLOSED_COMMENT'
    | 'UNMATCHED_PAREN'
    | 'MISSING_SEMICOLON'
    | 'RESERVED_KEYWORD_MISUSE'
    | 'NULL_COMPARISON'
    | 'CASE_MISMATCH'
    | 'SYNTAX_ERROR'
    | 'SELECT_STAR'
    | 'MISSING_JOIN_CONDITION'
    | 'IMPLICIT_CROSS_JOIN'
    | 'NON_SARGABLE_WHERE'
    | 'LEADING_WILDCARD_LIKE'
    | 'NOT_IN_NULL_TRAP'
    | 'DISTINCT_WITH_JOIN'
    | 'LIMIT_WITHOUT_ORDER'
    | 'PLAIN_UNION';
  start: number;
  end: number;
  line: number;
  column: number;
  message: string;
  quickFix?: SqlLintQuickFix;
}

interface PositionedToken {
  type: 'comment' | 'string' | 'ident_quoted' | 'word' | 'number' | 'paren' | 'semicolon' | 'operator' | 'punctuation';
  value: string;
  upper: string;
  start: number;
  end: number;
  line: number;
  column: number;
}

const RESERVED_KEYWORDS = new Set([
  'SELECT', 'FROM', 'WHERE', 'GROUP', 'ORDER', 'HAVING', 'LIMIT', 'OFFSET',
  'JOIN', 'INNER', 'LEFT', 'RIGHT', 'FULL', 'OUTER', 'CROSS', 'ON', 'USING',
  'AS', 'AND', 'OR', 'NOT', 'IN', 'IS', 'NULL', 'LIKE', 'BETWEEN', 'EXISTS',
  'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'UNION', 'INTERSECT', 'EXCEPT',
  'WITH', 'CREATE', 'TABLE', 'INDEX', 'DROP', 'ALTER', 'INSERT', 'INTO',
  'VALUES', 'UPDATE', 'SET', 'DELETE', 'BEGIN', 'COMMIT', 'ROLLBACK',
  'DISTINCT', 'ALL', 'DEFAULT', 'PRIMARY', 'FOREIGN', 'KEY', 'CHECK', 'UNIQUE',
  'TRUE', 'FALSE',
]);

const STATEMENT_STARTERS = new Set([
  'SELECT', 'WITH', 'INSERT', 'UPDATE', 'DELETE', 'CREATE', 'ALTER', 'DROP', 'BEGIN', 'COMMIT', 'ROLLBACK', 'EXPLAIN', 'PRAGMA', 'SHOW', 'DESCRIBE', 'DESC', 'TRUNCATE', 'MERGE',
]);

const KEYWORD_TYPOS: Record<string, string> = {
  SELEC: 'SELECT',
  SLECT: 'SELECT',
  FORM: 'FROM',
  WHER: 'WHERE',
  WHRE: 'WHERE',
  GROPU: 'GROUP',
  ORDRE: 'ORDER',
  LIMT: 'LIMIT',
  JION: 'JOIN',
  INERT: 'INSERT',
  UPDAE: 'UPDATE',
  DELET: 'DELETE',
};

const NON_SARGABLE_FUNCTIONS = new Set([
  'LOWER', 'UPPER', 'SUBSTR', 'SUBSTRING', 'TRIM', 'LTRIM', 'RTRIM',
  'DATE', 'STRFTIME', 'YEAR', 'MONTH', 'DAY', 'EXTRACT', 'DATE_TRUNC',
  'DATETRUNC', 'TO_CHAR', 'ABS', 'ROUND', 'CAST',
]);

const COMPARISON_OPERATORS = new Set(['=', '!=', '<>', '<', '<=', '>', '>=']);

export function getLineCol(sql: string, index: number): { line: number; column: number } {
  let line = 1;
  let lastNewline = -1;
  const limit = Math.min(index, sql.length);
  for (let i = 0; i < limit; i++) {
    if (sql[i] === '\n') {
      line++;
      lastNewline = i;
    }
  }
  return { line, column: limit - lastNewline };
}

function scanSqlTokens(sql: string, locale: Locale = 'en'): {
  tokens: PositionedToken[];
  unclosedIssues: SqlLintIssue[];
} {
  const isTr = locale === 'tr';
  const tokens: PositionedToken[] = [];
  const unclosedIssues: SqlLintIssue[] = [];
  let i = 0;

  while (i < sql.length) {
    const ch = sql[i];

    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    if (ch === '-' && sql[i + 1] === '-') {
      let j = i + 2;
      while (j < sql.length && sql[j] !== '\n') j++;
      const pos = getLineCol(sql, i);
      tokens.push({
        type: 'comment',
        value: sql.slice(i, j),
        upper: '',
        start: i,
        end: j,
        ...pos,
      });
      i = j;
      continue;
    }

    if (ch === '/' && sql[i + 1] === '*') {
      let j = i + 2;
      let closed = false;
      while (j < sql.length) {
        if (sql[j] === '*' && sql[j + 1] === '/') {
          j += 2;
          closed = true;
          break;
        }
        j++;
      }
      const pos = getLineCol(sql, i);
      if (!closed) {
        unclosedIssues.push({
          id: `unclosed_comment_${i}`,
          severity: 'error',
          category: 'syntax',
          code: 'UNCLOSED_COMMENT',
          start: i,
          end: Math.min(sql.length, i + 2),
          ...pos,
          message: isTr
            ? 'Kapatılmamış blok yorum /* ... */.'
            : 'Unclosed block comment /* ... */.',
        });
      }
      tokens.push({
        type: 'comment',
        value: sql.slice(i, j),
        upper: '',
        start: i,
        end: j,
        ...pos,
      });
      i = j;
      continue;
    }

    if (ch === "'") {
      let j = i + 1;
      let closed = false;
      while (j < sql.length) {
        if (sql[j] === "'" && sql[j + 1] === "'") {
          j += 2;
        } else if (sql[j] === "'") {
          j++;
          closed = true;
          break;
        } else {
          j++;
        }
      }
      const pos = getLineCol(sql, i);
      if (!closed) {
        unclosedIssues.push({
          id: `unclosed_str_${i}`,
          severity: 'error',
          category: 'syntax',
          code: 'UNCLOSED_STRING',
          start: i,
          end: sql.length,
          ...pos,
          message: isTr
            ? "Kapatılmamış metin sabiti — kapanış tek tırnağı (') eksik."
            : "Unclosed string literal — missing closing single quote (').",
        });
      }
      tokens.push({
        type: 'string',
        value: sql.slice(i, j),
        upper: '',
        start: i,
        end: j,
        ...pos,
      });
      i = j;
      continue;
    }

    if (ch === '"' || ch === '`' || ch === '[') {
      const closer = ch === '[' ? ']' : ch;
      let j = i + 1;
      let closed = false;
      while (j < sql.length) {
        if (sql[j] === closer) {
          j++;
          closed = true;
          break;
        }
        j++;
      }
      const pos = getLineCol(sql, i);
      if (!closed) {
        unclosedIssues.push({
          id: `unclosed_ident_${i}`,
          severity: 'error',
          category: 'syntax',
          code: 'UNCLOSED_STRING',
          start: i,
          end: sql.length,
          ...pos,
          message: isTr
            ? `Kapatılmamış tırnaklı tanımlayıcı — kapanış ${closer} eksik.`
            : `Unclosed quoted identifier — missing closing ${closer}.`,
        });
      }
      tokens.push({
        type: 'ident_quoted',
        value: sql.slice(i, j),
        upper: sql.slice(i + 1, Math.max(i + 1, j - (closed ? 1 : 0))).toUpperCase(),
        start: i,
        end: j,
        ...pos,
      });
      i = j;
      continue;
    }

    const pos = getLineCol(sql, i);

    if (ch === '(' || ch === ')') {
      tokens.push({ type: 'paren', value: ch, upper: ch, start: i, end: i + 1, ...pos });
      i++;
      continue;
    }

    if (ch === ';') {
      tokens.push({ type: 'semicolon', value: ';', upper: ';', start: i, end: i + 1, ...pos });
      i++;
      continue;
    }

    if (ch === ',' || ch === '.') {
      tokens.push({ type: 'punctuation', value: ch, upper: ch, start: i, end: i + 1, ...pos });
      i++;
      continue;
    }

    if (/[0-9]/.test(ch)) {
      let j = i + 1;
      while (j < sql.length && /[0-9.]/.test(sql[j])) j++;
      const val = sql.slice(i, j);
      tokens.push({ type: 'number', value: val, upper: val, start: i, end: j, ...pos });
      i = j;
      continue;
    }

    if (/[A-Za-z_]/.test(ch)) {
      let j = i + 1;
      while (j < sql.length && /[A-Za-z0-9_$]/.test(sql[j])) j++;
      const val = sql.slice(i, j);
      tokens.push({ type: 'word', value: val, upper: val.toUpperCase(), start: i, end: j, ...pos });
      i = j;
      continue;
    }

    const two = sql.slice(i, i + 2);
    if (['<=', '>=', '<>', '!=', '||', '::'].includes(two)) {
      tokens.push({ type: 'operator', value: two, upper: two, start: i, end: i + 2, ...pos });
      i += 2;
      continue;
    }

    tokens.push({ type: 'operator', value: ch, upper: ch, start: i, end: i + 1, ...pos });
    i++;
  }

  return { tokens, unclosedIssues };
}

function splitTokenStatements(codeTokens: PositionedToken[]): PositionedToken[][] {
  const groups: PositionedToken[][] = [];
  let current: PositionedToken[] = [];
  for (const tok of codeTokens) {
    if (tok.type === 'semicolon') {
      if (current.length > 0) {
        groups.push(current);
        current = [];
      }
    } else {
      current.push(tok);
    }
  }
  if (current.length > 0) {
    groups.push(current);
  }
  return groups;
}

function stripQuoted(val: string): string {
  if (
    (val.startsWith('"') && val.endsWith('"')) ||
    (val.startsWith('`') && val.endsWith('`')) ||
    (val.startsWith('[') && val.endsWith(']'))
  ) {
    return val.slice(1, -1);
  }
  return val;
}

function resolveScopeTables(
  stmtTokens: PositionedToken[],
  fromIdx: number,
  baseDepth: number
): { tables: { table: string; alias?: string }[] } {
  const tables: { table: string; alias?: string }[] = [];
  let depth = baseDepth;
  const stopWords = new Set([
    'WHERE', 'GROUP', 'HAVING', 'ORDER', 'LIMIT', 'OFFSET', 'UNION', 'INTERSECT', 'EXCEPT',
  ]);
  const clauseWords = new Set([
    ...stopWords,
    'JOIN', 'INNER', 'LEFT', 'RIGHT', 'FULL', 'OUTER', 'CROSS', 'NATURAL',
    'ON', 'USING', 'AS',
  ]);

  let i = fromIdx + 1;
  while (i < stmtTokens.length) {
    const t = stmtTokens[i];
    if (t.type === 'paren') {
      if (t.value === '(') depth++;
      else {
        depth--;
        if (depth < baseDepth) break;
      }
      i++;
      continue;
    }
    if (depth === baseDepth && t.type === 'word' && stopWords.has(t.upper)) {
      break;
    }
    if (depth === baseDepth) {
      const prev = stmtTokens[i - 1];
      const isAfterFromOrJoinOrComma =
        i === fromIdx + 1 ||
        (prev?.type === 'word' && prev.upper === 'JOIN') ||
        (prev?.type === 'punctuation' && prev.value === ',');

      if (isAfterFromOrJoinOrComma && (t.type === 'word' || t.type === 'ident_quoted')) {
        const tableName = stripQuoted(t.value);
        let alias: string | undefined;
        const next1 = stmtTokens[i + 1];
        const next2 = stmtTokens[i + 2];
        if (next1?.type === 'word' && next1.upper === 'AS' && next2 && (next2.type === 'word' || next2.type === 'ident_quoted')) {
          alias = stripQuoted(next2.value);
        } else if (
          next1 &&
          (next1.type === 'word' || next1.type === 'ident_quoted') &&
          !clauseWords.has(next1.upper) &&
          next1.value !== ','
        ) {
          alias = stripQuoted(next1.value);
        }
        tables.push({ table: tableName, alias });
      }
    }
    i++;
  }

  return { tables };
}

function buildSelectStarQuickFix(
  stmtTokens: PositionedToken[],
  starIdx: number,
  starDepth: number,
  datasetId: DatasetId | undefined
): SqlLintQuickFix | undefined {
  if (!datasetId) return undefined;
  const dataset = DATASETS[datasetId];
  if (!dataset) return undefined;

  const prev = stmtTokens[starIdx - 1];
  const prev2 = stmtTokens[starIdx - 2];
  const isAliasStar =
    prev?.type === 'punctuation' &&
    prev.value === '.' &&
    prev2 &&
    (prev2.type === 'word' || prev2.type === 'ident_quoted');

  let depth = 0;
  const depths: number[] = [];
  for (const tok of stmtTokens) {
    if (tok.type === 'paren') {
      if (tok.value === '(') depth++;
      else depth = Math.max(0, depth - 1);
    }
    depths.push(depth);
  }

  let fromIdx = -1;
  for (let i = starIdx + 1; i < stmtTokens.length; i++) {
    if (depths[i] < starDepth) break;
    if (depths[i] === starDepth && stmtTokens[i].type === 'word' && stmtTokens[i].upper === 'FROM') {
      fromIdx = i;
      break;
    }
  }
  if (fromIdx === -1) return undefined;

  const { tables } = resolveScopeTables(stmtTokens, fromIdx, starDepth);
  if (tables.length === 0) return undefined;

  const findSchemaTable = (name: string) =>
    dataset.tables.find((tbl) => tbl.name.toLowerCase() === name.toLowerCase());

  if (isAliasStar) {
    const refName = stripQuoted(prev2.value).toLowerCase();
    const matchEntry = tables.find(
      (entry) =>
        entry.alias?.toLowerCase() === refName || entry.table.toLowerCase() === refName
    );
    if (!matchEntry) return undefined;
    const schemaTbl = findSchemaTable(matchEntry.table);
    if (!schemaTbl) return undefined;
    const prefix = stripQuoted(prev2.value);
    const cols = schemaTbl.columns.map((c) => `${prefix}.${c.name}`).join(', ');
    return {
      label: `Expand ${prefix}.* columns`,
      labelTr: `${prefix}.* sütunlarını aç`,
      start: prev2.start,
      end: stmtTokens[starIdx].end,
      replacement: cols,
    };
  }

  if (tables.length === 1) {
    const schemaTbl = findSchemaTable(tables[0].table);
    if (!schemaTbl) return undefined;
    const cols = schemaTbl.columns.map((c) => c.name).join(', ');
    return {
      label: `Expand ${schemaTbl.name} columns`,
      labelTr: `${schemaTbl.name} sütunlarını aç`,
      start: stmtTokens[starIdx].start,
      end: stmtTokens[starIdx].end,
      replacement: cols,
    };
  }

  return undefined;
}

function lintQueryEfficiencyAndSafety(
  codeTokens: PositionedToken[],
  isTr: boolean,
  datasetId?: DatasetId
): SqlLintIssue[] {
  const issues: SqlLintIssue[] = [];
  const statements = splitTokenStatements(codeTokens);

  for (const stmtTokens of statements) {
    const depths: number[] = [];
    let curDepth = 0;
    for (const tok of stmtTokens) {
      if (tok.type === 'paren') {
        if (tok.value === '(') curDepth++;
        else curDepth = Math.max(0, curDepth - 1);
      }
      depths.push(curDepth);
    }

    const existsSelectStarts = new Set<number>();
    for (let i = 0; i < stmtTokens.length - 2; i++) {
      if (
        stmtTokens[i].type === 'word' &&
        stmtTokens[i].upper === 'EXISTS' &&
        stmtTokens[i + 1].type === 'paren' &&
        stmtTokens[i + 1].value === '(' &&
        stmtTokens[i + 2].type === 'word' &&
        stmtTokens[i + 2].upper === 'SELECT'
      ) {
        existsSelectStarts.add(i + 2);
      }
    }

    const selectBlocks = new Map<
      number,
      {
        selectTok?: PositionedToken;
        hasDistinct: boolean;
        distinctTok?: PositionedToken;
        hasJoin: boolean;
        hasOrderBy: boolean;
        limitTok?: PositionedToken;
      }
    >();

    const ensureBlock = (d: number) => {
      if (!selectBlocks.has(d)) {
        selectBlocks.set(d, {
          hasDistinct: false,
          hasJoin: false,
          hasOrderBy: false,
        });
      }
      return selectBlocks.get(d)!;
    };

    const flushBlock = (d: number) => {
      const blk = selectBlocks.get(d);
      if (!blk) return;
      if (blk.hasDistinct && blk.hasJoin && blk.distinctTok) {
        issues.push({
          id: `distinct_join_${blk.distinctTok.start}`,
          severity: 'warning',
          category: 'efficiency',
          code: 'DISTINCT_WITH_JOIN',
          start: blk.distinctTok.start,
          end: blk.distinctTok.end,
          line: blk.distinctTok.line,
          column: blk.distinctTok.column,
          message: isTr
            ? 'JOIN ile birlikte SELECT DISTINCT kullanımı çoğu zaman 1-çok birleştirme şişmesini gizler; EXISTS veya ön kümeleme tercih edin.'
            : 'SELECT DISTINCT paired with JOIN often masks a 1-to-many join fan-out; prefer EXISTS or pre-aggregation.',
        });
      }
      if (blk.limitTok && !blk.hasOrderBy && blk.selectTok) {
        issues.push({
          id: `limit_no_order_${blk.limitTok.start}`,
          severity: 'warning',
          category: 'correctness',
          code: 'LIMIT_WITHOUT_ORDER',
          start: blk.limitTok.start,
          end: blk.limitTok.end,
          line: blk.limitTok.line,
          column: blk.limitTok.column,
          message: isTr
            ? 'ORDER BY olmadan LIMIT kullanımı deterministik olmayan, keyfi satır sırası döndürür.'
            : 'LIMIT without ORDER BY returns arbitrary, non-deterministic row order.',
        });
      }
      selectBlocks.delete(d);
    };

    let activeSelectForExistsDepth: number | null = null;
    let inFromClauseDepth: number | null = null;
    let inWhereClauseDepth: number | null = null;

    for (let i = 0; i < stmtTokens.length; i++) {
      const tok = stmtTokens[i];
      const d = depths[i];
      const prev = stmtTokens[i - 1];
      const prev2 = stmtTokens[i - 2];
      const next = stmtTokens[i + 1];

      if (tok.type === 'paren' && tok.value === ')') {
        flushBlock(d + 1);
        if (activeSelectForExistsDepth === d + 1) activeSelectForExistsDepth = null;
        if (inFromClauseDepth !== null && d < inFromClauseDepth) inFromClauseDepth = null;
        if (inWhereClauseDepth !== null && d < inWhereClauseDepth) inWhereClauseDepth = null;
      }

      if (tok.type === 'word') {
        if (tok.upper === 'SELECT') {
          flushBlock(d);
          const blk = ensureBlock(d);
          blk.selectTok = tok;
          if (existsSelectStarts.has(i)) {
            activeSelectForExistsDepth = d;
          } else if (activeSelectForExistsDepth === d) {
            activeSelectForExistsDepth = null;
          }
          if (next?.type === 'word' && next.upper === 'DISTINCT') {
            blk.hasDistinct = true;
            blk.distinctTok = next;
          }
          if (inFromClauseDepth === d) inFromClauseDepth = null;
          if (inWhereClauseDepth === d) inWhereClauseDepth = null;
        } else if (tok.upper === 'FROM') {
          inFromClauseDepth = d;
          if (inWhereClauseDepth === d) inWhereClauseDepth = null;
        } else if (tok.upper === 'WHERE') {
          inWhereClauseDepth = d;
          if (inFromClauseDepth === d) inFromClauseDepth = null;
        } else if (['GROUP', 'HAVING', 'ORDER', 'LIMIT', 'UNION', 'INTERSECT', 'EXCEPT'].includes(tok.upper)) {
          if (inFromClauseDepth === d) inFromClauseDepth = null;
          if (inWhereClauseDepth === d) inWhereClauseDepth = null;

          const blk = selectBlocks.get(d);
          if (blk) {
            if (tok.upper === 'ORDER' && next?.type === 'word' && next.upper === 'BY') {
              blk.hasOrderBy = true;
            }
            if (tok.upper === 'LIMIT') {
              blk.limitTok = tok;
            }
          }
        } else if (tok.upper === 'JOIN') {
          if (inFromClauseDepth === d) inFromClauseDepth = null;
          const blk = selectBlocks.get(d);
          if (blk) blk.hasJoin = true;
        }
      }

      if (tok.type === 'operator' && tok.value === '*') {
        const isInsideCount = prev?.value === '(' && prev2?.upper === 'COUNT';
        const isAfterWildcardAnchor =
          (prev?.type === 'word' && ['SELECT', 'DISTINCT', 'ALL'].includes(prev.upper)) ||
          (prev?.type === 'punctuation' && (prev.value === ',' || prev.value === '.'));
        const isInsideExistsStar = activeSelectForExistsDepth === d;

        if (!isInsideCount && isAfterWildcardAnchor && !isInsideExistsStar) {
          const isAliasWildcard = prev?.value === '.' && prev2;
          const spanStart = isAliasWildcard ? prev2.start : tok.start;
          const quickFix = buildSelectStarQuickFix(stmtTokens, i, d, datasetId);
          issues.push({
            id: `select_star_${spanStart}`,
            severity: 'warning',
            category: 'efficiency',
            code: 'SELECT_STAR',
            start: spanStart,
            end: tok.end,
            line: isAliasWildcard ? prev2.line : tok.line,
            column: isAliasWildcard ? prev2.column : tok.column,
            message: isTr
              ? 'SELECT * gereksiz sütunları okur ve kapsayıcı indeks kullanımını engeller. Sadece gerekli sütunları açıkça seçin.'
              : 'SELECT * fetches unnecessary columns and prevents covering index scans. Project only the required columns.',
            quickFix,
          });
        }
      }

      if (tok.type === 'word' && tok.upper === 'JOIN') {
        const isCrossOrNatural =
          (prev?.type === 'word' && (prev.upper === 'CROSS' || prev.upper === 'NATURAL')) ||
          (prev2?.type === 'word' && prev2.upper === 'NATURAL');

        if (!isCrossOrNatural) {
          let hasCondition = false;
          let targetEnd = tok.end;
          if (next && (next.type === 'word' || next.type === 'ident_quoted')) {
            targetEnd = next.end;
          }
          for (let j = i + 1; j < stmtTokens.length; j++) {
            const look = stmtTokens[j];
            if (depths[j] < d) break;
            if (depths[j] > d) continue;
            if (
              look.type === 'word' &&
              ['JOIN', 'INNER', 'LEFT', 'RIGHT', 'FULL', 'CROSS', 'NATURAL', 'WHERE', 'GROUP', 'HAVING', 'ORDER', 'LIMIT', 'OFFSET', 'UNION', 'INTERSECT', 'EXCEPT'].includes(look.upper)
            ) {
              break;
            }
            if (look.type === 'word' && (look.upper === 'ON' || look.upper === 'USING')) {
              hasCondition = true;
              break;
            }
          }
          if (!hasCondition) {
            issues.push({
              id: `missing_join_on_${tok.start}`,
              severity: 'warning',
              category: 'efficiency',
              code: 'MISSING_JOIN_CONDITION',
              start: tok.start,
              end: targetEnd,
              line: tok.line,
              column: tok.column,
              message: isTr
                ? 'JOIN ifadesinde ON veya USING koşulu eksik; bu durum kartezyen çarpım (cross-join) üretir.'
                : 'JOIN is missing an ON or USING condition, creating an unintended Cartesian product.',
            });
          }
        }
      }

      if (
        inFromClauseDepth === d &&
        tok.type === 'punctuation' &&
        tok.value === ',' &&
        next &&
        (next.type === 'word' || next.type === 'ident_quoted')
      ) {
        issues.push({
          id: `implicit_cross_join_${tok.start}`,
          severity: 'warning',
          category: 'efficiency',
          code: 'IMPLICIT_CROSS_JOIN',
          start: tok.start,
          end: next.end,
          line: tok.line,
          column: tok.column,
          message: isTr
            ? 'FROM içinde virgülle örtülü birleştirme tespit edildi. Açık INNER JOIN ... ON veya CROSS JOIN sözdizimi kullanın.'
            : 'Implicit comma-separated join in FROM. Prefer explicit INNER JOIN ... ON or CROSS JOIN syntax.',
        });
      }

      if (
        inWhereClauseDepth === d &&
        tok.type === 'word' &&
        NON_SARGABLE_FUNCTIONS.has(tok.upper) &&
        next?.type === 'paren' &&
        next.value === '('
      ) {
        const callDepth = depths[i + 1];
        let closeIdx = -1;
        let hasIdentArg = false;
        for (let j = i + 2; j < stmtTokens.length; j++) {
          if (
            stmtTokens[j].type === 'word' &&
            !['AS', 'INTEGER', 'TEXT', 'REAL', 'NUMERIC', 'DATE', 'NULL'].includes(stmtTokens[j].upper)
          ) {
            hasIdentArg = true;
          }
          if (stmtTokens[j].type === 'paren' && stmtTokens[j].value === ')' && depths[j] === callDepth - 1) {
            closeIdx = j;
            break;
          }
        }
        if (closeIdx !== -1 && hasIdentArg) {
          const afterClose = stmtTokens[closeIdx + 1];
          const isCompared =
            (afterClose?.type === 'operator' && COMPARISON_OPERATORS.has(afterClose.value)) ||
            (afterClose?.type === 'word' && ['LIKE', 'ILIKE', 'BETWEEN', 'IN', 'NOT'].includes(afterClose.upper));
          if (isCompared) {
            issues.push({
              id: `non_sargable_${tok.start}`,
              severity: 'warning',
              category: 'efficiency',
              code: 'NON_SARGABLE_WHERE',
              start: tok.start,
              end: stmtTokens[closeIdx].end,
              line: tok.line,
              column: tok.column,
              message: isTr
                ? `WHERE koşulunda sütunu ${tok.upper}(...) fonksiyonu içine almak B-Tree indeks kullanımını engeller (SARGable değil).`
                : `Wrapping a column in ${tok.upper}(...) inside WHERE disables B-Tree index seeks (non-SARGable predicate).`,
            });
          }
        }
      }

      if (
        tok.type === 'word' &&
        (tok.upper === 'LIKE' || tok.upper === 'ILIKE') &&
        next?.type === 'string' &&
        (next.value.startsWith("'%") || next.value.startsWith("'_"))
      ) {
        issues.push({
          id: `leading_wildcard_${next.start}`,
          severity: 'warning',
          category: 'efficiency',
          code: 'LEADING_WILDCARD_LIKE',
          start: tok.start,
          end: next.end,
          line: tok.line,
          column: tok.column,
          message: isTr
            ? 'Başında joker karakter bulunan LIKE (% veya _) B-Tree indeks aramasını engeller ve tam tablo taramasına zorlar.'
            : 'Leading wildcard in LIKE (% or _) prevents B-Tree index usage and forces a full scan.',
        });
      }

      if (
        tok.type === 'word' &&
        tok.upper === 'NOT' &&
        next?.type === 'word' &&
        next.upper === 'IN' &&
        stmtTokens[i + 2]?.type === 'paren' &&
        stmtTokens[i + 2].value === '(' &&
        stmtTokens[i + 3]?.type === 'word' &&
        (stmtTokens[i + 3].upper === 'SELECT' || stmtTokens[i + 3].upper === 'WITH')
      ) {
        issues.push({
          id: `not_in_null_trap_${tok.start}`,
          severity: 'warning',
          category: 'correctness',
          code: 'NOT_IN_NULL_TRAP',
          start: tok.start,
          end: next.end,
          line: tok.line,
          column: tok.column,
          message: isTr
            ? 'NOT IN (SELECT ...) alt sorgu tek bir NULL döndürürse 0 satır üretir. Güvenlik için NOT EXISTS (...) kullanın.'
            : 'NOT IN (SELECT ...) returns 0 rows if the subquery emits any NULL. Prefer NOT EXISTS (...) for safety.',
        });
      }

      if (
        tok.type === 'word' &&
        tok.upper === 'UNION' &&
        !(next?.type === 'word' && next.upper === 'ALL')
      ) {
        issues.push({
          id: `plain_union_${tok.start}`,
          severity: 'warning',
          category: 'efficiency',
          code: 'PLAIN_UNION',
          start: tok.start,
          end: tok.end,
          line: tok.line,
          column: tok.column,
          message: isTr
            ? 'UNION tekilleştirme için fazladan sıralama/karma geçişi yapar. Tekrarlar sorun değilse UNION ALL kullanın.'
            : 'UNION triggers an extra sort/distinct pass to deduplicate rows. Use UNION ALL if duplicates cannot occur.',
        });
      }
    }

    for (const d of Array.from(selectBlocks.keys()).sort((a, b) => b - a)) {
      flushBlock(d);
    }
  }

  return issues;
}

export function lintSqlSync(
  sql: string,
  _dialect: SqlDialectId = 'sqlite',
  locale: Locale = 'en',
  datasetId?: DatasetId
): SqlLintIssue[] {
  if (!sql.trim()) return [];
  const isTr = locale === 'tr';

  const { tokens, unclosedIssues } = scanSqlTokens(sql, locale);
  const issues: SqlLintIssue[] = [...unclosedIssues];
  const codeTokens = tokens.filter((t) => t.type !== 'comment');

  if (codeTokens.length === 0) return issues;

  const parenStack: PositionedToken[] = [];
  for (const tok of codeTokens) {
    if (tok.type === 'paren' && tok.value === '(') {
      parenStack.push(tok);
    } else if (tok.type === 'paren' && tok.value === ')') {
      if (parenStack.length === 0) {
        issues.push({
          id: `unmatched_close_${tok.start}`,
          severity: 'error',
          category: 'syntax',
          code: 'UNMATCHED_PAREN',
          start: tok.start,
          end: tok.end,
          line: tok.line,
          column: tok.column,
          message: isTr
            ? "Eşleşen '(' olmadan beklenmeyen kapanış parantezi ')'."
            : "Unexpected closing parenthesis ')' with no matching '('.",
        });
      } else {
        parenStack.pop();
      }
    }
  }
  for (const open of parenStack) {
    issues.push({
      id: `unmatched_open_${open.start}`,
      severity: 'error',
      category: 'syntax',
      code: 'UNMATCHED_PAREN',
      start: open.start,
      end: open.end,
      line: open.line,
      column: open.column,
      message: isTr
        ? "Kapatılmamış açılış parantezi '(' — eşleşen ')' eksik."
        : "Unclosed opening parenthesis '(' — missing matching ')'.",
    });
  }

  const caseStack: PositionedToken[] = [];
  for (const tok of codeTokens) {
    if (tok.type === 'semicolon') {
      for (const c of caseStack) {
        issues.push({
          id: `case_no_end_${c.start}`,
          severity: 'error',
          category: 'syntax',
          code: 'CASE_MISMATCH',
          start: c.start,
          end: c.end,
          line: c.line,
          column: c.column,
          message: isTr
            ? 'CASE ifadesinde kapanış END anahtar kelimesi eksik.'
            : 'CASE expression is missing a closing END keyword.',
        });
      }
      caseStack.length = 0;
      continue;
    }
    if (tok.type === 'word' && tok.upper === 'CASE') {
      caseStack.push(tok);
    } else if (tok.type === 'word' && tok.upper === 'END') {
      if (caseStack.length === 0) {
        issues.push({
          id: `end_no_case_${tok.start}`,
          severity: 'error',
          category: 'syntax',
          code: 'CASE_MISMATCH',
          start: tok.start,
          end: tok.end,
          line: tok.line,
          column: tok.column,
          message: isTr
            ? 'Eşleşen CASE olmadan beklenmeyen END anahtar kelimesi.'
            : 'Unexpected END keyword without a matching CASE.',
        });
      } else {
        caseStack.pop();
      }
    }
  }
  for (const c of caseStack) {
    issues.push({
      id: `case_no_end_${c.start}`,
      severity: 'error',
      category: 'syntax',
      code: 'CASE_MISMATCH',
      start: c.start,
      end: c.end,
      line: c.line,
      column: c.column,
      message: isTr
        ? 'CASE ifadesinde kapanış END anahtar kelimesi eksik.'
        : 'CASE expression is missing a closing END keyword.',
    });
  }

  let parenDepth = 0;
  let seenStatementStart = false;

  for (let i = 0; i < codeTokens.length; i++) {
    const tok = codeTokens[i];
    const prev = codeTokens[i - 1];
    const next = codeTokens[i + 1];

    if (tok.type === 'paren') {
      parenDepth += tok.value === '(' ? 1 : Math.max(-parenDepth, -1);
      continue;
    }

    if (tok.type === 'semicolon') {
      parenDepth = 0;
      seenStatementStart = false;
      continue;
    }

    if (tok.type === 'word' && KEYWORD_TYPOS[tok.upper]) {
      issues.push({
        id: `typo_${tok.start}`,
        severity: 'error',
        category: 'syntax',
        code: 'SYNTAX_ERROR',
        start: tok.start,
        end: tok.end,
        line: tok.line,
        column: tok.column,
        message: isTr
          ? `Olası yazım hatası "${tok.value}" — ${KEYWORD_TYPOS[tok.upper]} mı demek istediniz?`
          : `Possible misspelled SQL keyword "${tok.value}" — did you mean ${KEYWORD_TYPOS[tok.upper]}?`,
      });
    }

    if (
      tok.type === 'operator' &&
      (tok.value === '=' || tok.value === '!=' || tok.value === '<>') &&
      next?.type === 'word' &&
      next.upper === 'NULL'
    ) {
      const replacement = tok.value === '=' ? 'IS NULL' : 'IS NOT NULL';
      issues.push({
        id: `null_cmp_${tok.start}`,
        severity: 'error',
        category: 'correctness',
        code: 'NULL_COMPARISON',
        start: tok.start,
        end: next.end,
        line: tok.line,
        column: tok.column,
        message: isTr
          ? `"${tok.value} NULL" karşılaştırması UNKNOWN döndürür. Bunun yerine ${replacement} kullanın.`
          : `Comparing with "${tok.value} NULL" yields UNKNOWN. Use ${replacement} instead.`,
        quickFix: {
          label: `Use ${replacement}`,
          labelTr: `${replacement} kullan`,
          start: tok.start,
          end: next.end,
          replacement,
        },
      });
    }

    if (
      tok.type === 'word' &&
      prev?.type === 'word' &&
      prev.upper === 'AS' &&
      RESERVED_KEYWORDS.has(tok.upper) &&
      tok.upper !== 'NULL'
    ) {
      issues.push({
        id: `reserved_as_${tok.start}`,
        severity: 'error',
        category: 'syntax',
        code: 'RESERVED_KEYWORD_MISUSE',
        start: tok.start,
        end: tok.end,
        line: tok.line,
        column: tok.column,
        message: isTr
          ? `Ayrılmış SQL anahtar kelimesi "${tok.value}", AS sonrasında tırnaksız takma ad olarak kullanılamaz.`
          : `Reserved SQL keyword "${tok.value}" cannot be used as an unquoted alias after AS.`,
      });
    }

    if (
      tok.type === 'word' &&
      prev?.type === 'word' &&
      codeTokens[i - 2]?.type === 'word' &&
      (codeTokens[i - 2].upper === 'FROM' || codeTokens[i - 2].upper === 'JOIN') &&
      RESERVED_KEYWORDS.has(tok.upper) &&
      ![
        'AS', 'ON', 'USING', 'WHERE', 'GROUP', 'ORDER', 'HAVING', 'LIMIT', 'OFFSET',
        'JOIN', 'INNER', 'LEFT', 'RIGHT', 'FULL', 'OUTER', 'CROSS', 'NATURAL',
        'UNION', 'INTERSECT', 'EXCEPT', 'SET',
      ].includes(tok.upper)
    ) {
      issues.push({
        id: `reserved_alias_${tok.start}`,
        severity: 'error',
        category: 'syntax',
        code: 'RESERVED_KEYWORD_MISUSE',
        start: tok.start,
        end: tok.end,
        line: tok.line,
        column: tok.column,
        message: isTr
          ? `Ayrılmış SQL anahtar kelimesi "${tok.value}" tırnaksız tablo takma adı olarak yanlış kullanılmış.`
          : `Reserved SQL keyword "${tok.value}" misused as an unquoted table alias.`,
      });
    }

    if (parenDepth === 0 && tok.type === 'word' && STATEMENT_STARTERS.has(tok.upper)) {
      const isAllowedFollow =
        (tok.upper === 'SELECT' &&
          prev &&
          (prev.upper === 'UNION' ||
            prev.upper === 'ALL' ||
            prev.upper === 'INTERSECT' ||
            prev.upper === 'EXCEPT' ||
            prev.upper === 'AS' ||
            prev.value === ')')) ||
        (tok.upper === 'DESC' &&
          prev &&
          (prev.type === 'word' || prev.type === 'ident_quoted' || prev.type === 'number' || prev.value === ')')) ||
        (tok.upper === 'WITH' && prev?.upper === 'IGNORE') ||
        (tok.upper === 'DELETE' && prev?.upper === 'ON') ||
        (tok.upper === 'UPDATE' && prev?.upper === 'ON');

      if (seenStatementStart && !isAllowedFollow && prev?.type !== 'semicolon') {
        issues.push({
          id: `missing_semi_between_${tok.start}`,
          severity: 'error',
          category: 'syntax',
          code: 'MISSING_SEMICOLON',
          start: tok.start,
          end: tok.end,
          line: tok.line,
          column: tok.column,
          message: isTr
            ? `Yeni ${tok.upper} ifadesine başlamadan önce noktalı virgül ';' eksik.`
            : `Missing semicolon ';' before starting new ${tok.upper} statement.`,
        });
      }
      seenStatementStart = true;
    }
  }

  issues.push(...lintQueryEfficiencyAndSafety(codeTokens, isTr, datasetId));

  const lastCodeTok = codeTokens[codeTokens.length - 1];
  if (lastCodeTok && lastCodeTok.type !== 'semicolon') {
    issues.push({
      id: `missing_trailing_semi_${lastCodeTok.start}`,
      severity: 'warning',
      category: 'syntax',
      code: 'MISSING_SEMICOLON',
      start: lastCodeTok.start,
      end: lastCodeTok.end,
      line: lastCodeTok.line,
      column: lastCodeTok.column,
      message: isTr
        ? "SQL ifadesinin sonunda noktalı virgül ';' eksik."
        : "Missing trailing semicolon ';' at the end of the SQL statement.",
    });
  }

  issues.sort((a, b) => {
    if (a.severity !== b.severity) return a.severity === 'error' ? -1 : 1;
    return a.start - b.start;
  });

  return issues;
}
