import type { Locale } from '../i18n/types';

function stripSqlCommentsAndLiteralsForGuard(sql: string): string {
  let out = '';
  let i = 0;
  while (i < sql.length) {
    const ch = sql[i];
    const next = sql[i + 1];

    if (ch === '-' && next === '-') {
      i += 2;
      while (i < sql.length && sql[i] !== '\n') i++;
      out += ' ';
      continue;
    }
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < sql.length && !(sql[i] === '*' && sql[i + 1] === '/')) i++;
      i += 2;
      out += ' ';
      continue;
    }
    if (ch === "'") {
      i++;
      while (i < sql.length) {
        if (sql[i] === "'" && sql[i + 1] === "'") {
          i += 2;
          continue;
        }
        if (sql[i] === "'") {
          i++;
          break;
        }
        i++;
      }
      out += ' __STR__ ';
      continue;
    }
    if (ch === '"' || ch === '`') {
      const quote = ch;
      i++;
      let ident = '';
      while (i < sql.length && sql[i] !== quote) {
        ident += sql[i];
        i++;
      }
      i++;
      out += ` ${ident} `;
      continue;
    }
    if (ch === '[') {
      i++;
      let ident = '';
      while (i < sql.length && sql[i] !== ']') {
        ident += sql[i];
        i++;
      }
      i++;
      out += ` ${ident} `;
      continue;
    }
    out += ch;
    i++;
  }
  return out.replace(/\s+/g, ' ').trim();
}

export function checkDatasetMutationProtection(
  stmt: string,
  protectedTables: Set<string>,
  locale: Locale = 'en'
): string | null {
  if (protectedTables.size === 0) return null;
  const isTr = locale === 'tr';
  const cleaned = stripSqlCommentsAndLiteralsForGuard(stmt);
  const upper = cleaned.toUpperCase();

  if (/\b(ATTACH|DETACH|VACUUM|TRUNCATE)\b/.test(upper)) {
    return isTr
      ? 'Veri kümesi koruması: ATTACH, DETACH, VACUUM ve TRUNCATE komutları çekirdek veri bütünlüğünü korumak için engellendi.'
      : 'Dataset protection: ATTACH, DETACH, VACUUM, and TRUNCATE are blocked to preserve core dataset integrity.';
  }

  if (/\bPRAGMA\s+(?:FOREIGN_KEYS\s*=\s*(?:OFF|0|FALSE)|WRITABLE_SCHEMA|IGNORE_CHECK_CONSTRAINTS)/i.test(upper)) {
    return isTr
      ? 'Veri kümesi koruması: Kısıtlama ve yabancı anahtar güvenlik ayarları kapatılamaz.'
      : 'Dataset protection: foreign_keys and integrity pragmas cannot be disabled.';
  }

  const checkMatches = (regex: RegExp, actionLabelEn: string, actionLabelTr: string): string | null => {
    for (const match of upper.matchAll(regex)) {
      const targetTable = match[1]?.toLowerCase();
      if (targetTable && protectedTables.has(targetTable)) {
        return isTr
          ? `Veri kümesi koruması: '${targetTable}' çekirdek tablosu üzerinde ${actionLabelTr} engellendi. Kendi çalışma verileriniz için CREATE TEMP TABLE veya okuma optimizasyonu için CREATE INDEX kullanabilirsiniz.`
          : `Dataset protection: ${actionLabelEn} on core table '${targetTable}' is blocked. Use CREATE TEMP TABLE for scratch data or CREATE INDEX for query tuning.`;
      }
    }
    return null;
  };

  return (
    checkMatches(/\bDROP\s+TABLE\s+(?:IF\s+EXISTS\s+)?(?:[A-Z0-9_]+\.)?([A-Z0-9_]+)/g, 'DROP TABLE', 'DROP TABLE') ||
    checkMatches(/\bALTER\s+TABLE\s+(?:[A-Z0-9_]+\.)?([A-Z0-9_]+)/g, 'ALTER TABLE', 'ALTER TABLE') ||
    checkMatches(
      /\bCREATE\s+(?:TEMP\s+|TEMPORARY\s+)?TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:[A-Z0-9_]+\.)?([A-Z0-9_]+)/g,
      'CREATE TABLE shadowing',
      'CREATE TABLE gölgeleme'
    ) ||
    checkMatches(
      /\b(?:INSERT\s+(?:OR\s+(?:ABORT|FAIL|IGNORE|REPLACE|ROLLBACK)\s+)?INTO|REPLACE\s+INTO)\s+(?:[A-Z0-9_]+\.)?([A-Z0-9_]+)/g,
      'INSERT/REPLACE',
      'INSERT/REPLACE'
    ) ||
    checkMatches(
      /(?<!\bON\s)\bUPDATE\s+(?:OR\s+(?:ABORT|FAIL|IGNORE|REPLACE|ROLLBACK)\s+)?(?:[A-Z0-9_]+\.)?([A-Z0-9_]+)/g,
      'UPDATE',
      'UPDATE'
    ) ||
    checkMatches(/(?<!\bON\s)\bDELETE\s+FROM\s+(?:[A-Z0-9_]+\.)?([A-Z0-9_]+)/g, 'DELETE', 'DELETE')
  );
}
