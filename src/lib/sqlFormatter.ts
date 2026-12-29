// Deterministic SQL formatter using lexical tokenization + clause/nesting rules.
// Preserves string literals, comments, and quoted identifiers intact.

interface LexToken {
  type: 'whitespace' | 'comment' | 'string' | 'ident_quoted' | 'word' | 'number' | 'paren' | 'comma' | 'semicolon' | 'operator';
  value: string;
}

const MAJOR_CLAUSES = new Set([
  'SELECT',
  'FROM',
  'WHERE',
  'GROUP BY',
  'HAVING',
  'ORDER BY',
  'LIMIT',
  'OFFSET',
  'WITH',
  'UNION',
  'UNION ALL',
  'INTERSECT',
  'EXCEPT',
  'INNER JOIN',
  'LEFT JOIN',
  'LEFT OUTER JOIN',
  'RIGHT JOIN',
  'RIGHT OUTER JOIN',
  'FULL JOIN',
  'FULL OUTER JOIN',
  'CROSS JOIN',
  'JOIN',
  'VALUES',
  'SET',
  'INSERT INTO',
  'UPDATE',
  'DELETE FROM',
  'CREATE TABLE',
  'CREATE INDEX',
  'CREATE UNIQUE INDEX',
  'ALTER TABLE',
  'DROP TABLE',
  'BEGIN',
  'COMMIT',
  'ROLLBACK',
  'GRANT',
  'REVOKE',
]);

const SUB_CLAUSES = new Set(['AND', 'OR', 'ON']);

const UPPERCASE_WORDS = new Set([
  'SELECT', 'DISTINCT', 'ALL', 'AS', 'FROM', 'WHERE', 'AND', 'OR', 'NOT', 'IN', 'IS', 'NULL',
  'LIKE', 'ILIKE', 'GLOB', 'BETWEEN', 'EXISTS', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END',
  'JOIN', 'INNER', 'LEFT', 'RIGHT', 'FULL', 'OUTER', 'CROSS', 'ON', 'USING',
  'GROUP', 'BY', 'HAVING', 'ORDER', 'ASC', 'DESC', 'NULLS', 'FIRST', 'LAST',
  'LIMIT', 'OFFSET', 'TOP', 'FETCH', 'NEXT', 'ROWS', 'ONLY', 'WITHIN', 'DUAL',
  'WITH', 'RECURSIVE', 'UNION', 'INTERSECT', 'EXCEPT',
  'OVER', 'PARTITION', 'RANGE', 'UNBOUNDED', 'PRECEDING', 'FOLLOWING', 'CURRENT', 'ROW',
  'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'ROUND', 'COALESCE', 'NULLIF', 'IFNULL', 'ISNULL', 'NVL', 'NVL2', 'CAST', 'TYPEOF',
  'SUBSTR', 'SUBSTRING', 'LENGTH', 'LEN', 'CHAR_LENGTH', 'LOWER', 'UPPER', 'TRIM', 'CONCAT', 'GROUP_CONCAT', 'STRING_AGG', 'LISTAGG',
  'DATE_TRUNC', 'DATETRUNC', 'DATE_FORMAT', 'TO_CHAR', 'STRFTIME', 'DATEADD', 'DATEDIFF', 'EOMONTH', 'GETDATE', 'NOW', 'SYSDATE',
  'ROW_NUMBER', 'RANK', 'DENSE_RANK', 'LAG', 'LEAD', 'NTILE', 'FIRST_VALUE', 'LAST_VALUE',
  'CREATE', 'TABLE', 'INDEX', 'UNIQUE', 'IF', 'ALTER', 'ADD', 'COLUMN', 'DROP',
  'PRIMARY', 'KEY', 'FOREIGN', 'REFERENCES', 'DEFAULT', 'CHECK', 'CONSTRAINT', 'AUTOINCREMENT', 'AUTO_INCREMENT', 'IDENTITY',
  'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE',
  'BEGIN', 'TRANSACTION', 'COMMIT', 'ROLLBACK', 'SAVEPOINT',
  'GRANT', 'REVOKE', 'TO', 'PUBLIC', 'SHOW', 'TABLES', 'DESCRIBE',
  'INTEGER', 'INT', 'BIGINT', 'SMALLINT', 'TINYINT', 'NUMBER', 'TEXT', 'VARCHAR', 'VARCHAR2', 'NVARCHAR', 'CHAR',
  'REAL', 'FLOAT', 'DOUBLE', 'NUMERIC', 'DECIMAL', 'BOOLEAN', 'BOOL', 'BIT',
  'DATE', 'DATETIME', 'DATETIME2', 'TIMESTAMP', 'TIMESTAMPTZ', 'JSON', 'JSONB', 'UUID', 'SERIAL', 'BLOB',
  'TRUE', 'FALSE',
]);

