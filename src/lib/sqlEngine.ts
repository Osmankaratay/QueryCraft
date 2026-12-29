import initSqlJs, { type Database, type SqlJsStatic } from 'sql.js';
import sqlWasmUrl from 'sql.js/dist/sql-wasm.wasm?url';
import { DATASETS } from '../data/datasets';
import { DATASET_SCALE_SQL } from '../data/scaleDatasets';
import { SQL_DIALECTS, type SqlDialectId } from '../data/sqlTypes';
import type { Locale } from '../i18n/types';
import type {
  DatasetId,
  ExecutionStageSnapshot,
  PhysicalPlanNode,
  QueryAnalysisResult,
  QueryResult,
  VerificationResult,
} from '../types';
import { transpileSqlForDialect } from './sqlDialectTranspiler';

let sqlModulePromise: Promise<SqlJsStatic> | null = null;
const activeDatabases: Partial<Record<DatasetId, Database>> = {};

async function getSqlModule(): Promise<SqlJsStatic> {
  if (!sqlModulePromise) {
    sqlModulePromise = initSqlJs({
      locateFile: () => sqlWasmUrl,
    });
  }
  return sqlModulePromise;
}

export async function getDatabase(datasetId: DatasetId): Promise<Database> {
  if (activeDatabases[datasetId]) {
    return activeDatabases[datasetId]!;
  }
  const SQL = await getSqlModule();
  const db = new SQL.Database();
  db.run('PRAGMA foreign_keys = ON;');
  db.run(DATASETS[datasetId].seedSql);
  db.run(DATASET_SCALE_SQL[datasetId]);
  activeDatabases[datasetId] = db;
  return db;
}

export async function resetDatabase(datasetId: DatasetId): Promise<void> {
  const existing = activeDatabases[datasetId];
  if (existing) {
    existing.close();
    delete activeDatabases[datasetId];
  }
  await getDatabase(datasetId);
}

export async function importTabularDataToDataset(
  datasetId: DatasetId,
  tableName: string,
  columns: string[],
  rows: (string | number | null)[][],
  columnTypes: ('INTEGER' | 'REAL' | 'TEXT')[]
): Promise<{ tableName: string; rowCount: number }> {
  const db = await getDatabase(datasetId);
  const safeTable = tableName.replace(/[^a-zA-Z0-9_]/g, '_') || 'imported_data';
  const colDefs = columns
    .map((c, idx) => `"${c.replace(/"/g, '""')}" ${columnTypes[idx] ?? 'TEXT'}`)
    .join(', ');

  db.run(`DROP TABLE IF EXISTS "${safeTable}";`);
  db.run(`CREATE TABLE "${safeTable}" (${colDefs});`);

  const placeholders = columns.map(() => '?').join(', ');
  const insertSql = `INSERT INTO "${safeTable}" VALUES (${placeholders});`;

  db.run('BEGIN TRANSACTION;');
  const stmt = db.prepare(insertSql);
  try {
    for (const row of rows) {
      stmt.run(row);
    }
    db.run('COMMIT;');
  } catch (err) {
    db.run('ROLLBACK;');
    throw err;
  } finally {
    stmt.free();
  }

  return { tableName: safeTable, rowCount: rows.length };
}

export async function loadSqliteBinaryIntoDataset(
  datasetId: DatasetId,
  bytes: Uint8Array
): Promise<{ tables: string[] }> {
  const SQL = await getSqlModule();
  const db = new SQL.Database(bytes);
  const res = db.exec(
    "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name;"
  );
  const tables =
    res.length > 0 ? res[0].values.map((r) => String(r[0])) : [];

  const existing = activeDatabases[datasetId];
  if (existing) {
    existing.close();
  }
  activeDatabases[datasetId] = db;
  return { tables };
}

async function createFreshSnapshotDb(datasetId: DatasetId): Promise<Database> {
  const SQL = await getSqlModule();
  const db = new SQL.Database();
  db.run('PRAGMA foreign_keys = ON;');
  db.run(DATASETS[datasetId].seedSql);
  db.run(DATASET_SCALE_SQL[datasetId]);
  return db;
}

function splitSqlStatements(sqlText: string): string[] {
  const statements: string[] = [];
  let current = '';
  let inSingleQuote = false;
  let inDoubleQuote = false;
  let inLineComment = false;
  let inBlockComment = false;

  for (let i = 0; i < sqlText.length; i++) {
    const ch = sqlText[i];
    const next = sqlText[i + 1];

    if (inLineComment) {
      if (ch === '\n') {
        inLineComment = false;
        current += ch;
      }
      continue;
    }

    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        i++;
      }
      continue;
    }

    if (!inSingleQuote && !inDoubleQuote) {
      if (ch === '-' && next === '-') {
        inLineComment = true;
        i++;
        continue;
      }
      if (ch === '/' && next === '*') {
        inBlockComment = true;
        i++;
        continue;
      }
    }

    if (ch === "'" && !inDoubleQuote) {
      if (inSingleQuote && next === "'") {
        current += "''";
        i++;
        continue;
      }
      inSingleQuote = !inSingleQuote;
    } else if (ch === '"' && !inSingleQuote) {
      inDoubleQuote = !inDoubleQuote;
    }

    if (ch === ';' && !inSingleQuote && !inDoubleQuote) {
      const trimmed = current.trim();
      if (trimmed) statements.push(trimmed);
      current = '';
    } else {
      current += ch;
    }
  }

  const tail = current.trim();
  if (tail) statements.push(tail);
  return statements;
}

