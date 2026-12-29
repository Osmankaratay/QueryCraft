import type { CurriculumUnit } from '../types';

export const CURRICULUM_UNITS: CurriculumUnit[] = [
  {
    id: 'u01',
    number: 1,
    title: 'Retrieval, Projection & Deterministic Sorting',
    titleTr: 'Temel Okuma, Sütun Seçimi ve Deterministik Sıralama',
    summary:
      'Isolate source table grain with FROM, project explicit columns & inline arithmetic AS aliases, remove duplicates via DISTINCT, apply single-predicate WHERE filters, and sort deterministically with ORDER BY & LIMIT/OFFSET.',
    summaryTr:
      'FROM ile kaynak satır tanecikliliğini belirleyin, açık SELECT sütunları ve AS takma adları kurun, DISTINCT ile tekilleştirin, temel WHERE filtreleri yazın ve ORDER BY / LIMIT / OFFSET ile deterministik sıralayın.',
    tier: 1,
    lessonIds: ['l01', 'l02', 'l03', 'l04', 'l05'],
    targetDatasetIds: ['ecommerce', 'healthcare', 'logistics', 'media', 'fintech', 'saas'],
  },
  {
    id: 'u02',
    number: 2,
    title: 'Boolean Precedence, Ranges & Pattern Matching',
    titleTr: 'Mantıksal Öncelik, Aralıklar ve Desen Eşleştirme',
    summary:
      'Control compound predicate precedence (NOT → AND → OR) with explicit parentheses, evaluate discrete IN / NOT IN sets and inclusive BETWEEN bounds, and filter prefix/infix wildcards with LIKE.',
    summaryTr:
      'NOT → AND → OR önceliğini parantezlerle yönetin, IN / NOT IN kümeleri ve kapsayıcı BETWEEN aralıkları kurun, LIKE joker karakterleriyle (% ve _) kalıp aramaları yapın.',
    tier: 1,
    lessonIds: ['l06', 'l07', 'l08'],
    targetDatasetIds: ['ecommerce', 'healthcare', 'saas', 'logistics', 'fintech', 'media'],
  },
  {
    id: 'u03',
    number: 3,
    title: 'NULL Hygiene, String Cleanup & Numeric Precision',
    titleTr: 'NULL Hijyeni, Metin Temizliği ve Sayısal Hassasiyet',
    summary:
      'Master SQL Three-Valued Logic (IS NULL / IS NOT NULL), substitute defaults via COALESCE and zero-guards via NULLIF, normalize strings (TRIM, UPPER, LOWER, SUBSTR, LENGTH, ||), and prevent integer division truncation with CAST & ROUND.',
    summaryTr:
      'SQL Üç Değerli Mantığını (IS NULL / IS NOT NULL) yönetin, COALESCE ve NULLIF ile güvenli varsayılanlar kurun, metin fonksiyonları ve CAST / ROUND ile sayısal hassasiyet sağlayın.',
    tier: 1,
    lessonIds: ['l09', 'l10', 'l11', 'l12'],
    targetDatasetIds: ['ecommerce', 'healthcare', 'saas', 'logistics', 'fintech', 'media'],
  },
  {
    id: 'u04',
    number: 4,
    title: 'Aggregations, Grouping Grain & Conditional Pivots',
    titleTr: 'Kümeleme, Gruplama Tanecikliliği ve Koşullu Pivotlar',
    summary:
      'Distinguish COUNT(*), COUNT(col), and COUNT(DISTINCT), compute SUM/AVG/MIN/MAX KPIs, enforce GROUP BY grain discipline, separate WHERE vs HAVING filters, build CASE WHEN pivots, and slice STRFTIME/JULIANDAY time cohorts.',
    summaryTr:
      'COUNT çeşitleri ve SUM/AVG/MIN/MAX metrikleriyle doğru GROUP BY tanecikliliği kurun, WHERE ile HAVING farkını uygulayın, CASE WHEN pivotları ve STRFTIME/JULIANDAY tarih kohortları oluşturun.',
    tier: 2,
    lessonIds: ['l13', 'l14', 'l15', 'l16', 'l17', 'l18'],
    targetDatasetIds: ['ecommerce', 'healthcare', 'saas', 'logistics', 'fintech', 'media'],
  },
  {
    id: 'u05',
    number: 5,
    title: 'Relational Joins & Self-Referential Hierarchies',
    titleTr: 'İlişkisel Birleştirmeler ve Hiyerarşik Öz-Birleştirmeler',
    summary:
      'Connect normalized schemas via INNER JOIN without fan-out inflation, preserve optional entities with LEFT JOIN ON-vs-WHERE placement, isolate unmatched parents via anti-joins, traverse multi-hop paths, and build self-joins.',
    summaryTr:
      'INNER JOIN ile satır çoğalmasını önleyin, LEFT JOIN ON-vs-WHERE disipliniyle sıfırlı kayıtları koruyun, anti-join dışlamaları, çok adımlı şema geçişleri ve öz-birleştirmeler kurun.',
    tier: 3,
    lessonIds: ['l19', 'l20', 'l21', 'l22'],
    targetDatasetIds: ['ecommerce', 'healthcare', 'saas', 'logistics', 'fintech', 'media'],
  },
  {
    id: 'u06',
    number: 6,
    title: 'Set Algebra & Subquery Filtering',
    titleTr: 'Küme Cebiri ve Alt Sorgu Filtreleme',
    summary:
      'Stack aligned row streams with UNION / UNION ALL, isolate overlaps and differences with INTERSECT / EXCEPT, benchmark against scalar and IN subqueries, write correlated per-group predicates, and short-circuit with EXISTS / NOT EXISTS.',
    summaryTr:
      'UNION / UNION ALL ile dikey yığınlama, INTERSECT / EXCEPT ile küme cebiri, skaler/ilişkili alt sorgular ve kısa devre yapan EXISTS / NOT EXISTS yarı-birleştirmeleri yazın.',
    tier: 4,
    lessonIds: ['l23', 'l24', 'l25', 'l26', 'l27'],
    targetDatasetIds: ['ecommerce', 'healthcare', 'saas', 'logistics', 'fintech', 'media'],
  },
  {
    id: 'u07',
    number: 7,
    title: 'Modular CTE Pipelines & Recursive Traversals',
    titleTr: 'Modüler CTE Boru Hatları ve Özyinelemeli Geçişler',
    summary:
      'Architect linear multi-stage WITH CTE pipelines, isolate 1:N fan-out branches in independent pre-aggregated CTEs before joining, and traverse hierarchical trees or synthetic series using WITH RECURSIVE.',
    summaryTr:
      'Doğrusal çok aşamalı WITH CTE boru hatları tasarlayın, 1:N satır çoğalmasını bağımsız ön-kümeleme CTE’leriyle önleyin ve WITH RECURSIVE ile hiyerarşi/seri geçişleri kurun.',
    tier: 4,
    lessonIds: ['l28', 'l35'],
    targetDatasetIds: ['ecommerce', 'healthcare', 'saas', 'logistics', 'fintech', 'media'],
  },
  {
    id: 'u08',
    number: 8,
    title: 'Window Partitions & Per-Group Ranking',
    titleTr: 'Pencere Bölümleri ve Grup İçi Sıralama',
    summary:
      'Compute non-collapsing OVER() and PARTITION BY ratios and shares without shrinking row grain, and extract Top-N-per-group or quartile cohorts via ROW_NUMBER, RANK, DENSE_RANK, and NTILE.',
    summaryTr:
      'Satırları daraltmayan OVER() ve PARTITION BY oran/pay metrikleri hesaplayın; ROW_NUMBER, RANK, DENSE_RANK ve NTILE ile grup içi İlk-N ve çeyreklik sıralamaları kurun.',
    tier: 5,
    lessonIds: ['l29', 'l30'],
    targetDatasetIds: ['ecommerce', 'healthcare', 'saas', 'logistics', 'fintech', 'media'],
  },
  {
    id: 'u09',
    number: 9,
    title: 'Sequential Time-Series & Frame Windows',
    titleTr: 'Ardışık Zaman Serisi ve Pencere Çerçeveleri',
    summary:
      'Measure period-over-period growth and consecutive gaps with LAG / LEAD, anchor partition baselines with FIRST_VALUE / LAST_VALUE, and compute cumulative sums and rolling moving averages with explicit ROWS BETWEEN frames.',
    summaryTr:
      'LAG / LEAD ile dönem farkları ve ardışık boşluklar, FIRST_VALUE / LAST_VALUE ile taban kıyasları ve ROWS BETWEEN çerçeveleriyle kümülatif toplamlar ve hareketli ortalamalar hesaplayın.',
    tier: 5,
    lessonIds: ['l31', 'l32'],
    targetDatasetIds: ['ecommerce', 'healthcare', 'saas', 'logistics', 'fintech', 'media'],
  },
  {
    id: 'u10',
    number: 10,
    title: 'Indexing, Constraints & Transactional Staging',
    titleTr: 'İndeksleme, Şema Kısıtları ve İşlemsel DML',
    summary:
      'Eliminate full scans via Equality-First composite and covering B-Tree indexes verified in EXPLAIN QUERY PLAN, enforce CHECK/UNIQUE/FK table invariants, translate dialects, and execute scoped DML & conflict upserts safely in temp staging.',
    summaryTr:
      'EXPLAIN QUERY PLAN ile doğrulanan bileşik/kapsayıcı B-Tree indeksler kurun, CHECK/UNIQUE/FK kısıtlarıyla veri kalitesi sağlayın ve geçici staging tablolarında güvenli DML/upsert işlemleri yürütün.',
    tier: 5,
    lessonIds: ['l33', 'l34', 'l36'],
    targetDatasetIds: ['ecommerce', 'healthcare', 'saas', 'logistics', 'fintech', 'media'],
  },
];