function tokenizeSqlForFormat(sql: string): LexToken[] {
  const tokens: LexToken[] = [];
  let i = 0;

  while (i < sql.length) {
    const ch = sql[i];

    // Whitespace
    if (/\s/.test(ch)) {
      let j = i + 1;
      while (j < sql.length && /\s/.test(sql[j])) j++;
      tokens.push({ type: 'whitespace', value: sql.slice(i, j) });
      i = j;
      continue;
    }

    // Line comment --
    if (ch === '-' && sql[i + 1] === '-') {
      let j = i + 2;
      while (j < sql.length && sql[j] !== '\n') j++;
      tokens.push({ type: 'comment', value: sql.slice(i, j) });
      i = j;
      continue;
    }

    // Block comment /* ... */
    if (ch === '/' && sql[i + 1] === '*') {
      let j = i + 2;
      while (j < sql.length && !(sql[j] === '*' && sql[j + 1] === '/')) j++;
      j = Math.min(sql.length, j + 2);
      tokens.push({ type: 'comment', value: sql.slice(i, j) });
      i = j;
      continue;
    }

    // Single-quoted string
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
      tokens.push({ type: 'string', value: sql.slice(i, j) });
      i = j;
      continue;
    }

    // Quoted identifiers ("...", `...`, [...])
    if (ch === '"' || ch === '`' || ch === '[') {
      const closer = ch === '[' ? ']' : ch;
      let j = i + 1;
      while (j < sql.length && sql[j] !== closer) j++;
      if (j < sql.length) j++;
      tokens.push({ type: 'ident_quoted', value: sql.slice(i, j) });
      i = j;
      continue;
    }

    // Parentheses
    if (ch === '(' || ch === ')') {
      tokens.push({ type: 'paren', value: ch });
      i++;
      continue;
    }

    if (ch === ',') {
      tokens.push({ type: 'comma', value: ',' });
      i++;
      continue;
    }

    if (ch === ';') {
      tokens.push({ type: 'semicolon', value: ';' });
      i++;
      continue;
    }

    // Numbers
    if (/[0-9]/.test(ch)) {
      let j = i + 1;
      while (j < sql.length && /[0-9.]/.test(sql[j])) j++;
      tokens.push({ type: 'number', value: sql.slice(i, j) });
      i = j;
      continue;
    }

    // Words / identifiers / keywords
    if (/[A-Za-z_]/.test(ch)) {
      let j = i + 1;
      while (j < sql.length && /[A-Za-z0-9_$]/.test(sql[j])) j++;
      tokens.push({ type: 'word', value: sql.slice(i, j) });
      i = j;
      continue;
    }

    // Multi-char operators
    const twoChar = sql.slice(i, i + 2);
    if (['<=', '>=', '<>', '!=', '||', '::'].includes(twoChar)) {
      tokens.push({ type: 'operator', value: twoChar });
      i += 2;
      continue;
    }

    tokens.push({ type: 'operator', value: ch });
    i++;
  }

  return tokens;
}

