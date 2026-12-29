import type { Locale } from '../i18n/types';
import type { DatasetDefinition, QueryAnalysisResult, TableSchema } from '../types';

export type ProTipCategory =
  | 'Indexing'
  | 'Projection'
  | 'SARGability'
  | 'Joins & Cardinality'
  | 'Aggregation & Windows'
  | 'Query Plan';

export type ProTipSeverity = 'critical' | 'recommended' | 'tip';

export interface ProTip {
  id: string;
  category: ProTipCategory;
  severity: ProTipSeverity;
  title: string;
  summary: string;
  whyItMatters: string;
  detectedSnippet?: string;
  suggestedSql?: string;
  applySql?: string;
  applyLabel?: string;
}

export interface ProTipDemo {
  id: string;
  title: string;
  badge: string;
  sql: string;
}

function stripCommentsAndStrings(sql: string): string {
  let out = '';
  let inSingle = false;
  let inDouble = false;
  let inLineComment = false;
  let inBlockComment = false;

  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    const next = sql[i + 1];

    if (inLineComment) {
      if (ch === '\n') {
        inLineComment = false;
        out += '\n';
      } else {
        out += ' ';
      }
      continue;
    }

    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        out += '  ';
        i++;
      } else {
        out += ch === '\n' ? '\n' : ' ';
      }
      continue;
    }

    if (!inSingle && !inDouble) {
      if (ch === '-' && next === '-') {
        inLineComment = true;
        out += '  ';
        i++;
        continue;
      }
      if (ch === '/' && next === '*') {
        inBlockComment = true;
        out += '  ';
        i++;
        continue;
      }
    }

    if (ch === "'" && !inDouble) {
      if (inSingle && next === "'") {
        out += '  ';
        i++;
        continue;
      }
      inSingle = !inSingle;
      out += "'";
      continue;
    }

    if (ch === '"' && !inSingle) {
      inDouble = !inDouble;
      out += '"';
      continue;
    }

    out += inSingle || inDouble ? ' ' : ch;
  }

  return out;
}

function extractTableAliases(
  cleanedSql: string,
  dataset: DatasetDefinition
): { aliasToTable: Map<string, TableSchema>; referencedTables: TableSchema[] } {
  const tableByName = new Map(dataset.tables.map((t) => [t.name.toLowerCase(), t]));
  const aliasToTable = new Map<string, TableSchema>();
  const referencedSet = new Set<TableSchema>();

  const regex = /\b(?:FROM|JOIN)\s+([a-zA-Z_][a-zA-Z0-9_]*)(?:\s+(?:AS\s+)?([a-zA-Z_][a-zA-Z0-9_]*))?/gi;
  const reserved = new Set([
    'where', 'join', 'inner', 'left', 'right', 'full', 'cross', 'on', 'group',
    'having', 'order', 'limit', 'union', 'except', 'intersect', 'set', 'values',
  ]);

  let match: RegExpExecArray | null;
  while ((match = regex.exec(cleanedSql)) !== null) {
    const tblName = match[1].toLowerCase();
    const table = tableByName.get(tblName);
    if (!table) continue;

    referencedSet.add(table);
    aliasToTable.set(tblName, table);

    const candidateAlias = match[2]?.toLowerCase();
    if (candidateAlias && !reserved.has(candidateAlias)) {
      aliasToTable.set(candidateAlias, table);
    }
  }

  return {
    aliasToTable,
    referencedTables: Array.from(referencedSet),
  };
}

function resolveColumnOwner(
  rawCol: string,
  aliasToTable: Map<string, TableSchema>,
  referencedTables: TableSchema[]
): { table: TableSchema; column: string; isPrimaryKey: boolean } | null {
  const parts = rawCol.split('.');
  if (parts.length === 2) {
    const alias = parts[0].toLowerCase();
    const colName = parts[1].toLowerCase();
    const table = aliasToTable.get(alias);
    if (!table) return null;
    const colDef = table.columns.find((c) => c.name.toLowerCase() === colName);
    if (!colDef) return null;
    return { table, column: colDef.name, isPrimaryKey: Boolean(colDef.isPrimaryKey) };
  }

  const colName = rawCol.toLowerCase();
  for (const tbl of referencedTables) {
    const colDef = tbl.columns.find((c) => c.name.toLowerCase() === colName);
    if (colDef) {
      return { table: tbl, column: colDef.name, isPrimaryKey: Boolean(colDef.isPrimaryKey) };
    }
  }
  return null;
}

