export type SqlTokenKind =
  | 'comment'
  | 'string'
  | 'number'
  | 'keyword'
  | 'function'
  | 'type'
  | 'operator'
  | 'punctuation'
  | 'identifier'
  | 'whitespace';

export interface SqlToken {
  kind: SqlTokenKind;
  text: string;
}

const SQL_KEYWORDS = new Set([
  'SELECT', 'DISTINCT', 'ALL', 'AS', 'FROM', 'WHERE', 'AND', 'OR', 'NOT', 'IN', 'IS', 'NULL',
  'LIKE', 'ILIKE', 'GLOB', 'SIMILAR', 'BETWEEN', 'EXISTS', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END',
  'JOIN', 'INNER', 'LEFT', 'RIGHT', 'FULL', 'OUTER', 'CROSS', 'NATURAL', 'ON', 'USING',
  'GROUP', 'BY', 'HAVING', 'ORDER', 'ASC', 'DESC', 'NULLS', 'FIRST', 'LAST',
  'LIMIT', 'OFFSET', 'TOP', 'FETCH', 'NEXT', 'ROWS', 'ONLY', 'WITHIN',
  'WITH', 'RECURSIVE', 'UNION', 'INTERSECT', 'EXCEPT',
  'OVER', 'PARTITION', 'RANGE', 'UNBOUNDED', 'PRECEDING', 'FOLLOWING', 'CURRENT', 'ROW',
  'CREATE', 'TABLE', 'INDEX', 'UNIQUE', 'VIEW', 'TRIGGER', 'IF', 'ALTER', 'ADD', 'COLUMN', 'DROP',
  'PRIMARY', 'KEY', 'FOREIGN', 'REFERENCES', 'DEFAULT', 'CHECK', 'CONSTRAINT', 'AUTOINCREMENT', 'AUTO_INCREMENT', 'IDENTITY', 'GENERATED', 'ALWAYS',
  'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'TRUNCATE', 'RETURNING', 'MERGE',
  'BEGIN', 'TRANSACTION', 'COMMIT', 'ROLLBACK', 'SAVEPOINT',
  'GRANT', 'REVOKE', 'TO', 'PUBLIC', 'EXPLAIN', 'QUERY', 'PLAN', 'ANALYZE',
  'TRUE', 'FALSE', 'PRAGMA', 'SHOW', 'TABLES', 'DESCRIBE', 'DUAL',
]);

const SQL_FUNCTIONS = new Set([
  'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'ROUND', 'ABS', 'CEIL', 'FLOOR', 'TRUNC',
  'COALESCE', 'NULLIF', 'IFNULL', 'ISNULL', 'NVL', 'NVL2', 'CAST', 'CONVERT', 'TYPEOF',
  'SUBSTR', 'SUBSTRING', 'LENGTH', 'CHAR_LENGTH', 'LEN', 'LOWER', 'UPPER', 'TRIM', 'CONCAT', 'LEFT', 'RIGHT', 'SPLIT_PART',
  'GROUP_CONCAT', 'STRING_AGG', 'LISTAGG',
  'DATE', 'TIME', 'DATETIME', 'STRFTIME', 'DATE_TRUNC', 'DATETRUNC', 'DATE_FORMAT', 'DATEADD', 'DATEDIFF', 'EOMONTH', 'EXTRACT', 'TO_CHAR',
  'NOW', 'GETDATE', 'SYSDATE', 'SYSTIMESTAMP', 'SYSDATETIME', 'CURDATE', 'CURRENT_TIMESTAMP', 'CURRENT_DATE', 'YEAR', 'MONTH', 'DAY',
  'ROW_NUMBER', 'RANK', 'DENSE_RANK', 'LAG', 'LEAD', 'NTILE', 'FIRST_VALUE', 'LAST_VALUE',
  'JSON_EXTRACT', 'JSON_VALUE',
]);

const SQL_TYPES = new Set([
  'INTEGER', 'INT', 'BIGINT', 'SMALLINT', 'TINYINT', 'SERIAL', 'BIGSERIAL', 'NUMBER',
  'TEXT', 'VARCHAR', 'VARCHAR2', 'NVARCHAR', 'NVARCHAR2', 'CHAR', 'NCHAR', 'CLOB',
  'REAL', 'FLOAT', 'DOUBLE', 'NUMERIC', 'DECIMAL', 'MONEY',
  'BOOLEAN', 'BOOL', 'BIT',
  'DATE', 'DATETIME', 'DATETIME2', 'TIMESTAMP', 'TIMESTAMPTZ',
  'JSON', 'JSONB', 'UUID', 'UNIQUEIDENTIFIER', 'BLOB', 'BYTEA',
]);