import { checkDatasetMutationProtection } from './sqlMutationGuard';
export { checkDatasetMutationProtection };

function getProtectedTablesSet(datasetId: DatasetId): Set<string> {
  return new Set(DATASETS[datasetId].tables.map((t) => t.name.toLowerCase()));
}

function runSingleDbQuery(
  db: Database,
  sqlText: string,
  locale: Locale = 'en',
  protectedTables?: Set<string>
): QueryResult {
  const isTr = locale === 'tr';
  const start = performance.now();
  try {
    const statements = splitSqlStatements(sqlText);
    if (statements.length === 0) {
      return {
        columns: [],
        rows: [],
        rowCount: 0,
        executionMs: 0,
        error: isTr ? 'Çalıştırmak için bir SQL ifadesi girin.' : 'Enter a SQL statement to execute.',
      };
    }

    let lastColumns: string[] = [];
    let lastRows: (string | number | null)[][] = [];
    let hasTabularResult = false;

    for (const stmt of statements) {
      if (protectedTables) {
        const guardError = checkDatasetMutationProtection(stmt, protectedTables, locale);
        if (guardError) {
          return {
            columns: [],
            rows: [],
            rowCount: 0,
            executionMs: Number((performance.now() - start).toFixed(2)),
            error: guardError,
          };
        }
      }
      const results = db.exec(stmt);
      if (results.length > 0) {
        const last = results[results.length - 1];
        lastColumns = last.columns;
        lastRows = last.values as (string | number | null)[][];
        hasTabularResult = true;
      }
    }

    const elapsed = Number((performance.now() - start).toFixed(2));
    if (!hasTabularResult) {
      return {
        columns: ['status'],
        rows: [[
          isTr
            ? 'İfade başarıyla çalıştırıldı (0 satır döndürüldü)'
            : 'Statement executed successfully (0 rows returned)',
        ]],
        rowCount: 1,
        executionMs: elapsed,
      };
    }

    return {
      columns: lastColumns,
      rows: lastRows,
      rowCount: lastRows.length,
      executionMs: elapsed,
    };
  } catch (err) {
    const elapsed = Number((performance.now() - start).toFixed(2));
    return {
      columns: [],
      rows: [],
      rowCount: 0,
      executionMs: elapsed,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function executeSql(
  datasetId: DatasetId,
  sqlText: string,
  dialect: SqlDialectId = 'sqlite',
  locale: Locale = 'en'
): Promise<QueryResult> {
  const db = await getDatabase(datasetId);
  const { sql, appliedTransforms } = transpileSqlForDialect(sqlText, dialect);
  const res = runSingleDbQuery(db, sql, locale, getProtectedTablesSet(datasetId));
  return {
    ...res,
    dialectUsed: SQL_DIALECTS[dialect].name,
    translatedNotes: appliedTransforms,
  };
}

export async function compileSqlCheck(
  datasetId: DatasetId,
  sqlText: string,
  dialect: SqlDialectId = 'sqlite'
): Promise<{ error?: string; statementIndex?: number }> {
  const { sql } = transpileSqlForDialect(sqlText, dialect);
  const statements = splitSqlStatements(sql);
  if (statements.length === 0) return {};

  const db = await getDatabase(datasetId);
  for (let idx = 0; idx < statements.length; idx++) {
    const stmt = statements[idx];
    const upper = stmt.trim().toUpperCase();
    try {
      const prepared = db.prepare(stmt);
      prepared.free();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return { error: msg, statementIndex: idx };
    }
    // Stop schema compilation after DDL since subsequent statements may reference newly created tables
    if (/^(CREATE|ALTER|DROP)\b/.test(upper)) {
      break;
    }
  }
  return {};
}

function normalizeCell(val: string | number | null): string {
  if (val === null || val === undefined) return '__NULL__';
  if (typeof val === 'number') {
    if (Number.isInteger(val)) return String(val);
    return Number(val.toFixed(4)).toString();
  }
  return String(val).trim();
}

export async function verifyQueryResult(
  datasetId: DatasetId,
  userSql: string,
  solutionSql: string,
  expectedColumns: string[],
  requiresOrder: boolean,
  dialect: SqlDialectId = 'sqlite',
  locale: Locale = 'en',
  strictMode = false
): Promise<VerificationResult> {
  const isTr = locale === 'tr';
  const userDb = await createFreshSnapshotDb(datasetId);
  const solDb = await createFreshSnapshotDb(datasetId);

  try {
    const protectedTables = getProtectedTablesSet(datasetId);
    const { sql: transpiledUserSql } = transpileSqlForDialect(userSql, dialect);
    const userRes = runSingleDbQuery(userDb, transpiledUserSql, locale, protectedTables);
    const solRes = runSingleDbQuery(solDb, solutionSql, locale, protectedTables);

    if (userRes.error) {
      return {
        passed: false,
        summary: strictMode
          ? isTr
            ? 'STATUS: FAILED — Sözdizimi veya Çalışma Zamanı Hatası'
            : 'STATUS: FAILED — Syntax / Runtime Error'
          : isTr
          ? 'SQL sözdizimi veya çalışma zamanı hatası'
          : 'SQL syntax or runtime error',
        diagnostics: [userRes.error],
      };
    }

    if (solRes.error) {
      return {
        passed: false,
        summary: isTr ? 'Doğrulama motoru hatası' : 'Verification engine error',
        diagnostics: [solRes.error],
      };
    }

    const userColsLower = userRes.columns.map((c) => c.toLowerCase());
    const solColsLower = solRes.columns.map((c) => c.toLowerCase());

    if (userColsLower.length !== solColsLower.length) {
      return {
        passed: false,
        summary: strictMode
          ? isTr
            ? `STATUS: FAILED — Sütun Sayısı Uyuşmuyor`
            : `STATUS: FAILED — Column Count Mismatch`
          : isTr
          ? `Sütun sayısı uyuşmuyor (${userRes.columns.length} bulundu, ${solRes.columns.length} bekleniyor)`
          : `Column count mismatch (got ${userRes.columns.length}, expected ${solRes.columns.length})`,
        diagnostics: [
          isTr
            ? `Beklenen çıktı sütunları: [${expectedColumns.join(', ')}]`
            : `Expected output columns: [${expectedColumns.join(', ')}]`,
          isTr
            ? `Gerçek çıktı sütunları: [${userRes.columns.join(', ') || '(yok)'}]`
            : `Actual output columns: [${userRes.columns.join(', ') || '(none)'}]`,
        ],
        expectedPreview: strictMode ? undefined : solRes,
      };
    }

    const missingCols = solColsLower.filter((col) => !userColsLower.includes(col));
    if (missingCols.length > 0) {
      return {
        passed: false,
        summary: strictMode
          ? isTr
            ? 'STATUS: FAILED — Çıktı Şeması Uyuşmuyor'
            : 'STATUS: FAILED — Output Schema Mismatch'
          : isTr
          ? 'Sütun adları beklenen şema ile eşleşmiyor'
          : 'Column names do not match expected schema',
        diagnostics: strictMode
          ? [
              isTr
                ? `Beklenen sütunlar: [${solRes.columns.join(', ')}]`
                : `Expected columns: [${solRes.columns.join(', ')}]`,
              isTr
                ? `Gerçek sütunlar: [${userRes.columns.join(', ')}]`
                : `Actual columns: [${userRes.columns.join(', ')}]`,
            ]
          : [
              isTr
                ? `Eksik veya farklı adlandırılmış sütun(lar): ${missingCols.join(', ')}`
                : `Missing or renamed column(s): ${missingCols.join(', ')}`,
              isTr
                ? `AS takma adlarınızı şuna göre kontrol edin: ${solRes.columns.join(', ')}`
                : `Check your AS aliases against: ${solRes.columns.join(', ')}`,
            ],
        expectedPreview: strictMode ? undefined : solRes,
      };
    }

    // Reorder user rows to match solution column sequence if columns were projected in a different order
    const colIndexMap = solColsLower.map((col) => userColsLower.indexOf(col));
    const alignedUserRows = userRes.rows.map((row) =>
      colIndexMap.map((idx) => normalizeCell(row[idx]))
    );
    const normalizedSolRows = solRes.rows.map((row) => row.map((cell) => normalizeCell(cell)));

    if (alignedUserRows.length !== normalizedSolRows.length) {
      const diff = alignedUserRows.length - normalizedSolRows.length;
      return {
        passed: false,
        summary: strictMode
          ? isTr
            ? `STATUS: FAILED — Satır Sayısı Uyuşmuyor`
            : `STATUS: FAILED — Row Count Mismatch`
          : isTr
          ? `Satır sayısı uyuşmuyor: ${normalizedSolRows.length} yerine ${alignedUserRows.length} satır döndü`
          : `Row count mismatch: returned ${alignedUserRows.length} rows instead of ${normalizedSolRows.length}`,
        diagnostics: strictMode
          ? [
              isTr
                ? `Beklenen satır sayısı: ${normalizedSolRows.length} | Gerçek satır sayısı: ${alignedUserRows.length}`
                : `Expected row count: ${normalizedSolRows.length} | Actual row count: ${alignedUserRows.length}`,
              ...(normalizedSolRows[0]
                ? [
                    isTr
                      ? `Beklenen örnek 1. satır: [${normalizedSolRows[0].join(', ')}]`
                      : `Expected row 1 sample: [${normalizedSolRows[0].join(', ')}]`,
                  ]
                : []),
              ...(alignedUserRows[0]
                ? [
                    isTr
                      ? `Gerçek 1. satır: [${alignedUserRows[0].join(', ')}]`
                      : `Actual row 1: [${alignedUserRows[0].join(', ')}]`,
                  ]
                : []),
            ]
          : [
              diff > 0
                ? isTr
                  ? `Sorgunuz fazladan ${diff} satır döndürdü. WHERE, JOIN veya HAVING filtrelerinizi kontrol edin.`
                  : `Your query returned ${diff} extra row(s). Double-check your WHERE, JOIN, or HAVING filters.`
                : isTr
                ? `Sorgunuz beklenenden ${Math.abs(diff)} daha az satır döndürdü. Bir INNER JOIN satır düşürmüş veya filtreniz fazla kısıtlayıcı olabilir.`
                : `Your query returned ${Math.abs(diff)} fewer row(s) than expected. Check whether an INNER JOIN dropped rows or a filter is too strict.`,
            ],
        expectedPreview: strictMode ? undefined : solRes,
      };
    }

    if (requiresOrder) {
      for (let r = 0; r < normalizedSolRows.length; r++) {
        const uRow = alignedUserRows[r].join('|');
        const sRow = normalizedSolRows[r].join('|');
        if (uRow !== sRow) {
          // Check if rows match as a multiset (only sorting differs)
          const uSorted = [...alignedUserRows.map((x) => x.join('|'))].sort();
          const sSorted = [...normalizedSolRows.map((x) => x.join('|'))].sort();
          const sameMultiset = uSorted.every((val, idx) => val === sSorted[idx]);

          if (sameMultiset) {
            return {
              passed: false,
              summary: strictMode
                ? isTr
                  ? `STATUS: FAILED — Satır Sıralaması Uyuşmuyor (${r + 1}. satır)`
                  : `STATUS: FAILED — Ordering Mismatch (Row ${r + 1})`
                : isTr
                ? 'Değerler eşleşiyor ancak satır sırası belirtimden farklı'
                : 'Values match, but row ordering differs from the specification',
              diagnostics: strictMode
                ? [
                    isTr
                      ? `Beklenen ${r + 1}. satır: [${normalizedSolRows[r].join(', ')}]`
                      : `Expected row ${r + 1}: [${normalizedSolRows[r].join(', ')}]`,
                    isTr
                      ? `Gerçek ${r + 1}. satır: [${alignedUserRows[r].join(', ')}]`
                      : `Actual row ${r + 1}: [${alignedUserRows[r].join(', ')}]`,
                  ]
                : [
                    isTr
                      ? 'Satırlarınız tam olarak beklenen veriyi içeriyor ancak ORDER BY sırası eşleşmiyor.'
                      : 'Your rows contain the exact expected data, but ORDER BY sequence does not match.',
                    isTr
                      ? 'ORDER BY ifadenizdeki ASC/DESC yönünü ve eşitlik bozucu sütunları kontrol edin.'
                      : 'Verify ASC vs DESC and tie-breaker columns in your ORDER BY clause.',
                  ],
              expectedPreview: strictMode ? undefined : solRes,
            };
          }

          return {
            passed: false,
            summary: strictMode
              ? isTr
                ? `STATUS: FAILED — Değer Uyuşmazlığı (${r + 1}. satır)`
                : `STATUS: FAILED — Value Mismatch (Row ${r + 1})`
              : isTr
              ? `${r + 1}. satırda veri uyuşmazlığı tespit edildi`
              : `Data mismatch detected at row ${r + 1}`,
            diagnostics: [
              isTr
                ? `Beklenen ${r + 1}. satır: [${normalizedSolRows[r].join(', ')}]`
                : `Expected row ${r + 1}: [${normalizedSolRows[r].join(', ')}]`,
              isTr
                ? `Gerçek ${r + 1}. satır: [${alignedUserRows[r].join(', ')}]`
                : `Actual row ${r + 1}: [${alignedUserRows[r].join(', ')}]`,
            ],
            expectedPreview: strictMode ? undefined : solRes,
          };
        }
      }
    } else {
      const uSorted = [...alignedUserRows.map((x) => x.join('|'))].sort();
      const sSorted = [...normalizedSolRows.map((x) => x.join('|'))].sort();
      for (let r = 0; r < sSorted.length; r++) {
        if (uSorted[r] !== sSorted[r]) {
          return {
            passed: false,
            summary: strictMode
              ? isTr
                ? 'STATUS: FAILED — Çıktı Değerleri Uyuşmuyor'
                : 'STATUS: FAILED — Output Value Mismatch'
              : isTr
              ? 'Sonuç değerleri beklenen veri kümesiyle eşleşmiyor'
              : 'Result values do not match expected dataset',
            diagnostics: strictMode
              ? [
                  isTr
                    ? `Beklenen satır: [${sSorted[r].split('|').join(', ')}]`
                    : `Expected row: [${sSorted[r].split('|').join(', ')}]`,
                  isTr
                    ? `Gerçek satır: [${uSorted[r].split('|').join(', ')}]`
                    : `Actual row: [${uSorted[r].split('|').join(', ')}]`,
                ]
              : [
                  isTr
                    ? 'Kümelemelerinizi, yuvarlamalarınızı veya birleştirme koşullarınızı beklenen çıktı önizlemesiyle karşılaştırın.'
                    : 'Compare your aggregations, rounding, or join conditions against the expected output preview.',
                ],
            expectedPreview: strictMode ? undefined : solRes,
          };
        }
      }
    }

    return {
      passed: true,
      summary: strictMode
        ? `STATUS: PASSED — ${solRes.rowCount} rows × ${solRes.columns.length} cols (${userRes.executionMs} ms)`
        : isTr
        ? `Doğrulandı! ${solRes.rowCount} satırın ve ${solRes.columns.length} sütunun tamamı gereksinimle eşleşiyor.`
        : `Verified! All ${solRes.rowCount} rows and ${solRes.columns.length} columns match the specification.`,
      diagnostics: strictMode
        ? []
        : [
            isTr
              ? `${userRes.executionMs} ms içinde hatasız çalıştırıldı.`
              : `Executed cleanly in ${userRes.executionMs} ms.`,
          ],
    };
  } finally {
    userDb.close();
    solDb.close();
  }
}

// ======================== REAL-TIME EXECUTION VISUALIZER ========================

function findTopLevelKeywordIndices(sql: string, keywords: string[]): { keyword: string; index: number }[] {
  const upper = sql.toUpperCase();
  const hits: { keyword: string; index: number }[] = [];
  let depth = 0;
  let inSingle = false;
  let inDouble = false;

  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    if (ch === "'" && !inDouble) {
      if (inSingle && sql[i + 1] === "'") {
        i++;
        continue;
      }
      inSingle = !inSingle;
      continue;
    }
    if (ch === '"' && !inSingle) {
      inDouble = !inDouble;
      continue;
    }
    if (inSingle || inDouble) continue;

    if (ch === '(') {
      depth++;
      continue;
    }
    if (ch === ')') {
      depth = Math.max(0, depth - 1);
      continue;
    }

    if (depth === 0) {
      for (const kw of keywords) {
        if (upper.startsWith(kw, i)) {
          const prevChar = i === 0 ? ' ' : upper[i - 1];
          const nextChar = i + kw.length >= upper.length ? ' ' : upper[i + kw.length];
          const prevBoundary = !/[A-Z0-9_]/.test(prevChar);
          const nextBoundary = !/[A-Z0-9_]/.test(nextChar);
          if (prevBoundary && nextBoundary) {
            hits.push({ keyword: kw, index: i });
            i += kw.length - 1;
            break;
          }
        }
      }
    }
  }

  return hits;
}

function classifyPlanOperation(
  detail: string,
  locale: Locale = 'en'
): {
  operationType: PhysicalPlanNode['operationType'];
  efficiency: PhysicalPlanNode['efficiency'];
  explanation: string;
} {
  const isTr = locale === 'tr';
  const d = detail.toUpperCase();
  if (d.includes('SEARCH') && (d.includes('INDEX') || d.includes('PRIMARY KEY'))) {
    return {
      operationType: 'SEARCH',
      efficiency: 'optimal',
      explanation: isTr
        ? 'Doğrudan B-Tree indeks araması — ilgisiz satırları okumaktan kaçınır.'
        : 'Direct B-Tree index seek—avoids reading unrelated rows.',
    };
  }
  if (d.includes('USING COVERING INDEX')) {
    return {
      operationType: 'INDEX',
      efficiency: 'optimal',
      explanation: isTr
        ? 'Gerekli tüm sütunlar tablo yığınına dokunulmadan doğrudan indeksten okunur.'
        : 'All needed columns served straight from the index without touching the table heap.',
    };
  }
  if (d.includes('SCAN')) {
    return {
      operationType: 'SCAN',
      efficiency: 'heavy',
      explanation: isTr
        ? 'Tablodaki tüm satırları sırayla okur. Küçük tablolarda sorunsuzdur, büyük ölçekte indekssiz maliyetlidir.'
        : 'Reads every row sequentially in the table. Fine on small tables, costly at scale without an index.',
    };
  }
  if (d.includes('B-TREE FOR ORDER BY') || d.includes('B-TREE FOR GROUP BY')) {
    return {
      operationType: 'SORT',
      efficiency: 'moderate',
      explanation: isTr
        ? 'Ara satırları sıralamak veya gruplamak için bellekte geçici bir B-Tree ayırır.'
        : 'Allocates a temporary B-Tree in memory to sort or group intermediate rows.',
    };
  }
  if (d.includes('MATERIALIZE') || d.includes('SUBQUERY') || d.includes('CO-ROUTINE')) {
    return {
      operationType: 'MATERIALIZE',
      efficiency: 'moderate',
      explanation: isTr
        ? 'Dış hattı beslemeden önce bir CTE veya alt sorgu çerçevesini değerlendirip tamponlar.'
        : 'Evaluates and buffers a CTE or subquery frame before feeding the outer pipeline.',
    };
  }
  if (d.includes('COMPOUND')) {
    return {
      operationType: 'COMPOUND',
      efficiency: 'moderate',
      explanation: isTr
        ? 'UNION / UNION ALL üzerinden birden çok SELECT akışını birleştirir.'
        : 'Combines multiple SELECT streams via UNION / UNION ALL.',
    };
  }
  return {
    operationType: 'OTHER',
    efficiency: 'moderate',
    explanation: isTr
      ? 'SQLite bayt kodu motoru tarafından yürütülen sorgu planlayıcı adımı.'
      : 'Query planner step executed by the SQLite bytecode engine.',
  };
}

function buildPlanTree(rows: (string | number | null)[][], locale: Locale = 'en'): PhysicalPlanNode[] {
  const nodeMap = new Map<number, PhysicalPlanNode>();
  const roots: PhysicalPlanNode[] = [];

  for (const row of rows) {
    const id = Number(row[0]);
    const parent = Number(row[1]);
    const detail = String(row[3] ?? '');
    const classified = classifyPlanOperation(detail, locale);

    const node: PhysicalPlanNode = {
      id,
      parent,
      detail,
      operationType: classified.operationType,
      efficiency: classified.efficiency,
      explanation: classified.explanation,
      children: [],
    };
    nodeMap.set(id, node);
  }

  for (const node of nodeMap.values()) {
    if (node.parent === 0 || !nodeMap.has(node.parent)) {
      roots.push(node);
    } else {
      nodeMap.get(node.parent)!.children.push(node);
    }
  }

  return roots;
}

export async function analyzeQueryExecution(
  datasetId: DatasetId,
  sqlText: string,
  dialect: SqlDialectId = 'sqlite',
  locale: Locale = 'en'
): Promise<QueryAnalysisResult> {
  const isTr = locale === 'tr';
  const db = await getDatabase(datasetId);
  const { sql: transpiledSql } = transpileSqlForDialect(sqlText, dialect);
  const statements = splitSqlStatements(transpiledSql);
  if (statements.length === 0) {
    return {
      stages: [],
      physicalPlan: [],
      optimizationTips: [
        isTr
          ? 'Canlı yürütme hattını incelemek için bir SELECT sorgusu yazıp çalıştırın.'
          : 'Write and run a SELECT query to inspect its live execution pipeline.',
      ],
      hasIndexOpportunity: false,
    };
  }

  // Execute any preceding DDL/DML statements (e.g. CREATE INDEX) on the active db first if needed,
  // and pick the last SELECT/WITH statement to visualize.
  const targetSql =
    [...statements]
      .reverse()
      .find((s) => /^\s*(SELECT|WITH)\b/i.test(s)) || statements[statements.length - 1];

  // 1. Physical EXPLAIN QUERY PLAN
  let physicalPlan: PhysicalPlanNode[] = [];
  const optimizationTips: string[] = [];
  let hasIndexOpportunity = false;

  try {
    const eqp = db.exec(`EXPLAIN QUERY PLAN ${targetSql}`);
    if (eqp.length > 0) {
      physicalPlan = buildPlanTree(eqp[0].values as (string | number | null)[][], locale);
      const flatDetails = eqp[0].values.map((r) => String(r[3] ?? ''));
      const hasFullScan = flatDetails.some((d) => /\bSCAN\b/i.test(d));
      const hasTempSort = flatDetails.some((d) => /USE TEMP B-TREE FOR ORDER BY/i.test(d));
      const hasIndexSearch = flatDetails.some((d) => /\bSEARCH\b.*\bINDEX\b/i.test(d));

      if (hasIndexSearch) {
        optimizationTips.push(
          isTr
            ? 'İndeks araması aktif: SQLite tüm satırları taramak yerine B-Tree indeks araması (SEARCH) kullanıyor.'
            : 'Index lookup active: SQLite is using a B-Tree index seek (SEARCH) instead of scanning every row.'
        );
      }
      if (hasFullScan && /\bWHERE\b/i.test(targetSql)) {
        hasIndexOpportunity = true;
        optimizationTips.push(
          isTr
            ? 'WHERE filtresiyle Tam Tablo Taraması tespit edildi: eşitlik/aralık filtre sütunlarınıza indeks eklemek SCAN adımını SEARCH USING INDEX haline getirebilir.'
            : 'Full Table Scan detected with a WHERE filter: adding an index on your equality/range filter columns can switch SCAN to SEARCH USING INDEX.'
        );
      }
      if (hasTempSort) {
        optimizationTips.push(
          isTr
            ? 'ORDER BY için geçici B-Tree sıralaması kullanıldı: sıralama sütununu bileşik indeksin sonuna eklemek ekstra sıralama işini ortadan kaldırır.'
            : 'Temp B-Tree sort used for ORDER BY: matching the sort column at the trailing edge of a composite index eliminates extra sorting work.'
        );
      }
      if (optimizationTips.length === 0) {
        optimizationTips.push(
          isTr
            ? 'Minimum ara bellek kullanımıyla temiz sorgu planı.'
            : 'Clean query plan with minimal intermediate buffering.'
        );
      }
    }
  } catch {
    // Non-SELECT statement or syntax error
  }

  // 2. Logical Step-by-Step Pipeline Snapshots
  const stages: ExecutionStageSnapshot[] = [];
  let withPrefix = '';
  let mainSelect = targetSql.trim();

  // Separate leading WITH CTE block if present so intermediate queries can reference CTEs!
  if (/^\s*WITH\b/i.test(mainSelect)) {
    const topHits = findTopLevelKeywordIndices(mainSelect, ['SELECT']);
    if (topHits.length > 0) {
      const mainSelectIdx = topHits[0].index;
      withPrefix = mainSelect.slice(0, mainSelectIdx).trim() + ' ';
      mainSelect = mainSelect.slice(mainSelectIdx).trim();
    }
  }

  const clauseKeywords = ['SELECT', 'FROM', 'WHERE', 'GROUP BY', 'HAVING', 'ORDER BY', 'LIMIT'];
  const hits = findTopLevelKeywordIndices(mainSelect, clauseKeywords);

  const isUnion = findTopLevelKeywordIndices(mainSelect, ['UNION ALL', 'UNION']).length > 0;
  const hasWindow = /\bOVER\s*\(/i.test(mainSelect);

  const extractSection = (kw: string): string | null => {
    const idxPos = hits.findIndex((h) => h.keyword === kw);
    if (idxPos === -1) return null;
    const start = hits[idxPos].index + kw.length;
    const end = idxPos + 1 < hits.length ? hits[idxPos + 1].index : mainSelect.length;
    return mainSelect.slice(start, end).trim();
  };

  const selectBody = extractSection('SELECT');
  const fromBody = extractSection('FROM');
  const whereBody = extractSection('WHERE');
  const groupBody = extractSection('GROUP BY');
  const havingBody = extractSection('HAVING');
  const orderBody = extractSection('ORDER BY');
  const limitBody = extractSection('LIMIT');

  const trySnapshot = (sql: string): { count: number | null; cols: string[]; rows: (string | number | null)[][] } => {
    try {
      const countRes = db.exec(`SELECT COUNT(*) AS cnt FROM (${sql})`);
      const count = countRes[0]?.values?.[0]?.[0] !== undefined ? Number(countRes[0].values[0][0]) : null;
      const sampleRes = db.exec(`SELECT * FROM (${sql}) LIMIT 6`);
      const cols = sampleRes[0]?.columns ?? [];
      const rows = (sampleRes[0]?.values as (string | number | null)[][]) ?? [];
      return { count, cols, rows };
    } catch {
      return { count: null, cols: [], rows: [] };
    }
  };

  let prevCount: number | null = null;
  let stepOrder = 1;

  const pushStage = (
    clause: ExecutionStageSnapshot['clause'],
    title: string,
    expression: string,
    explanation: string,
    snapshotSql?: string
  ) => {
    let snap = { count: null as number | null, cols: [] as string[], rows: [] as (string | number | null)[][] };
    if (snapshotSql) {
      snap = trySnapshot(snapshotSql);
    }
    const delta =
      snap.count !== null && prevCount !== null ? snap.count - prevCount : null;
    if (snap.count !== null) {
      prevCount = snap.count;
    }

    stages.push({
      id: `stage_${stepOrder}_${clause}`,
      order: stepOrder++,
      clause,
      title,
      expression: expression.slice(0, 1000),
      explanation,
      rowCount: snap.count,
      deltaFromPrev: delta,
      previewColumns: snap.cols,
      previewRows: snap.rows,
      isLiveSnapshot: snap.count !== null,
    });
  };

  if (fromBody && !isUnion) {
    // Check if FROM has JOINs so we can show FROM base table -> JOIN separately!
    const joinMatch = fromBody.match(/\b(INNER\s+JOIN|LEFT\s+OUTER\s+JOIN|LEFT\s+JOIN|CROSS\s+JOIN|JOIN)\b/i);
    if (joinMatch && joinMatch.index !== undefined) {
      const baseFrom = fromBody.slice(0, joinMatch.index).trim();
      const joinPart = fromBody.slice(joinMatch.index).trim();

      pushStage(
        'FROM',
        isTr ? 'Temel Tablo Taraması' : 'Base Table Scan',
        `FROM ${baseFrom}`,
        isTr
          ? '1. Adım: SQL, herhangi bir birleştirme veya filtre uygulanmadan önce sürücü tabloyu okur.'
          : 'Step 1: SQL reads the driving table before any joins or filters apply.',
        `${withPrefix}SELECT * FROM ${baseFrom}`
      );

      pushStage(
        'JOIN',
        isTr ? 'İlişkisel Birleştirme Genişlemesi' : 'Relational Join Expansion',
        joinPart,
        isTr
          ? '2. Adım: ON koşulları eşleştiğinde birleştirilen tablolardaki satırları bir araya getirir (LEFT JOIN için sol satırları korur).'
          : 'Step 2: Combines rows from joined tables whenever ON conditions match (or preserves left rows for LEFT JOIN).',
        `${withPrefix}SELECT * FROM ${fromBody}`
      );
    } else {
      pushStage(
        'FROM',
        isTr ? 'Kaynak Tablo Evreni' : 'Source Table Universe',
        `FROM ${fromBody}`,
        isTr
          ? 'SQL, girdi satırlarının çalışma kümesini oluşturmak için her zaman FROM ile başlar.'
          : 'SQL always begins with FROM to establish the working set of input rows.',
        `${withPrefix}SELECT * FROM ${fromBody}`
      );
    }

    if (whereBody) {
      pushStage(
        'WHERE',
        isTr ? 'Satır Düzeyinde Koşul Filtresi' : 'Row-Level Predicate Filter',
        `WHERE ${whereBody}`,
        isTr
          ? 'Her bir satırı koşulunuza göre değerlendirir ve eşleşmeyen satırları erken eler.'
          : 'Evaluates each individual row against your condition and discards non-matching rows early.',
        `${withPrefix}SELECT * FROM ${fromBody} WHERE ${whereBody}`
      );
    }

    if (groupBody) {
      const whereSql = whereBody ? ` WHERE ${whereBody}` : '';
      // Build a safe group preview query
      const firstGroupCols = groupBody
        .split(',')
        .map((g) => g.trim())
        .filter(Boolean)
        .slice(0, 3);
      const groupPreviewSelect = `${firstGroupCols.join(', ')}, COUNT(*) AS group_row_count`;
      pushStage(
        'GROUP BY',
        isTr ? 'Kümeleme ve Gruplama' : 'Bucket Consolidation',
        `GROUP BY ${groupBody}`,
        isTr
          ? 'Aynı anahtar değerlerini paylaşan satırları COUNT, SUM veya AVG için özet gruplara dönüştürür.'
          : 'Collapses rows sharing identical key values into summary groups ready for COUNT, SUM, or AVG.',
        `${withPrefix}SELECT ${groupPreviewSelect} FROM ${fromBody}${whereSql} GROUP BY ${groupBody}`
      );

      if (havingBody) {
        pushStage(
          'HAVING',
          isTr ? 'Kümeleme Sonrası Grup Filtresi' : 'Post-Aggregation Group Filter',
          `HAVING ${havingBody}`,
          isTr
            ? 'Küme koşullarını sağlamayan özet gruplarının tamamını eler (GROUP BY sonrasında çalışır).'
            : 'Filters out entire summary buckets that fail aggregate conditions (runs AFTER GROUP BY).',
          `${withPrefix}SELECT ${groupPreviewSelect} FROM ${fromBody}${whereSql} GROUP BY ${groupBody} HAVING ${havingBody}`
        );
      }
    }

    const coreBody =
      `FROM ${fromBody}` +
      (whereBody ? ` WHERE ${whereBody}` : '') +
      (groupBody ? ` GROUP BY ${groupBody}` : '') +
      (havingBody ? ` HAVING ${havingBody}` : '');

    if (hasWindow) {
      pushStage(
        'WINDOW',
        isTr ? 'Analitik Pencere Çerçevelemesi' : 'Analytical Window Framing',
        'OVER (PARTITION BY ... ORDER BY ...)',
        isTr
          ? 'Satırları çökertmeden bölümlenmiş satır çerçeveleri üzerinde sıralama, LAG/LEAD veya hareketli toplam hesaplar.'
          : 'Computes ranking, LAG/LEAD, or running totals across partitioned row frames without collapsing rows.',
        `${withPrefix}SELECT ${selectBody} ${coreBody}`
      );
    }

    if (selectBody) {
      pushStage(
        'SELECT',
        isTr ? 'Sütun Projeksiyonu ve Takma Adlar' : 'Column Projection & Aliases',
        `SELECT ${selectBody}`,
        isTr
          ? 'İfadeleri ve CASE dallarını hesaplar, yalnızca nihai çıktı sütunlarını seçer.'
          : 'Computes expressions, CASE branches, and projects only the final output columns.',
        `${withPrefix}SELECT ${selectBody} ${coreBody}`
      );
    }

    if (orderBody) {
      pushStage(
        'ORDER BY',
        isTr ? 'Deterministik Sıralama' : 'Deterministic Sorting',
        `ORDER BY ${orderBody}`,
        isTr
          ? 'Projeksiyon yapılmış sonuç satırlarını sütun takma adları veya ifadelere göre sıralar.'
          : 'Sorts the projected result rows using column aliases or expressions.',
        `${withPrefix}SELECT ${selectBody} ${coreBody} ORDER BY ${orderBody}`
      );
    }

    if (limitBody) {
      pushStage(
        'LIMIT',
        isTr ? 'Sonuç Dilimleme' : 'Result Slice Truncation',
        `LIMIT ${limitBody}`,
        isTr
          ? 'Yalnızca istenen satır sayısını döndürmek için son sıralı çıktı akışını keser.'
          : 'Slices the final sorted output stream to return only the requested row count.',
        targetSql
      );
    }
  } else {
    // Fallback for UNION or complex queries: still show live final snapshot!
    pushStage(
      'SELECT',
      isUnion
        ? isTr
          ? 'Bileşik Sorgu Akışı'
          : 'Compound Query Stream'
        : isTr
        ? 'Sorgu Yürütme Sonucu'
        : 'Query Execution Result',
      targetSql.slice(0, 120),
      isUnion
        ? isTr
          ? 'Her SELECT dalını bağımsız çalıştırır ve son sıralamadan önce satırları UNION / UNION ALL ile birleştirir.'
          : 'Executes each SELECT branch independently and stacks rows via UNION / UNION ALL before final sorting.'
        : isTr
        ? 'Sorgu hattını yürütür ve sonuç satırlarını projekte eder.'
        : 'Executes query pipeline and projects the resulting rows.',
      targetSql
    );
  }

  return {
    stages,
    physicalPlan,
    optimizationTips,
    hasIndexOpportunity,
  };
}