function extractClauseBody(sql: string, startKw: RegExp, stopKw: RegExp): string {
  const startMatch = startKw.exec(sql);
  if (!startMatch) return '';
  const tail = sql.slice(startMatch.index + startMatch[0].length);
  const stopMatch = stopKw.exec(tail);
  return stopMatch ? tail.slice(0, stopMatch.index) : tail;
}

export function analyzeSqlProTips(
  sql: string,
  dataset: DatasetDefinition,
  analysis?: QueryAnalysisResult | null,
  locale: Locale = 'en'
): ProTip[] {
  const isTr = locale === 'tr';
  const trimmed = sql.trim();
  if (!trimmed) {
    return [
      {
        id: 'empty_prompt',
        category: 'Query Plan',
        severity: 'tip',
        title: isTr
          ? 'Canlı optimizasyon ipuçları için bir sorgu yazın veya yükleyin'
          : 'Write or load a query for live optimization tips',
        summary: isTr
          ? `Pro İpuçları, SQL sorgunuzu ${dataset.name} şemasına ve EXPLAIN QUERY PLAN çıktısına göre gerçek zamanlı inceler.`
          : `Pro Tips inspects your SQL against the ${dataset.name} schema and EXPLAIN QUERY PLAN in real time.`,
        whyItMatters: isTr
          ? 'Bağlamsal kurallar SELECT *, eksik bileşik indeksler, SARGable olmayan filtreler, NOT IN içindeki NULL tuzakları ve geçici B-Tree sıralamalarını tespit eder.'
          : 'Contextual rules flag SELECT *, missing composite indexes, non-SARGable filters, NULL traps in NOT IN, and temporary B-tree sorts.',
      },
    ];
  }

  const cleaned = stripCommentsAndStrings(sql);
  const upper = cleaned.toUpperCase();
  const tips: ProTip[] = [];
  const { aliasToTable, referencedTables } = extractTableAliases(cleaned, dataset);

  // 1. SELECT * detection (ignoring COUNT(*))
  const selectStarMatch = /\bSELECT\s+(?:DISTINCT\s+)?(?:([a-zA-Z_][a-zA-Z0-9_]*)\.)?\*(?=\s*(?:,|\bFROM\b|$))/i.exec(
    cleaned
  );
  if (selectStarMatch && !/\bCREATE\s+INDEX\b/i.test(cleaned)) {
    const alias = selectStarMatch[1]?.toLowerCase();
    const targetTable = alias ? aliasToTable.get(alias) : referencedTables[0];
    const explicitCols = targetTable
      ? targetTable.columns
          .slice(0, 5)
          .map((c) => (alias ? `${alias}.${c.name}` : c.name))
          .join(', ')
      : 'id, name, created_at';

    const rewriteSql = targetTable
      ? sql.replace(
          /(\bSELECT\s+(?:DISTINCT\s+)?)(?:[a-zA-Z_][a-zA-Z0-9_]*\.)?\*/i,
          `$1${explicitCols}`
        )
      : undefined;

    tips.push({
      id: 'avoid_select_star',
      category: 'Projection',
      severity: 'critical',
      title: isTr
        ? 'SELECT * kullanmayın — yalnızca gerekli sütunları seçin'
        : 'Avoid SELECT * — project only required columns',
      summary: targetTable
        ? isTr
          ? `"${targetTable.name}" tablosundan * seçmek, tüketicinin ihtiyaç duyduğu alanlar yerine her satırdaki ${targetTable.columns.length} sütunun tamamını getirir.`
          : `Selecting * from "${targetTable.name}" fetches all ${targetTable.columns.length} columns on every row instead of only the fields your consumer needs.`
        : isTr
        ? 'SELECT *, açık alanları seçmek yerine taranan her satırdaki tüm sütunları okur.'
        : 'SELECT * reads every column on every scanned row instead of projecting explicit fields.',
      whyItMatters: isTr
        ? 'Açık sütun seçimi bellek/ağ yükünü azaltır, şema değişimi hatalarını önler ve sorgu planlayıcının ana tablo yığınına dokunmadan kapsayıcı indeksten (covering index) yanıt vermesini sağlar.'
        : 'Explicit projections reduce memory/network payload, prevent schema-drift breakage, and allow the query planner to satisfy queries from a covering index without touching the base table heap.',
      detectedSnippet: selectStarMatch[0].trim(),
      suggestedSql: `SELECT ${explicitCols}\nFROM ${targetTable ? targetTable.name : '<table_name>'} ...`,
      applySql: rewriteSql,
      applyLabel: targetTable
        ? isTr
          ? `* yerine ${targetTable.name} sütunlarını yaz`
          : `Replace * with ${targetTable.name} columns`
        : undefined,
    });
  }

  // 2. Non-SARGable functions in WHERE & leading-wildcard LIKE
  const whereBody = extractClauseBody(
    cleaned,
    /\bWHERE\b/i,
    /\b(?:GROUP\s+BY|HAVING|ORDER\s+BY|LIMIT|UNION|INTERSECT|EXCEPT)\b|;/i
  );

  const nonSargableFn = /\b(SUBSTR|SUBSTRING|STRFTIME|DATE|DATETIME|YEAR|MONTH|LOWER|UPPER|TRIM|COALESCE|IFNULL|ABS|ROUND)\s*\(\s*([a-zA-Z_][a-zA-Z0-9_.]*)/i.exec(
    whereBody
  );
  if (nonSargableFn) {
    const fnName = nonSargableFn[1].toUpperCase();
    const colRef = nonSargableFn[2];
    const owner = resolveColumnOwner(colRef, aliasToTable, referencedTables);
    const colLabel = owner ? `${owner.table.name}.${owner.column}` : colRef;

    tips.push({
      id: 'non_sargable_where',
      category: 'SARGability',
      severity: 'critical',
      title: isTr
        ? `WHERE içindeki SARGable olmayan ${fnName}() indeks aramasını devre dışı bırakır`
        : `Non-SARGable ${fnName}() in WHERE disables index seeks`,
      summary: isTr
        ? `"${colLabel}" sütununu ${fnName}(...) içine almak, SQLite’ın B-Tree indeks araması yapmak yerine her satırda fonksiyonu hesaplamasına neden olur.`
        : `Wrapping "${colLabel}" inside ${fnName}(...) forces SQLite to evaluate the function on every row instead of seeking a B-Tree index.`,
      whyItMatters: isTr
        ? 'İndeksler dönüştürülmüş çıktıları değil ham sütun değerlerini saklar. Tarih/önek fonksiyonlarını yarı açık aralık koşullarına (>= ve <) dönüştürün veya ifade indeksi oluşturun.'
        : 'Indexes store raw column values, not transformed outputs. Rewrite date/prefix functions into half-open range predicates (>= and <) or create an expression index.',
      detectedSnippet: `${fnName}(${colRef}, ...)`,
      suggestedSql:
        fnName === 'SUBSTR' || fnName === 'SUBSTRING' || fnName === 'STRFTIME' || fnName === 'DATE'
          ? isTr
            ? `-- İndeks dostu yarı açık aralık yazımı:\nWHERE ${colRef} >= '2025-08-01' AND ${colRef} < '2025-09-01'`
            : `-- Index-friendly half-open range rewrite:\nWHERE ${colRef} >= '2025-08-01' AND ${colRef} < '2025-09-01'`
          : isTr
          ? `-- Veya SQLite/PostgreSQL içinde doğrudan ifadeyi indeksleyin:\nCREATE INDEX idx_expr ON ${owner?.table.name ?? 'table_name'}(${fnName}(${owner?.column ?? colRef}));`
          : `-- Or index the exact expression in SQLite/PostgreSQL:\nCREATE INDEX idx_expr ON ${owner?.table.name ?? 'table_name'}(${fnName}(${owner?.column ?? colRef}));`,
    });
  }

  if (/\bLIKE\s+'%/i.test(sql)) {
    tips.push({
      id: 'leading_wildcard_like',
      category: 'SARGability',
      severity: 'recommended',
      title: isTr
        ? "Başında joker karakter olan LIKE '%...' B-Tree önek aramasını engeller"
        : "Leading wildcard LIKE '%...' prevents B-Tree prefix seek",
      summary: isTr
        ? '"%" ile başlayan bir desen tam taramaya zorlar; çünkü B-Tree girdileri ilk karakterden itibaren sıralanır.'
        : 'A pattern starting with "%" forces a full scan because B-Tree entries are sorted from the first character.',
      whyItMatters: isTr
        ? 'Mümkün olduğunda motorun aralık araması yapabilmesi için sonda joker ("terim%") kullanın veya alt dize aramalarını FTS5 / trigram metin indeksine taşıyın.'
        : 'Use a trailing prefix ("term%") when possible so the engine can seek the prefix range, or move substring searches to an FTS5 / trigram text index.',
      detectedSnippet: "LIKE '%...'",
      suggestedSql: isTr
        ? "-- Sondaki önek B-Tree aralık araması kullanır:\nWHERE column_name LIKE 'prefix%'"
        : "-- Trailing prefix uses B-Tree range seek:\nWHERE column_name LIKE 'prefix%'",
    });
  }

  // 3. NOT IN (SELECT ...) NULL trap
  if (/\bNOT\s+IN\s*\(\s*SELECT\b/i.test(cleaned)) {
    tips.push({
      id: 'not_in_null_trap',
      category: 'Joins & Cardinality',
      severity: 'critical',
      title: isTr
        ? 'NOT IN (SELECT ...) içinde tek bir NULL bile varsa sessizce 0 satır döndürür'
        : 'NOT IN (SELECT ...) silently returns 0 rows if any NULL exists',
      summary: isTr
        ? 'SQL üç değerli mantığı "x NOT IN (a, NULL)" ifadesini UNKNOWN olarak değerlendirir ve tüm satırları eler.'
        : 'SQL three-valued logic evaluates "x NOT IN (a, NULL)" to UNKNOWN, filtering out every single row.',
      whyItMatters: isTr
        ? 'NOT EXISTS NULL değerleri güvenle işler, anti-semi-join ile ilk eşleşmede kısa devre yapar ve bellekte NULL duyarlı liste kurmadan indeksleri temizce kullanır.'
        : 'NOT EXISTS handles NULLs safely, short-circuits on the first match via an anti-semi-join, and uses indexes cleanly without building an in-memory NULL-sensitive list.',
      detectedSnippet: 'NOT IN (SELECT ...)',
      suggestedSql:
        'WHERE NOT EXISTS (\n  SELECT 1\n  FROM child_table c\n  WHERE c.fk_id = parent.pk_id\n)',
    });
  }

  // 4. SELECT DISTINCT + JOIN fan-out smell
  if (/\bSELECT\s+DISTINCT\b/i.test(cleaned) && /\bJOIN\b/i.test(cleaned)) {
    tips.push({
      id: 'distinct_join_fanout',
      category: 'Joins & Cardinality',
      severity: 'recommended',
      title: isTr
        ? 'JOIN ile SELECT DISTINCT kullanımı genellikle 1’e-çok birleştirme şişmesini gizler'
        : 'SELECT DISTINCT with JOIN often masks a 1-to-many join fan-out',
      summary: isTr
        ? 'Alt tabloyu birleştirmek, DISTINCT tüm sonuç kümesini tekilleştirmeden önce üst satırları çoğaltır.'
        : 'Joining a child table multiplies parent rows before DISTINCT deduplicates the entire result set.',
      whyItMatters: isTr
        ? 'Satırları şişirip sonra sıralama/hash ile tekilleştirmek yerine varlığı WHERE EXISTS (...) ile filtreleyin veya alt tabloyu CTE içinde önceden kümeleyin.'
        : 'Instead of inflating rows and sorting/hashing to remove duplicates, filter existence with WHERE EXISTS (...) or pre-aggregate the child table inside a CTE.',
      detectedSnippet: 'SELECT DISTINCT ... JOIN ...',
      suggestedSql:
        'SELECT p.id, p.name\nFROM parent_table p\nWHERE EXISTS (\n  SELECT 1 FROM child_table c WHERE c.parent_id = p.id\n);',
    });
  }

  // 5. Contextual Index Recommendations based on WHERE + JOIN + ORDER BY + physicalPlan
  const tableScanTargets = new Set(
    (analysis?.physicalPlan ?? [])
      .filter((n) => n.operationType === 'SCAN')
      .map((n) => {
        const m = /\bSCAN\s+([a-zA-Z_][a-zA-Z0-9_]*)/i.exec(n.detail);
        return m ? m[1].toLowerCase() : '';
      })
      .filter(Boolean)
  );

  const perTableCols = new Map<
    string,
    { table: TableSchema; equality: Set<string>; range: Set<string>; sort: Set<string> }
  >();

  const ensureBucket = (table: TableSchema) => {
    const key = table.name.toLowerCase();
    if (!perTableCols.has(key)) {
      perTableCols.set(key, { table, equality: new Set(), range: new Set(), sort: new Set() });
    }
    return perTableCols.get(key)!;
  };

  // Equality predicates in WHERE
  const eqRegex = /\b([a-zA-Z_][a-zA-Z0-9_.]*)\s*(?:=|\bIN\b)/gi;
  let m: RegExpExecArray | null;
  while ((m = eqRegex.exec(whereBody)) !== null) {
    const owner = resolveColumnOwner(m[1], aliasToTable, referencedTables);
    if (owner && !owner.isPrimaryKey) {
      ensureBucket(owner.table).equality.add(owner.column);
    }
  }

  // Range predicates in WHERE
  const rangeRegex = /\b([a-zA-Z_][a-zA-Z0-9_.]*)\s*(?:>=|<=|>|<|\bBETWEEN\b)/gi;
  while ((m = rangeRegex.exec(whereBody)) !== null) {
    const owner = resolveColumnOwner(m[1], aliasToTable, referencedTables);
    if (owner && !owner.isPrimaryKey) {
      ensureBucket(owner.table).range.add(owner.column);
    }
  }

  // Foreign keys in JOIN ON
  const joinOnRegex = /\bON\s+([a-zA-Z_][a-zA-Z0-9_.]*)\s*=\s*([a-zA-Z_][a-zA-Z0-9_.]*)/gi;
  while ((m = joinOnRegex.exec(cleaned)) !== null) {
    for (const side of [m[1], m[2]]) {
      const owner = resolveColumnOwner(side, aliasToTable, referencedTables);
      if (owner && !owner.isPrimaryKey) {
        ensureBucket(owner.table).equality.add(owner.column);
      }
    }
  }

  // ORDER BY columns
  const orderBody = extractClauseBody(
    cleaned,
    /\bORDER\s+BY\b/i,
    /\b(?:LIMIT|UNION|INTERSECT|EXCEPT)\b|;/i
  );
  const orderColRegex = /\b([a-zA-Z_][a-zA-Z0-9_.]*)(?:\s+(?:ASC|DESC))?/gi;
  while ((m = orderColRegex.exec(orderBody)) !== null) {
    const tok = m[1].toUpperCase();
    if (tok === 'ASC' || tok === 'DESC' || tok === 'NULLS' || tok === 'FIRST' || tok === 'LAST') continue;
    const owner = resolveColumnOwner(m[1], aliasToTable, referencedTables);
    if (owner && !owner.isPrimaryKey) {
      ensureBucket(owner.table).sort.add(owner.column);
    }
  }

  // Emit up to 2 concrete index recommendations
  let indexTipsAdded = 0;
  for (const bucket of perTableCols.values()) {
    if (indexTipsAdded >= 2) break;
    const orderedCols: string[] = [];
    for (const c of bucket.equality) {
      if (!orderedCols.includes(c)) orderedCols.push(c);
    }
    for (const c of bucket.range) {
      if (!orderedCols.includes(c)) orderedCols.push(c);
    }
    if (orderedCols.length === 0) {
      for (const c of bucket.sort) {
        if (!orderedCols.includes(c)) orderedCols.push(c);
      }
    } else if (bucket.range.size === 0) {
      // Sort column can ride cleanly after equality columns
      for (const c of bucket.sort) {
        if (!orderedCols.includes(c) && orderedCols.length < 3) orderedCols.push(c);
      }
    }

    if (orderedCols.length === 0) continue;

    const isScannedInPlan = tableScanTargets.has(bucket.table.name.toLowerCase());
    const idxName = `idx_${bucket.table.name}_${orderedCols.slice(0, 3).join('_')}`.slice(0, 48);
    const colsSql = orderedCols.slice(0, 3).join(', ');
    const createIndexSql = `CREATE INDEX IF NOT EXISTS ${idxName} ON ${bucket.table.name}(${colsSql});`;

    tips.push({
      id: `index_suggest_${bucket.table.name}`,
      category: 'Indexing',
      severity: isScannedInPlan ? 'critical' : 'recommended',
      title: isScannedInPlan
        ? isTr
          ? `"${bucket.table.name}" üzerinde tam SCAN tespit edildi — B-Tree indeksi ekleyin`
          : `Full SCAN detected on "${bucket.table.name}" — add a B-Tree index`
        : isTr
        ? `"${bucket.table.name}" için önerilen indeks (${colsSql})`
        : `Suggested index for "${bucket.table.name}" (${colsSql})`,
      summary: isScannedInPlan
        ? isTr
          ? `EXPLAIN QUERY PLAN, SQLite’ın "${bucket.table.name}" tablosundaki her satırı taradığını gösteriyor. (${colsSql}) indekslemesi bu tam taramayı O(log N) B-Tree aramasına dönüştürür.`
          : `EXPLAIN QUERY PLAN shows SQLite scanning every row of "${bucket.table.name}". Indexing (${colsSql}) converts that full scan into an O(log N) B-Tree seek.`
        : isTr
        ? `Sorgunuz "${bucket.table.name}" tablosunu (${colsSql}) üzerinde filtreliyor veya birleştiriyor. Önce-Eşitlik, Sonra-Aralık sırasındaki bir indeks 1.000+ satırda aramaları hızlandırır.`
        : `Your query filters or joins "${bucket.table.name}" on (${colsSql}). An index following Equality-First, Range-Second ordering accelerates lookups on 1,000+ rows.`,
      whyItMatters:
        orderedCols.length > 1
          ? isTr
            ? 'Bileşik indeksler soldan sağa çalışır: aralık veya sıralama sütununun her eşleşen önek içinde bitişik kalması için eşitlik koşullarını (=, IN) başa koyun.'
            : 'Composite indexes work left-to-right: place equality predicates (=, IN) first so the range or sort column stays contiguous within each matching prefix.'
          : isTr
          ? 'PK olmayan filtre veya yabancı anahtar sütunlarında indeks olmadan veritabanı motoru tablonun her sayfasını sırayla okur.'
          : 'Without an index on non-PK filter or foreign-key columns, the database engine reads every page of the table sequentially.',
      suggestedSql: createIndexSql,
    });
    indexTipsAdded++;
  }

  // 6. Temp B-Tree sort or LIMIT without ORDER BY
  const hasTempSort = (analysis?.physicalPlan ?? []).some(
    (n) => n.operationType === 'SORT' || /TEMP\s+B-TREE/i.test(n.detail)
  );
  if (hasTempSort) {
    tips.push({
      id: 'temp_btree_sort',
      category: 'Query Plan',
      severity: 'recommended',
      title: isTr
        ? 'Yürütme planı satırları sıralamak için geçici bir TEMP B-TREE kuruyor'
        : 'Execution plan builds a TEMP B-TREE to sort rows',
      summary: isTr
        ? 'SQLite, ORDER BY veya GROUP BY gereksinimini karşılamak için satırları bellek/diskte geçici bir B-Tree içine alıyor.'
        : 'SQLite is buffering rows into a temporary B-Tree in memory/disk to satisfy ORDER BY or GROUP BY.',
      whyItMatters: isTr
        ? 'Bileşik indeksin son sütununu ORDER BY ifadesiyle hizalamak, motorun satırları zaten sıralı okumasını ve LIMIT durumunda erken durmasını sağlar.'
        : 'Aligning your composite index trailing column with the ORDER BY expression lets the engine stream rows already in sorted order and stop early on LIMIT.',
    });
  } else if (/\bLIMIT\s+\d+/i.test(upper) && !/\bORDER\s+BY\b/i.test(upper)) {
    tips.push({
      id: 'limit_without_order',
      category: 'Query Plan',
      severity: 'tip',
      title: isTr
        ? 'ORDER BY olmadan kullanılan LIMIT rastgele depolama sırası döndürür'
        : 'LIMIT used without ORDER BY returns arbitrary storage order',
      summary: isTr
        ? 'ORDER BY olmadan LIMIT, motorun ilk okuduğu satırları seçer — bu sıra eklemeler veya indeks değişikliklerinden sonra değişebilir.'
        : 'Without ORDER BY, LIMIT picks whichever rows the engine reads first—which can shift after inserts or index changes.',
      whyItMatters: isTr
        ? 'Sayfalama veya İlk-N tutarlılığı önemli olduğunda her zaman deterministik bir ORDER BY (ve birincil anahtar gibi benzersiz bir eşitlik bozucu) ekleyin.'
        : 'Add a deterministic ORDER BY (plus a unique tie-breaker like primary key) whenever pagination or Top-N consistency matters.',
      detectedSnippet: isTr ? 'ORDER BY olmadan LIMIT' : 'LIMIT without ORDER BY',
    });
  }

  // 7. OR across different columns
  const multiColOr = /\b([a-zA-Z_][a-zA-Z0-9_.]*)\s*=\s*[^;\n]+\bOR\b\s+([a-zA-Z_][a-zA-Z0-9_.]*)\s*=/i.exec(
    whereBody
  );
  if (multiColOr && multiColOr[1].toLowerCase() !== multiColOr[2].toLowerCase()) {
    tips.push({
      id: 'or_across_columns',
      category: 'SARGability',
      severity: 'tip',
      title: isTr
        ? `"${multiColOr[1]}" ve "${multiColOr[2]}" arasındaki OR tek indeks aramasını sınırlar`
        : `OR across "${multiColOr[1]}" and "${multiColOr[2]}" limits single-index seeks`,
      summary: isTr
        ? 'Tek bir B-Tree indeksi, OR koşulu altında birbirinden bağımsız iki sütunu aynı anda arayamaz.'
        : 'A single B-Tree index cannot seek two independent columns simultaneously under an OR condition.',
      whyItMatters: isTr
        ? 'Her sütunda ayrı indeksi olan büyük tablolarda OR ifadesini UNION ALL ile birleştirilmiş iki indeksli dala dönüştürmek tam taramayı iki hızlı indeks aramasına çevirebilir.'
        : 'On large tables with separate indexes on each column, rewriting OR as two indexed branches joined with UNION ALL can turn a full table scan into two fast index seeks.',
      detectedSnippet: `${multiColOr[1]} = ... OR ${multiColOr[2]} = ...`,
    });
  }

  // 8. UNION vs UNION ALL
  if (/\bUNION\b(?!\s+ALL\b)/i.test(upper)) {
    tips.push({
      id: 'union_vs_union_all',
      category: 'Aggregation & Windows',
      severity: 'tip',
      title: isTr
        ? 'Birleştirilen dallar kesişemiyorsa UNION ALL kullanın'
        : 'Use UNION ALL if combined branches cannot overlap',
      summary: isTr
        ? 'Yalın UNION, her iki sonuç kümesi üzerinde fazladan sıralama/hash tekilleştirme geçişi yapar.'
        : 'Plain UNION performs an extra sort/hash deduplication pass across both result sets.',
      whyItMatters: isTr
        ? 'Dallar zaten birbirinden ayrık olduğunda (ör. farklı durumlar veya tarih aralıkları) UNION ALL sıralama maliyetini ortadan kaldırır ve satırları anında aktarır.'
        : 'When branches are already mutually exclusive (e.g., distinct statuses or date ranges), UNION ALL avoids sorting overhead and streams rows immediately.',
      detectedSnippet: isTr ? 'UNION (tekilleştirmeli)' : 'UNION (deduplicating)',
    });
  }

  // 9. HAVING without aggregate -> push down to WHERE
  const havingBody = extractClauseBody(
    cleaned,
    /\bHAVING\b/i,
    /\b(?:ORDER\s+BY|LIMIT|UNION|INTERSECT|EXCEPT)\b|;/i
  );
  if (havingBody && !/\b(?:COUNT|SUM|AVG|MIN|MAX|TOTAL|GROUP_CONCAT)\s*\(/i.test(havingBody)) {
    tips.push({
      id: 'having_without_aggregate',
      category: 'Aggregation & Windows',
      severity: 'recommended',
      title: isTr
        ? 'Kümeleme içermeyen HAVING filtrelerini WHERE içine taşıyın'
        : 'Move non-aggregate HAVING filters into WHERE',
      summary: isTr
        ? 'HAVING ifadeniz bir kümeleme fonksiyonuna başvurmuyor; yani satırlar elenmeden önce gereksiz yere gruplanıyor.'
        : 'Your HAVING clause does not reference an aggregate function, meaning rows are grouped before being discarded.',
      whyItMatters: isTr
        ? 'WHERE içinde filtrelemek eşleşmeyen satırları erken aşamada eler ve veritabanı GROUP BY hash sepetleri kurmadan indekslerden yararlanabilir.'
        : 'Filtering in WHERE discards non-matching rows early (and can leverage indexes) before the database builds GROUP BY hash buckets.',
      detectedSnippet: `HAVING ${havingBody.trim().slice(0, 48)}`,
    });
  }

  // 10. Running window SUM/AVG without ROWS BETWEEN
  if (
    /\b(?:SUM|AVG)\s*\([^)]*\)\s*OVER\s*\([^)]*\bORDER\s+BY\b(?![^)]*\b(?:ROWS|RANGE|GROUPS)\s+BETWEEN\b)/i.test(
      upper
    )
  ) {
    tips.push({
      id: 'window_frame_default',
      category: 'Aggregation & Windows',
      severity: 'tip',
      title: isTr
        ? 'Hareketli pencere kümelemesi varsayılan olarak RANGE eş-gruplaması kullanır'
        : 'Running window aggregate defaults to RANGE peer-grouping',
      summary: isTr
        ? 'Açık bir çerçeve belirtilmeden yazılan SUM/AVG() OVER (ORDER BY ...), varsayılan olarak RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW kullanır.'
        : 'SUM/AVG() OVER (ORDER BY ...) without an explicit frame defaults to RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW.',
      whyItMatters: isTr
        ? 'ORDER BY yinelenen zaman damgaları veya değerler içeriyorsa RANGE eşit satırları birlikte toplar. Kesin satır satır birikim için ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW ekleyin.'
        : 'If ORDER BY contains duplicate timestamps or values, RANGE bundles tied rows together into the running total. Add ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW for strict row-by-row accumulation.',
      suggestedSql: 'SUM(amount) OVER (\n  ORDER BY created_at, id\n  ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n)',
    });
  }

  // 11. Positive confirmation if no issues found
  if (tips.length === 0) {
    const searchCount = (analysis?.physicalPlan ?? []).filter(
      (n) => n.operationType === 'SEARCH' || n.operationType === 'INDEX'
    ).length;

    tips.push({
      id: 'clean_query',
      category: 'Query Plan',
      severity: 'tip',
      title: isTr
        ? 'Temiz sorgu yapısı — sıfır anti-kalıp tespit edildi'
        : 'Clean query structure — zero anti-patterns detected',
      summary:
        searchCount > 0
          ? isTr
            ? `Sorgunuz açık sütun seçimi, SARGable koşullar ve fiziksel planında ${searchCount} adet indeksli SEARCH işlemi kullanıyor.`
            : `Your query uses explicit column projection, SARGable predicates, and ${searchCount} indexed SEARCH operation(s) in its physical plan.`
          : isTr
          ? 'Sorgunuz SELECT *, SARGable olmayan fonksiyon sarmalayıcıları ve kardinalite tuzaklarından kaçınıyor.'
          : 'Your query avoids SELECT *, non-SARGable function wrappers, and cardinality traps.',
      whyItMatters: isTr
        ? 'Sorguyu çalıştırıp Yürütme Görselleştiricisini inceleyerek FROM/WHERE aşamasında satır daralmasını doğrulayın ve kalan SCAN adımlarını SEARCH’e çevirecek hedefli indeks fırsatlarını kontrol edin.'
        : 'Run the query and inspect the Execution Visualizer to verify row-count reduction at FROM/WHERE and check whether adding a targeted index turns any remaining SCAN into a SEARCH.',
    });
  }

  return tips;
}

export function getProTipDemos(dataset: DatasetDefinition, locale: Locale = 'en'): ProTipDemo[] {
  const isTr = locale === 'tr';
  const primary = dataset.tables[0];
  const secondary = dataset.tables[1] ?? dataset.tables[0];
  const textCol =
    primary.columns.find((c) => c.type === 'TEXT' && !c.isPrimaryKey)?.name ?? primary.columns[1]?.name ?? primary.columns[0].name;
  const fkOnSecondary =
    secondary.columns.find((c) => c.foreignKey?.table === primary.name)?.name ??
    primary.columns[0].name;
  const pkOnPrimary = primary.columns.find((c) => c.isPrimaryKey)?.name ?? primary.columns[0].name;

  return [
    {
      id: 'demo_select_star',
      title: isTr ? 'SELECT * + Tam Tablo Taraması' : 'SELECT * + Full Table Scan',
      badge: isTr ? 'Projeksiyon & İndeks' : 'Projection & Index',
      sql: `SELECT *\nFROM ${primary.name}\nWHERE ${textCol} IS NOT NULL\nLIMIT 25;`,
    },
    {
      id: 'demo_non_sargable',
      title: isTr ? 'WHERE İçinde SARGable Olmayan Fonksiyon' : 'Non-SARGable Function in WHERE',
      badge: 'SARGability',
      sql: `SELECT ${pkOnPrimary}, ${textCol}\nFROM ${primary.name}\nWHERE LOWER(${textCol}) = 'active'\nORDER BY ${textCol};`,
    },
    {
      id: 'demo_not_in',
      title: isTr ? 'NOT IN (SELECT ...) NULL Tehlikesi' : 'NOT IN (SELECT ...) NULL Hazard',
      badge: isTr ? 'Kardinalite Tuzağı' : 'Cardinality Trap',
      sql: `SELECT p.${pkOnPrimary}, p.${textCol}\nFROM ${primary.name} p\nWHERE p.${pkOnPrimary} NOT IN (\n  SELECT s.${fkOnSecondary}\n  FROM ${secondary.name} s\n)\nLIMIT 20;`,
    },
    {
      id: 'demo_distinct_join',
      title: isTr ? 'Join Şişmesini Gizleyen DISTINCT' : 'DISTINCT Masking Join Fan-Out',
      badge: isTr ? 'Join Hijyeni' : 'Join Hygiene',
      sql: `SELECT DISTINCT p.${pkOnPrimary}, p.${textCol}\nFROM ${primary.name} p\nJOIN ${secondary.name} s\n  ON p.${pkOnPrimary} = s.${fkOnSecondary}\nLIMIT 25;`,
    },
  ];
}