/**
 * Tokenizes SQL without altering or dropping any character so concatenating
 * all token.text values always reproduces the exact input string.
 */
export function tokenizeSqlHighlight(sql: string): SqlToken[] {
  const tokens: SqlToken[] = [];
  let i = 0;

  while (i < sql.length) {
    const ch = sql[i];

    // Whitespace
    if (/\s/.test(ch)) {
      let j = i + 1;
      while (j < sql.length && /\s/.test(sql[j])) j++;
      tokens.push({ kind: 'whitespace', text: sql.slice(i, j) });
      i = j;
      continue;
    }

    // Line comment --
    if (ch === '-' && sql[i + 1] === '-') {
      let j = i + 2;
      while (j < sql.length && sql[j] !== '\n') j++;
      tokens.push({ kind: 'comment', text: sql.slice(i, j) });
      i = j;
      continue;
    }

    // Block comment /* ... */
    if (ch === '/' && sql[i + 1] === '*') {
      let j = i + 2;
      while (j < sql.length && !(sql[j] === '*' && sql[j + 1] === '/')) j++;
      j = Math.min(sql.length, j + 2);
      tokens.push({ kind: 'comment', text: sql.slice(i, j) });
      i = j;
      continue;
    }

    // Single-quoted strings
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
      tokens.push({ kind: 'string', text: sql.slice(i, j) });
      i = j;
      continue;
    }

    // Quoted identifiers ("...", `...`, [...])
    if (ch === '"' || ch === '`' || ch === '[') {
      const closer = ch === '[' ? ']' : ch;
      let j = i + 1;
      while (j < sql.length && sql[j] !== closer) j++;
      if (j < sql.length) j++;
      tokens.push({ kind: 'identifier', text: sql.slice(i, j) });
      i = j;
      continue;
    }

    // Numbers
    if (/[0-9]/.test(ch)) {
      let j = i + 1;
      while (j < sql.length && /[0-9.]/.test(sql[j])) j++;
      tokens.push({ kind: 'number', text: sql.slice(i, j) });
      i = j;
      continue;
    }

    // Words
    if (/[A-Za-z_]/.test(ch)) {
      let j = i + 1;
      while (j < sql.length && /[A-Za-z0-9_$]/.test(sql[j])) j++;
      const word = sql.slice(i, j);
      const upper = word.toUpperCase();

      // Check if followed by '(' to classify function calls accurately
      let k = j;
      while (k < sql.length && (sql[k] === ' ' || sql[k] === '\t')) k++;
      const followedByParen = sql[k] === '(';

      let kind: SqlTokenKind = 'identifier';
      if (SQL_FUNCTIONS.has(upper) && (followedByParen || upper === 'CURRENT_TIMESTAMP' || upper === 'CURRENT_DATE')) {
        kind = 'function';
      } else if (SQL_TYPES.has(upper)) {
        kind = 'type';
      } else if (SQL_KEYWORDS.has(upper)) {
        kind = 'keyword';
      } else if (followedByParen) {
        kind = 'function';
      }

      tokens.push({ kind, text: word });
      i = j;
      continue;
    }

    // Punctuation
    if ('(),.;'.includes(ch)) {
      tokens.push({ kind: 'punctuation', text: ch });
      i++;
      continue;
    }

    // Operators
    const twoChar = sql.slice(i, i + 2);
    if (['<=', '>=', '<>', '!=', '||', '::'].includes(twoChar)) {
      tokens.push({ kind: 'operator', text: twoChar });
      i += 2;
      continue;
    }

    tokens.push({ kind: 'operator', text: ch });
    i++;
  }

  return tokens;
}

export const SQL_TOKEN_CLASSES: Record<SqlTokenKind, string> = {
  comment: 'text-slate-400 dark:text-slate-500 italic',
  string: 'text-emerald-700 dark:text-emerald-400',
  number: 'text-amber-700 dark:text-amber-400',
  keyword: 'text-sky-700 dark:text-sky-400 font-semibold',
  function: 'text-violet-700 dark:text-violet-400',
  type: 'text-teal-700 dark:text-teal-300 font-medium',
  operator: 'text-rose-600 dark:text-rose-400',
  punctuation: 'text-slate-500 dark:text-slate-400',
  identifier: 'text-slate-900 dark:text-slate-100',
  whitespace: '',
};
