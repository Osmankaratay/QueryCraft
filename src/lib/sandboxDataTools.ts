import type { DatasetId, QueryResult } from '../types';

const QUERY_HISTORY_KEY = 'querycraft_query_history';
const MAX_HISTORY_ITEMS = 50;

export interface QueryHistoryEntry {
  id: string;
  sql: string;
  datasetId: DatasetId;
  dialect: string;
  rowCount: number;
  executionMs: number;
  error?: string;
  timestamp: string;
}

export function loadQueryHistory(): QueryHistoryEntry[] {
  try {
    const raw = localStorage.getItem(QUERY_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as QueryHistoryEntry[]) : [];
  } catch {
    return [];
  }
}

export function addQueryHistoryEntry(entry: Omit<QueryHistoryEntry, 'id' | 'timestamp'>): QueryHistoryEntry[] {
  const trimmedSql = entry.sql.trim();
  if (!trimmedSql) return loadQueryHistory();
  const current = loadQueryHistory();
  // Deduplicate identical consecutive query on the same dataset
  const filtered = current.filter(
    (item, idx) => !(idx === 0 && item.sql.trim() === trimmedSql && item.datasetId === entry.datasetId)
  );
  const next: QueryHistoryEntry[] = [
    {
      ...entry,
      sql: trimmedSql,
      id: `qh_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
      timestamp: new Date().toISOString(),
    },
    ...filtered,
  ].slice(0, MAX_HISTORY_ITEMS);
  try {
    localStorage.setItem(QUERY_HISTORY_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
  return next;
}

export function clearQueryHistory(): void {
  try {
    localStorage.removeItem(QUERY_HISTORY_KEY);
  } catch {
    // ignore
  }
}

export function sanitizeSqlIdentifier(raw: string, fallback = 'col'): string {
  const cleaned = raw
    .replace(/\.[^.]+$/, '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '');
  if (!cleaned) return fallback;
  return /^[0-9]/.test(cleaned) ? `t_${cleaned}` : cleaned;
}

export function parseCsvText(rawText: string): { columns: string[]; rows: (string | number | null)[][] } {
  const text = rawText.replace(/^\uFEFF/, '');
  const records: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field);
      records.push(row);
      row = [];
      field = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field);
      records.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    records.push(row);
  }

  const nonEmpty = records.filter((r) => r.some((cell) => cell.trim() !== ''));
  if (nonEmpty.length === 0) {
    throw new Error('CSV file is empty.');
  }

  const seenCols = new Map<string, number>();
  const columns = nonEmpty[0].map((header, idx) => {
    const base = sanitizeSqlIdentifier(header, `col_${idx + 1}`);
    const count = seenCols.get(base) ?? 0;
    seenCols.set(base, count + 1);
    return count === 0 ? base : `${base}_${count + 1}`;
  });

  const rows: (string | number | null)[][] = nonEmpty.slice(1).map((r) =>
    columns.map((_, idx) => {
      const val = (r[idx] ?? '').trim();
      if (val === '' || val.toLowerCase() === 'null') return null;
      if (/^-?\d+$/.test(val)) return Number.parseInt(val, 10);
      if (/^-?\d+\.\d+$/.test(val)) return Number.parseFloat(val);
      return val;
    })
  );

  return { columns, rows };
}

export function parseJsonTabular(rawText: string): { columns: string[]; rows: (string | number | null)[][] } {
  const parsed = JSON.parse(rawText);
  const arr = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray((parsed as Record<string, unknown>).data)
    ? ((parsed as Record<string, unknown>).data as unknown[])
    : null;

  if (!arr || arr.length === 0) {
    throw new Error('JSON must be a non-empty array of objects.');
  }

  const keyOrder: string[] = [];
  const keySet = new Set<string>();
  for (const item of arr) {
    if (item && typeof item === 'object' && !Array.isArray(item)) {
      for (const k of Object.keys(item as Record<string, unknown>)) {
        if (!keySet.has(k)) {
          keySet.add(k);
          keyOrder.push(k);
        }
      }
    }
  }

  if (keyOrder.length === 0) {
    throw new Error('JSON array items must be objects with key/value fields.');
  }

  const seenCols = new Map<string, number>();
  const columns = keyOrder.map((k, idx) => {
    const base = sanitizeSqlIdentifier(k, `col_${idx + 1}`);
    const count = seenCols.get(base) ?? 0;
    seenCols.set(base, count + 1);
    return count === 0 ? base : `${base}_${count + 1}`;
  });

  const rows: (string | number | null)[][] = arr.map((item) => {
    const obj = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
    return keyOrder.map((k) => {
      const v = obj[k];
      if (v === null || v === undefined) return null;
      if (typeof v === 'number') return Number.isFinite(v) ? v : null;
      if (typeof v === 'boolean') return v ? 1 : 0;
      if (typeof v === 'object') return JSON.stringify(v);
      return String(v);
    });
  });

  return { columns, rows };
}

export function inferSqlColumnType(rows: (string | number | null)[][], colIdx: number): 'INTEGER' | 'REAL' | 'TEXT' {
  let hasNonNull = false;
  let allInt = true;
  let allNum = true;
  for (const r of rows) {
    const v = r[colIdx];
    if (v === null || v === undefined) continue;
    hasNonNull = true;
    if (typeof v === 'number') {
      if (!Number.isInteger(v)) allInt = false;
    } else {
      allInt = false;
      allNum = false;
      break;
    }
  }
  if (!hasNonNull) return 'TEXT';
  if (allInt) return 'INTEGER';
  if (allNum) return 'REAL';
  return 'TEXT';
}

export function exportResultToCsv(result: QueryResult): string {
  const escapeCell = (val: string | number | null): string => {
    if (val === null || val === undefined) return '';
    const str = String(val);
    if (/[",\r\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const header = result.columns.map(escapeCell).join(',');
  const lines = result.rows.map((row) => row.map(escapeCell).join(','));
  return [header, ...lines].join('\n');
}

export function exportResultToJson(result: QueryResult): string {
  const objects = result.rows.map((row) => {
    const obj: Record<string, string | number | null> = {};
    result.columns.forEach((col, idx) => {
      obj[col] = row[idx] ?? null;
    });
    return obj;
  });
  return JSON.stringify(objects, null, 2);
}

export function exportResultToMarkdown(result: QueryResult): string {
  const esc = (v: string | number | null) =>
    v === null || v === undefined ? 'NULL' : String(v).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
  const header = `| ${result.columns.map(esc).join(' | ')} |`;
  const sep = `| ${result.columns.map(() => '---').join(' | ')} |`;
  const body = result.rows.map((r) => `| ${r.map(esc).join(' | ')} |`);
  return [header, sep, ...body].join('\n');
}

export function downloadTextFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
