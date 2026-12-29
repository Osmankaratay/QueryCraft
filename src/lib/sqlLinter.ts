import type { SqlDialectId } from '../data/sqlTypes';
import type { Locale } from '../i18n/types';
import type { DatasetId } from '../types';
import { compileSqlCheck } from './sqlEngine';
import { getLineCol, lintSqlSync, type SqlLintIssue } from './sqlLintSync';

export { lintSqlSync, type SqlLintCategory, type SqlLintIssue, type SqlLintQuickFix } from './sqlLintSync';

function locateErrorTokenSpan(
  sql: string,
  errorMsg: string
): { start: number; end: number } {
  const nearMatch = errorMsg.match(/near\s+"([^"]+)"\s*:\s*syntax error/i);
  if (nearMatch && nearMatch[1]) {
    const tokenText = nearMatch[1];
    const idx = sql.toLowerCase().lastIndexOf(tokenText.toLowerCase());
    if (idx !== -1) {
      return { start: idx, end: idx + tokenText.length };
    }
  }

  const missingMatch = errorMsg.match(/no such (?:table|column):\s*([^\s;]+)/i);
  if (missingMatch && missingMatch[1]) {
    const raw = missingMatch[1];
    const clean = raw.includes('.') ? raw.split('.').pop()! : raw;
    const regex = new RegExp(`\\b${clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    const m = regex.exec(sql);
    if (m) {
      return { start: m.index, end: m.index + m[0].length };
    }
  }

  const trimmedEnd = sql.trimEnd().length;
  const start = Math.max(0, trimmedEnd - 1);
  return { start, end: Math.max(start + 1, trimmedEnd) };
}

export async function lintSqlWithEngine(
  sql: string,
  datasetId: DatasetId,
  dialect: SqlDialectId = 'sqlite',
  locale: Locale = 'en'
): Promise<SqlLintIssue[]> {
  const syncIssues = lintSqlSync(sql, dialect, locale, datasetId);
  if (!sql.trim()) return syncIssues;

  const hasLexicalFatal = syncIssues.some(
    (iss) =>
      iss.code === 'UNCLOSED_STRING' ||
      iss.code === 'UNCLOSED_COMMENT' ||
      iss.code === 'UNMATCHED_PAREN'
  );
  if (hasLexicalFatal) return syncIssues;

  const check = await compileSqlCheck(datasetId, sql, dialect);
  if (!check.error) return syncIssues;

  const span = locateErrorTokenSpan(sql, check.error);
  const pos = getLineCol(sql, span.start);

  const alreadyCovered = syncIssues.some(
    (iss) => iss.severity === 'error' && iss.start === span.start && iss.end === span.end
  );
  if (alreadyCovered) return syncIssues;

  return [
    {
      id: `engine_${span.start}_${span.end}`,
      severity: 'error',
      category: 'syntax',
      code: 'SYNTAX_ERROR',
      start: span.start,
      end: span.end,
      line: pos.line,
      column: pos.column,
      message: check.error,
    },
    ...syncIssues,
  ];
}
