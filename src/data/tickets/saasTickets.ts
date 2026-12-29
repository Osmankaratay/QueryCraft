import type { SqlTicket } from '../../types';

export const SAAS_TICKETS: SqlTicket[] = [
  // ======================== UNIT 1 ========================
  {
    id: 'qc105',
    code: 'QC-105',
    number: 105,
    title: 'Annualized Contract Value Directory',
    titleTr: 'Yıllıklaştırılmış Sözleşme Değeri Dizini',
    priority: 'P3',
    requesterTeam: 'Revenue Finance',
    requesterTeamTr: 'Gelir Finansı',
    unitId: 'u01',
    lessonId: 'l02',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Projection & Derived Arithmetic',
    topicTr: 'Sütun Seçimi ve Türetilmiş Aritmetik',
    datasetId: 'saas',
    xp: 60,
    estimatedMinutes: 3,
    businessBrief:
      'Apex Cloud Revenue Finance prepares quarterly board slides showing every workspace contract’s annualized recurring revenue (12× monthly MRR) alongside its plan tier.',
    businessBriefTr:
      'Apex Cloud Gelir Finansı ekibi, üç aylık yönetim kurulu sunumu için her abonelik sözleşmesinin plan katmanı ve yıllıklaştırılmış tekrarlayan gelirini (aylık MRR × 12) görmek istiyor.',
    prompt:
      'Using the subscriptions table, return sub_id, org_id, plan_tier, mrr_usd, and arr_usd (mrr_usd multiplied by 12, rounded to 2 decimal places). Return the first 25 rows sorted from highest arr_usd to lowest, breaking ties by lowest sub_id first.',
    promptTr:
      'subscriptions tablosunu kullanarak sub_id, org_id, plan_tier, mrr_usd ve arr_usd (mrr_usd × 12, 2 ondalık basamağa yuvarlanmış) sütunlarını üretin. En yüksek arr_usd değerinden en düşüğe, eşitlikte en küçük sub_id önce gelecek şekilde ilk 25 satırı döndürün.',
    acceptanceCriteria: [
      'Exact output columns: sub_id, org_id, plan_tier, mrr_usd, arr_usd',
      'arr_usd equals mrr_usd * 12 rounded to 2 decimal places',
      'First 25 rows sorted descending by arr_usd, then ascending by sub_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: sub_id, org_id, plan_tier, mrr_usd, arr_usd',
      'arr_usd değeri 2 ondalığa yuvarlanmış mrr_usd * 12 olmalı',
      'arr_usd azalan, eşitlikte sub_id artan sırada ilk 25 satır dönmeli',
    ],
    expectedColumns: ['sub_id', 'org_id', 'plan_tier', 'mrr_usd', 'arr_usd'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT sub_id, org_id, plan_tier, mrr_usd,\n       ROUND(mrr_usd * 12, 2) AS arr_usd\nFROM subscriptions\nORDER BY arr_usd DESC, sub_id ASC\nLIMIT 25;',
    tutorGuide: {
      conceptSummary:
        'Explicit column projection combined with inline arithmetic computes derived financial KPIs without altering stored values.',
      conceptSummaryTr:
        'Açık sütun seçimi ve satır içi aritmetik, kaynak tabloyu değiştirmeden türetilmiş finansal metrikler üretir.',
      whyItMatters:
        'Derived revenue fields evaluated during projection can drive final sorting directly via their alias.',
      whyItMattersTr:
        'Seçim aşamasında tanımlanan takma adlar doğrudan sıralamada kullanılabilir.',
      clauseBreakdown: [
        { clause: 'SELECT ... ROUND(mrr_usd * 12, 2) AS arr_usd', role: 'Projects base columns alongside computed annual value.', example: 'ROUND(mrr_usd * 12, 2) AS arr_usd' },
      ],
      clauseBreakdownTr: [
        { clause: 'SELECT ... ROUND(mrr_usd * 12, 2) AS arr_usd', role: 'Temel sütunlarla yıllık tutarı birlikte döner.', example: 'ROUND(mrr_usd * 12, 2) AS arr_usd' },
      ],
      commonPitfalls: [
        'Missing `sub_id ASC` tie-breaking causes equal-ARR subscriptions to order unpredictably.',
      ],
      commonPitfallsTr: [
        '`sub_id ASC` eşitlik kırıcısını unutmak aynı ARR değerine sahip satırları kararsız sıralar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc106',
    code: 'QC-106',
    number: 106,
    title: 'Slowest Pipeline Deployment Telemetry',
    titleTr: 'En Yavaş Pipeline Dağıtım Telemetrisi',
    priority: 'P2',
    requesterTeam: 'Platform Reliability',
    requesterTeamTr: 'Platform Güvenilirliği',
    unitId: 'u01',
    lessonId: 'l04',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Single-Predicate Filter & Top-N',
    topicTr: 'Tek Koşul Filtresi ve İlk-N',
    datasetId: 'saas',
    xp: 65,
    estimatedMinutes: 3,
    businessBrief:
      'Platform engineers are investigating slow CI/CD runs and want the 15 slowest `deploy_pipeline` events recorded in product telemetry.',
    businessBriefTr:
      'Platform mühendisleri yavaş CI/CD çalıştırmalarını inceliyor ve ürün telemetrisindeki en yavaş 15 `deploy_pipeline` olayını görmek istiyor.',
    prompt:
      'In usage_events, isolate rows whose event_name equals `deploy_pipeline` and return event_id, org_id, event_date, and duration_ms for the 15 slowest occurrences. Sort from highest duration_ms to lowest, breaking ties by lowest event_id first.',
    promptTr:
      'usage_events tablosunda event_name değeri `deploy_pipeline` olan satırları ayıklayın ve en yavaş 15 olayın event_id, org_id, event_date ve duration_ms sütunlarını getirin. En yüksek duration_ms değerinden en düşüğe, eşitlikte en küçük event_id önce gelecek şekilde sıralayın.',
    acceptanceCriteria: [
      'Exact output columns: event_id, org_id, event_date, duration_ms',
      'Only deploy_pipeline events are returned',
      'Strictly 15 rows sorted descending by duration_ms, ascending by event_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: event_id, org_id, event_date, duration_ms',
      'Yalnızca deploy_pipeline olayları dönmeli',
      'duration_ms azalan, event_id artan sırada tam 15 satır dönmeli',
    ],
    expectedColumns: ['event_id', 'org_id', 'event_date', 'duration_ms'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT event_id, org_id, event_date, duration_ms\nFROM usage_events\nWHERE event_name = 'deploy_pipeline'\nORDER BY duration_ms DESC, event_id ASC\nLIMIT 15;",
    tutorGuide: {
      conceptSummary:
        'Filtering before sorting narrows the working set prior to slicing the top N tail outliers.',
      conceptSummaryTr:
        'Sıralama öncesi filtreleme yalnızca ilgili olay kümesi üzerinden en yavaş uç değerleri ayırır.',
      whyItMatters:
        'Isolating a single telemetry event isolates bottleneck signatures without cross-event noise.',
      whyItMattersTr:
        'Tek olay türünü süzmek diğer hızlı olayların uç değer analizini bozmasını engeller.',
      clauseBreakdown: [
        { clause: 'WHERE event_name =', role: 'Filters to deploy_pipeline telemetry only.', example: "WHERE event_name = 'deploy_pipeline'" },
      ],
      clauseBreakdownTr: [
        { clause: 'WHERE event_name =', role: 'Yalnızca deploy_pipeline olaylarını süzer.', example: "WHERE event_name = 'deploy_pipeline'" },
      ],
      commonPitfalls: [
        'Sorting before filtering cannot be written in valid SQL; WHERE always precedes ORDER BY.',
      ],
      commonPitfallsTr: [
        'Filtre koşulu daima sıralamadan önce gelir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 2 ========================
  {
    id: 'qc205',
    code: 'QC-205',
    number: 205,
    title: 'NA & EMEA AI / Fintech Tenant Cohort',
    titleTr: 'NA ve EMEA Yapay Zeka / Fintech Müşteri Kohortu',
    priority: 'P2',
    requesterTeam: 'Enterprise Partnerships',
    requesterTeamTr: 'Kurumsal İş Ortaklıkları',
    unitId: 'u02',
    lessonId: 'l06',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Compound Boolean Grouping',
    topicTr: 'Bileşik Mantıksal Gruplama',
    datasetId: 'saas',
    xp: 75,
    estimatedMinutes: 4,
    businessBrief:
      'Partnership leads in North America and Europe are inviting regulated AI and Fintech organizations to a regional compliance summit, excluding APAC workspaces and Media/DevTools verticals.',
    businessBriefTr:
      'Kuzey Amerika ve Avrupa iş ortaklığı yöneticileri, APAC bölgesi ile Media/DevTools sektörlerini hariç tutarak AI ve Fintech sektöründeki organizasyonları zirveye davet ediyor.',
    prompt:
      'Using organizations, output org_id, org_name, industry, and region for tenants whose region is either NA or EMEA AND whose industry is either AI or Fintech. Sort by org_id ascending.',
    promptTr:
      'organizations tablosundan bölgesi NA veya EMEA olan VE aynı anda sektörü AI veya Fintech olan kurumların org_id, org_name, industry ve region sütunlarını org_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: org_id, org_name, industry, region',
      'Only NA or EMEA tenants in AI or Fintech appear',
      'Ordered ascending by org_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: org_id, org_name, industry, region',
      'Yalnızca NA/EMEA ve AI/Fintech kesişimindeki kurumlar yer almalı',
      'org_id artan sırayla listelenmeli',
    ],
    expectedColumns: ['org_id', 'org_name', 'industry', 'region'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT org_id, org_name, industry, region\nFROM organizations\nWHERE (region = 'NA' OR region = 'EMEA')\n  AND (industry = 'AI' OR industry = 'Fintech')\nORDER BY org_id ASC;",
    tutorGuide: {
      conceptSummary:
        'Parenthesizing independent OR lists before intersecting them with AND enforces exact boolean logic.',
      conceptSummaryTr:
        'Bağımsız OR listelerini parantez içine alıp AND ile birleştirmek doğru mantıksal kesişimi garanti eder.',
      whyItMatters:
        'Operator precedence evaluates AND before OR whenever parentheses are omitted.',
      whyItMattersTr:
        'Parantez olmadığında AND bağlacı OR’dan önce işlenerek yanlış bölge/sektör sızdırır.',
      clauseBreakdown: [
        { clause: 'WHERE (... OR ...) AND (... OR ...)', role: 'Separates region and industry branches cleanly.', example: "WHERE (region = 'NA' OR region = 'EMEA') AND (industry = 'AI' OR industry = 'Fintech')" },
      ],
      clauseBreakdownTr: [
        { clause: 'WHERE (... OR ...) AND (... OR ...)', role: 'Bölge ve sektör koşullarını ayrı gruplar.', example: "WHERE (region = 'NA' OR region = 'EMEA') AND (industry = 'AI' OR industry = 'Fintech')" },
      ],
      commonPitfalls: [
        'Dropping parentheses pulls APAC AI accounts and NA DevTools accounts unexpectedly.',
      ],
      commonPitfallsTr: [
        'Parantezleri unutmak APAC bölgesindeki AI kurumlarını yanlışlıkla dahil eder.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc206',
    code: 'QC-206',
    number: 206,
    title: 'Mid-Band Latency Envelope Audit',
    titleTr: 'Orta Bant Gecikme Aralığı Denetimi',
    priority: 'P3',
    requesterTeam: 'API Core',
    requesterTeamTr: 'API Çekirdek Ekibi',
    unitId: 'u02',
    lessonId: 'l07',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Inclusive Numeric Bounds & Membership',
    topicTr: 'Kapsayıcı Sayısal Aralık ve Küme Üyeliği',
    datasetId: 'saas',
    xp: 75,
    estimatedMinutes: 4,
    businessBrief:
      'API Core wants to inspect moderate-latency user workflow events (`deploy_pipeline` and `invite_member`) falling between 300ms and 450ms inclusive.',
    businessBriefTr:
      'API Çekirdek ekibi, `deploy_pipeline` ve `invite_member` olayları içinde çalışma süresi 300ms ile 450ms (sınırlar dahil) aralığında kalan kayıtları incelemek istiyor.',
    prompt:
      'From usage_events, return event_id, org_id, event_name, and duration_ms where event_name is either `deploy_pipeline` or `invite_member` and duration_ms falls between 300 and 450 inclusive. Sort by duration_ms descending, breaking ties by event_id ascending (first 25 rows).',
    promptTr:
      'usage_events tablosundan event_name değeri `deploy_pipeline` veya `invite_member` olan ve duration_ms değeri 300 ile 450 arasında (her ikisi de dahil) bulunan ilk 25 olayın event_id, org_id, event_name ve duration_ms sütunlarını duration_ms azalan, eşitlikte event_id artan sırayla getirin.',
    acceptanceCriteria: [
      'Exact output columns: event_id, org_id, event_name, duration_ms',
      'Only deploy_pipeline or invite_member events inside [300, 450] inclusive appear',
      'First 25 rows ordered descending by duration_ms, ascending by event_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: event_id, org_id, event_name, duration_ms',
      'Yalnızca 300-450 aralığındaki deploy_pipeline veya invite_member kayıtları dönmeli',
      'duration_ms azalan, event_id artan ilk 25 satır dönmeli',
    ],
    expectedColumns: ['event_id', 'org_id', 'event_name', 'duration_ms'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT event_id, org_id, event_name, duration_ms\nFROM usage_events\nWHERE event_name IN ('deploy_pipeline', 'invite_member')\n  AND duration_ms BETWEEN 300 AND 450\nORDER BY duration_ms DESC, event_id ASC\nLIMIT 25;",
    tutorGuide: {
      conceptSummary:
        'Inclusive range predicates paired with discrete value lists express multi-constraint telemetry envelopes concisely.',
      conceptSummaryTr:
        'Kapsayıcı aralık karşılaştırması ile ayrık küme filtresi birlikte okunaklı telemetri bantları tanımlar.',
      whyItMatters:
        'Inclusive endpoints guarantee boundary latency events at 300ms and 450ms are never dropped.',
      whyItMattersTr:
        'Kapsayıcı sınırlar tam 300ms ve 450ms olaylarının dışarıda kalmasını engeller.',
      clauseBreakdown: [
        { clause: 'IN (...) AND duration_ms BETWEEN 300 AND 450', role: 'Combines event list with closed latency interval.', example: "WHERE event_name IN ('deploy_pipeline', 'invite_member') AND duration_ms BETWEEN 300 AND 450" },
      ],
      clauseBreakdownTr: [
        { clause: 'IN (...) AND duration_ms BETWEEN 300 AND 450', role: 'Olay listesiyle kapalı gecikme aralığını birleştirir.', example: "WHERE event_name IN ('deploy_pipeline', 'invite_member') AND duration_ms BETWEEN 300 AND 450" },
      ],
      commonPitfalls: [
        'Using strict `<` / `>` drops boundary 300ms and 450ms telemetry rows.',
      ],
      commonPitfallsTr: [
        'Kesin büyüktür/küçüktür kullanmak tam 300 ve 450ms satırlarını kaçırır.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 3 ========================
  {
    id: 'qc305',
    code: 'QC-305',
    number: 305,
    title: 'Active Subscription Status Tagging',
    titleTr: 'Aktif Abonelik Durum Etiketleme',
    priority: 'P3',
    requesterTeam: 'Billing Operations',
    requesterTeamTr: 'Faturalama Operasyonları',
    unitId: 'u03',
    lessonId: 'l10',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Missing Timestamp Fallback',
    topicTr: 'Eksik Tarih Yerine Varsayılan Atama',
    datasetId: 'saas',
    xp: 80,
    estimatedMinutes: 4,
    businessBrief:
      'Active SaaS contracts have no cancellation date recorded in `subscriptions`. Billing Ops wants an export where open active contracts show `' + 'ACTIVE` instead of an empty `churned_at` field.',
    businessBriefTr:
      'Aktif SaaS sözleşmelerinde `churned_at` alanı boştur. Faturalama Operasyonları, boş tarihlerin `ACTIVE` metniyle doldurulduğu temiz bir abonelik listesi istiyor.',
    prompt:
      'From subscriptions, output sub_id, org_id, plan_tier, and churn_label (the churned_at date if cancelled, or exact text `ACTIVE` when churned_at is missing) for the first 30 rows ordered by sub_id ascending.',
    promptTr:
      'subscriptions tablosundan ilk 30 abonelik için sub_id, org_id, plan_tier ve churn_label (iptal edilmişse churned_at tarihi, boş ise birebir `ACTIVE` metni) sütunlarını sub_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: sub_id, org_id, plan_tier, churn_label',
      'Missing churned_at values appear strictly as ACTIVE',
      'First 30 rows sorted ascending by sub_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: sub_id, org_id, plan_tier, churn_label',
      'Boş churned_at değerleri birebir ACTIVE olarak gösterilmeli',
      'sub_id artan sırada ilk 30 satır döndürülmeli',
    ],
    expectedColumns: ['sub_id', 'org_id', 'plan_tier', 'churn_label'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT sub_id, org_id, plan_tier,\n       COALESCE(churned_at, 'ACTIVE') AS churn_label\nFROM subscriptions\nORDER BY sub_id ASC\nLIMIT 30;",
    tutorGuide: {
      conceptSummary:
        'Fallback substitution turns missing cancellation timestamps into explicit lifecycle labels cleanly.',
      conceptSummaryTr:
        'Varsayılan tamamlama, boş iptal tarihlerini okunaklı yaşam döngüsü etiketlerine çevirir.',
      whyItMatters:
        'CSV feeds consumed by invoicing scripts remain predictable without bare nulls.',
      whyItMattersTr:
        'Fatura akışlarında boş tarih yerine açık etiket bulunması entegrasyon hatalarını önler.',
      clauseBreakdown: [
        { clause: "COALESCE(churned_at, 'ACTIVE')", role: 'Replaces missing cancellation date with ACTIVE.', example: "COALESCE(churned_at, 'ACTIVE') AS churn_label" },
      ],
      clauseBreakdownTr: [
        { clause: "COALESCE(churned_at, 'ACTIVE')", role: 'Boş iptal tarihinin yerine ACTIVE yazar.', example: "COALESCE(churned_at, 'ACTIVE') AS churn_label" },
      ],
      commonPitfalls: [
        'Filtering `WHERE churned_at IS NULL` drops churned Starter contracts from the export.',
      ],
      commonPitfallsTr: [
        'Boşluk filtresi yazmak iptal edilmiş sözleşmeleri listeden siler.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc306',
    code: 'QC-306',
    number: 306,
    title: 'Workspace Slug Code & Creation Year',
    titleTr: 'Çalışma Alanı Kısa Kodu ve Kuruluş Yılı',
    priority: 'P3',
    requesterTeam: 'Tenant Provisioning',
    requesterTeamTr: 'Müşteri Kurulumu',
    unitId: 'u03',
    lessonId: 'l11',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Substring & Case Normalization',
    topicTr: 'Alt Metin ve Harf Standardizasyonu',
    datasetId: 'saas',
    xp: 80,
    estimatedMinutes: 4,
    businessBrief:
      'Provisioning services need a compact 4-character lowercase workspace prefix combined with the 4-digit account creation year extracted from ISO dates.',
    businessBriefTr:
      'Kurulum servisi, her kurum adının ilk 4 karakterinin küçük harfli halini ve ISO kuruluş tarihinin ilk 4 karakterinden çıkarılan yıl etiketini bekliyor.',
    prompt:
      'Using organizations, generate org_id, name_prefix4 (first 4 characters of org_name converted to lowercase), and created_year (first 4 characters of created_at) for the first 25 organizations ordered by org_id ascending.',
    promptTr:
      'organizations tablosundan ilk 25 kurum için org_id, name_prefix4 (org_name metninin ilk 4 karakterinin tamamı küçük harfli hali) ve created_year (created_at tarihinin ilk 4 karakteri) sütunlarını org_id artan sırayla üretin.',
    acceptanceCriteria: [
      'Exact output columns: org_id, name_prefix4, created_year',
      'name_prefix4 is strictly lowercase and 4 characters long',
      'First 25 rows ordered ascending by org_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: org_id, name_prefix4, created_year',
      'name_prefix4 küçük harfli ve 4 karakter uzunluğunda olmalı',
      'org_id artan sırada ilk 25 satır dönmeli',
    ],
    expectedColumns: ['org_id', 'name_prefix4', 'created_year'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT org_id,\n       LOWER(SUBSTR(org_name, 1, 4)) AS name_prefix4,\n       SUBSTR(created_at, 1, 4) AS created_year\nFROM organizations\nORDER BY org_id ASC\nLIMIT 25;',
    tutorGuide: {
      conceptSummary:
        'Composing 1-indexed substring slicing with lowercase normalization builds uniform tenant slugs.',
      conceptSummaryTr:
        '1 tabanlı alt metin kesimini küçük harf dönüşümüyle birleştirmek tutarlı kısa kodlar üretir.',
      whyItMatters:
        'String indices in SQL start at 1, unlike 0-indexed application languages.',
      whyItMattersTr:
        'SQL metin dilimleme indeksleri uygulama dillerinden farklı olarak 1 ile başlar.',
      clauseBreakdown: [
        { clause: 'LOWER(SUBSTR(org_name, 1, 4))', role: 'Slices characters 1..4 and folds case.', example: 'LOWER(SUBSTR(org_name, 1, 4)) AS name_prefix4' },
      ],
      clauseBreakdownTr: [
        { clause: 'LOWER(SUBSTR(org_name, 1, 4))', role: '1-4 arası karakterleri alıp küçük harfe çevirir.', example: 'LOWER(SUBSTR(org_name, 1, 4)) AS name_prefix4' },
      ],
      commonPitfalls: [
        'Starting substring extraction at position `0` truncates the output to 3 characters in SQLite.',
      ],
      commonPitfallsTr: [
        'Başlangıç konumuna `0` yazmak SQLite içinde 3 karakterlik hatalı dilim üretir.',
      ],
    },
    hints: ['String indexing starts at 1.'],
    hintsTr: ['SQL metin konumu 1’den başlar.'],
  },

  // ======================== UNIT 4 ========================
  {
    id: 'qc405',
    code: 'QC-405',
    number: 405,
    title: 'Active MRR & Contract Count by Plan Tier',
    titleTr: 'Plan Katmanına Göre Aktif MRR ve Sözleşme Özeti',
    priority: 'P1',
    requesterTeam: 'Executive Finance',
    requesterTeamTr: 'Üst Düzey Finans',
    unitId: 'u04',
    lessonId: 'l15',
    tier: 2,
    rank: 'easy',
    tierLabel: 'Aggregation & Logic',
    topic: 'Filtered Bucket Aggregation',
    topicTr: 'Filtreli Grup Kümelemesi',
    datasetId: 'saas',
    xp: 90,
    estimatedMinutes: 5,
    businessBrief:
      'Monthly recurring revenue dashboards must exclude churned contracts before rolling up active MRR across `Starter`, `Growth`, and `Scale` tiers.',
    businessBriefTr:
      'Aylık tekrarlayan gelir panosu, `Starter`, `Growth` ve `Scale` katmanları için aktif MRR özetini çıkarırken iptal edilmiş sözleşmeleri dışarıda bırakmalıdır.',
    prompt:
      'Considering only active contracts (those without a churned_at date) in subscriptions, output plan_tier, active_contracts, and total_active_mrr (rounded to 2 decimal places). Sort from highest total_active_mrr to lowest.',
    promptTr:
      'subscriptions tablosunda yalnızca aktif sözleşmeleri (churned_at alanı boş olanlar) dikkate alarak her plan_tier için active_contracts ve total_active_mrr (2 ondalığa yuvarlanmış) sütunlarını total_active_mrr azalan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: plan_tier, active_contracts, total_active_mrr',
      'Churned subscriptions are excluded prior to grouping',
      'Sorted descending by total_active_mrr',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: plan_tier, active_contracts, total_active_mrr',
      'İptal edilen abonelikler gruplamadan önce hariç tutulmalı',
      'total_active_mrr azalan sırayla listelenmeli',
    ],
    expectedColumns: ['plan_tier', 'active_contracts', 'total_active_mrr'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT plan_tier,\n       COUNT(*) AS active_contracts,\n       ROUND(SUM(mrr_usd), 2) AS total_active_mrr\nFROM subscriptions\nWHERE churned_at IS NULL\nGROUP BY plan_tier\nORDER BY total_active_mrr DESC;',
    tutorGuide: {
      conceptSummary:
        'Excluding inactive records before grouping yields exact active-contract MRR per tier.',
      conceptSummaryTr:
        'Gruplama öncesi pasif sözleşmeleri elemek katman başına gerçek aktif MRR tutarını verir.',
      whyItMatters:
        'Counting churned contracts in recurring revenue overstates run-rate.',
      whyItMattersTr:
        'İptal edilmiş sözleşmeleri aktif gelire katmak şirket gelir projeksiyonunu şişirir.',
      clauseBreakdown: [
        { clause: 'WHERE churned_at IS NULL ... GROUP BY plan_tier', role: 'Isolates active contracts then rolls up MRR.', example: 'WHERE churned_at IS NULL GROUP BY plan_tier' },
      ],
      clauseBreakdownTr: [
        { clause: 'WHERE churned_at IS NULL ... GROUP BY plan_tier', role: 'Aktif sözleşmeleri süzer ve katmana göre toplar.', example: 'WHERE churned_at IS NULL GROUP BY plan_tier' },
      ],
      commonPitfalls: [
        'Forgetting `churned_at IS NULL` inflates Starter tier counts.',
      ],
      commonPitfallsTr: [
        'İptal filtresini unutmak Starter katmanının gelirini yapay olarak büyütür.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc406',
    code: 'QC-406',
    number: 406,
    title: 'Active Seat Adoption Rate Per Organization',
    titleTr: 'Kurum Başına Aktif Koltuk Kullanım Oranı',
    priority: 'P2',
    requesterTeam: 'Customer Success',
    requesterTeamTr: 'Müşteri Başarısı',
    unitId: 'u04',
    lessonId: 'l17',
    tier: 2,
    rank: 'easy',
    tierLabel: 'Aggregation & Logic',
    topic: 'Conditional Ratio Aggregation',
    topicTr: 'Koşullu Oran Kümelemesi',
    datasetId: 'saas',
    xp: 100,
    estimatedMinutes: 5,
    businessBrief:
      'Customer Success monitors workspace seat activation (`is_active = 1`) and wants to pinpoint tenants that have at least 3 total provisioned users.',
    businessBriefTr:
      'Müşteri Başarısı ekibi, en az 3 kullanıcı koltuğuna sahip kurumların toplam koltuk, aktif koltuk ve aktiflik yüzdesini izlemek istiyor.',
    prompt:
      'Using users, compute total_seats, active_seats (where is_active = 1), and active_pct (percentage of total_seats that are active, rounded to 1 decimal place) per org_id. Keep only organizations with 3 or more total_seats, ordered by active_pct ascending and org_id ascending (first 25 rows).',
    promptTr:
      'users tablosundan her org_id için total_seats, active_seats (is_active = 1 olanlar) ve active_pct (toplam koltuklar içindeki aktiflik yüzdesi, 1 ondalığa yuvarlanmış) değerlerini hesaplayın. Yalnızca en az 3 total_seats sahibi kurumları active_pct artan, eşitlikte org_id artan sırayla ilk 25 satır olarak getirin.',
    acceptanceCriteria: [
      'Exact output columns: org_id, total_seats, active_seats, active_pct',
      'Excludes organizations with fewer than 3 provisioned seats',
      'Avoids integer division truncation on active_pct',
      'First 25 rows ordered ascending by active_pct, then org_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: org_id, total_seats, active_seats, active_pct',
      '3’ten az koltuğa sahip kurumlar filtrelenmeli',
      'active_pct hesabında tam sayı bölme kaybı olmamalı',
      'active_pct ve org_id artan sırada ilk 25 satır dönmeli',
    ],
    expectedColumns: ['org_id', 'total_seats', 'active_seats', 'active_pct'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT org_id,\n       COUNT(*) AS total_seats,\n       SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) AS active_seats,\n       ROUND(100.0 * SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) / COUNT(*), 1) AS active_pct\nFROM users\nGROUP BY org_id\nHAVING COUNT(*) >= 3\nORDER BY active_pct ASC, org_id ASC\nLIMIT 25;',
    tutorGuide: {
      conceptSummary:
        'Combining conditional sum ratios with post-group bucket size thresholds reveals adoption gaps cleanly.',
      conceptSummaryTr:
        'Koşullu toplam oranlarını grup büyüklüğü eşiğiyle birleştirmek düşük kullanım oranlarını ortaya çıkarır.',
      whyItMatters:
        'Filtering small 1-2 seat trials avoids noisy 0% or 100% churn alerts.',
      whyItMattersTr:
        '1-2 koltuklu küçük deneme hesaplarını elemek yanıltıcı yüzde uyarılarını önler.',
      clauseBreakdown: [
        { clause: 'HAVING COUNT(*) >= 3', role: 'Keeps workspaces with at least 3 total seats.', example: 'HAVING COUNT(*) >= 3' },
      ],
      clauseBreakdownTr: [
        { clause: 'HAVING COUNT(*) >= 3', role: 'En az 3 koltuğu olan kurumları tutar.', example: 'HAVING COUNT(*) >= 3' },
      ],
      commonPitfalls: [
        'Integer division turns partial ratios into `0` without `100.0`.',
      ],
      commonPitfallsTr: [
        '`100.0` kullanmamak kısmi oranların `0` çıkmasına neden olur.',
      ],
    },
    hints: ['Prevent integer division truncation.'],
    hintsTr: ['Tam sayı bölmesini önle.'],
  },

  // ======================== UNIT 5 ========================
  {
    id: 'qc505',
    code: 'QC-505',
    number: 505,
    title: 'Active Recurring Revenue by Industry Vertical',
    titleTr: 'Sektör Dikeyine Göre Aktif Tekrarlayan Gelir',
    priority: 'P1',
    requesterTeam: 'Go-To-Market Strategy',
    requesterTeamTr: 'Pazara Giriş Stratejisi',
    unitId: 'u05',
    lessonId: 'l19',
    tier: 3,
    rank: 'normal',
    tierLabel: 'Multi-Table Joins',
    topic: 'Inner Join Dimension Rollup',
    topicTr: 'Boyut Tablosu İç Birleştirme',
    datasetId: 'saas',
    xp: 110,
    estimatedMinutes: 5,
    businessBrief:
      'Go-To-Market Strategy wants active subscription MRR broken down by the industry attribute stored in `organizations`.',
    businessBriefTr:
      'Pazara Giriş Stratejisi ekibi, aktif abonelik MRR tutarlarının `organizations` tablosundaki sektör kırılımına göre özetlenmesini istiyor.',
    prompt:
      'Combine organizations and subscriptions to compute active_orgs and active_mrr (rounded to 2 decimal places) per industry, counting only subscriptions that have no churned_at date. Order from highest active_mrr to lowest.',
    promptTr:
      'organizations ve subscriptions tablolarını bağlayarak yalnızca churned_at alanı boş olan aktif abonelikler üzerinden her industry için active_orgs ve active_mrr (2 ondalığa yuvarlanmış) değerlerini en yüksek active_mrr’dan en düşüğe sıralayın.',
    acceptanceCriteria: [
      'Exact output columns: industry, active_orgs, active_mrr',
      'Churned subscriptions are excluded',
      'Ordered descending by active_mrr',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: industry, active_orgs, active_mrr',
      'İptal edilmiş abonelikler hariç tutulmalı',
      'active_mrr azalan sırada döndürülmeli',
    ],
    expectedColumns: ['industry', 'active_orgs', 'active_mrr'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT o.industry,\n       COUNT(DISTINCT o.org_id) AS active_orgs,\n       ROUND(SUM(s.mrr_usd), 2) AS active_mrr\nFROM organizations o\nINNER JOIN subscriptions s ON s.org_id = o.org_id\nWHERE s.churned_at IS NULL\nGROUP BY o.industry\nORDER BY active_mrr DESC;',
    tutorGuide: {
      conceptSummary:
        'Joining fact subscriptions to tenant dimensions enables clean industry rollups at the contract grain.',
      conceptSummaryTr:
        'Abonelik olgu tablosunu kurum boyutuyla birleştirmek sözleşme düzeyinde sektör özetleri üretir.',
      whyItMatters:
        'Keeping joins scoped strictly to organizations and subscriptions avoids user-seat row inflation.',
      whyItMattersTr:
        'Sorguya users tablosunu katmamak MRR toplamlarının koltuk sayısıyla çarpılmasını önler.',
      clauseBreakdown: [
        { clause: 'INNER JOIN subscriptions s ON s.org_id = o.org_id', role: 'Connects industry attributes to active billing rows.', example: 'INNER JOIN subscriptions s ON s.org_id = o.org_id' },
      ],
      clauseBreakdownTr: [
        { clause: 'INNER JOIN subscriptions s ON s.org_id = o.org_id', role: 'Sektör bilgisini aktif sözleşmelerle eşler.', example: 'INNER JOIN subscriptions s ON s.org_id = o.org_id' },
      ],
      commonPitfalls: [
        'Joining `users` here multiplies every contract’s MRR by seat count.',
      ],
      commonPitfallsTr: [
        'Bu sorguya `users` eklemek her abonelik gelirini koltuk sayısıyla çarpar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc506',
    code: 'QC-506',
    number: 506,
    title: 'Zero-Telemetry Dormant Workspaces',
    titleTr: 'Hiç Telemetri Üretmemiş Atıl Kurumlar',
    priority: 'P1',
    requesterTeam: 'Onboarding Ops',
    requesterTeamTr: 'Kurulum Operasyonları',
    unitId: 'u05',
    lessonId: 'l21',
    tier: 3,
    rank: 'normal',
    tierLabel: 'Multi-Table Joins',
    topic: 'Left-Anti Join Detection',
    topicTr: 'Sol Dışlama (Anti-Join) Tespiti',
    datasetId: 'saas',
    xp: 115,
    estimatedMinutes: 5,
    businessBrief:
      'Onboarding Ops tracks workspaces that signed up in `organizations` yet failed to emit even a single product telemetry event in `usage_events`.',
    businessBriefTr:
      'Kurulum Operasyonları ekibi, `organizations` tablosunda kayıtlı olmasına rağmen `usage_events` tablosunda tek bir ürün olayı bile üretmemiş kurumları yakalamak istiyor.',
    prompt:
      'Identify all workspaces in organizations that have zero matching rows in usage_events, outputting org_id, org_name, region, and created_at sorted by org_id ascending.',
    promptTr:
      'organizations tablosunda yer alıp usage_events tablosunda hiçbir eşleşen kaydı bulunmayan tüm kurumların org_id, org_name, region ve created_at sütunlarını org_id artan sırayla getirin.',
    acceptanceCriteria: [
      'Exact output columns: org_id, org_name, region, created_at',
      'Only workspaces with 0 usage_events appear',
      'Sorted ascending by org_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: org_id, org_name, region, created_at',
      'Yalnızca 0 olay üreten kurumlar dönmeli',
      'org_id artan sırada olmalı',
    ],
    expectedColumns: ['org_id', 'org_name', 'region', 'created_at'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT o.org_id, o.org_name, o.region, o.created_at\nFROM organizations o\nLEFT JOIN usage_events ue ON ue.org_id = o.org_id\nWHERE ue.event_id IS NULL\nORDER BY o.org_id ASC;',
    tutorGuide: {
      conceptSummary:
        'A left-preserving join followed by a check for a missing right primary key isolates unmatched parent rows.',
      conceptSummaryTr:
        'Sol koruyucu birleştirme sonrası sağ birincil anahtarın boş kaldığı satırları seçmek eşleşmeyen üst kayıtları ayırır.',
      whyItMatters:
        'Finding missing activation events early allows CS teams to intervene before churn.',
      whyItMattersTr:
        'Etkinleşmemiş kurumları erkenden tespit etmek abonelik iptallerini önler.',
      clauseBreakdown: [
        { clause: 'LEFT JOIN ... WHERE ue.event_id IS NULL', role: 'Keeps organizations with zero telemetry matches.', example: 'LEFT JOIN usage_events ue ON ue.org_id = o.org_id WHERE ue.event_id IS NULL' },
      ],
      clauseBreakdownTr: [
        { clause: 'LEFT JOIN ... WHERE ue.event_id IS NULL', role: 'Hiç olay eşleşmeyen kurumları ayıklar.', example: 'LEFT JOIN usage_events ue ON ue.org_id = o.org_id WHERE ue.event_id IS NULL' },
      ],
      commonPitfalls: [
        'Using an inner join drops every silent organization before filtering runs.',
      ],
      commonPitfallsTr: [
        'İç birleştirme kullanmak olay üretmeyen kurumları daha filtreye gelmeden eler.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 6 ========================
  {
    id: 'qc605',
    code: 'QC-605',
    number: 605,
    title: 'Above-Average CSV Export Latency Outliers',
    titleTr: 'Ortalama Üstü CSV Dışa Aktarım Gecikmeleri',
    priority: 'P2',
    requesterTeam: 'Backend Performance',
    requesterTeamTr: 'Arka Uç Performansı',
    unitId: 'u06',
    lessonId: 'l25',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Scoped Scalar Benchmark Subquery',
    topicTr: 'Kapsamlı Skaler Kıyas Alt Sorgusu',
    datasetId: 'saas',
    xp: 125,
    estimatedMinutes: 5,
    businessBrief:
      'Backend engineers want to inspect `export_csv` jobs whose execution duration ran strictly slower than the average latency across all `export_csv` events.',
    businessBriefTr:
      'Arka uç mühendisleri, yürütme süresi tüm `export_csv` olaylarının ortalama gecikmesinden kesin olarak yüksek olan `export_csv` işlerini incelemek istiyor.',
    prompt:
      'From usage_events, return event_id, org_id, event_date, and duration_ms strictly for `export_csv` events whose duration_ms exceeds the average duration_ms of `export_csv` events overall. Return the top 25 slowest sorted descending by duration_ms and ascending by event_id.',
    promptTr:
      'usage_events tablosundan yalnızca `export_csv` olayları içinde duration_ms değeri tüm `export_csv` olaylarının ortalamasından kesin olarak büyük olan ilk 25 kaydın event_id, org_id, event_date ve duration_ms sütunlarını duration_ms azalan, eşitlikte event_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: event_id, org_id, event_date, duration_ms',
      'Benchmark average is computed strictly over export_csv events (not all event types)',
      'Top 25 rows ordered descending by duration_ms, ascending by event_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: event_id, org_id, event_date, duration_ms',
      'Kıyas ortalaması tüm olaylar değil yalnızca export_csv üzerinden hesaplanmalı',
      'duration_ms azalan, event_id artan ilk 25 satır dönmeli',
    ],
    expectedColumns: ['event_id', 'org_id', 'event_date', 'duration_ms'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT event_id, org_id, event_date, duration_ms\nFROM usage_events\nWHERE event_name = 'export_csv'\n  AND duration_ms > (\n    SELECT AVG(duration_ms)\n    FROM usage_events\n    WHERE event_name = 'export_csv'\n  )\nORDER BY duration_ms DESC, event_id ASC\nLIMIT 25;",
    tutorGuide: {
      conceptSummary:
        'Scoped scalar subqueries apply the same slice criteria inside the benchmark subquery so fast unrelated events do not skew the average.',
      conceptSummaryTr:
        'Kapsamlı skaler alt sorgular, kıyas ortalamasının ilgisiz hızlı olaylar tarafından aşağı çekilmesini önler.',
      whyItMatters:
        'Comparing 800ms CSV exports against 50ms API calls flags every single CSV job falsely.',
      whyItMattersTr:
        'CSV ortalamasını 50ms’lik API çağrılarıyla karıştırmak tüm CSV işlerini yavaş gösterir.',
      clauseBreakdown: [
        { clause: "WHERE event_name = 'export_csv' AND duration_ms > (SELECT AVG...)", role: 'Scopes both outer query and inner benchmark.', example: "WHERE event_name = 'export_csv'" },
      ],
      clauseBreakdownTr: [
        { clause: "WHERE event_name = 'export_csv' AND duration_ms > (SELECT AVG...)", role: 'Hem dış hem iç ortalamayı export_csv ile sınırlar.', example: "WHERE event_name = 'export_csv'" },
      ],
      commonPitfalls: [
        'Omitting `WHERE event_name = \'export_csv\'` inside the scalar subquery lowers the threshold artificially.',
      ],
      commonPitfallsTr: [
        'İç sorguda `export_csv` filtresini unutmak eşiği yapay olarak düşürür.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc606',
    code: 'QC-606',
    number: 606,
    title: 'Pipeline-Free Organizations Audit',
    titleTr: 'Pipeline Dağıtımı Olmayan Kurum Denetimi',
    priority: 'P2',
    requesterTeam: 'DevOps Adoption',
    requesterTeamTr: 'DevOps Benimseme',
    unitId: 'u06',
    lessonId: 'l27',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Correlated Existence Check',
    topicTr: 'İlişkili Yokluk Denetimi',
    datasetId: 'saas',
    xp: 130,
    estimatedMinutes: 6,
    businessBrief:
      'DevOps Adoption wants the roster of organizations that have never executed a `deploy_pipeline` event, even if they used `api_call` or `export_csv`.',
    businessBriefTr:
      'DevOps Benimseme ekibi, `api_call` veya `export_csv` kullanmış olsalar bile hiç `deploy_pipeline` olayı çalıştırmamış kurumların listesini istiyor.',
    prompt:
      'Using organizations, output org_id, org_name, industry, and region for organizations that have zero `deploy_pipeline` records in usage_events. Sort ascending by org_id.',
    promptTr:
      'organizations tablosundan, usage_events içinde hiçbir `deploy_pipeline` kaydı bulunmayan kurumların org_id, org_name, industry ve region sütunlarını org_id artan sırayla getirin.',
    acceptanceCriteria: [
      'Exact output columns: org_id, org_name, industry, region',
      'Includes organizations with 0 deploy_pipeline events (regardless of other events)',
      'Sorted ascending by org_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: org_id, org_name, industry, region',
      'Diğer olayları olsa bile 0 deploy_pipeline olayına sahip kurumlar dönmeli',
      'org_id artan sırayla listelenmeli',
    ],
    expectedColumns: ['org_id', 'org_name', 'industry', 'region'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT o.org_id, o.org_name, o.industry, o.region\nFROM organizations o\nWHERE NOT EXISTS (\n  SELECT 1\n  FROM usage_events ue\n  WHERE ue.org_id = o.org_id\n    AND ue.event_name = 'deploy_pipeline'\n)\nORDER BY o.org_id ASC;",
    tutorGuide: {
      conceptSummary:
        'Correlated negative existence checks evaluate cleanly per tenant and short-circuit on the first matching deployment.',
      conceptSummaryTr:
        'İlişkili yokluk testi ilk eşleşmede durur ve her kurum için temiz mantık sağlar.',
      whyItMatters:
        'Allows checking absence of a specific event subtype without distorting tenant multiplicity.',
      whyItMattersTr:
        'Belirli bir alt olay türünün yokluğunu satır çoğalması olmadan denetler.',
      clauseBreakdown: [
        { clause: 'WHERE NOT EXISTS (SELECT 1 ...)', role: 'Verifies zero deploy_pipeline occurrences per org.', example: "WHERE NOT EXISTS (SELECT 1 FROM usage_events ue WHERE ue.org_id = o.org_id AND ue.event_name = 'deploy_pipeline')" },
      ],
      clauseBreakdownTr: [
        { clause: 'WHERE NOT EXISTS (SELECT 1 ...)', role: 'Kurum başına deploy_pipeline yokluğunu sınar.', example: "WHERE NOT EXISTS (SELECT 1 FROM usage_events ue WHERE ue.org_id = o.org_id AND ue.event_name = 'deploy_pipeline')" },
      ],
      commonPitfalls: [
        'Filtering `event_name != \'deploy_pipeline\'` matches organizations that ran BOTH api_call and deploy_pipeline.',
      ],
      commonPitfallsTr: [
        '`event_name != \'deploy_pipeline\'` yazmak iki olayı birden kullanan kurumları da getirir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 7 ========================
  {
    id: 'qc705',
    code: 'QC-705',
    number: 705,
    title: 'Fan-Out-Free Tenant Seats, Active MRR & Events',
    titleTr: 'Çoğalmasız Kurum Koltuk, Aktif MRR ve Olay Özeti',
    priority: 'P1',
    requesterTeam: 'Account Intelligence',
    requesterTeamTr: 'Hesap İstihbaratı',
    unitId: 'u07',
    lessonId: 'l28',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Multi-Branch Fan-Out Isolation',
    topicTr: 'Çok Dallı Satır Çoğalmasını Önleme',
    datasetId: 'saas',
    xp: 150,
    estimatedMinutes: 7,
    businessBrief:
      'Account Intelligence wants a unified per-workspace scorecard combining active user seat count, active subscription MRR, and total telemetry event volume—without multiplying seats against events.',
    businessBriefTr:
      'Hesap İstihbaratı, aktif koltuk sayısı, aktif MRR ve toplam telemetri olay adedini koltuklarla olayları birbirine çarpmadan tek kurum özetinde görmek istiyor.',
    prompt:
      'For the first 25 organizations sorted by active_mrr descending then org_id ascending, compute org_id, org_name, active_seats (0 if none), active_mrr (sum of MRR for contracts missing churned_at rounded to 2 decimal places, 0.0 if none), and event_count (0 if none).',
    promptTr:
      'İlk 25 kurum için (active_mrr azalan, eşitlikte org_id artan sırada) org_id, org_name, active_seats (yoksa 0), active_mrr (churned_at alanı boş sözleşmelerin 2 ondalık basamağa yuvarlanmış MRR toplamı, yoksa 0.0) ve event_count (yoksa 0) sütunlarını üretin.',
    acceptanceCriteria: [
      'Exact output columns: org_id, org_name, active_seats, active_mrr, event_count',
      'No 1:N cross-multiplication between users, subscriptions, and usage_events',
      'active_mrr rounded to 2 decimal places; missing metrics default to 0',
      'First 25 rows sorted descending by active_mrr, ascending by org_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: org_id, org_name, active_seats, active_mrr, event_count',
      'users, subscriptions ve usage_events arasında çapraz satır çoğalması olmamalı',
      'active_mrr 2 ondalığa yuvarlanmalı; eksik metrikler 0 olmalı',
      'active_mrr azalan, org_id artan ilk 25 satır dönmeli',
    ],
    expectedColumns: ['org_id', 'org_name', 'active_seats', 'active_mrr', 'event_count'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'WITH seat_stats AS (\n  SELECT org_id, SUM(is_active) AS active_seats\n  FROM users\n  GROUP BY org_id\n),\nmrr_stats AS (\n  SELECT org_id, ROUND(SUM(mrr_usd), 2) AS active_mrr\n  FROM subscriptions\n  WHERE churned_at IS NULL\n  GROUP BY org_id\n),\nevent_stats AS (\n  SELECT org_id, COUNT(*) AS event_count\n  FROM usage_events\n  GROUP BY org_id\n)\nSELECT o.org_id, o.org_name,\n       COALESCE(st.active_seats, 0) AS active_seats,\n       COALESCE(ms.active_mrr, 0.0) AS active_mrr,\n       COALESCE(es.event_count, 0) AS event_count\nFROM organizations o\nLEFT JOIN seat_stats st ON st.org_id = o.org_id\nLEFT JOIN mrr_stats ms ON ms.org_id = o.org_id\nLEFT JOIN event_stats es ON es.org_id = o.org_id\nORDER BY active_mrr DESC, o.org_id ASC\nLIMIT 25;',
    tutorGuide: {
      conceptSummary:
        'Aggregating each child table independently to `org_id` grain inside separate blocks guarantees 1:1 joins against the parent workspace.',
      conceptSummaryTr:
        'Her alt tabloyu ayrı blokta `org_id` düzeyine indirgemek üst tabloyla bire-bir güvenli birleştirme sağlar.',
      whyItMatters:
        'Eliminates multiplicative fan-out inflation across independent entity streams.',
      whyItMattersTr:
        'Bağımsız alt akışların birbirini çarparak sayıları şişirmesini kesin olarak engeller.',
      clauseBreakdown: [
        { clause: 'WITH seat_stats AS (...), mrr_stats AS (...), event_stats AS (...)', role: 'Pre-aggregates each child table to org_id.', example: 'WITH seat_stats AS (...), mrr_stats AS (...), event_stats AS (...)' },
      ],
      clauseBreakdownTr: [
        { clause: 'WITH seat_stats AS (...), mrr_stats AS (...), event_stats AS (...)', role: 'Her alt tabloyu org_id düzeyinde önceden özetler.', example: 'WITH seat_stats AS (...), mrr_stats AS (...), event_stats AS (...)' },
      ],
      commonPitfalls: [
        'Joining users, subscriptions, and usage_events directly before grouping multiplies every sum and count.',
      ],
      commonPitfallsTr: [
        'Ön kümeleme yapmadan 4 tabloyu doğrudan birleştirmek tüm toplamları ve sayımları çarpar.',
      ],
    },
    hints: ['Pre-aggregate each child table first.'],
    hintsTr: ['Her alt tabloyu önce özetle.'],
  },
  {
    id: 'qc706',
    code: 'QC-706',
    number: 706,
    title: 'Zero-Filled July Daily Telemetry Series',
    titleTr: 'Sıfır Dolgulu Temmuz Günlük Telemetri Serisi',
    priority: 'P2',
    requesterTeam: 'Product Telemetry',
    requesterTeamTr: 'Ürün Telemetrisi',
    unitId: 'u07',
    lessonId: 'l35',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Recursive Calendar Generation',
    topicTr: 'Özyinelemeli Takvim Serisi Üretimi',
    datasetId: 'saas',
    xp: 155,
    estimatedMinutes: 8,
    businessBrief:
      'Product Telemetry charts daily telemetry counts over the 12-day July launch window (`2025-07-01` through `2025-07-12`) and requires missing quiet days to appear explicitly as `0` events rather than disappearing from the timeline.',
    businessBriefTr:
      'Ürün Telemetrisi, `2025-07-01` ile `2025-07-12` arasındaki 12 günlük lansman penceresinde hiç olay yaşanmayan günlerin grafikten kaybolmayıp `0` olarak gösterilmesini istiyor.',
    prompt:
      'Generate a continuous daily calendar from `2025-07-01` through `2025-07-12` inclusive, then match usage_events by event_date to output day_date and event_count (0 when no events occurred on that date). Order chronologically by day_date ascending.',
    promptTr:
      '`2025-07-01` ile `2025-07-12` tarihleri arasında (her ikisi de dahil) kesintisiz günlük takvim oluşturun ve usage_events kayıtlarını eşleştirerek her gün için day_date ve event_count (o gün olay yoksa 0) sütunlarını kronolojik artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: day_date, event_count',
      'Returns strictly 12 rows covering 2025-07-01 to 2025-07-12 with zero gaps',
      'Days without telemetry events report event_count = 0',
      'Sorted ascending by day_date',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: day_date, event_count',
      '2025-07-01 ile 2025-07-12 arasını kesintisiz kapsayan tam 12 satır dönmeli',
      'Olay olmayan günler event_count = 0 göstermeli',
      'day_date artan sırayla listelenmeli',
    ],
    expectedColumns: ['day_date', 'event_count'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "WITH RECURSIVE cal AS (\n  SELECT DATE('2025-07-01') AS day_date\n  UNION ALL\n  SELECT DATE(day_date, '+1 day')\n  FROM cal\n  WHERE day_date < '2025-07-12'\n)\nSELECT c.day_date,\n       COUNT(ue.event_id) AS event_count\nFROM cal c\nLEFT JOIN usage_events ue ON ue.event_date = c.day_date\nGROUP BY c.day_date\nORDER BY c.day_date ASC;",
    tutorGuide: {
      conceptSummary:
        'A recursive calendar generator paired with a left join fills silent calendar dates cleanly with zero counts.',
      conceptSummaryTr:
        'Özyinelemeli takvim üreteci sol birleştirme ile birleştiğinde verisi olmayan günleri `0` ile doldurur.',
      whyItMatters:
        'Aggregating raw event tables alone skips zero-activity days and distorts chart x-axes.',
      whyItMattersTr:
        'Yalnızca olay tablosunu gruplamak boş günleri atlar ve zaman serisi grafiğini bozar.',
      clauseBreakdown: [
        { clause: "WITH RECURSIVE cal AS (... DATE(day_date, '+1 day'))", role: 'Synthesizes contiguous ISO dates.', example: "SELECT DATE(day_date, '+1 day') FROM cal WHERE day_date < '2025-07-12'" },
      ],
      clauseBreakdownTr: [
        { clause: "WITH RECURSIVE cal AS (... DATE(day_date, '+1 day'))", role: 'Kesintisiz ISO tarih serisi üretir.', example: "SELECT DATE(day_date, '+1 day') FROM cal WHERE day_date < '2025-07-12'" },
      ],
      commonPitfalls: [
        'Using `COUNT(*)` instead of `COUNT(ue.event_id)` reports `1` on empty days.',
      ],
      commonPitfallsTr: [
        '`COUNT(*)` kullanmak olay olmayan günlere `0` yerine `1` yazar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 8 ========================
  {
    id: 'qc805',
    code: 'QC-805',
    number: 805,
    title: 'Regional Share of Active SaaS MRR',
    titleTr: 'Aktif SaaS MRR Gelirinin Bölgesel Payı',
    priority: 'P1',
    requesterTeam: 'Regional GTM',
    requesterTeamTr: 'Bölgesel Pazarlama',
    unitId: 'u08',
    lessonId: 'l29',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Global Share Analytical Ratio',
    topicTr: 'Küresel Pay Analitik Oranı',
    datasetId: 'saas',
    xp: 165,
    estimatedMinutes: 7,
    businessBrief:
      'Regional VPs need each geography’s active recurring revenue alongside its exact percentage contribution to total global active MRR.',
    businessBriefTr:
      'Bölge yöneticileri, her bölgenin aktif tekrarlayan gelirini ve küresel toplam aktif MRR içindeki yüzde payını tek sorguda görmek istiyor.',
    prompt:
      'Joining organizations and active subscriptions (missing churned_at), calculate active_mrr (rounded to 2 decimal places) and pct_of_global_mrr (regional share of total global active MRR, rounded to 2 decimal places) for each region. Sort from highest active_mrr to lowest.',
    promptTr:
      'organizations ile aktif abonelikleri (churned_at alanı boş olanlar) bağlayarak her region için active_mrr (2 ondalığa yuvarlanmış) ve pct_of_global_mrr (küresel aktif MRR içindeki yüzde payı, 2 ondalığa yuvarlanmış) sütunlarını active_mrr azalan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: region, active_mrr, pct_of_global_mrr',
      'Only active subscriptions missing churned_at are summed',
      'pct_of_global_mrr across all regions sums to ~100.00',
      'Ordered descending by active_mrr',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: region, active_mrr, pct_of_global_mrr',
      'Yalnızca churned_at alanı boş aktif abonelikler toplanmalı',
      'Tüm bölgelerin pct_of_global_mrr toplamı ~100.00 olmalı',
      'active_mrr azalan sırada dönmeli',
    ],
    expectedColumns: ['region', 'active_mrr', 'pct_of_global_mrr'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT o.region,\n       ROUND(SUM(s.mrr_usd), 2) AS active_mrr,\n       ROUND(100.0 * SUM(s.mrr_usd) / SUM(SUM(s.mrr_usd)) OVER (), 2) AS pct_of_global_mrr\nFROM organizations o\nINNER JOIN subscriptions s ON s.org_id = o.org_id\nWHERE s.churned_at IS NULL\nGROUP BY o.region\nORDER BY active_mrr DESC;',
    tutorGuide: {
      conceptSummary:
        'Applying an empty window total over aggregated regional sums computes global shares in a single pass.',
      conceptSummaryTr:
        'Gruplanmış bölge toplamları üzerinde boş pencere toplamı almak tek geçişte küresel payı hesaplar.',
      whyItMatters:
        'Avoids redundant subqueries when producing executive revenue-mix breakdowns.',
      whyItMattersTr:
        'Gelir dağılımı tablolarında yinelenen alt sorgu gereksinimini ortadan kaldırır.',
      clauseBreakdown: [
        { clause: 'SUM(SUM(s.mrr_usd)) OVER ()', role: 'Computes global active MRR across grouped regions.', example: '100.0 * SUM(s.mrr_usd) / SUM(SUM(s.mrr_usd)) OVER ()' },
      ],
      clauseBreakdownTr: [
        { clause: 'SUM(SUM(s.mrr_usd)) OVER ()', role: 'Gruplar üzerinden küresel aktif MRR toplamını alır.', example: '100.0 * SUM(s.mrr_usd) / SUM(SUM(s.mrr_usd)) OVER ()' },
      ],
      commonPitfalls: [
        'Forgetting `WHERE s.churned_at IS NULL` blends churned MRR into active regional mix.',
      ],
      commonPitfallsTr: [
        'Aktiflik filtresini unutmak iptal edilmiş gelirleri bölge payına katar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc806',
    code: 'QC-806',
    number: 806,
    title: 'Top 2 Slowest Telemetry Events Per Event Type',
    titleTr: 'Olay Türü Başına En Yavaş İlk 2 Olay',
    priority: 'P1',
    requesterTeam: 'Observability Engineering',
    requesterTeamTr: 'Gözlemlenebilirlik Mühendisliği',
    unitId: 'u08',
    lessonId: 'l30',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Top-N Per Partition Ranking',
    topicTr: 'Bölüm Başına İlk-N Sıralama',
    datasetId: 'saas',
    xp: 170,
    estimatedMinutes: 7,
    businessBrief:
      'Observability engineers triage tail latency across all four telemetry categories simultaneously by extracting strictly the 2 slowest occurrences within each `event_name`.',
    businessBriefTr:
      'Gözlemlenebilirlik ekibi, dört telemetri olay türünün her biri için ayrı ayrı en yavaş tam 2 olayı çıkarıp darboğazları incelemek istiyor.',
    prompt:
      'Within each event_name category in usage_events, extract the top 2 slowest records (breaking duration_ms ties by lowest event_id first). Output event_name, event_id, org_id, duration_ms, and latency_rank (1 or 2), sorted alphabetically by event_name ascending and latency_rank ascending.',
    promptTr:
      'usage_events tablosundaki her event_name kategorisi içinde en yavaş ilk 2 olayı (duration_ms eşitliğinde en küçük event_id önce) çıkarın. Çıktıda event_name, event_id, org_id, duration_ms ve latency_rank (1 veya 2) sütunlarını event_name artan ve latency_rank artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: event_name, event_id, org_id, duration_ms, latency_rank',
      'Strictly 2 rows per event_name (8 rows total across 4 event types)',
      'Ties in duration_ms broken deterministically by lowest event_id',
      'Ordered ascending by event_name, then latency_rank',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: event_name, event_id, org_id, duration_ms, latency_rank',
      'Her event_name için tam olarak 2 satır (toplam 8 satır) dönmeli',
      'duration_ms eşitliği en düşük event_id ile kırılmalı',
      'event_name artan, latency_rank artan sırada dönmeli',
    ],
    expectedColumns: ['event_name', 'event_id', 'org_id', 'duration_ms', 'latency_rank'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'WITH ranked AS (\n  SELECT event_name, event_id, org_id, duration_ms,\n         ROW_NUMBER() OVER (PARTITION BY event_name ORDER BY duration_ms DESC, event_id ASC) AS latency_rank\n  FROM usage_events\n)\nSELECT event_name, event_id, org_id, duration_ms, latency_rank\nFROM ranked\nWHERE latency_rank <= 2\nORDER BY event_name ASC, latency_rank ASC;',
    tutorGuide: {
      conceptSummary:
        'Partitioned numbering resets rank counters at each event category boundary so filtering `<= 2` captures exact Top-2 slices per type.',
      conceptSummaryTr:
        'Bölümlenmiş numaralandırma her olay türünde sayacı 1’den başlatır; böylece `<= 2` filtresi her türden ilk 2 kaydı alır.',
      whyItMatters:
        'A global row cap would return only `export_csv` jobs because their latencies dwarf API calls.',
      whyItMattersTr:
        'Küresel sıralama yalnızca en yavaş tür olan export_csv kayıtlarını döndürüp diğerlerini gizlerdi.',
      clauseBreakdown: [
        { clause: 'ROW_NUMBER() OVER (PARTITION BY event_name ...)', role: 'Assigns deterministic rank 1..N inside each event type.', example: 'ROW_NUMBER() OVER (PARTITION BY event_name ORDER BY duration_ms DESC, event_id ASC)' },
      ],
      clauseBreakdownTr: [
        { clause: 'ROW_NUMBER() OVER (PARTITION BY event_name ...)', role: 'Her olay türü içinde 1’den başlayan deterministik sıra verir.', example: 'ROW_NUMBER() OVER (PARTITION BY event_name ORDER BY duration_ms DESC, event_id ASC)' },
      ],
      commonPitfalls: [
        'Window expressions cannot be filtered directly inside WHERE; stage them in a CTE or subquery first.',
      ],
      commonPitfallsTr: [
        'Pencere sıralamaları doğrudan WHERE içinde filtrelenemez; önce alt sorgu/CTE gerekir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 9 ========================
  {
    id: 'qc905',
    code: 'QC-905',
    number: 905,
    title: 'Monthly New Contract MRR Trajectory & Delta',
    titleTr: 'Aylık Yeni Sözleşme MRR Seyri ve Değişimi',
    priority: 'P1',
    requesterTeam: 'SaaS FP&A',
    requesterTeamTr: 'SaaS Finansal Planlama',
    unitId: 'u09',
    lessonId: 'l31',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Sequential Month Variance',
    topicTr: 'Ardışık Ay Varyansı',
    datasetId: 'saas',
    xp: 175,
    estimatedMinutes: 8,
    businessBrief:
      'FP&A tracks new contracted MRR booked each month (`started_at`) alongside the sequential month-over-month change.',
    businessBriefTr:
      'Finansal Planlama ekibi, her ay imzalanan yeni sözleşme MRR tutarını (`started_at`) bir önceki aya göre farkıyla birlikte izlemek istiyor.',
    prompt:
      'Aggregate subscription mrr_usd by YYYY-MM start_month (`started_at`), then return start_month, new_mrr (rounded to 2 decimal places), prev_month_mrr, and mom_change (new_mrr minus prev_month_mrr, rounded to 2 decimal places; missing on the very first month). Order chronologically by start_month ascending.',
    promptTr:
      'subscriptions tablosunda mrr_usd değerlerini `started_at` ayına (YYYY-MM) göre gruplayın; ardından her ay için start_month, new_mrr (2 ondalığa yuvarlanmış), prev_month_mrr ve mom_change (new_mrr eksi prev_month_mrr, 2 ondalığa yuvarlanmış; ilk ayda boş) sütunlarını start_month artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: start_month, new_mrr, prev_month_mrr, mom_change',
      'First chronological month leaves prev_month_mrr and mom_change missing',
      'Sorted chronologically ascending by start_month',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: start_month, new_mrr, prev_month_mrr, mom_change',
      'En erken ayda prev_month_mrr ve mom_change boş olmalı',
      'start_month kronolojik artan sırayla dönmeli',
    ],
    expectedColumns: ['start_month', 'new_mrr', 'prev_month_mrr', 'mom_change'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'WITH monthly_bookings AS (\n  SELECT SUBSTR(started_at, 1, 7) AS start_month,\n         ROUND(SUM(mrr_usd), 2) AS new_mrr\n  FROM subscriptions\n  GROUP BY SUBSTR(started_at, 1, 7)\n)\nSELECT start_month,\n       new_mrr,\n       LAG(new_mrr) OVER (ORDER BY start_month ASC) AS prev_month_mrr,\n       ROUND(new_mrr - LAG(new_mrr) OVER (ORDER BY start_month ASC), 2) AS mom_change\nFROM monthly_bookings\nORDER BY start_month ASC;',
    tutorGuide: {
      conceptSummary:
        'Aggregating to monthly grain first ensures sequential offset functions compare complete calendar months rather than individual deals.',
      conceptSummaryTr:
        'Önce aylık düzeye toplamak ardışık kaydırma fonksiyonlarının tekil sözleşmeler yerine tam ayları kıyaslamasını sağlar.',
      whyItMatters:
        'Clean month-level comparison curves show booking acceleration clearly.',
      whyItMattersTr:
        'Aylık kıyaslama eğrileri büyüme ivmesini net biçimde ortaya koyar.',
      clauseBreakdown: [
        { clause: 'LAG(new_mrr) OVER (ORDER BY start_month ASC)', role: 'Reads prior month new bookings.', example: 'LAG(new_mrr) OVER (ORDER BY start_month ASC)' },
      ],
      clauseBreakdownTr: [
        { clause: 'LAG(new_mrr) OVER (ORDER BY start_month ASC)', role: 'Bir önceki ayın yeni MRR değerini okur.', example: 'LAG(new_mrr) OVER (ORDER BY start_month ASC)' },
      ],
      commonPitfalls: [
        'Forgetting monthly pre-aggregation compares neighboring contracts instead of calendar months.',
      ],
      commonPitfallsTr: [
        'Aylık ön gruplamayı unutmak aylar yerine ardışık sözleşmeleri kıyaslar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc906',
    code: 'QC-906',
    number: 906,
    title: '3-Event Rolling API Latency Moving Average',
    titleTr: '3 Olaylık Hareketli API Gecikme Ortalaması',
    priority: 'P2',
    requesterTeam: 'SRE Observability',
    requesterTeamTr: 'SRE Gözlemlenebilirlik',
    unitId: 'u09',
    lessonId: 'l32',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Bounded Rolling Moving Average',
    topicTr: 'Sınırlı Hareketli Ortalama Çerçevesi',
    datasetId: 'saas',
    xp: 180,
    estimatedMinutes: 8,
    businessBrief:
      'SRE wants to smooth noisy `api_call` execution latency by computing a trailing 3-event moving average ordered chronologically.',
    businessBriefTr:
      'SRE ekibi, anlık `api_call` gecikme sıçramalarını yumuşatmak için kronolojik sırada son 3 olayı kapsayan hareketli ortalama hesaplamak istiyor.',
    prompt:
      'Filter usage_events strictly to `api_call` events, sort chronologically by event_date ascending and event_id ascending, and return the first 30 rows with event_id, event_date, duration_ms, and rolling_3_avg_ms (average duration_ms over the current event and up to 2 preceding events, rounded to 2 decimal places).',
    promptTr:
      'usage_events tablosunu yalnızca `api_call` olaylarına filtreleyin, event_date artan ve event_id artan sırayla ilk 30 satır için event_id, event_date, duration_ms ve rolling_3_avg_ms (mevcut satır ve en fazla önceki 2 satırın ortalama duration_ms değeri, 2 ondalığa yuvarlanmış) sütunlarını döndürün.',
    acceptanceCriteria: [
      'Exact output columns: event_id, event_date, duration_ms, rolling_3_avg_ms',
      'Includes strictly api_call events',
      'Window covers physical frame of 2 preceding rows through current row',
      'First 30 rows ordered ascending by event_date, then event_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: event_id, event_date, duration_ms, rolling_3_avg_ms',
      'Yalnızca api_call olayları dahil edilmeli',
      'Pencere fiziksel olarak önceki 2 satırdan mevcut satıra kadar uzanmalı',
      'event_date ve event_id artan sırada ilk 30 satır dönmeli',
    ],
    expectedColumns: ['event_id', 'event_date', 'duration_ms', 'rolling_3_avg_ms'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT event_id, event_date, duration_ms,\n       ROUND(AVG(duration_ms) OVER (\n         ORDER BY event_date ASC, event_id ASC\n         ROWS BETWEEN 2 PRECEDING AND CURRENT ROW\n       ), 2) AS rolling_3_avg_ms\nFROM usage_events\nWHERE event_name = 'api_call'\nORDER BY event_date ASC, event_id ASC\nLIMIT 30;",
    tutorGuide: {
      conceptSummary:
        'A bounded physical sliding frame computes trailing moving averages smoothly across chronological records.',
      conceptSummaryTr:
        'Sınırlı fiziksel kayan çerçeve, kronolojik olaylar üzerinde pürüzsüz hareketli ortalamalar üretir.',
      whyItMatters:
        'Trailing smoothing reveals gradual latency creep masked by single-request jitter.',
      whyItMattersTr:
        'Hareketli ortalamalar tekil sıçramaların gizlediği kademeli gecikme artışını gösterir.',
      clauseBreakdown: [
        { clause: 'ROWS BETWEEN 2 PRECEDING AND CURRENT ROW', role: 'Caps trailing window at 3 events max.', example: 'AVG(duration_ms) OVER (ORDER BY event_date, event_id ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)' },
      ],
      clauseBreakdownTr: [
        { clause: 'ROWS BETWEEN 2 PRECEDING AND CURRENT ROW', role: 'Pencereyi en fazla 3 olayla sınırlar.', example: 'AVG(duration_ms) OVER (ORDER BY event_date, event_id ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)' },
      ],
      commonPitfalls: [
        'Using `3 PRECEDING` yields a 4-event average instead of 3!',
      ],
      commonPitfallsTr: [
        '`3 PRECEDING` yazmak 3 değil 4 olaylı ortalama alır!',
      ],
    },
    hints: ['Use 2 preceding plus current.'],
    hintsTr: ['Önceki 2 ve mevcut satır.'],
  },

  // ======================== UNIT 10 ========================
  {
    id: 'qc1005',
    code: 'QC-1005',
    number: 1005,
    title: 'Equality-First Telemetry Index Verification',
    titleTr: 'Eşitlik-Öncelikli Telemetri İndeks Doğrulaması',
    priority: 'P1',
    requesterTeam: 'Database Engineering',
    requesterTeamTr: 'Veritabanı Mühendisliği',
    unitId: 'u10',
    lessonId: 'l33',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Equality-First Composite Indexing',
    topicTr: 'Eşitlik-Öncelikli Bileşik İndeks',
    datasetId: 'saas',
    xp: 185,
    estimatedMinutes: 7,
    businessBrief:
      'Tenant audit pages query `usage_events` by exact `org_id` combined with a chronological `event_date` range. Create the Equality-First composite index and inspect the live query plan to verify index utilization.',
    businessBriefTr:
      'Müşteri denetim ekranları `usage_events` tablosunda kesin `org_id` eşitliğiyle birlikte `event_date` tarih aralığını sorguluyor. Eşitlik-öncelikli bileşik indeksi kurup fiziksel planı doğrulayın.',
    prompt:
      'Create a composite index named `idx_events_org_date` on `usage_events(org_id, event_date)`, then output the SQLite query execution plan diagnostics for retrieving event_id, event_name, and duration_ms for org_id = 1 with event_date on or after `2025-07-01`.',
    promptTr:
      '`usage_events(org_id, event_date)` üzerinde `idx_events_org_date` adlı bileşik indeksi oluşturun ve ardından org_id = 1 ile event_date >= `2025-07-01` olan kayıtların event_id, event_name ve duration_ms sütunlarını çeken sorgunun fiziksel yürütme planı satırlarını döndürün.',
    acceptanceCriteria: [
      'Creates composite index strictly named idx_events_org_date on usage_events(org_id, event_date)',
      'Query plan output reports SEARCH usage_events USING INDEX idx_events_org_date',
    ],
    acceptanceCriteriaTr: [
      'usage_events(org_id, event_date) üzerinde tam olarak idx_events_org_date bileşik indeksi kurulmalı',
      'Sorgu planında SEARCH usage_events USING INDEX idx_events_org_date adımı görünmeli',
    ],
    expectedColumns: ['id', 'parent', 'notused', 'detail'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "CREATE INDEX idx_events_org_date ON usage_events(org_id, event_date);\nEXPLAIN QUERY PLAN\nSELECT event_id, event_name, duration_ms\nFROM usage_events\nWHERE org_id = 1\n  AND event_date >= '2025-07-01';",
    tutorGuide: {
      conceptSummary:
        'Putting equality predicates (`org_id`) ahead of range predicates (`event_date >=`) lets B-Tree seeks jump straight to a contiguous slice.',
      conceptSummaryTr:
        'Eşitlik sütununu (`org_id`) aralık sütununun (`event_date`) önüne koymak B-Tree taramasını tek bitişik dilime odaklar.',
      whyItMatters:
        'Reversing key order `(event_date, org_id)` breaks range-bounded equality lookup efficiency.',
      whyItMattersTr:
        'Sırayı ters kurmak aralıktan sonra eşitlik aramasını verimsizleştirir.',
      clauseBreakdown: [
        { clause: 'CREATE INDEX idx_events_org_date ON usage_events(org_id, event_date)', role: 'Orders B-Tree keys Equality-First then Range.', example: 'CREATE INDEX idx_events_org_date ON usage_events(org_id, event_date);' },
      ],
      clauseBreakdownTr: [
        { clause: 'CREATE INDEX idx_events_org_date ON usage_events(org_id, event_date)', role: 'Anahtarı eşitlik-sonra-aralık sırasıyla kurar.', example: 'CREATE INDEX idx_events_org_date ON usage_events(org_id, event_date);' },
      ],
      commonPitfalls: [
        'Changing column order or index name changes the physical execution plan output.',
      ],
      commonPitfallsTr: [
        'Sütun sırasını veya indeks adını değiştirmek plan çıktısını bozar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc1006',
    code: 'QC-1006',
    number: 1006,
    title: 'Transactional Tier Quota Staging & Update',
    titleTr: 'İşlemsel Katman Kota Geçici Tablosu ve Güncelleme',
    priority: 'P1',
    requesterTeam: 'Billing Platform',
    requesterTeamTr: 'Faturalama Platformu',
    unitId: 'u10',
    lessonId: 'l36',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Constrained Staging & Scoped DML',
    topicTr: 'Kısıtlı Geçici Tablo ve Kapsamlı DML',
    datasetId: 'saas',
    xp: 190,
    estimatedMinutes: 8,
    businessBrief:
      'Billing Platform stages tier quota limits in an isolated session scratchpad enforcing strict positive bounds before applying promotional seat increases.',
    businessBriefTr:
      'Faturalama Platformu, promosyonlu koltuk artırımlarını uygulamadan önce pozitif kota sınırını zorunlu kılan izole geçici bir tabloda çalışır.',
    prompt:
      'Create a temporary table `tier_quota_stage` with columns `plan_tier` (text primary key) and `max_seats` (positive integer > 0). Seed (`Starter`, 5), (`Growth`, 25), and (`Scale`, 250). Next, raise max_seats by +10 strictly for `Growth`, and remove `Starter` from the staging table. Output all remaining rows ordered by max_seats ascending.',
    promptTr:
      '`plan_tier` (metin birincil anahtar) ve `max_seats` (> 0 tam sayı) sütunlarına sahip geçici `tier_quota_stage` tablosu oluşturun. (`Starter`, 5), (`Growth`, 25) ve (`Scale`, 250) kayıtlarını ekleyin. Ardından yalnızca `Growth` satırının max_seats değerini +10 artırın ve `Starter` satırını geçici tablodan silin. Kalan satırları max_seats artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: plan_tier, max_seats',
      'Temporary table enforces positive max_seats constraint',
      'Output contains strictly Growth (35) and Scale (250) sorted ascending by max_seats',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: plan_tier, max_seats',
      'Geçici tablo pozitif max_seats kısıtı tanımlamalı',
      'Sonuçta yalnızca Growth (35) ve Scale (250) max_seats artan sırayla yer almalı',
    ],
    expectedColumns: ['plan_tier', 'max_seats'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "DROP TABLE IF EXISTS tier_quota_stage;\nCREATE TEMP TABLE tier_quota_stage (\n  plan_tier TEXT PRIMARY KEY,\n  max_seats INTEGER NOT NULL CHECK (max_seats > 0)\n);\nINSERT INTO tier_quota_stage VALUES ('Starter', 5), ('Growth', 25), ('Scale', 250);\nUPDATE tier_quota_stage SET max_seats = max_seats + 10 WHERE plan_tier = 'Growth';\nDELETE FROM tier_quota_stage WHERE plan_tier = 'Starter';\nSELECT plan_tier, max_seats\nFROM tier_quota_stage\nORDER BY max_seats ASC;",
    tutorGuide: {
      conceptSummary:
        'Staging DML mutations inside session-scoped temporary tables with domain constraints preserves base catalog tables safely.',
      conceptSummaryTr:
        'Geçici tablolarda alan kısıtlarıyla DML değişiklikleri yürütmek ana üretim tablolarını korur.',
      whyItMatters:
        'Scoped predicates on mutations prevent accidental full-table updates or deletes.',
      whyItMattersTr:
        'Değişikliklerde açık koşul kullanmak tüm tablonun yanlışlıkla güncellenmesini/silinmesini önler.',
      clauseBreakdown: [
        { clause: 'CREATE TEMP TABLE ... CHECK (max_seats > 0)', role: 'Enforces valid positive seat invariant.', example: 'max_seats INTEGER NOT NULL CHECK (max_seats > 0)' },
      ],
      clauseBreakdownTr: [
        { clause: 'CREATE TEMP TABLE ... CHECK (max_seats > 0)', role: 'Geçerli pozitif koltuk kuralını uygular.', example: 'max_seats INTEGER NOT NULL CHECK (max_seats > 0)' },
      ],
      commonPitfalls: [
        'Forgetting `DROP TABLE IF EXISTS` fails if the session already created the temp table.',
      ],
      commonPitfallsTr: [
        'Aynı oturumda tekrar çalıştırmada `DROP TABLE IF EXISTS` yazmamak hata verir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  // ======================== EXPANSION TICKETS ========================
  {
    id: 'qc114',
    code: 'QC-114',
    number: 114,
    title: 'Priority Past-Due Invoice Collection Queue',
    titleTr: 'Öncelikli Vadesi Geçmiş Fatura Tahsilat Kuyruğu',
    priority: 'P2',
    requesterTeam: 'Billing Collections',
    requesterTeamTr: 'Fatura Tahsilat',
    unitId: 'u01',
    lessonId: 'l05',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Multi-Key Sorting & Top-K Limit',
    topicTr: 'Çok Anahtarlı Sıralama ve İlk-K Sınırı',
    datasetId: 'saas',
    xp: 65,
    estimatedMinutes: 3,
    businessBrief:
      'Billing Collections prioritizes the highest-value overdue SaaS invoices first so account managers follow up before contract cancellation.',
    businessBriefTr:
      'Tahsilat ekibi, sözleşme iptallerini önlemek amacıyla vadesi geçmiş en yüksek tutarlı faturalara öncelik verir.',
    prompt:
      'From invoices, retrieve the 15 largest invoices with paid_status equal to `past_due`, returning invoice_id, org_id, amount_usd, and issued_date. Sort descending by amount_usd, then ascending by issued_date, then ascending by invoice_id.',
    promptTr:
      'invoices tablosundan paid_status değeri `past_due` olan en yüksek tutarlı 15 faturayı; invoice_id, org_id, amount_usd ve issued_date sütunlarıyla amount_usd azalan, eşitlikte issued_date artan ve invoice_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: invoice_id, org_id, amount_usd, issued_date',
      'Includes strictly past_due invoices',
      'First 15 rows ordered by amount_usd DESC, issued_date ASC, invoice_id ASC',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: invoice_id, org_id, amount_usd, issued_date',
      'Yalnızca past_due faturalar dahil edilmeli',
      'amount_usd azalan, issued_date artan, invoice_id artan sırada 15 satır dönmeli',
    ],
    expectedColumns: ['invoice_id', 'org_id', 'amount_usd', 'issued_date'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT invoice_id, org_id, amount_usd, issued_date\nFROM invoices\nWHERE paid_status = 'past_due'\nORDER BY amount_usd DESC, issued_date ASC, invoice_id ASC\nLIMIT 15;",
    tutorGuide: {
      conceptSummary:
        'Cascading sort keys break amount ties chronologically by oldest invoice date and primary key before applying the row cap.',
      conceptSummaryTr:
        'Çok düzeyli sıralama anahtarları aynı tutardaki faturaları önce en eski tarihe, ardından fatura numarasına göre kesinleştirir.',
      whyItMatters:
        'Oldest overdue accounts carry the highest collection urgency when dollar balances match.',
      whyItMattersTr:
        'Tutarlar eşit olduğunda vadesi en eski fatura en acil takip önceliğine sahiptir.',
      clauseBreakdown: [
        { clause: 'ORDER BY amount_usd DESC, issued_date ASC, invoice_id ASC LIMIT 15', role: 'Prioritizes largest, then oldest overdue invoices.', example: 'ORDER BY amount_usd DESC, issued_date ASC, invoice_id ASC LIMIT 15' },
      ],
      clauseBreakdownTr: [
        { clause: 'ORDER BY amount_usd DESC, issued_date ASC, invoice_id ASC LIMIT 15', role: 'En yüksek ve en eski gecikmiş faturaları öne alır.', example: 'ORDER BY amount_usd DESC, issued_date ASC, invoice_id ASC LIMIT 15' },
      ],
      commonPitfalls: [
        'Sorting `issued_date DESC` would prioritize newer invoices ahead of older delinquencies.',
      ],
      commonPitfallsTr: [
        '`issued_date DESC` yazmak eski gecikmiş faturalar yerine yenileri öne alır.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc414',
    code: 'QC-414',
    number: 414,
    title: 'Support SLA Matrix by Category & Severity',
    titleTr: 'Kategori ve Önem Derecesine Göre Destek SLA Matrisi',
    priority: 'P1',
    requesterTeam: 'Support Leadership',
    requesterTeamTr: 'Destek Yönetimi',
    unitId: 'u04',
    lessonId: 'l17',
    tier: 2,
    rank: 'easy',
    tierLabel: 'Grouping & Logic',
    topic: 'Multi-Column Grouping & Post-Aggregation Threshold',
    topicTr: 'Çok Sütunlu Gruplama ve Grup Sonrası Eşik',
    datasetId: 'saas',
    xp: 95,
    estimatedMinutes: 5,
    businessBrief:
      'Support Leadership monitors ticket volume, unresolved backlog, and average first-response speed across every category and severity pair with significant queue traffic.',
    businessBriefTr:
      'Destek Yönetimi, yoğun bilet akışına sahip her kategori ve önem derecesi çiftinde toplam adet, açık kayıt ve ortalama ilk yanıt süresini ölçer.',
    prompt:
      'Group support_tickets by category and severity to compute category, severity, ticket_count, open_tickets (count of rows missing resolved_at), and avg_response_mins (average first_response_mins rounded to 1 decimal place). Keep only groups with at least 10 tickets, ordered descending by open_tickets, then ascending by category and severity.',
    promptTr:
      'support_tickets tablosunu category ve severity bazında gruplayarak category, severity, ticket_count, open_tickets (resolved_at alanı boş kayıt sayısı) ve avg_response_mins (first_response_mins ortalaması 1 ondalığa yuvarlı) sütunlarını üretin. Yalnızca en az 10 bilet içeren grupları tutarak open_tickets azalan, category artan ve severity artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: category, severity, ticket_count, open_tickets, avg_response_mins',
      'Retains only (category, severity) pairs with ticket_count >= 10',
      'Ordered descending by open_tickets, then ascending by category and severity',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: category, severity, ticket_count, open_tickets, avg_response_mins',
      'Yalnızca ticket_count >= 10 olan (category, severity) grupları kalmalı',
      'open_tickets azalan, category ve severity artan sırada dönmeli',
    ],
    expectedColumns: ['category', 'severity', 'ticket_count', 'open_tickets', 'avg_response_mins'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT category, severity,\n       COUNT(*) AS ticket_count,\n       SUM(CASE WHEN resolved_at IS NULL THEN 1 ELSE 0 END) AS open_tickets,\n       ROUND(AVG(first_response_mins), 1) AS avg_response_mins\nFROM support_tickets\nGROUP BY category, severity\nHAVING COUNT(*) >= 10\nORDER BY open_tickets DESC, category ASC, severity ASC;',
    tutorGuide: {
      conceptSummary:
        'Post-aggregation filtering isolates statistically meaningful category-severity pairs after counting rows per bucket.',
      conceptSummaryTr:
        'Gruplama sonrası filtreleme her kategori-önem çiftindeki sayım tamamlandıktan sonra yeterli hacme sahip grupları tutar.',
      whyItMatters:
        'Small buckets with 1–2 tickets skew SLA latency averages artificially.',
      whyItMattersTr:
        'Az sayıda bilet içeren küçük kovalar SLA yanıt ortalamalarını yapay olarak saptırır.',
      clauseBreakdown: [
        { clause: 'HAVING COUNT(*) >= 10', role: 'Filters aggregated buckets after grouping.', example: 'GROUP BY category, severity HAVING COUNT(*) >= 10' },
      ],
      clauseBreakdownTr: [
        { clause: 'HAVING COUNT(*) >= 10', role: 'Gruplama sonrası en az 10 biletli kovaları tutar.', example: 'GROUP BY category, severity HAVING COUNT(*) >= 10' },
      ],
      commonPitfalls: [
        'Attempting to filter aggregated counts inside WHERE produces an invalid SQL error.',
      ],
      commonPitfallsTr: [
        'Kümeleme sayımını WHERE içine yazmak sözdizimi hatası üretir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc614',
    code: 'QC-614',
    number: 614,
    title: 'Unpaid Invoices Above Platform Average',
    titleTr: 'Platform Ortalaması Üzerindeki Ödenmemiş Faturalar',
    priority: 'P2',
    requesterTeam: 'Revenue Assurance',
    requesterTeamTr: 'Gelir Güvencesi',
    unitId: 'u06',
    lessonId: 'l25',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Scalar Benchmark Filter on Unsettled Invoices',
    topicTr: 'Ödenmemiş Faturalarda Skaler Ortalama Eşiği',
    datasetId: 'saas',
    xp: 140,
    estimatedMinutes: 6,
    businessBrief:
      'Revenue Assurance escalates open or past-due invoices whose balance exceeds the global average billed invoice amount across the platform.',
    businessBriefTr:
      'Gelir Güvencesi ekibi, platform genelindeki ortalama fatura tutarının üzerinde kalan ödenmemiş (open veya past_due) faturaları önceliklendirir.',
    prompt:
      'From invoices, find the top 25 unpaid invoices (paid_status not equal to `paid`) whose amount_usd is strictly greater than the overall average amount_usd across all rows in invoices. Output invoice_id, org_id, amount_usd, paid_status, and issued_date ordered by amount_usd descending, then invoice_id ascending.',
    promptTr:
      'invoices tablosunda paid_status değeri `paid` olmayan VE amount_usd tutarı tüm invoices satırlarının genel amount_usd ortalamasından kesinlikle büyük olan en yüksek 25 faturayı; invoice_id, org_id, amount_usd, paid_status ve issued_date sütunlarıyla amount_usd azalan, invoice_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: invoice_id, org_id, amount_usd, paid_status, issued_date',
      'Excludes paid invoices and compares dynamically against global invoice average',
      'First 25 rows ordered descending by amount_usd, ascending by invoice_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: invoice_id, org_id, amount_usd, paid_status, issued_date',
      'paid faturalar hariç tutulmalı ve eşik genel ortalama ile dinamik kıyaslanmalı',
      'amount_usd azalan, invoice_id artan ilk 25 satır dönmeli',
    ],
    expectedColumns: ['invoice_id', 'org_id', 'amount_usd', 'paid_status', 'issued_date'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT invoice_id, org_id, amount_usd, paid_status, issued_date\nFROM invoices\nWHERE paid_status != 'paid'\n  AND amount_usd > (SELECT AVG(amount_usd) FROM invoices)\nORDER BY amount_usd DESC, invoice_id ASC\nLIMIT 25;",
    tutorGuide: {
      conceptSummary:
        'A dynamic scalar query supplies the global benchmark dynamically inside a row-level comparison predicate.',
      conceptSummaryTr:
        'Dinamik skaler alt sorgu, satır düzeyi karşılaştırma koşulunun içine güncel genel ortalamayı taşır.',
      whyItMatters:
        'Hardcoded dollar cutoffs quickly go stale as Scale-tier plans grow.',
      whyItMattersTr:
        'Sabit yazılmış dolar eşikleri fiyatlandırma değiştikçe geçersizleşir.',
      clauseBreakdown: [
        { clause: 'AND amount_usd > (SELECT AVG(amount_usd) FROM invoices)', role: 'Benchmarks each unpaid invoice against the global average.', example: 'AND amount_usd > (SELECT AVG(amount_usd) FROM invoices)' },
      ],
      clauseBreakdownTr: [
        { clause: 'AND amount_usd > (SELECT AVG(amount_usd) FROM invoices)', role: 'Her faturayı genel fatura ortalamasıyla kıyaslar.', example: 'AND amount_usd > (SELECT AVG(amount_usd) FROM invoices)' },
      ],
      commonPitfalls: [
        'Restricting the inner average only to unpaid invoices shifts the platform-wide benchmark.',
      ],
      commonPitfallsTr: [
        'İç ortalamaya yalnızca ödenmemiş faturaları koymak platform genel eşik tanımını bozar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc814',
    code: 'QC-814',
    number: 814,
    title: 'Tenant Response SLA vs Regional Peer Average',
    titleTr: 'Kurum Yanıt Süresi ile Bölgesel Ortalama Kıyaslaması',
    priority: 'P1',
    requesterTeam: 'Customer Engineering',
    requesterTeamTr: 'Müşteri Mühendisliği',
    unitId: 'u08',
    lessonId: 'l29',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Regional Peer Baseline Without Row Collapse',
    topicTr: 'Satırları Daraltmadan Bölgesel Eşit Taban Kıyaslaması',
    datasetId: 'saas',
    xp: 170,
    estimatedMinutes: 8,
    businessBrief:
      'Customer Engineering compares each workspace’s average ticket first-response latency side-by-side against the regional peer mean across NA, EMEA, and APAC tenants.',
    businessBriefTr:
      'Müşteri Mühendisliği, her kurumun ortalama ilk bilet yanıt süresini kendi bölgesindeki (NA, EMEA, APAC) kurumların ortalama yanıt süresiyle yan yana kıyaslar.',
    prompt:
      'Joining organizations and support_tickets (keeping only tickets with a present first_response_mins), summarize each tenant to obtain org_id, org_name, region, ticket_count, and org_avg_response_mins (average first_response_mins rounded to 2 decimals). In the same output, calculate region_avg_response_mins (the average of org_avg_response_mins across tenants within that region, rounded to 2 decimals). Return the first 30 rows sorted by region ascending, org_avg_response_mins descending, and org_id ascending.',
    promptTr:
      'organizations ve support_tickets (yalnızca first_response_mins değeri dolu biletler) tablolarını bağlayarak kurum düzeyinde org_id, org_name, region, ticket_count ve org_avg_response_mins (first_response_mins ortalaması 2 ondalığa yuvarlı) hesaplayın. Aynı çıktıda region_avg_response_mins (aynı bölgedeki kurumların org_avg_response_mins ortalaması, 2 ondalığa yuvarlı) sütununu ekleyin. İlk 30 satırı region artan, org_avg_response_mins azalan ve org_id artan sırada döndürün.',
    acceptanceCriteria: [
      'Exact output columns: org_id, org_name, region, ticket_count, org_avg_response_mins, region_avg_response_mins',
      'Excludes support tickets missing first_response_mins',
      'region_avg_response_mins preserves each tenant row alongside its regional peer mean',
      'First 30 rows ordered ascending by region, descending by org_avg_response_mins, ascending by org_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: org_id, org_name, region, ticket_count, org_avg_response_mins, region_avg_response_mins',
      'first_response_mins alanı boş biletler hariç tutulmalı',
      'region_avg_response_mins her kurum satırını daraltmadan bölgesel ortalamayı yanına koymalı',
      'region artan, org_avg_response_mins azalan, org_id artan ilk 30 satır dönmeli',
    ],
    expectedColumns: ['org_id', 'org_name', 'region', 'ticket_count', 'org_avg_response_mins', 'region_avg_response_mins'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'WITH org_sla AS (\n  SELECT o.org_id, o.org_name, o.region,\n         COUNT(*) AS ticket_count,\n         ROUND(AVG(st.first_response_mins), 2) AS org_avg_response_mins\n  FROM organizations o\n  INNER JOIN support_tickets st ON st.org_id = o.org_id\n  WHERE st.first_response_mins IS NOT NULL\n  GROUP BY o.org_id, o.org_name, o.region\n)\nSELECT org_id, org_name, region, ticket_count, org_avg_response_mins,\n       ROUND(AVG(org_avg_response_mins) OVER (PARTITION BY region), 2) AS region_avg_response_mins\nFROM org_sla\nORDER BY region ASC, org_avg_response_mins DESC, org_id ASC\nLIMIT 30;',
    tutorGuide: {
      conceptSummary:
        'Staging per-tenant latency averages before applying a regional partition average avoids collapsing individual tenants.',
      conceptSummaryTr:
        'Önce kurum bazında ortalama yanıtı hazırlayıp ardından bölge penceresi uygulamak satırları kaybetmeden kıyaslama sunar.',
      whyItMatters:
        'Engineering leads see both local SLA outliers and regional baselines on one line.',
      whyItMattersTr:
        'Ekip liderleri hem kurum gecikmesini hem de bölgesel ortalamayı tek satırda görür.',
      clauseBreakdown: [
        { clause: 'AVG(org_avg_response_mins) OVER (PARTITION BY region)', role: 'Computes regional peer baseline per tenant row.', example: 'ROUND(AVG(org_avg_response_mins) OVER (PARTITION BY region), 2)' },
      ],
      clauseBreakdownTr: [
        { clause: 'AVG(org_avg_response_mins) OVER (PARTITION BY region)', role: 'Her satıra bölgesel eşit ortalama ekler.', example: 'ROUND(AVG(org_avg_response_mins) OVER (PARTITION BY region), 2)' },
      ],
      commonPitfalls: [
        'Forgetting to stage `org_sla` first mixes row-level ticket averages with tenant grouping.',
      ],
      commonPitfallsTr: [
        'Kurum özetini önce hazırlamamak bilet düzeyinde ortalamalarla kurum ortalamasını karıştırır.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc1014',
    code: 'QC-1014',
    number: 1014,
    title: 'Idempotent Dunning Escalation Stage',
    titleTr: 'Çakışma Yönetimli Tahsilat Uyarı Geçici Tablosu',
    priority: 'P1',
    requesterTeam: 'Billing Platform',
    requesterTeamTr: 'Faturalama Platformu',
    unitId: 'u10',
    lessonId: 'l36',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Constrained Staging & Idempotent Upsert',
    topicTr: 'Kısıtlı Geçici Tablo ve Çakışma Güncellemesi',
    datasetId: 'saas',
    xp: 190,
    estimatedMinutes: 8,
    businessBrief:
      'Billing Platform stages invoice escalation tiers (`L1`, `L2`, `FINAL`) in a temporary queue so retried dunning batches safely upgrade colliding invoice IDs without duplicates.',
    businessBriefTr:
      'Faturalama Platformu, tahsilat uyarı seviyelerini (`L1`, `L2`, `FINAL`) geçici kuyrukta tutar; yinelenen toplu işler çakışan faturaları hata vermeden günceller.',
    prompt:
      'Create a temporary table `dunning_stage` with `invoice_id` (integer primary key), `org_id` (non-null integer), `amount_usd` (non-null real strictly > 0), and `dunning_tier` (non-null text restricted to `L1`, `L2`, or `FINAL`). Seed `(3003, 3, 99.00, \'L1\')` and `(3005, 7, 490.00, \'L1\')`. Next, process a batch with `(3003, 3, 99.00, \'FINAL\')` and `(3001, 1, 1490.00, \'L2\')` so colliding keys update dunning_tier and new keys insert cleanly. Output all rows ordered by invoice_id ascending.',
    promptTr:
      '`invoice_id` (tam sayı birincil anahtar), `org_id` (boş olamaz tam sayı), `amount_usd` (> 0 boş olamaz gerçek sayı) ve `dunning_tier` (yalnızca `L1`, `L2` veya `FINAL` olabilen metin) sütunlarına sahip geçici `dunning_stage` tablosu oluşturun. `(3003, 3, 99.00, \'L1\')` ve `(3005, 7, 490.00, \'L1\')` satırlarını ekleyin; ardından `(3003, 3, 99.00, \'FINAL\')` ve `(3001, 1, 1490.00, \'L2\')` partisini çakışan kimliklerin dunning_tier değerini güncelleyip yenilerini ekleyecek biçimde işleyin. Tüm satırları invoice_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: invoice_id, org_id, amount_usd, dunning_tier',
      'Schema enforces positive amount_usd (> 0) and valid dunning_tier domain values',
      'Returns 3 rows sorted ascending by invoice_id: 3001 (L2), 3003 (FINAL), 3005 (L1)',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: invoice_id, org_id, amount_usd, dunning_tier',
      'Şema pozitif amount_usd ve geçerli dunning_tier alan kısıtlarını tanımlamalı',
      'invoice_id artan sırada 3 satır dönmeli: 3001 (L2), 3003 (FINAL), 3005 (L1)',
    ],
    expectedColumns: ['invoice_id', 'org_id', 'amount_usd', 'dunning_tier'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "DROP TABLE IF EXISTS dunning_stage;\nCREATE TEMP TABLE dunning_stage (\n  invoice_id INTEGER PRIMARY KEY,\n  org_id INTEGER NOT NULL,\n  amount_usd REAL NOT NULL CHECK (amount_usd > 0),\n  dunning_tier TEXT NOT NULL CHECK (dunning_tier IN ('L1', 'L2', 'FINAL'))\n);\nINSERT INTO dunning_stage VALUES (3003, 3, 99.00, 'L1'), (3005, 7, 490.00, 'L1');\nINSERT INTO dunning_stage VALUES (3003, 3, 99.00, 'FINAL'), (3001, 1, 1490.00, 'L2')\nON CONFLICT(invoice_id) DO UPDATE SET dunning_tier = excluded.dunning_tier;\nSELECT invoice_id, org_id, amount_usd, dunning_tier\nFROM dunning_stage\nORDER BY invoice_id ASC;",
    tutorGuide: {
      conceptSummary:
        'Session-scoped constrained temporary tables with conflict updates guarantee safe, repeatable batch escalations.',
      conceptSummaryTr:
        'Oturum kapsamlı kısıtlı geçici tablolarda çakışma yönetimi yinelenen toplu yükseltmelerin güvenle çalışmasını sağlar.',
      whyItMatters:
        'Protects catalog `invoices` while validating schema invariants on transient queues.',
      whyItMattersTr:
        'Geçici kuyruklarda şema kurallarını uygularken ana `invoices` tablosunu korur.',
      clauseBreakdown: [
        { clause: 'ON CONFLICT(invoice_id) DO UPDATE SET dunning_tier = excluded.dunning_tier', role: 'Upgrades existing key tier atomically.', example: 'ON CONFLICT(invoice_id) DO UPDATE SET dunning_tier = excluded.dunning_tier' },
      ],
      clauseBreakdownTr: [
        { clause: 'ON CONFLICT(invoice_id) DO UPDATE SET dunning_tier = excluded.dunning_tier', role: 'Mevcut anahtarın seviyesini günceller.', example: 'ON CONFLICT(invoice_id) DO UPDATE SET dunning_tier = excluded.dunning_tier' },
      ],
      commonPitfalls: [
        'Forgetting `DROP TABLE IF EXISTS` fails when re-executed inside the same SQLite session.',
      ],
      commonPitfallsTr: [
        'Aynı SQLite oturumunda tekrar çalıştırmak için `DROP TABLE IF EXISTS` gereklidir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
];