export function formatSql(input: string): string {
  if (!input.trim()) return input;

  const rawTokens = tokenizeSqlForFormat(input).filter((t) => t.type !== 'whitespace');
  if (rawTokens.length === 0) return '';

  // Uppercase recognized SQL keywords while leaving identifiers intact
  const normalized: LexToken[] = rawTokens.map((tok) => {
    if (tok.type === 'word') {
      const upper = tok.value.toUpperCase();
      if (UPPERCASE_WORDS.has(upper)) {
        return { ...tok, value: upper };
      }
    }
    return tok;
  });

  // Merge multi-word major clauses (e.g., GROUP BY, ORDER BY, LEFT JOIN, UNION ALL)
  const merged: LexToken[] = [];
  for (let i = 0; i < normalized.length; i++) {
    const cur = normalized[i];
    const next1 = normalized[i + 1];
    const next2 = normalized[i + 2];

    if (cur.type === 'word' && next1?.type === 'word' && next2?.type === 'word') {
      const three = `${cur.value} ${next1.value} ${next2.value}`;
      if (MAJOR_CLAUSES.has(three)) {
        merged.push({ type: 'word', value: three });
        i += 2;
        continue;
      }
    }

    if (cur.type === 'word' && next1?.type === 'word') {
      const two = `${cur.value} ${next1.value}`;
      if (MAJOR_CLAUSES.has(two) || two === 'IS NULL' || two === 'IS NOT') {
        if (MAJOR_CLAUSES.has(two)) {
          merged.push({ type: 'word', value: two });
          i += 1;
          continue;
        }
      }
    }

    merged.push(cur);
  }

  const lines: string[] = [];
  let currentLine = '';
  let indentLevel = 0;
  let currentMajorClause = '';
  let inCaseDepth = 0;

  // Track parentheses so we know whether we're inside a function call like COUNT(...) or a subquery (SELECT ...)
  const parenStack: ('subquery' | 'func' | 'group')[] = [];

  const indentStr = (lvl: number) => '  '.repeat(Math.max(0, lvl));

  const pushLine = (nextIndent = indentLevel) => {
    if (currentLine.trim().length > 0) {
      lines.push(currentLine.replace(/\s+$/, ''));
    }
    currentLine = indentStr(nextIndent);
  };

  const appendWordSpace = (text: string) => {
    if (currentLine.trim().length === 0) {
      currentLine = (currentLine.length > 0 ? currentLine : indentStr(indentLevel)) + text;
    } else if (
      currentLine.endsWith('(') ||
      currentLine.endsWith('.') ||
      text === '.' ||
      text === ')' ||
      text === ',' ||
      text === ';'
    ) {
      currentLine += text;
    } else {
      currentLine += ` ${text}`;
    }
  };

  for (let i = 0; i < merged.length; i++) {
    const tok = merged[i];
    const prev = merged[i - 1];
    const next = merged[i + 1];

    if (tok.type === 'comment') {
      if (currentLine.trim().length > 0) {
        pushLine(indentLevel);
      }
      lines.push(`${indentStr(indentLevel)}${tok.value}`);
      currentLine = indentStr(indentLevel);
      continue;
    }

    if (tok.type === 'semicolon') {
      currentLine = currentLine.replace(/\s+$/, '') + ';';
      pushLine(0);
      if (i < merged.length - 1) {
        lines.push('');
      }
      indentLevel = 0;
      currentMajorClause = '';
      inCaseDepth = 0;
      parenStack.length = 0;
      continue;
    }

    if (tok.type === 'paren' && tok.value === '(') {
      const isSubquery =
        next?.type === 'word' && (next.value === 'SELECT' || next.value === 'WITH');
      const isFuncCall =
        prev?.type === 'word' && !MAJOR_CLAUSES.has(prev.value) && !SUB_CLAUSES.has(prev.value);

      if (isSubquery) {
        appendWordSpace('(');
        indentLevel += 1;
        parenStack.push('subquery');
        pushLine(indentLevel);
      } else if (isFuncCall) {
        // Attach '(' directly to function name without space
        currentLine = currentLine.replace(/\s+$/, '') + '(';
        parenStack.push('func');
      } else {
        appendWordSpace('(');
        parenStack.push('group');
      }
      continue;
    }

    if (tok.type === 'paren' && tok.value === ')') {
      const kind = parenStack.pop();
      if (kind === 'subquery') {
        indentLevel = Math.max(0, indentLevel - 1);
        pushLine(indentLevel);
        currentLine += ')';
      } else {
        currentLine = currentLine.replace(/\s+$/, '') + ')';
      }
      continue;
    }

    if (tok.type === 'comma') {
      currentLine = currentLine.replace(/\s+$/, '') + ',';
      const insideFunc = parenStack[parenStack.length - 1] === 'func';
      if (!insideFunc && (currentMajorClause === 'SELECT' || currentMajorClause === 'WITH')) {
        pushLine(indentLevel + (currentMajorClause === 'SELECT' ? 1 : 0));
      }
      continue;
    }

    if (tok.type === 'word') {
      if (tok.value === 'CASE') {
        inCaseDepth += 1;
        appendWordSpace('CASE');
        continue;
      }

      if (tok.value === 'END' && inCaseDepth > 0) {
        inCaseDepth -= 1;
        pushLine(indentLevel + 1);
        currentLine += 'END';
        continue;
      }

      if (inCaseDepth > 0 && (tok.value === 'WHEN' || tok.value === 'ELSE')) {
        pushLine(indentLevel + 2);
        currentLine += tok.value;
        continue;
      }

      if (MAJOR_CLAUSES.has(tok.value)) {
        // Check if this is "CREATE TABLE ... (" or "WITH cte AS ("
        if (currentLine.trim().length > 0) {
          pushLine(indentLevel);
        } else {
          currentLine = indentStr(indentLevel);
        }
        currentMajorClause = tok.value;
        currentLine += tok.value;
        if (tok.value === 'SELECT' && next && next.type !== 'comment') {
          // Keep first column on same line if concise, or stay inline and wrap commas cleanly
        }
        continue;
      }

      if (SUB_CLAUSES.has(tok.value) && parenStack[parenStack.length - 1] !== 'func') {
        // Keep BETWEEN ... AND ... on the same line
        const isBetweenAnd =
          tok.value === 'AND' &&
          prev &&
          merged
            .slice(Math.max(0, i - 4), i)
            .some((t) => t.type === 'word' && t.value === 'BETWEEN');

        if (!isBetweenAnd) {
          pushLine(indentLevel + 1);
          currentLine += tok.value;
          continue;
        }
      }
    }

    // Handle '.' and '::' cleanly without spaces
    if (tok.type === 'operator' && (tok.value === '.' || tok.value === '::')) {
      currentLine = currentLine.replace(/\s+$/, '') + tok.value;
      continue;
    }

    if (prev?.type === 'operator' && (prev.value === '.' || prev.value === '::')) {
      currentLine += tok.value;
      continue;
    }

    appendWordSpace(tok.value);
  }

  if (currentLine.trim().length > 0) {
    lines.push(currentLine.replace(/\s+$/, ''));
  }

  return lines.join('\n').trim();
}
