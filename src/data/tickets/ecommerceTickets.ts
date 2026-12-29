import type { SqlTicket } from '../../types';

export const ECOMMERCE_TICKETS: SqlTicket[] = [
  // ======================== UNIT 1 ========================
  {
    id: 'qc101',
    code: 'QC-101',
    number: 101,
    title: 'Catalog Unit Margin Export',
    titleTr: 'Katalog Birim Kâr Marjı Çıktısı',
    priority: 'P3',
    requesterTeam: 'Merchandising',
    requesterTeamTr: 'Ürün Yönetimi',
    unitId: 'u01',
    lessonId: 'l02',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Projection & Arithmetic',
    topicTr: 'Sütun Seçimi ve Aritmetik',
    datasetId: 'ecommerce',
    xp: 60,
    estimatedMinutes: 3,
    businessBrief:
      'Northwind Commerce merchandising teams are preparing a weekend hardware promotion and need an exact per-SKU profitability snapshot sourced directly from the active product catalog.',
    businessBriefTr:
      'Northwind Commerce ürün yönetimi ekibi, hafta sonu donanım kampanyası öncesinde aktif ürün kataloğundan doğrudan çıkarılmış birim başına net kâr marjı raporu talep ediyor.',
    prompt:
      'From the products catalog, output product_id, product_name, unit_price, and unit_margin (retail unit price minus landed unit cost, rounded to 2 decimal places). Sort rows from highest unit_margin to lowest, breaking ties by lowest product_id first.',
    promptTr:
      'products tablosundan her ürün için product_id, product_name, unit_price ve unit_margin (satış fiyatından birim maliyetin çıkarılıp 2 ondalık basamağa yuvarlanmış hali) sütunlarını üretin. Satırları en yüksek unit_margin değerinden en düşüğe, eşitlikte en küçük product_id önce gelecek şekilde sıralayın.',
    acceptanceCriteria: [
      'Exact output columns: product_id, product_name, unit_price, unit_margin',
      'unit_margin equals unit_price minus unit_cost rounded to 2 decimal places',
      'Sorted descending by unit_margin, then ascending by product_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: product_id, product_name, unit_price, unit_margin',
      'unit_margin değeri 2 ondalık basamağa yuvarlanmış fiyat eksi maliyet olmalı',
      'Önce en yüksek unit_margin, eşitlikte en düşük product_id sırası sağlanmalı',
    ],
    expectedColumns: ['product_id', 'product_name', 'unit_price', 'unit_margin'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT product_id, product_name, unit_price,\n       ROUND(unit_price - unit_cost, 2) AS unit_margin\nFROM products\nORDER BY unit_margin DESC, product_id ASC;',
    tutorGuide: {
      conceptSummary:
        'Explicit column projection avoids scanning or transferring unused attributes while inline arithmetic creates clean derived KPIs.',
      conceptSummaryTr:
        'Açık sütun seçimi gereksiz alan aktarımını önler; satır içi aritmetik ise türetilmiş metrikler üretir.',
      whyItMatters:
        'Projection aliases evaluated in the output stage can be referenced directly during final sorting.',
      whyItMattersTr:
        'Çıktı aşamasında tanımlanan takma adlar doğrudan sıralama aşamasında kullanılabilir.',
      clauseBreakdown: [
        { clause: 'SELECT', role: 'Projects explicit columns and computes rounded margin.', example: 'SELECT product_id, ROUND(unit_price - unit_cost, 2) AS unit_margin' },
        { clause: 'ORDER BY', role: 'Enforces deterministic primary key tie-breaking.', example: 'ORDER BY unit_margin DESC, product_id ASC' },
      ],
      clauseBreakdownTr: [
        { clause: 'SELECT', role: 'İstenen sütunları ve yuvarlanmış marjı hesaplar.', example: 'SELECT product_id, ROUND(unit_price - unit_cost, 2) AS unit_margin' },
        { clause: 'ORDER BY', role: 'Birincil anahtar kırıcısıyla deterministik sıralar.', example: 'ORDER BY unit_margin DESC, product_id ASC' },
      ],
      commonPitfalls: [
        'Omitting ROUND(..., 2) can leave binary floating-point artifacts.',
        'Missing a primary key tie-breaker makes equal-margin rows non-deterministic.',
      ],
      commonPitfallsTr: [
        'ROUND(..., 2) kullanmamak ondalık kaymalara yol açabilir.',
        'Eşit marjlı satırlarda product_id kırıcısını unutmak sırayı belirsizleştirir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc102',
    code: 'QC-102',
    number: 102,
    title: 'Deduplicated Country & Segment Matrix',
    titleTr: 'Tekilleştirilmiş Ülke ve Segment Matrisi',
    priority: 'P3',
    requesterTeam: 'Growth Marketing',
    requesterTeamTr: 'Büyüme Pazarlaması',
    unitId: 'u01',
    lessonId: 'l03',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Tuple Deduplication',
    topicTr: 'Satır Tekilleştirme',
    datasetId: 'ecommerce',
    xp: 60,
    estimatedMinutes: 3,
    businessBrief:
      'Campaign operations needs a compact territory-by-tier lookup table derived from registered accounts in customers so paid ad groups do not duplicate country-segment bids.',
    businessBriefTr:
      'Kampanya operasyonları, reklam teklif gruplarının yinelenmemesi için customers tablosundaki kayıtlı hesaplardan çıkarılmış tekil ülke-segment matrisini istiyor.',
    prompt:
      'Produce every unique (country, segment) combination present in customers. Return country and segment sorted alphabetically by country first and segment second.',
    promptTr:
      'customers tablosunda bulunan tüm benzersiz (country, segment) ikililerini üretin. Çıktıyı önce country, ardından segment alfabetik artan düzende sıralayın.',
    acceptanceCriteria: [
      'Exact output columns: country, segment',
      'No duplicate (country, segment) pairs appear in the result',
      'Alphabetically sorted by country ascending, then segment ascending',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: country, segment',
      'Sonuçta yinelenen (country, segment) çifti bulunmamalı',
      'Önce country sonra segment alfabetik artan sıralanmalı',
    ],
    expectedColumns: ['country', 'segment'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT DISTINCT country, segment\nFROM customers\nORDER BY country ASC, segment ASC;',
    tutorGuide: {
      conceptSummary:
        'Tuple deduplication removes identical combinations across all projected columns rather than a single column.',
      conceptSummaryTr:
        'Satır tekilleştirme tek bir sütuna değil, seçilen tüm sütun ikililerine uygulanır.',
      whyItMatters:
        'Market-matrix lookups ensure downstream configuration scripts process each segment-country pair once.',
      whyItMattersTr:
        'Pazar matrisleri her ülke-segment ikilisinin yalnızca bir kez işlenmesini garantiler.',
      clauseBreakdown: [
        { clause: 'SELECT DISTINCT', role: 'Deduplicates complete projected tuples.', example: 'SELECT DISTINCT country, segment' },
        { clause: 'ORDER BY', role: 'Orders output deterministically.', example: 'ORDER BY country ASC, segment ASC' },
      ],
      clauseBreakdownTr: [
        { clause: 'SELECT DISTINCT', role: 'Tüm seçilen ikilileri tekilleştirir.', example: 'SELECT DISTINCT country, segment' },
        { clause: 'ORDER BY', role: 'Çıktıyı deterministik sıralar.', example: 'ORDER BY country ASC, segment ASC' },
      ],
      commonPitfalls: [
        'Returning customer_id breaks pair deduplication because every customer ID is unique.',
      ],
      commonPitfallsTr: [
        'customer_id eklemek her satırın benzersiz kalmasına ve tekilleştirmenin bozulmasına neden olur.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 2 ========================
  {
    id: 'qc201',
    code: 'QC-201',
    number: 201,
    title: 'Priority B2B Territory Account Filter',
    titleTr: 'Öncelikli B2B Bölge Hesap Filtresi',
    priority: 'P2',
    requesterTeam: 'Enterprise Sales',
    requesterTeamTr: 'Kurumsal Satış',
    unitId: 'u02',
    lessonId: 'l06',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Boolean Precedence',
    topicTr: 'Mantıksal Öncelik',
    datasetId: 'ecommerce',
    xp: 75,
    estimatedMinutes: 4,
    businessBrief:
      'Enterprise reps covering Germany and the UK are launching an account-based outreach sprint targeting commercial buyers, excluding Consumer tier accounts from both countries.',
    businessBriefTr:
      'Almanya ve Birleşik Krallık bölgelerinden sorumlu kurumsal satış ekibi, her iki ülkede de Consumer katmanını dışarıda bırakarak ticari alıcılara yönelik bir kampanya başlatıyor.',
    prompt:
      'From customers, return customer_id, full_name, country, and segment for buyers located in either DE or UK whose segment is either Pro or Enterprise. Sort by customer_id ascending.',
    promptTr:
      'customers tablosundan yalnızca DE veya UK ülkesinde bulunan VE aynı anda Pro veya Enterprise segmentinde yer alan müşterilerin customer_id, full_name, country ve segment sütunlarını customer_id artan sırayla getirin.',
    acceptanceCriteria: [
      'Exact output columns: customer_id, full_name, country, segment',
      'Only rows where country is DE or UK AND segment is Pro or Enterprise are included',
      'No Consumer accounts appear from any country',
      'Sorted ascending by customer_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: customer_id, full_name, country, segment',
      'Yalnızca DE veya UK ülkesinde ve Pro veya Enterprise segmentindeki hesaplar yer almalı',
      'Hiçbir ülkeden Consumer hesabı dönmemeli',
      'customer_id artan sırayla döndürülmeli',
    ],
    expectedColumns: ['customer_id', 'full_name', 'country', 'segment'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT customer_id, full_name, country, segment\nFROM customers\nWHERE (country = 'DE' OR country = 'UK')\n  AND (segment = 'Pro' OR segment = 'Enterprise')\nORDER BY customer_id ASC;",
    tutorGuide: {
      conceptSummary:
        'Logical AND binds tighter than OR. Disjunctions combined with conjunctions require explicit parentheses.',
      conceptSummaryTr:
        'Mantıksal AND, OR bağlacından daha yüksek önceliğe sahiptir; birlikte kullanıldığında parantez şarttır.',
      whyItMatters:
        'Unparenthesized OR conditions silently leak wrong-country or wrong-tier accounts into outbound campaigns.',
      whyItMattersTr:
        'Parantezsiz OR koşulları yanlış ülke veya yanlış segmentteki hesapların listeye sızmasına yol açar.',
      clauseBreakdown: [
        { clause: 'WHERE (... OR ...) AND (... OR ...)', role: 'Groups territory and tier disjunctions independently.', example: "WHERE (country = 'DE' OR country = 'UK') AND (segment = 'Pro' OR segment = 'Enterprise')" },
      ],
      clauseBreakdownTr: [
        { clause: 'WHERE (... OR ...) AND (... OR ...)', role: 'Ülke ve segment koşullarını ayrı parantezlerde gruplar.', example: "WHERE (country = 'DE' OR country = 'UK') AND (segment = 'Pro' OR segment = 'Enterprise')" },
      ],
      commonPitfalls: [
        'Omitting parentheses turns `country = DE OR country = UK AND segment = Pro` into unintended evaluation.',
      ],
      commonPitfallsTr: [
        'Parantezleri unutmak AND önceliği yüzünden DE ülkesindeki Consumer hesaplarını sızdırır.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc202',
    code: 'QC-202',
    number: 202,
    title: 'Northmail Domain Customer Audit',
    titleTr: 'Northmail Alan Adı Müşteri Denetimi',
    priority: 'P3',
    requesterTeam: 'CRM Operations',
    requesterTeamTr: 'CRM Operasyonları',
    unitId: 'u02',
    lessonId: 'l08',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Wildcard Pattern Filtering',
    topicTr: 'Joker Desen Filtreleme',
    datasetId: 'ecommerce',
    xp: 75,
    estimatedMinutes: 4,
    businessBrief:
      'Email deliverability engineers noticed bounce spikes on legacy `@northmail.io` addresses and need an export of every buyer matching that domain suffix.',
    businessBriefTr:
      'E-posta teslimat mühendisleri `@northmail.io` uzantılı adreslerde sıçrama tespit etti; bu etki alanıyla biten tüm alıcıların listesini çıkarmaları gerekiyor.',
    prompt:
      'From customers, retrieve customer_id, full_name, and email for accounts whose email ends with `@northmail.io`. Order rows by customer_id ascending.',
    promptTr:
      'customers tablosundan e-posta adresi `@northmail.io` ile biten müşterilerin customer_id, full_name ve email bilgilerini customer_id artan sırayla getirin.',
    acceptanceCriteria: [
      'Exact output columns: customer_id, full_name, email',
      'Includes only rows whose email strictly ends with `@northmail.io`',
      'Ordered ascending by customer_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: customer_id, full_name, email',
      'Yalnızca `@northmail.io` ile biten e-postalar dahil edilmeli',
      'customer_id artan sırayla sıralanmalı',
    ],
    expectedColumns: ['customer_id', 'full_name', 'email'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT customer_id, full_name, email\nFROM customers\nWHERE email LIKE '%@northmail.io'\nORDER BY customer_id ASC;",
    tutorGuide: {
      conceptSummary:
        'Suffix pattern matching uses a leading wildcard (`%`) followed by the literal domain ending.',
      conceptSummaryTr:
        'Sonek desen eşleştirme, başta joker (`%`) ve ardından değişmez alan adı uzantısını kullanır.',
      whyItMatters:
        'Domain filtering isolates affected email cohorts while naturally ignoring NULL emails.',
      whyItMattersTr:
        'Alan adı filtrelemesi etkilenen adresleri izole eder ve NULL kayıtları otomatik dışlar.',
      clauseBreakdown: [
        { clause: 'WHERE email LIKE', role: 'Matches string suffix pattern safely.', example: "WHERE email LIKE '%@northmail.io'" },
      ],
      clauseBreakdownTr: [
        { clause: 'WHERE email LIKE', role: 'Metin sonu kalıbını eşleştirir.', example: "WHERE email LIKE '%@northmail.io'" },
      ],
      commonPitfalls: [
        'Matching `%northmail%` also catches `@northmail.com`, which is out of scope.',
      ],
      commonPitfallsTr: [
        '`%northmail%` kullanmak kapsam dışındaki `@northmail.com` adreslerini de getirir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 3 ========================
  {
    id: 'qc301',
    code: 'QC-301',
    number: 301,
    title: 'Guest Accounts Missing Email Contact',
    titleTr: 'E-Postası Eksik Misafir Hesaplar',
    priority: 'P2',
    requesterTeam: 'CRM Retention',
    requesterTeamTr: 'CRM Tutundurma',
    unitId: 'u03',
    lessonId: 'l09',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Missing Value Detection',
    topicTr: 'Eksik Değer Tespiti',
    datasetId: 'ecommerce',
    xp: 80,
    estimatedMinutes: 4,
    businessBrief:
      'Checkout logs allow guest purchases without capturing an email address. CRM Retention needs the exact roster of customer accounts lacking an email so in-app prompts can request contact verification.',
    businessBriefTr:
      'Ödeme akışı e-posta adresi olmadan misafir kaydına izin veriyor. CRM Tutundurma ekibi, iletişim doğrulama istemi göstermek için e-postası eksik tüm müşteri hesaplarını istiyor.',
    prompt:
      'Return customer_id, full_name, country, and signup_date from customers for every customer whose email value is missing/absent. Sort by customer_id ascending.',
    promptTr:
      'customers tablosundan email alanı eksik/boş (tanımsız) olan tüm müşterilerin customer_id, full_name, country ve signup_date sütunlarını customer_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: customer_id, full_name, country, signup_date',
      'Only accounts with absent/null email are returned',
      'Sorted ascending by customer_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: customer_id, full_name, country, signup_date',
      'Yalnızca e-posta değeri tanımsız/boş olan hesaplar dönmeli',
      'customer_id artan sırayla döndürülmeli',
    ],
    expectedColumns: ['customer_id', 'full_name', 'country', 'signup_date'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT customer_id, full_name, country, signup_date\nFROM customers\nWHERE email IS NULL\nORDER BY customer_id ASC;',
    tutorGuide: {
      conceptSummary:
        'Missing values represent unknown state in SQL Three-Valued Logic; equality (`= NULL`) evaluates to UNKNOWN rather than TRUE.',
      conceptSummaryTr:
        'Eksik değerler üç değerli mantıkta bilinmeyen durumdur; `= NULL` eşitliği asla TRUE dönmez.',
      whyItMatters:
        'Hygiene audits depend on explicit missing-value checks to catch silent null-drop bugs.',
      whyItMattersTr:
        'Veri hijyeni denetimleri sessiz 0-satır hatalarını önlemek için açık boşluk testlerine dayanır.',
      clauseBreakdown: [
        { clause: 'WHERE email IS NULL', role: 'Tests explicitly for missing values.', example: 'WHERE email IS NULL' },
      ],
      clauseBreakdownTr: [
        { clause: 'WHERE email IS NULL', role: 'Eksik/NULL değerleri açıkça sınar.', example: 'WHERE email IS NULL' },
      ],
      commonPitfalls: [
        'Comparing `email = NULL` yields zero rows silently.',
      ],
      commonPitfallsTr: [
        '`email = NULL` yazmak hata vermeden 0 satır döndürür.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc302',
    code: 'QC-302',
    number: 302,
    title: 'Promo Code Label Normalization',
    titleTr: 'Promosyon Kodu Etiket Normalizasyonu',
    priority: 'P3',
    requesterTeam: 'Finance Ops',
    requesterTeamTr: 'Finans Operasyonları',
    unitId: 'u03',
    lessonId: 'l10',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Default Fallback Substitution',
    topicTr: 'Varsayılan Değer Atama',
    datasetId: 'ecommerce',
    xp: 80,
    estimatedMinutes: 4,
    businessBrief:
      'Billing reconciliation spreadsheets choke on blank/null discount fields when summarizing completed orders. Finance wants unpromoted orders explicitly labeled `NO_PROMO`.',
    businessBriefTr:
      'Faturalama mutabakat tabloları boş indirim kodlarını işlerken hata veriyor. Finans ekibi tamamlanmış siparişlerde boş promosyon kodlarının `NO_PROMO` etiketiyle doldurulmasını istiyor.',
    prompt:
      'For all orders with status `completed`, return order_id, order_date, total_amount, and promo_label where missing discount_code values are replaced with `NO_PROMO`. Keep only the first 25 rows ordered by order_id ascending.',
    promptTr:
      'orders tablosundaki yalnızca `completed` durumundaki siparişlerden order_id, order_date, total_amount ve boş discount_code değerlerinin `NO_PROMO` ile değiştirildiği promo_label sütunlarını döndürün. Yalnızca order_id artan sırada ilk 25 satırı getirin.',
    acceptanceCriteria: [
      'Exact output columns: order_id, order_date, total_amount, promo_label',
      'Only orders with status = completed are included',
      'Missing discount_code values appear as exact string NO_PROMO',
      'Limited to 25 rows ordered ascending by order_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: order_id, order_date, total_amount, promo_label',
      'Yalnızca status = completed siparişleri dahil edilmeli',
      'Eksik discount_code alanları birebir NO_PROMO olarak görünmeli',
      'order_id artan sırada ilk 25 satır döndürülmeli',
    ],
    expectedColumns: ['order_id', 'order_date', 'total_amount', 'promo_label'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT order_id, order_date, total_amount,\n       COALESCE(discount_code, 'NO_PROMO') AS promo_label\nFROM orders\nWHERE status = 'completed'\nORDER BY order_id ASC\nLIMIT 25;",
    tutorGuide: {
      conceptSummary:
        'Coalescing returns the first non-missing value across fallback arguments without altering stored table rows.',
      conceptSummaryTr:
        'Varsayılan tamamlama fonksiyonu kaynak tabloyu değiştirmeden ilk boş olmayan değeri döndürür.',
      whyItMatters:
        'Consistent categorical labels prevent NULL buckets from splitting or breaking downstream BI exports.',
      whyItMattersTr:
        'Tutarlı etiketler dışa aktarım ve raporlama araçlarında boş kategori hatalarını önler.',
      clauseBreakdown: [
        { clause: 'COALESCE(col, fallback)', role: 'Substitutes NO_PROMO whenever discount_code is NULL.', example: "COALESCE(discount_code, 'NO_PROMO') AS promo_label" },
      ],
      clauseBreakdownTr: [
        { clause: 'COALESCE(col, fallback)', role: 'discount_code NULL olduğunda NO_PROMO döner.', example: "COALESCE(discount_code, 'NO_PROMO') AS promo_label" },
      ],
      commonPitfalls: [
        'Forgetting the `completed` status filter includes pending and cancelled orders.',
      ],
      commonPitfallsTr: [
        '`completed` filtresini unutmak iptal veya bekleyen siparişleri de karıştırır.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 4 ========================
  {
    id: 'qc401',
    code: 'QC-401',
    number: 401,
    title: 'Customer Engagement Cardinality Audit',
    titleTr: 'Müşteri Etkileşim Kardinalite Denetimi',
    priority: 'P2',
    requesterTeam: 'Analytics Engineering',
    requesterTeamTr: 'Analitik Mühendisliği',
    unitId: 'u04',
    lessonId: 'l13',
    tier: 2,
    rank: 'easy',
    tierLabel: 'Aggregation & Logic',
    topic: 'Counting Variants',
    topicTr: 'Sayım Varyantları',
    datasetId: 'ecommerce',
    xp: 90,
    estimatedMinutes: 5,
    businessBrief:
      'Executive dashboards need a single-row health summary separating total order volume, promo-assisted order volume, and unique purchasing buyers.',
    businessBriefTr:
      'Yönetici panosu için toplam sipariş adedini, promosyon kodu kullanılan sipariş sayısını ve benzersiz alıcı sayısını birbirinden ayıran tek satırlık özet gerekiyor.',
    prompt:
      'From orders, compute three summary metrics in one row: total_orders (all orders), promo_orders (orders with a non-missing discount_code), and unique_buyers (distinct customer accounts that placed any order).',
    promptTr:
      'orders tablosundan tek satırda üç metrik hesaplayın: total_orders (tüm siparişler), promo_orders (boş olmayan discount_code içeren siparişler) ve unique_buyers (sipariş veren benzersiz müşteri sayısı).',
    acceptanceCriteria: [
      'Exact output columns: total_orders, promo_orders, unique_buyers',
      'Returns exactly 1 summary row across the entire orders table',
      'promo_orders excludes rows where discount_code is missing',
      'unique_buyers counts each distinct customer_id once',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: total_orders, promo_orders, unique_buyers',
      'Tüm orders tablosu üzerinden tam 1 özet satır dönmeli',
      'promo_orders eksik discount_code satırlarını saymamalı',
      'unique_buyers her benzersiz customer_id değerini 1 kez saymalı',
    ],
    expectedColumns: ['total_orders', 'promo_orders', 'unique_buyers'],
    requiresOrder: false,
    starterSql: '',
    solutionSql:
      'SELECT COUNT(*) AS total_orders,\n       COUNT(discount_code) AS promo_orders,\n       COUNT(DISTINCT customer_id) AS unique_buyers\nFROM orders;',
    tutorGuide: {
      conceptSummary:
        'Counting all rows (`*`), counting a nullable column, and counting distinct keys measure three completely different grains in one scan.',
      conceptSummaryTr:
        'Tüm satırları (`*`), boş olabilir sütunu ve benzersiz anahtarı saymak tek taramada üç farklı metrik üretir.',
      whyItMatters:
        'Confusing row count with non-null or distinct counts is one of the fastest ways to misstate conversion KPIs.',
      whyItMattersTr:
        'Satır sayısı ile tekil veya dolu alan sayısını karıştırmak dönüşüm KPI’larını çarpıtır.',
      clauseBreakdown: [
        { clause: 'COUNT(*) / COUNT(col) / COUNT(DISTINCT col)', role: 'Distinguishes row grain, non-null occurrences, and unique entities.', example: 'SELECT COUNT(*), COUNT(discount_code), COUNT(DISTINCT customer_id)' },
      ],
      clauseBreakdownTr: [
        { clause: 'COUNT(*) / COUNT(col) / COUNT(DISTINCT col)', role: 'Satır adedi, boş olmayan değer ve tekil varlık sayımını ayırır.', example: 'SELECT COUNT(*), COUNT(discount_code), COUNT(DISTINCT customer_id)' },
      ],
      commonPitfalls: [
        'Using `COUNT(*)` for promo orders overcounts rows with NULL discount_code.',
      ],
      commonPitfallsTr: [
        'Promosyon siparişlerinde `COUNT(*)` kullanmak NULL satırları da sayar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc402',
    code: 'QC-402',
    number: 402,
    title: 'High-Volume Promo Code Performance',
    titleTr: 'Yüksek Hacimli Promosyon Kodu Performansı',
    priority: 'P2',
    requesterTeam: 'Revenue Marketing',
    requesterTeamTr: 'Gelir Pazarlaması',
    unitId: 'u04',
    lessonId: 'l16',
    tier: 2,
    rank: 'easy',
    tierLabel: 'Aggregation & Logic',
    topic: 'Post-Group Threshold Filtering',
    topicTr: 'Gruplama Sonrası Eşik Filtresi',
    datasetId: 'ecommerce',
    xp: 95,
    estimatedMinutes: 5,
    businessBrief:
      'Marketing wants to evaluate completed-order revenue by discount_code, keeping only promo codes that drove at least 40 completed orders so low-sample noise is excluded.',
    businessBriefTr:
      'Pazarlama ekibi, düşük örneklemli gürültüyü elemek için yalnızca en az 40 tamamlanmış siparişe ulaşan promosyon kodlarının gelir özetini istiyor.',
    prompt:
      'Among completed orders that carry a non-missing discount_code, summarize order_count and total_revenue (rounded to 2 decimal places) per discount_code. Keep only discount codes with at least 40 completed orders, ordered by total_revenue highest to lowest.',
    promptTr:
      'orders tablosunda durumu completed olan ve discount_code alanı boş olmayan kayıtları discount_code bazında gruplayarak order_count ve total_revenue (2 ondalığa yuvarlanmış) hesaplayın. Yalnızca en az 40 tamamlanmış siparişi olan kodları total_revenue azalan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: discount_code, order_count, total_revenue',
      'Excludes pending/cancelled orders and missing discount_code rows prior to grouping',
      'Excludes promo groups with fewer than 40 completed orders',
      'Ordered descending by total_revenue',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: discount_code, order_count, total_revenue',
      'Gruplama öncesi tamamlanmamış siparişler ve boş discount_code elenmeli',
      '40’tan az tamamlanmış siparişi olan kodlar sonuçtan çıkarılmalı',
      'total_revenue azalan sırada dönmeli',
    ],
    expectedColumns: ['discount_code', 'order_count', 'total_revenue'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT discount_code,\n       COUNT(*) AS order_count,\n       ROUND(SUM(total_amount), 2) AS total_revenue\nFROM orders\nWHERE status = 'completed'\n  AND discount_code IS NOT NULL\nGROUP BY discount_code\nHAVING COUNT(*) >= 40\nORDER BY total_revenue DESC;",
    tutorGuide: {
      conceptSummary:
        'Row-level exclusions execute prior to grouping, whereas aggregate threshold checks execute after buckets are consolidated.',
      conceptSummaryTr:
        'Satır filtreleri gruplamadan önce, küme eşik kontrolleri gruplamadan sonra çalışır.',
      whyItMatters:
        'Separating pre-group filters from post-group thresholds keeps both execution fast and group counts exact.',
      whyItMattersTr:
        'Ön filtre ile küme filtresini ayırmak hem performansı artırır hem de grup sayımlarını doğru tutar.',
      clauseBreakdown: [
        { clause: 'WHERE', role: 'Filters completed orders with non-null codes first.', example: "WHERE status = 'completed' AND discount_code IS NOT NULL" },
        { clause: 'HAVING', role: 'Enforces minimum bucket size of 40.', example: 'HAVING COUNT(*) >= 40' },
      ],
      clauseBreakdownTr: [
        { clause: 'WHERE', role: 'Tamamlanmış ve kodlu siparişleri baştan süzer.', example: "WHERE status = 'completed' AND discount_code IS NOT NULL" },
        { clause: 'HAVING', role: 'En az 40 sipariş koşulunu uygular.', example: 'HAVING COUNT(*) >= 40' },
      ],
      commonPitfalls: [
        'Attempting to filter `COUNT(*) >= 40` inside WHERE triggers a syntax error.',
      ],
      commonPitfallsTr: [
        '`COUNT(*) >= 40` koşulunu WHERE içine yazmak SQL sözdizimi hatası üretir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 5 ========================
  {
    id: 'qc501',
    code: 'QC-501',
    number: 501,
    title: 'Segment Revenue Summary Across Buyers',
    titleTr: 'Alıcı Segmentlerine Göre Gelir Özeti',
    priority: 'P2',
    requesterTeam: 'Finance & FP&A',
    requesterTeamTr: 'Finans ve Planlama',
    unitId: 'u05',
    lessonId: 'l19',
    tier: 3,
    rank: 'normal',
    tierLabel: 'Multi-Table Joins',
    topic: 'Relational Join Consolidation',
    topicTr: 'İlişkisel Birleştirme',
    datasetId: 'ecommerce',
    xp: 110,
    estimatedMinutes: 5,
    businessBrief:
      'FP&A needs completed-order revenue rolled up to buyer segments stored in customers without multiplying rows across order line items.',
    businessBriefTr:
      'Finans ekibi, satır kalemlerinden kaynaklı çoğalma olmadan tamamlanmış sipariş gelirinin customers tablosundaki alıcı segmentlerine göre özetlenmesini istiyor.',
    prompt:
      'Connect orders with customers to compute completed_orders and completed_revenue (rounded to 2 decimal places) per customer segment, counting only orders with status `completed`. Sort from highest completed_revenue to lowest.',
    promptTr:
      'orders ve customers tablolarını bağlayarak yalnızca `completed` durumundaki siparişler üzerinden her müşteri segmenti için completed_orders ve completed_revenue (2 ondalığa yuvarlanmış) hesaplayın. Sonucu en yüksek completed_revenue değerinden en düşüğe sıralayın.',
    acceptanceCriteria: [
      'Exact output columns: segment, completed_orders, completed_revenue',
      'Join happens strictly at order grain (do not join order_items)',
      'Only orders with status = completed are counted',
      'Sorted descending by completed_revenue',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: segment, completed_orders, completed_revenue',
      'Birleştirme yalnızca sipariş tanecikliliğinde yapılmalı (order_items eklenmemeli)',
      'Yalnızca completed siparişler sayılmalı',
      'completed_revenue azalan sırada listelenmeli',
    ],
    expectedColumns: ['segment', 'completed_orders', 'completed_revenue'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT c.segment,\n       COUNT(o.order_id) AS completed_orders,\n       ROUND(SUM(o.total_amount), 2) AS completed_revenue\nFROM orders o\nINNER JOIN customers c ON c.customer_id = o.customer_id\nWHERE o.status = 'completed'\nGROUP BY c.segment\nORDER BY completed_revenue DESC;",
    tutorGuide: {
      conceptSummary:
        'Connecting order headers directly to customer dimensions preserves exact 1:1 order-to-buyer grain without inflating totals.',
      conceptSummaryTr:
        'Sipariş başlığını doğrudan müşteri boyutuna bağlamak toplamların şişmesini önler.',
      whyItMatters:
        'Joining unnecessary child line-item tables multiplies order totals by item count.',
      whyItMattersTr:
        'Gereksiz alt satır tablolarını bağlamak sipariş tutarlarını kalem sayısıyla çarpar.',
      clauseBreakdown: [
        { clause: 'INNER JOIN ... ON', role: 'Links each order to its customer segment.', example: 'INNER JOIN customers c ON c.customer_id = o.customer_id' },
      ],
      clauseBreakdownTr: [
        { clause: 'INNER JOIN ... ON', role: 'Her siparişi müşteri segmentiyle eşleştirir.', example: 'INNER JOIN customers c ON c.customer_id = o.customer_id' },
      ],
      commonPitfalls: [
        'Qualifying ambiguous column names prevents runtime ambiguity errors.',
      ],
      commonPitfallsTr: [
        'Tablo takma adları kullanmak ortak sütun belirsizliğini engeller.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc502',
    code: 'QC-502',
    number: 502,
    title: 'Customer Referral Attribution Directory',
    titleTr: 'Müşteri Yönlendirme Atıf Dizini',
    priority: 'P2',
    requesterTeam: 'Referral Growth',
    requesterTeamTr: 'Referans Büyüme',
    unitId: 'u05',
    lessonId: 'l22',
    tier: 3,
    rank: 'normal',
    tierLabel: 'Multi-Table Joins',
    topic: 'Self-Referential Join',
    topicTr: 'Öz-Birleştirme',
    datasetId: 'ecommerce',
    xp: 120,
    estimatedMinutes: 6,
    businessBrief:
      'The customers table tracks acquisition referrals via `referred_by`, pointing back to another row in customers. Referral Growth wants a clean report pairing every referred customer with the full name and segment of the buyer who referred them.',
    businessBriefTr:
      'customers tablosundaki `referred_by` sütunu, müşteriyi davet eden başka bir müşteriye işaret eder. Büyüme ekibi, davet edilen her müşteriyle birlikte onu davet eden kişinin adını ve segmentini istiyor.',
    prompt:
      'Pair each customer who has a referrer with their referring customer from customers, outputting customer_id, customer_name, referrer_name, and referrer_segment. Exclude buyers with no referrer and sort by customer_id ascending (first 25 rows).',
    promptTr:
      'customers tablosunda bir yönlendireni olan her müşteriyi yönlendiren kişiyle eşleştirerek customer_id, customer_name, referrer_name ve referrer_segment sütunlarını döndürün. Yönlendireni olmayanları hariç tutup customer_id artan sırayla ilk 25 satırı getirin.',
    acceptanceCriteria: [
      'Exact output columns: customer_id, customer_name, referrer_name, referrer_segment',
      'Excludes root accounts whose referred_by is missing',
      'Limited to 25 rows ordered ascending by customer_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: customer_id, customer_name, referrer_name, referrer_segment',
      'referred_by alanı eksik olan kök hesaplar dışlanmalı',
      'customer_id artan sırada ilk 25 satır dönmeli',
    ],
    expectedColumns: ['customer_id', 'customer_name', 'referrer_name', 'referrer_segment'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT c.customer_id,\n       c.full_name AS customer_name,\n       r.full_name AS referrer_name,\n       r.segment AS referrer_segment\nFROM customers c\nINNER JOIN customers r ON r.customer_id = c.referred_by\nORDER BY c.customer_id ASC\nLIMIT 25;',
    tutorGuide: {
      conceptSummary:
        'A self-join aliases two independent instances of the same table so parent and child records align on one row.',
      conceptSummaryTr:
        'Öz-birleştirme aynı tabloya iki farklı takma ad vererek üst ve alt kayıtları aynı satırda buluşturur.',
      whyItMatters:
        'Referral trees, org charts, and category hierarchies live inside single self-referencing tables.',
      whyItMattersTr:
        'Referans ağları ve yönetici hiyerarşileri tek tablo içinde öz-referansla tutulur.',
      clauseBreakdown: [
        { clause: 'FROM customers c JOIN customers r', role: 'Matches child referred_by to parent customer_id.', example: 'INNER JOIN customers r ON r.customer_id = c.referred_by' },
      ],
      clauseBreakdownTr: [
        { clause: 'FROM customers c JOIN customers r', role: 'Alt satırın referred_by alanını üst satırın customer_id değerine bağlar.', example: 'INNER JOIN customers r ON r.customer_id = c.referred_by' },
      ],
      commonPitfalls: [
        'Reversing join aliases swaps customer and referrer names.',
      ],
      commonPitfallsTr: [
        'Takma ad yönünü ters yazmak müşteri ile davet eden kişiyi yer değiştirir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 6 ========================
  {
    id: 'qc601',
    code: 'QC-601',
    number: 601,
    title: 'Deduplicated Priority Outreach Roster',
    titleTr: 'Tekilleştirilmiş Öncelikli Erişim Listesi',
    priority: 'P2',
    requesterTeam: 'Field Sales',
    requesterTeamTr: 'Saha Satış',
    unitId: 'u06',
    lessonId: 'l23',
    tier: 3,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Set Union Deduplication',
    topicTr: 'Küme Birleşimi Tekilleştirme',
    datasetId: 'ecommerce',
    xp: 120,
    estimatedMinutes: 5,
    businessBrief:
      'Field Sales is merging two separate target feeds: all Enterprise tier buyers globally and all buyers headquartered in `DE`, ensuring customers appearing in both lists receive only one invite.',
    businessBriefTr:
      'Saha Satış iki hedef listeyi birleştiriyor: tüm küresel Enterprise alıcıları ve `DE` ülkesindeki tüm alıcılar. Her iki koşulu sağlayanların tek kez listelenmesi gerekiyor.',
    prompt:
      'Combine customer_id, full_name, country, and segment for Enterprise customers together with DE customers into one deduplicated roster sorted by customer_id ascending.',
    promptTr:
      'Enterprise segmentindeki müşteriler ile DE ülkesindeki müşterilerin customer_id, full_name, country ve segment bilgilerini yinelenen satır olmadan tek listede birleştirin ve customer_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: customer_id, full_name, country, segment',
      'Buyers who are both Enterprise and in DE appear exactly once',
      'Sorted ascending by customer_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: customer_id, full_name, country, segment',
      'Hem Enterprise hem DE ülkesindeki müşteriler listede yalnızca 1 kez bulunmalı',
      'customer_id artan sırayla listelenmeli',
    ],
    expectedColumns: ['customer_id', 'full_name', 'country', 'segment'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT customer_id, full_name, country, segment\nFROM customers\nWHERE segment = 'Enterprise'\nUNION\nSELECT customer_id, full_name, country, segment\nFROM customers\nWHERE country = 'DE'\nORDER BY customer_id ASC;",
    tutorGuide: {
      conceptSummary:
        'Stacking two structurally aligned query streams with duplicate removal collapses overlapping rows.',
      conceptSummaryTr:
        'Aynı sütun yapısına sahip iki akışı tekilleştirerek birleştirmek kesişen satırları tek satıra indirir.',
      whyItMatters:
        'Set unions merge distinct stakeholder criteria cleanly across disparate sources.',
      whyItMattersTr:
        'Küme birleşimleri farklı kaynaklardan gelen hedef listeleri temizce bir araya getirir.',
      clauseBreakdown: [
        { clause: 'UNION ... ORDER BY', role: 'Deduplicates combined rows and sorts final output once at the end.', example: 'SELECT ... UNION SELECT ... ORDER BY customer_id ASC' },
      ],
      clauseBreakdownTr: [
        { clause: 'UNION ... ORDER BY', role: 'Birleştirilen satırları tekilleştirir ve sonunda sıralar.', example: 'SELECT ... UNION SELECT ... ORDER BY customer_id ASC' },
      ],
      commonPitfalls: [
        'Attaching ORDER BY to the first branch before UNION causes a syntax error.',
      ],
      commonPitfallsTr: [
        'Sıralama ifadesini yalnızca en sondaki birleşik çıktıya eklemek gerekir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc602',
    code: 'QC-602',
    number: 602,
    title: 'Above-Catalog-Average SKU Pricing',
    titleTr: 'Katalog Ortalaması Üstü SKU Fiyatları',
    priority: 'P3',
    requesterTeam: 'Pricing Strategy',
    requesterTeamTr: 'Fiyatlandırma Stratejisi',
    unitId: 'u06',
    lessonId: 'l25',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Scalar Benchmark Filtering',
    topicTr: 'Skaler Kıyas Filtrelemesi',
    datasetId: 'ecommerce',
    xp: 120,
    estimatedMinutes: 5,
    businessBrief:
      'Pricing Strategy wants to isolate flagship products priced strictly above the overall store catalog average unit price.',
    businessBriefTr:
      'Fiyatlandırma Stratejisi ekibi, mağaza kataloğunun genel ortalama birim fiyatının kesin olarak üzerinde fiyatlanan amiral gemisi ürünleri izole etmek istiyor.',
    prompt:
      'From products, return product_id, product_name, category, and unit_price for items whose unit_price is strictly greater than the catalog-wide average unit_price. Sort from highest unit_price to lowest, breaking ties by product_id ascending.',
    promptTr:
      'products tablosundan birim fiyatı tüm kataloğun ortalama unit_price değerinden kesin olarak yüksek olan ürünlerin product_id, product_name, category ve unit_price sütunlarını getirin. En yüksek unit_price’tan en düşüğe, eşitlikte product_id artan sıralayın.',
    acceptanceCriteria: [
      'Exact output columns: product_id, product_name, category, unit_price',
      'Includes only products strictly above the global average unit_price',
      'Sorted descending by unit_price, then ascending by product_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: product_id, product_name, category, unit_price',
      'Yalnızca genel ortalama fiyatın kesin olarak üstündeki ürünler yer almalı',
      'unit_price azalan, eşitlikte product_id artan sıralanmalı',
    ],
    expectedColumns: ['product_id', 'product_name', 'category', 'unit_price'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT product_id, product_name, category, unit_price\nFROM products\nWHERE unit_price > (SELECT AVG(unit_price) FROM products)\nORDER BY unit_price DESC, product_id ASC;',
    tutorGuide: {
      conceptSummary:
        'A scalar subquery computes a single runtime benchmark value that can be compared directly inside row-level filters.',
      conceptSummaryTr:
        'Skaler alt sorgu çalışma anında tek bir kıyas değeri hesaplayarak satır filtrelemesinde kullanılmasını sağlar.',
      whyItMatters:
        'Avoids hardcoding magic numbers that go stale whenever catalog pricing changes.',
      whyItMattersTr:
        'Fiyatlar değiştiğinde bozulan sabit eşik değerleri yazmaktan kurtarır.',
      clauseBreakdown: [
        { clause: 'WHERE unit_price > (SELECT AVG(...))', role: 'Compares each row against the dynamic scalar mean.', example: 'WHERE unit_price > (SELECT AVG(unit_price) FROM products)' },
      ],
      clauseBreakdownTr: [
        { clause: 'WHERE unit_price > (SELECT AVG(...))', role: 'Her satırı dinamik ortalamayla kıyaslar.', example: 'WHERE unit_price > (SELECT AVG(unit_price) FROM products)' },
      ],
      commonPitfalls: [
        'Never aggregate inside WHERE directly without wrapping in a subquery.',
      ],
      commonPitfallsTr: [
        'Alt sorgu kullanmadan doğrudan WHERE içinde AVG() yazılamaz.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 7 ========================
  {
    id: 'qc701',
    code: 'QC-701',
    number: 701,
    title: 'Multi-Stage Buyer LTV & Segment Rollup',
    titleTr: 'Çok Aşamalı Müşteri Yaşam Boyu Değer Özeti',
    priority: 'P1',
    requesterTeam: 'Executive Analytics',
    requesterTeamTr: 'Üst Düzey Analitik',
    unitId: 'u07',
    lessonId: 'l28',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Linear Multi-Stage Pipeline',
    topicTr: 'Doğrusal Çok Aşamalı Akış',
    datasetId: 'ecommerce',
    xp: 145,
    estimatedMinutes: 7,
    businessBrief:
      'Leadership wants a two-stage buyer lifetime value audit: first compute completed spend per purchasing customer, then roll those buyer totals up by customer segment to report active buyers and average customer LTV.',
    businessBriefTr:
      'Yönetim iki aşamalı bir müşteri yaşam boyu değeri (LTV) analizi istiyor: önce satın alma yapan her müşterinin toplam tamamlanmış harcamasını hesaplayın, ardından bunu segment bazında özetleyip aktif alıcı sayısını ve ortalama LTV’yi döndürün.',
    prompt:
      'Aggregate completed orders per customer first, then join with customers to output segment, buyer_count, and avg_buyer_ltv (average of per-customer completed spend rounded to 2 decimal places). Order by avg_buyer_ltv highest to lowest.',
    promptTr:
      'Önce müşteri başına tamamlanmış toplam harcamayı hesaplayın, ardından customers ile birleştirerek her segment için segment, buyer_count ve avg_buyer_ltv (müşteri başına toplam harcamaların 2 ondalığa yuvarlanmış ortalaması) sütunlarını avg_buyer_ltv azalan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: segment, buyer_count, avg_buyer_ltv',
      'Only customers with >= 1 completed order are included in buyer_count',
      'avg_buyer_ltv is the mean of customer-level completed totals (not raw order totals)',
      'Sorted descending by avg_buyer_ltv',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: segment, buyer_count, avg_buyer_ltv',
      'buyer_count yalnızca en az 1 tamamlanmış siparişi olan müşterileri saymalı',
      'avg_buyer_ltv ham sipariş ortalaması değil müşteri toplamlarının ortalaması olmalı',
      'avg_buyer_ltv azalan sırada döndürülmeli',
    ],
    expectedColumns: ['segment', 'buyer_count', 'avg_buyer_ltv'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "WITH buyer_totals AS (\n  SELECT customer_id, SUM(total_amount) AS ltv\n  FROM orders\n  WHERE status = 'completed'\n  GROUP BY customer_id\n)\nSELECT c.segment,\n       COUNT(*) AS buyer_count,\n       ROUND(AVG(bt.ltv), 2) AS avg_buyer_ltv\nFROM buyer_totals bt\nINNER JOIN customers c ON c.customer_id = bt.customer_id\nGROUP BY c.segment\nORDER BY avg_buyer_ltv DESC;",
    tutorGuide: {
      conceptSummary:
        'Taking the average of an already-aggregated sum requires staging the customer grain in a preliminary query block before grouping by segment.',
      conceptSummaryTr:
        'Toplamların ortalamasını almak için önce müşteri tanecikliliğinde ön kümeleme yapmak gerekir.',
      whyItMatters:
        'Confusing average order value with average customer LTV distorts unit economics.',
      whyItMattersTr:
        'Ortalama sipariş tutarıyla ortalama müşteri ömür değerini karıştırmak birim ekonomisini bozar.',
      clauseBreakdown: [
        { clause: 'WITH buyer_totals AS (...)', role: 'Collapses orders to 1 row per active buyer.', example: 'WITH buyer_totals AS (SELECT customer_id, SUM(total_amount) AS ltv ...)' },
      ],
      clauseBreakdownTr: [
        { clause: 'WITH buyer_totals AS (...)', role: 'Siparişleri müşteri başına 1 satıra indirger.', example: 'WITH buyer_totals AS (SELECT customer_id, SUM(total_amount) AS ltv ...)' },
      ],
      commonPitfalls: [
        'Running `AVG(total_amount)` directly on `orders` computes average order size, not customer LTV.',
      ],
      commonPitfallsTr: [
        'Doğrudan `orders` üzerinde `AVG(total_amount)` almak müşteri LTV değerini değil sipariş ortalamasını verir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc702',
    code: 'QC-702',
    number: 702,
    title: 'Recursive Customer Referral Depth',
    titleTr: 'Özyinelemeli Müşteri Referans Derinliği',
    priority: 'P2',
    requesterTeam: 'Growth Engineering',
    requesterTeamTr: 'Büyüme Mühendisliği',
    unitId: 'u07',
    lessonId: 'l35',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Recursive Tree Traversal',
    topicTr: 'Özyinelemeli Ağaç Geçişi',
    datasetId: 'ecommerce',
    xp: 155,
    estimatedMinutes: 8,
    businessBrief:
      'Northwind referral chains span multiple generations starting from organic root buyers (`referred_by` absent). Growth Engineering needs to quantify how many customer accounts sit at each referral generation depth.',
    businessBriefTr:
      'Northwind yönlendirme zincirleri organik kök müşterilerden (`referred_by` boş) başlayarak birden fazla nesle yayılıyor. Büyüme Mühendisliği her nesil derinliğindeki hesap sayısını ölçmek istiyor.',
    prompt:
      'Traverse customer referral chains starting from root customers (depth = 0 where referred_by is missing), incrementing depth by 1 for each referred tier (guard against cycles with depth < 12). Output depth and customer_count sorted by depth ascending.',
    promptTr:
      'referred_by alanı boş olan kök müşterilerden (depth = 0) başlayarak her yönlendirme basamağında derinliği 1 artıran (depth < 12 sınırı ile) ağaç taramasını çalıştırın ve her seviye için depth ile customer_count değerlerini depth artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: depth, customer_count',
      'Root accounts with missing referred_by belong to depth 0',
      'Each subsequent referred buyer sits at referrer depth + 1',
      'Sorted ascending by depth',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: depth, customer_count',
      'referred_by değeri eksik kök hesaplar depth 0 olmalı',
      'Her yönlendirilen müşteri üstünün derinliği + 1 seviyesinde yer almalı',
      'depth artan sırada döndürülmeli',
    ],
    expectedColumns: ['depth', 'customer_count'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'WITH RECURSIVE referral_tree AS (\n  SELECT customer_id, 0 AS depth\n  FROM customers\n  WHERE referred_by IS NULL\n  UNION ALL\n  SELECT c.customer_id, rt.depth + 1\n  FROM customers c\n  INNER JOIN referral_tree rt ON c.referred_by = rt.customer_id\n  WHERE rt.depth < 12\n)\nSELECT depth, COUNT(*) AS customer_count\nFROM referral_tree\nGROUP BY depth\nORDER BY depth ASC;',
    tutorGuide: {
      conceptSummary:
        'Recursive queries pair an anchor seed member with an iterative step unioned together until child rows exhaust or depth limit triggers.',
      conceptSummaryTr:
        'Özyinelemeli sorgular bir başlangıç çekirdek sorgusunu çocuk satırlar bitene dek yinelemeli adımla birleştirir.',
      whyItMatters:
        'Arbitrary-depth referral trees cannot be walked reliably with fixed-count self-joins.',
      whyItMattersTr:
        'Belirsiz derinlikteki yönlendirme ağaçları sabit sayıda öz-birleştirmeyle çözülemez.',
      clauseBreakdown: [
        { clause: 'WITH RECURSIVE ... UNION ALL', role: 'Walks parent-child referral links iteratively.', example: 'WITH RECURSIVE rt AS (SELECT ... UNION ALL SELECT ... JOIN rt ...)' },
      ],
      clauseBreakdownTr: [
        { clause: 'WITH RECURSIVE ... UNION ALL', role: 'Üst-alt yönlendirme zincirini katman katman yürür.', example: 'WITH RECURSIVE rt AS (SELECT ... UNION ALL SELECT ... JOIN rt ...)' },
      ],
      commonPitfalls: [
        'Omitting a depth cap risks runaway iteration if cyclic references appear.',
      ],
      commonPitfallsTr: [
        'Derinlik sınırı koymamak döngüsel kayıtlarda sonsuz döngü riski yaratır.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 8 ========================
  {
    id: 'qc801',
    code: 'QC-801',
    number: 801,
    title: 'Department Share of Store Revenue',
    titleTr: 'Mağaza Gelirindeki Kategori Payı',
    priority: 'P1',
    requesterTeam: 'Category Finance',
    requesterTeamTr: 'Kategori Finansı',
    unitId: 'u08',
    lessonId: 'l29',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Unpartitioned Global Window',
    topicTr: 'Küresel Pencere Oranı',
    datasetId: 'ecommerce',
    xp: 165,
    estimatedMinutes: 7,
    businessBrief:
      'Category Finance needs each product department’s completed line-item revenue alongside its exact percentage share of total store completed line revenue in a single query pass.',
    businessBriefTr:
      'Kategori Finansı, her ürün kategorisinin tamamlanmış kalem gelirini ve toplam mağaza geliri içindeki yüzde payını tek sorgu çıktısında görmek istiyor.',
    prompt:
      'From completed orders joined with order_items and products, calculate category_revenue (total of quantity * unit_price rounded to 2 decimal places) and pct_of_store (category_revenue as a percentage of total store completed line revenue, rounded to 2 decimal places) for each category. Sort highest category_revenue first.',
    promptTr:
      'orders (yalnızca completed), order_items ve products tablolarını bağlayarak her category için category_revenue (quantity * unit_price toplamının 2 ondalığa yuvarlanmış hali) ve pct_of_store (toplam mağaza tamamlanmış kalem geliri içindeki yüzde payı, 2 ondalığa yuvarlanmış) sütunlarını üretin. En yüksek category_revenue önce gelecek şekilde sıralayın.',
    acceptanceCriteria: [
      'Exact output columns: category, category_revenue, pct_of_store',
      'Uses order_items.unit_price * order_items.quantity for completed orders only',
      'pct_of_store sums to ~100.00 across all categories',
      'Sorted descending by category_revenue',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: category, category_revenue, pct_of_store',
      'Yalnızca completed siparişlerde order_items.unit_price * order_items.quantity kullanılmalı',
      'Tüm kategorilerin pct_of_store toplamı ~100.00 olmalı',
      'category_revenue azalan sırada dönmeli',
    ],
    expectedColumns: ['category', 'category_revenue', 'pct_of_store'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT p.category,\n       ROUND(SUM(oi.quantity * oi.unit_price), 2) AS category_revenue,\n       ROUND(100.0 * SUM(oi.quantity * oi.unit_price) / SUM(SUM(oi.quantity * oi.unit_price)) OVER (), 2) AS pct_of_store\nFROM order_items oi\nINNER JOIN orders o ON o.order_id = oi.order_id\nINNER JOIN products p ON p.product_id = oi.product_id\nWHERE o.status = 'completed'\nGROUP BY p.category\nORDER BY category_revenue DESC;",
    tutorGuide: {
      conceptSummary:
        'An empty analytical window computes the grand total across all aggregated group rows without collapsing them.',
      conceptSummaryTr:
        'Boş pencere çerçevesi gruplanmış satırları daraltmadan genel toplamı hesaplar.',
      whyItMatters:
        'Windowed share expressions eliminate extra self-cross-joins against total CTEs.',
      whyItMattersTr:
        'Pencere pay hesaplamaları ekstra genel toplam CTE’si birleştirme gereksinimini ortadan kaldırır.',
      clauseBreakdown: [
        { clause: 'SUM(SUM(...)) OVER ()', role: 'Divides each category sum by the grand store sum after GROUP BY.', example: '100.0 * SUM(rev) / SUM(SUM(rev)) OVER ()' },
      ],
      clauseBreakdownTr: [
        { clause: 'SUM(SUM(...)) OVER ()', role: 'Gruplama sonrası her kategori toplamını mağaza toplamına böler.', example: '100.0 * SUM(rev) / SUM(SUM(rev)) OVER ()' },
      ],
      commonPitfalls: [
        'Forgetting `100.0` or float promotion causes division rounding surprises.',
      ],
      commonPitfallsTr: [
        '`100.0` ile ondalıklı ölçekleme yapmamak yüzde hassasiyetini bozar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc802',
    code: 'QC-802',
    number: 802,
    title: 'Latest Completed Order Per Buyer',
    titleTr: 'Alıcı Başına En Son Tamamlanan Sipariş',
    priority: 'P1',
    requesterTeam: 'CRM Lifecycle',
    requesterTeamTr: 'CRM Yaşam Döngüsü',
    unitId: 'u08',
    lessonId: 'l30',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Per-Partition Latest-1 Deduplication',
    topicTr: 'Bölüm Başına En Güncel Kayıt',
    datasetId: 'ecommerce',
    xp: 170,
    estimatedMinutes: 7,
    businessBrief:
      'CRM Lifecycle triggers post-purchase NPS surveys strictly off each customer’s most recent completed order. Multiple orders can share a date, so ties must break deterministically by highest `order_id`.',
    businessBriefTr:
      'CRM ekibi satın alma sonrası anketleri her müşterinin yalnızca en güncel tamamlanmış siparişine göre tetikliyor. Aynı güne denk gelen siparişlerde eşitlik en büyük `order_id` ile kırılmalıdır.',
    prompt:
      'Identify exactly 1 latest completed order per customer (customers with zero completed orders are excluded), returning customer_id, order_id, order_date, and total_amount. Break same-day ties using highest order_id first, and output the first 25 rows sorted by customer_id ascending.',
    promptTr:
      'Her müşteri için tam olarak 1 en güncel tamamlanmış siparişi bulun (hiç tamamlanmış siparişi olmayanlar hariç). Çıktıda customer_id, order_id, order_date ve total_amount sütunlarını döndürün; aynı gün eşitliğini en büyük order_id ile kırıp customer_id artan sırada ilk 25 satırı getirin.',
    acceptanceCriteria: [
      'Exact output columns: customer_id, order_id, order_date, total_amount',
      'At most 1 row returned per customer_id',
      'Only orders with status = completed are eligible',
      'Same-date ties resolved by highest order_id; limited to 25 rows ordered ascending by customer_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: customer_id, order_id, order_date, total_amount',
      'Her customer_id için tam 1 satır dönmeli',
      'Yalnızca status = completed siparişleri aday olmalı',
      'Aynı tarih eşitliği en yüksek order_id ile çözülmeli; customer_id artan ilk 25 satır dönmeli',
    ],
    expectedColumns: ['customer_id', 'order_id', 'order_date', 'total_amount'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "WITH ranked_orders AS (\n  SELECT customer_id, order_id, order_date, total_amount,\n         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC) AS rn\n  FROM orders\n  WHERE status = 'completed'\n)\nSELECT customer_id, order_id, order_date, total_amount\nFROM ranked_orders\nWHERE rn = 1\nORDER BY customer_id ASC\nLIMIT 25;",
    tutorGuide: {
      conceptSummary:
        'Partitioned unique row numbering assigns rank 1 to a single winning record per key, eliminating duplicate ties cleanly.',
      conceptSummaryTr:
        'Bölümlenmiş benzersiz numaralandırma, eşitlik kırıcı ile her anahtar için tek kazanan satıra 1 numarasını verir.',
      whyItMatters:
        'MAX(order_date) alone cannot retrieve matching order_id and total_amount reliably without extra joins or tie risk.',
      whyItMattersTr:
        'Tek başına MAX(order_date) almak diğer sütunları aynı anda deterministik biçimde getirmez.',
      clauseBreakdown: [
        { clause: 'ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...)', role: 'Guarantees exactly one rn = 1 per customer.', example: 'ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC)' },
      ],
      clauseBreakdownTr: [
        { clause: 'ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...)', role: 'Her müşteri için tek bir rn = 1 üretir.', example: 'ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC)' },
      ],
      commonPitfalls: [
        'Omitting `order_id DESC` tie-breaking allows multiple same-day orders to swap arbitrarily.',
      ],
      commonPitfallsTr: [
        '`order_id DESC` eşitlik kırıcısını unutmak aynı tarihli siparişlerde sonucu belirsizleştirir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 9 ========================
  {
    id: 'qc901',
    code: 'QC-901',
    number: 901,
    title: 'Month-over-Month Store Revenue Delta',
    titleTr: 'Aydan Aya Mağaza Gelir Değişimi',
    priority: 'P1',
    requesterTeam: 'FP&A Executive',
    requesterTeamTr: 'Finansal Planlama',
    unitId: 'u09',
    lessonId: 'l31',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Sequential Period Comparison',
    topicTr: 'Ardışık Dönem Kıyaslaması',
    datasetId: 'ecommerce',
    xp: 175,
    estimatedMinutes: 8,
    businessBrief:
      'Monthly executive board packs track completed gross merchandise revenue alongside exact month-over-month dollar variance against the immediately preceding month.',
    businessBriefTr:
      'Aylık yönetim kurulu sunumları, tamamlanmış brüt ürün gelirinin hemen bir önceki aya göre net dolar farkını izlemek istiyor.',
    prompt:
      'Aggregate completed order revenue by YYYY-MM order_month first, then output order_month, monthly_revenue (rounded to 2 decimal places), prev_month_revenue, and mom_delta (monthly_revenue minus prev_month_revenue, rounded to 2 decimal places; leave missing for the very first month). Order chronologically ascending by order_month.',
    promptTr:
      'Önce tamamlanmış siparişlerin gelirini YYYY-MM biçiminde order_month bazında toplayın; ardından her ay için order_month, monthly_revenue (2 ondalığa yuvarlanmış), prev_month_revenue ve mom_delta (aylık gelir eksi önceki ay geliri, 2 ondalığa yuvarlanmış; ilk ay için boş/tanımsız) sütunlarını kronolojik artan order_month sırasıyla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: order_month, monthly_revenue, prev_month_revenue, mom_delta',
      'Includes completed orders only, grouped by YYYY-MM month',
      'First chronological month displays missing prev_month_revenue and mom_delta',
      'Ordered chronologically ascending by order_month',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: order_month, monthly_revenue, prev_month_revenue, mom_delta',
      'Yalnızca tamamlanmış siparişler YYYY-MM ay bazında gruplanmalı',
      'İlk ayda prev_month_revenue ve mom_delta tanımsız/boş görünmeli',
      'order_month kronolojik artan sırada döndürülmeli',
    ],
    expectedColumns: ['order_month', 'monthly_revenue', 'prev_month_revenue', 'mom_delta'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "WITH monthly AS (\n  SELECT SUBSTR(order_date, 1, 7) AS order_month,\n         ROUND(SUM(total_amount), 2) AS monthly_revenue\n  FROM orders\n  WHERE status = 'completed'\n  GROUP BY SUBSTR(order_date, 1, 7)\n)\nSELECT order_month,\n       monthly_revenue,\n       LAG(monthly_revenue) OVER (ORDER BY order_month ASC) AS prev_month_revenue,\n       ROUND(monthly_revenue - LAG(monthly_revenue) OVER (ORDER BY order_month ASC), 2) AS mom_delta\nFROM monthly\nORDER BY order_month ASC;",
    tutorGuide: {
      conceptSummary:
        'Sequential offset windows read prior chronological period metrics inline without messy self-joins on date strings.',
      conceptSummaryTr:
        'Ardışık kaydırma pencereleri önceki dönem değerini tarih metni öz-birleştirmesi olmadan doğrudan satıra taşır.',
      whyItMatters:
        'Clean period-over-period comparisons power board reporting and anomaly detection.',
      whyItMattersTr:
        'Temiz dönemler arası kıyaslama yönetim raporlarının temelidir.',
      clauseBreakdown: [
        { clause: 'LAG(monthly_revenue) OVER (ORDER BY order_month)', role: 'Fetches the preceding month value chronologically.', example: 'LAG(monthly_revenue) OVER (ORDER BY order_month ASC)' },
      ],
      clauseBreakdownTr: [
        { clause: 'LAG(monthly_revenue) OVER (ORDER BY order_month)', role: 'Kronolojik bir önceki ay gelirini getirir.', example: 'LAG(monthly_revenue) OVER (ORDER BY order_month ASC)' },
      ],
      commonPitfalls: [
        'Applying LAG directly on raw orders computes order-to-order jumps rather than monthly totals.',
      ],
      commonPitfallsTr: [
        'Önce aylık toplama yapmadan ham orders satırlarında LAG almak ay değil sipariş farkı üretir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc902',
    code: 'QC-902',
    number: 902,
    title: 'Cumulative Running Store Revenue Curve',
    titleTr: 'Kümülatif Büyüyen Mağaza Gelir Eğrisi',
    priority: 'P2',
    requesterTeam: 'Revenue Ops',
    requesterTeamTr: 'Gelir Operasyonları',
    unitId: 'u09',
    lessonId: 'l32',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Cumulative Running Frame',
    topicTr: 'Kümülatif Çerçeve Toplamı',
    datasetId: 'ecommerce',
    xp: 175,
    estimatedMinutes: 8,
    businessBrief:
      'Revenue Ops plots an executive cumulative revenue curve over time across completed orders, requiring strict chronological running sums without grouping same-day orders unpredictably.',
    businessBriefTr:
      'Gelir Operasyonları tamamlanmış siparişler üzerinden zaman içinde büyüyen kümülatif gelir eğrisi çiziyor; aynı tarihli siparişlerde toplama belirsizliğini önlemek için deterministik satır sıralı birikimli toplam gerekiyor.',
    prompt:
      'For the first 30 completed orders ordered chronologically by order_date ascending and order_id ascending, output order_id, order_date, total_amount, and cumulative_revenue (running sum of total_amount across preceding rows up to and including the current row, rounded to 2 decimal places).',
    promptTr:
      'completed durumundaki siparişlerden order_date artan ve order_id artan sırada ilk 30 siparişi alarak her biri için order_id, order_date, total_amount ve cumulative_revenue (baştan mevcut satıra kadarki birikimli toplam, 2 ondalığa yuvarlanmış) sütunlarını üretin.',
    acceptanceCriteria: [
      'Exact output columns: order_id, order_date, total_amount, cumulative_revenue',
      'Considers completed orders only',
      'Row-by-row running total advances monotonically on each order (even on matching dates)',
      'Returns first 30 rows ordered ascending by order_date, then order_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: order_id, order_date, total_amount, cumulative_revenue',
      'Yalnızca completed siparişler dahil edilmeli',
      'Aynı tarihte bile satır satır artan kümülatif toplam üretilmeli',
      'order_date ve order_id artan sırayla ilk 30 satır dönmeli',
    ],
    expectedColumns: ['order_id', 'order_date', 'total_amount', 'cumulative_revenue'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT order_id, order_date, total_amount,\n       ROUND(SUM(total_amount) OVER (\n         ORDER BY order_date ASC, order_id ASC\n         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n       ), 2) AS cumulative_revenue\nFROM orders\nWHERE status = 'completed'\nORDER BY order_date ASC, order_id ASC\nLIMIT 30;",
    tutorGuide: {
      conceptSummary:
        'Specifying an explicit physical row frame prevents peers sharing the same sort value from collapsing into identical totals.',
      conceptSummaryTr:
        'Açık fiziksel satır çerçevesi belirtmek aynı tarihli satırların toplamını eşitlemesini önler.',
      whyItMatters:
        'Default RANGE framing groups tied dates together; explicit ROWS framing yields exact row-level curves.',
      whyItMattersTr:
        'Varsayılan RANGE çerçevesi aynı tarihli tüm satırları birleştirir; ROWS çerçevesi adım adım akışı korur.',
      clauseBreakdown: [
        { clause: 'ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW', role: 'Accumulates strictly up to the current physical row.', example: 'SUM(total_amount) OVER (ORDER BY order_date, order_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)' },
      ],
      clauseBreakdownTr: [
        { clause: 'ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW', role: 'Fiziksel olarak mevcut satıra kadar toplar.', example: 'SUM(total_amount) OVER (ORDER BY order_date, order_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)' },
      ],
      commonPitfalls: [
        'Omitting `order_id` from window ORDER BY produces unstable running steps on matching order_date values.',
      ],
      commonPitfallsTr: [
        'Pencere sıralamasında `order_id` kullanmamak aynı güne denk gelen siparişlerde sıralamayı kararsızlaştırır.',
      ],
    },
    hints: ['Include unique tie-breaker inside window.'],
    hintsTr: ['Pencere içine tekil kırıcı ekleyin.'],
  },

  // ======================== UNIT 10 ========================
  {
    id: 'qc1001',
    code: 'QC-1001',
    number: 1001,
    title: 'Single-Column Lookup Index Verification',
    titleTr: 'Tek Sütunlu Arama İndeksi Doğrulaması',
    priority: 'P1',
    requesterTeam: 'Database Reliability',
    requesterTeamTr: 'Veritabanı Güvenilirlik',
    unitId: 'u10',
    lessonId: 'l33',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Single-Column B-Tree Indexing',
    topicTr: 'Tek Sütunlu B-Tree İndeks',
    datasetId: 'ecommerce',
    xp: 185,
    estimatedMinutes: 7,
    businessBrief:
      'Support dashboards frequently look up orders filtered strictly by `customer_id`, forcing a full scan across all 1,065+ rows of `orders`. Create the contracted lookup index and inspect the live planner output to confirm the scan switches to an index search.',
    businessBriefTr:
      'Destek panosu sık sık yalnızca `customer_id` üzerinden sipariş sorguluyor ve tüm `orders` tablosunda tam tarama yapıyor. İstenen indeksi oluşturup sorgu planını inceleyerek taramanın indeks aramasına dönüştüğünü doğrulayın.',
    prompt:
      'Create a non-unique index named `idx_orders_customer` on `orders(customer_id)`, then output the SQLite query plan inspection rows for fetching order_id, order_date, and total_amount from orders where customer_id = 1 ordered by order_id ascending.',
    promptTr:
      '`orders(customer_id)` üzerinde `idx_orders_customer` adlı indeksi oluşturun ve ardından customer_id = 1 olan siparişlerin order_id, order_date ve total_amount sütunlarını order_id artan sırayla getiren sorgunun fiziksel yürütme planı satırlarını döndürün.',
    acceptanceCriteria: [
      'Creates index strictly named idx_orders_customer on orders(customer_id)',
      'Returns the query plan diagnostics showing SEARCH orders USING INDEX idx_orders_customer',
    ],
    acceptanceCriteriaTr: [
      'orders(customer_id) üzerinde tam olarak idx_orders_customer indeksi oluşturulmalı',
      'Fiziksel planda SEARCH orders USING INDEX idx_orders_customer adımı görülmeli',
    ],
    expectedColumns: ['id', 'parent', 'notused', 'detail'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'CREATE INDEX idx_orders_customer ON orders(customer_id);\nEXPLAIN QUERY PLAN\nSELECT order_id, order_date, total_amount\nFROM orders\nWHERE customer_id = 1\nORDER BY order_id ASC;',
    tutorGuide: {
      conceptSummary:
        'A B-Tree index sorted by the filter key lets the database seek directly to matching rows instead of reading the entire table heap.',
      conceptSummaryTr:
        'Filtre anahtarına göre sıralı bir B-Tree indeks tüm tabloyu taramak yerine doğrudan eşleşen satırlara atlar.',
      whyItMatters:
        'Plan inspection confirms objectively whether the optimizer adopts your index.',
      whyItMattersTr:
        'Fiziksel plan incelemesi indeksin gerçekten kullanıldığını nesnel olarak doğrular.',
      clauseBreakdown: [
        { clause: 'CREATE INDEX ... ON orders(customer_id)', role: 'Builds B-Tree lookup key structure.', example: 'CREATE INDEX idx_orders_customer ON orders(customer_id);' },
        { clause: 'EXPLAIN QUERY PLAN', role: 'Inspects physical access strategy without altering data.', example: 'EXPLAIN QUERY PLAN SELECT ... WHERE customer_id = 1;' },
      ],
      clauseBreakdownTr: [
        { clause: 'CREATE INDEX ... ON orders(customer_id)', role: 'B-Tree arama yapısını kurar.', example: 'CREATE INDEX idx_orders_customer ON orders(customer_id);' },
        { clause: 'EXPLAIN QUERY PLAN', role: 'Fiziksel erişim planını raporlar.', example: 'EXPLAIN QUERY PLAN SELECT ... WHERE customer_id = 1;' },
      ],
      commonPitfalls: [
        'Misspelling the contracted index name alters the plan detail string.',
      ],
      commonPitfallsTr: [
        'İstenen indeks adını farklı yazmak plan çıktı metnini değiştirir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc1002',
    code: 'QC-1002',
    number: 1002,
    title: 'Idempotent Segment Target Upsert Pipeline',
    titleTr: 'Tekrarlanabilir Segment Hedefi Upsert Akışı',
    priority: 'P1',
    requesterTeam: 'Data Platform',
    requesterTeamTr: 'Veri Platformu',
    unitId: 'u10',
    lessonId: 'l36',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Idempotent Conflict Upsert',
    topicTr: 'Çakışma Güvenli Upsert',
    datasetId: 'ecommerce',
    xp: 190,
    estimatedMinutes: 8,
    businessBrief:
      'Incremental KPI caches must handle key collisions gracefully when refreshed mid-day: existing segments update in place while newly introduced segments insert seamlessly.',
    businessBriefTr:
      'Gün ortasında yenilenen KPI özet tablolarının anahtar çakışmalarında hata vermemesi, mevcut segmentleri güncellemesi ve yeni segmentleri sorunsuz eklemesi gerekir.',
    prompt:
      'Create a temporary table `segment_kpi_cache` with columns `segment` (text primary key) and `target_usd` (real). Seed (`Enterprise`, 1200.0) and (`Pro`, 450.0), then apply a second batch containing (`Enterprise`, 1500.0) and (`Consumer`, 180.0) so colliding segments overwrite target_usd and new ones insert cleanly. Output all rows of `segment_kpi_cache` ordered by target_usd highest to lowest.',
    promptTr:
      '`segment` (metin birincil anahtar) ve `target_usd` (gerçek sayı) sütunlarına sahip geçici `segment_kpi_cache` tablosu oluşturun. İlk olarak (`Enterprise`, 1200.0) ve (`Pro`, 450.0) satırlarını ekleyin; ardından çakışan segmentlerin target_usd değerini güncelleyip yenilerini ekleyecek şekilde (`Enterprise`, 1500.0) ve (`Consumer`, 180.0) toplu verisini işleyin. Tüm satırları target_usd azalan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: segment, target_usd',
      'Returns 3 rows: Enterprise (1500.0), Pro (450.0), Consumer (180.0)',
      'Does not raise unique constraint violation on colliding Enterprise key',
      'Sorted descending by target_usd',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: segment, target_usd',
      '3 satır dönmeli: Enterprise (1500.0), Pro (450.0), Consumer (180.0)',
      'Çakışan Enterprise anahtarı benzersizlik hatası vermemeli',
      'target_usd azalan sırayla dönmeli',
    ],
    expectedColumns: ['segment', 'target_usd'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "DROP TABLE IF EXISTS segment_kpi_cache;\nCREATE TEMP TABLE segment_kpi_cache (\n  segment TEXT PRIMARY KEY,\n  target_usd REAL NOT NULL\n);\nINSERT INTO segment_kpi_cache VALUES ('Enterprise', 1200.0), ('Pro', 450.0);\nINSERT INTO segment_kpi_cache VALUES ('Enterprise', 1500.0), ('Consumer', 180.0)\nON CONFLICT(segment) DO UPDATE SET target_usd = excluded.target_usd;\nSELECT segment, target_usd\nFROM segment_kpi_cache\nORDER BY target_usd DESC;",
    tutorGuide: {
      conceptSummary:
        'Conflict-handling upserts atomically insert new primary keys or update colliding rows using incoming `excluded` column values.',
      conceptSummaryTr:
        'Çakışma yönetimli upsert, yeni anahtarları eklerken çakışan satırları gelen `excluded` değerleriyle günceller.',
      whyItMatters:
        'Idempotent pipelines can re-run safely after partial job failures without duplicating rows.',
      whyItMattersTr:
        'İdempotent akışlar hata sonrası yeniden çalıştırıldığında yinelenen satır üretmez.',
      clauseBreakdown: [
        { clause: 'ON CONFLICT(segment) DO UPDATE SET', role: 'Overwrites existing metric with excluded incoming value.', example: 'ON CONFLICT(segment) DO UPDATE SET target_usd = excluded.target_usd' },
      ],
      clauseBreakdownTr: [
        { clause: 'ON CONFLICT(segment) DO UPDATE SET', role: 'Mevcut metriği gelen excluded değeriyle yeniler.', example: 'ON CONFLICT(segment) DO UPDATE SET target_usd = excluded.target_usd' },
      ],
      commonPitfalls: [
        'Forgetting `DROP TABLE IF EXISTS` can fail on repeated test runs inside shared sessions.',
      ],
      commonPitfallsTr: [
        '`DROP TABLE IF EXISTS` unutulursa tekrarlanan çalıştırmalarda tablo zaten var hatası oluşur.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  // ======================== EXPANSION TICKETS ========================
  {
    id: 'qc113',
    code: 'QC-113',
    number: 113,
    title: 'Recent Low-Rating Product Reviews',
    titleTr: 'Son Düşük Puanlı Ürün Değerlendirmeleri',
    priority: 'P2',
    requesterTeam: 'Quality Assurance',
    requesterTeamTr: 'Kalite Güvence',
    unitId: 'u01',
    lessonId: 'l05',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Filtering & Recency Cap',
    topicTr: 'Filtreleme ve Güncel Sıralama Sınırı',
    datasetId: 'ecommerce',
    xp: 70,
    estimatedMinutes: 3,
    businessBrief:
      'Northwind Quality Assurance reviews recent buyer complaints immediately each morning to catch defective hardware batches early.',
    businessBriefTr:
      'Northwind Kalite Güvence ekibi, kusurlu donanım partilerini erken yakalamak için her sabah en güncel düşük puanlı müşteri yorumlarını inceler.',
    prompt:
      'From product_reviews, retrieve the 10 newest reviews with a rating of 3 or lower, outputting review_id, product_id, rating, verified_purchase, and review_date sorted from newest review_date to oldest, breaking ties by lowest review_id first.',
    promptTr:
      'product_reviews tablosundan puanı (rating) 3 veya daha düşük olan en yeni 10 değerlendirmeyi; review_id, product_id, rating, verified_purchase ve review_date sütunlarıyla en yeni review_date değerinden eskiye, eşitlikte en küçük review_id önce gelecek şekilde döndürün.',
    acceptanceCriteria: [
      'Exact output columns: review_id, product_id, rating, verified_purchase, review_date',
      'Only rows with rating <= 3 are included',
      'Strictly 10 rows sorted newest review_date first, then ascending review_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: review_id, product_id, rating, verified_purchase, review_date',
      'Yalnızca rating <= 3 olan satırlar dahil edilmeli',
      'En yeni review_date ilk, eşitlikte review_id artan sırada tam 10 satır dönmeli',
    ],
    expectedColumns: ['review_id', 'product_id', 'rating', 'verified_purchase', 'review_date'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT review_id, product_id, rating, verified_purchase, review_date\nFROM product_reviews\nWHERE rating <= 3\nORDER BY review_date DESC, review_id ASC\nLIMIT 10;',
    tutorGuide: {
      conceptSummary:
        'Combining a single comparison predicate with descending date ordering and a strict row limit surfaces actionable recent alerts cleanly.',
      conceptSummaryTr:
        'Tek bir karşılaştırma koşulunu azalan tarih sıralaması ve satır sınırıyla birleştirmek güncel şikayetleri hızlıca öne çıkarır.',
      whyItMatters:
        'Operational queues always need deterministic tie-breakers so daily triage lists never shift arbitrarily.',
      whyItMattersTr:
        'Operasyonel kuyruklar deterministik eşitlik bozucu gerektirir; aksi halde liste sırası kayar.',
      clauseBreakdown: [
        { clause: 'WHERE rating <= 3', role: 'Retains neutral and negative ratings only.', example: 'WHERE rating <= 3' },
        { clause: 'ORDER BY review_date DESC, review_id ASC LIMIT 10', role: 'Sorts newest first with primary key tie-breaker and caps at 10.', example: 'ORDER BY review_date DESC, review_id ASC LIMIT 10' },
      ],
      clauseBreakdownTr: [
        { clause: 'WHERE rating <= 3', role: 'Yalnızca 3 ve altı puanları tutar.', example: 'WHERE rating <= 3' },
        { clause: 'ORDER BY review_date DESC, review_id ASC LIMIT 10', role: 'En yeniyi öne alıp review_id ile eşitliği bozar ve 10 satırla sınırlar.', example: 'ORDER BY review_date DESC, review_id ASC LIMIT 10' },
      ],
      commonPitfalls: [
        'Forgetting `review_id ASC` leaves ties on the same date non-deterministic.',
      ],
      commonPitfallsTr: [
        '`review_id ASC` eşitlik bozucusunu unutmak aynı tarihteki satırların sırasını belirsiz bırakır.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc313',
    code: 'QC-313',
    number: 313,
    title: 'Standardized Approved Refund Feed',
    titleTr: 'Standartlaştırılmış Onaylı İade Akışı',
    priority: 'P2',
    requesterTeam: 'Finance Ops',
    requesterTeamTr: 'Finans Operasyonları',
    unitId: 'u03',
    lessonId: 'l10',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'String Standardization & Month Slicing',
    topicTr: 'Metin Standartlaştırma ve Ay Dilimleme',
    datasetId: 'ecommerce',
    xp: 85,
    estimatedMinutes: 4,
    businessBrief:
      'ERP accounting imports expect uppercase refund reason codes and a YYYY-MM posting period extracted from approved refund cases.',
    businessBriefTr:
      'ERP muhasebe aktarımları, onaylanmış iade kayıtları için büyük harfli iade neden kodları ve YYYY-AA dönem etiketi beklemektedir.',
    prompt:
      'From order_refunds, take the 20 largest approved cases (refund_status equal to `approved`), returning refund_id, order_id, reason_code (uppercase version of reason), refund_amount (rounded to 2 decimals), and refund_month (YYYY-MM prefix of refund_date). Sort descending by refund_amount, then ascending by refund_id.',
    promptTr:
      'order_refunds tablosundan durumu `approved` olan en yüksek tutarlı 20 iadeyi seçerek refund_id, order_id, reason_code (reason alanının tamamı büyük harfli hali), refund_amount (2 ondalığa yuvarlanmış) ve refund_month (refund_date alanının YYYY-AA ön eki) sütunlarını refund_amount azalan, eşitlikte refund_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: refund_id, order_id, reason_code, refund_amount, refund_month',
      'Includes strictly approved refund_status records',
      'reason_code is uppercase and refund_month uses YYYY-MM format',
      'Top 20 rows ordered descending by refund_amount, then ascending by refund_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: refund_id, order_id, reason_code, refund_amount, refund_month',
      'Yalnızca refund_status değeri approved olan kayıtlar alınmalı',
      'reason_code büyük harf, refund_month YYYY-AA biçiminde olmalı',
      'refund_amount azalan, refund_id artan sırada en fazla 20 satır dönmeli',
    ],
    expectedColumns: ['refund_id', 'order_id', 'reason_code', 'refund_amount', 'refund_month'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT refund_id, order_id,\n       UPPER(reason) AS reason_code,\n       ROUND(refund_amount, 2) AS refund_amount,\n       SUBSTR(refund_date, 1, 7) AS refund_month\nFROM order_refunds\nWHERE refund_status = 'approved'\nORDER BY refund_amount DESC, refund_id ASC\nLIMIT 20;",
    tutorGuide: {
      conceptSummary:
        'Scalar text transformations standardize lowercase enum tags and slice ISO calendar prefixes cleanly inside projections.',
      conceptSummaryTr:
        'Skaler metin dönüşümleri küçük harfli kodları büyük harfe çevirir ve ISO tarihlerinden ay ön ekini doğrudan ayıklar.',
      whyItMatters:
        'Accounting ERPs often enforce strict uppercase category strings and monthly period keys.',
      whyItMattersTr:
        'Muhasebe sistemleri çoğunlukla büyük harfli kategori kodları ve aylık dönem anahtarları ister.',
      clauseBreakdown: [
        { clause: 'UPPER(reason) / SUBSTR(refund_date, 1, 7)', role: 'Normalizes code casing and extracts YYYY-MM period.', example: 'UPPER(reason) AS reason_code, SUBSTR(refund_date, 1, 7) AS refund_month' },
      ],
      clauseBreakdownTr: [
        { clause: 'UPPER(reason) / SUBSTR(refund_date, 1, 7)', role: 'Kodu büyük harfe çevirir ve YYYY-AA dönemini alır.', example: 'UPPER(reason) AS reason_code, SUBSTR(refund_date, 1, 7) AS refund_month' },
      ],
      commonPitfalls: [
        'Forgetting SQL string indexing is 1-based (`SUBSTR(refund_date, 1, 7)`).',
      ],
      commonPitfallsTr: [
        'SQL metin indeksinin 1’den başladığını unutmak (`SUBSTR(refund_date, 1, 7)`).',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc513',
    code: 'QC-513',
    number: 513,
    title: 'Catalog Quality With Verified Review Coverage',
    titleTr: 'Onaylı Değerlendirme Kapsamlı Katalog Kalitesi',
    priority: 'P1',
    requesterTeam: 'Merchandising',
    requesterTeamTr: 'Ürün Yönetimi',
    unitId: 'u05',
    lessonId: 'l20',
    tier: 3,
    rank: 'normal',
    tierLabel: 'Multi-Table Joins',
    topic: 'Preserving Catalog Entities Under Filtered Child Match',
    topicTr: 'Filtreli Alt Eşleşmede Ana Ürünleri Koruma',
    datasetId: 'ecommerce',
    xp: 120,
    estimatedMinutes: 6,
    businessBrief:
      'Merchandising audits every SKU in the product catalog alongside its verified-buyer ratings, requiring products with zero verified reviews to remain visible with `0` count and `0.0` rating.',
    businessBriefTr:
      'Ürün Yönetimi, katalogdaki tüm ürünlerin onaylı alıcı puanlarını inceler; hiç onaylı yorumu olmayan ürünlerin de `0` adet ve `0.0` puanla listede kalmasını zorunlu tutar.',
    prompt:
      'Preserve every product from products and connect only verified reviews (verified_purchase = 1) from product_reviews to report product_id, product_name, category, verified_review_count (0 if none), and avg_verified_rating (average rating rounded to 2 decimals, or 0.0 if none). Order descending by avg_verified_rating, then ascending by product_id.',
    promptTr:
      'products tablosundaki tüm ürünleri koruyarak product_reviews tablosundaki yalnızca onaylı değerlendirmeleri (verified_purchase = 1) bağlayın; her ürün için product_id, product_name, category, verified_review_count (yoksa 0) ve avg_verified_rating (2 ondalığa yuvarlanmış ortalama puan, yoksa 0.0) sütunlarını avg_verified_rating azalan, product_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: product_id, product_name, category, verified_review_count, avg_verified_rating',
      'All catalog products remain present even without verified reviews',
      'Only verified_purchase = 1 rows contribute to count and average rating',
      'Sorted descending by avg_verified_rating, ascending by product_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: product_id, product_name, category, verified_review_count, avg_verified_rating',
      'Onaylı yorumu olmayan ürünler de listede korunmalı',
      'Sayıma ve ortalamaya yalnızca verified_purchase = 1 kayıtları katılmalı',
      'avg_verified_rating azalan, product_id artan sırayla dönmeli',
    ],
    expectedColumns: ['product_id', 'product_name', 'category', 'verified_review_count', 'avg_verified_rating'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT p.product_id, p.product_name, p.category,\n       COUNT(pr.review_id) AS verified_review_count,\n       COALESCE(ROUND(AVG(pr.rating), 2), 0.0) AS avg_verified_rating\nFROM products p\nLEFT JOIN product_reviews pr\n  ON pr.product_id = p.product_id\n AND pr.verified_purchase = 1\nGROUP BY p.product_id, p.product_name, p.category\nORDER BY avg_verified_rating DESC, p.product_id ASC;',
    tutorGuide: {
      conceptSummary:
        'Placing child attribute filters inside the join condition preserves unmatched parent catalog rows before aggregation.',
      conceptSummaryTr:
        'Alt tablo koşulunu birleştirme şartının içine yazmak eşleşmeyen katalog ürünlerinin silinmesini önler.',
      whyItMatters:
        'Moving `verified_purchase = 1` into WHERE silently drops zero-review SKUs like `Wool Felt Desk Mat`.',
      whyItMattersTr:
        'Filtreyi WHERE içine almak yorumsuz ürünleri sessizce rapordan düşürür.',
      clauseBreakdown: [
        { clause: 'LEFT JOIN product_reviews pr ON pr.product_id = p.product_id AND pr.verified_purchase = 1', role: 'Filters child stream while keeping all products.', example: 'LEFT JOIN product_reviews pr ON pr.product_id = p.product_id AND pr.verified_purchase = 1' },
      ],
      clauseBreakdownTr: [
        { clause: 'LEFT JOIN product_reviews pr ON pr.product_id = p.product_id AND pr.verified_purchase = 1', role: 'Alt satırları süzerken tüm ürünleri korur.', example: 'LEFT JOIN product_reviews pr ON pr.product_id = p.product_id AND pr.verified_purchase = 1' },
      ],
      commonPitfalls: [
        'Counting `COUNT(*)` instead of `COUNT(pr.review_id)` turns 0-review rows into 1.',
      ],
      commonPitfallsTr: [
        '`COUNT(*)` kullanmak hiç yorumu olmayan ürüne `1` sayar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc713',
    code: 'QC-713',
    number: 713,
    title: 'Customer Order & Approved Refund Scorecard',
    titleTr: 'Müşteri Sipariş ve Onaylı İade Karnesi',
    priority: 'P1',
    requesterTeam: 'Refund Operations',
    requesterTeamTr: 'İade Operasyonları',
    unitId: 'u07',
    lessonId: 'l28',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Fan-Out-Free Multi-Stream Customer Summary',
    topicTr: 'Çoğalmasız Çok Akışlı Müşteri Özeti',
    datasetId: 'ecommerce',
    xp: 155,
    estimatedMinutes: 7,
    businessBrief:
      'Refund Operations combines each customer’s gross order volume with their approved refund history while preventing order-to-refund fan-out from inflating gross order totals.',
    businessBriefTr:
      'İade Operasyonları, her müşterinin brüt sipariş tutarı ile onaylı iade toplamını yan yana görmek istiyor; birleşim kaynaklı satır şişmesi brüt tutarları bozmamalı.',
    prompt:
      'Return the first 25 customers ordered descending by approved_refund_usd, breaking ties by lowest customer_id first. Output customer_id, full_name, order_count (0 if none), gross_order_usd (sum of orders total_amount rounded to 2 decimals, 0.0 if none), approved_refund_count (0 if none), and approved_refund_usd (sum of approved order_refunds amounts rounded to 2 decimals, 0.0 if none).',
    promptTr:
      'İlk 25 müşteriyi approved_refund_usd azalan, eşitlikte en küçük customer_id önce gelecek şekilde listeleyin. Çıktıda customer_id, full_name, order_count (yoksa 0), gross_order_usd (orders total_amount toplamı 2 ondalığa yuvarlı, yoksa 0.0), approved_refund_count (yoksa 0) ve approved_refund_usd (onaylı order_refunds tutar toplamı 2 ondalığa yuvarlı, yoksa 0.0) sütunları yer almalıdır.',
    acceptanceCriteria: [
      'Exact output columns: customer_id, full_name, order_count, gross_order_usd, approved_refund_count, approved_refund_usd',
      'Orders and approved refunds are summarized cleanly per customer without cross-multiplication',
      'Missing metrics default to 0 or 0.0',
      'First 25 rows sorted descending by approved_refund_usd, ascending by customer_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: customer_id, full_name, order_count, gross_order_usd, approved_refund_count, approved_refund_usd',
      'Sipariş ve iade özetleri çapraz çarpım olmadan müşteri düzeyinde birleştirilmeli',
      'Eksik metrikler 0 veya 0.0 olmalı',
      'approved_refund_usd azalan, customer_id artan ilk 25 satır dönmeli',
    ],
    expectedColumns: ['customer_id', 'full_name', 'order_count', 'gross_order_usd', 'approved_refund_count', 'approved_refund_usd'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "WITH ord_agg AS (\n  SELECT customer_id,\n         COUNT(*) AS order_count,\n         ROUND(SUM(total_amount), 2) AS gross_order_usd\n  FROM orders\n  GROUP BY customer_id\n),\nref_agg AS (\n  SELECT o.customer_id,\n         COUNT(*) AS approved_refund_count,\n         ROUND(SUM(r.refund_amount), 2) AS approved_refund_usd\n  FROM order_refunds r\n  INNER JOIN orders o ON o.order_id = r.order_id\n  WHERE r.refund_status = 'approved'\n  GROUP BY o.customer_id\n)\nSELECT c.customer_id, c.full_name,\n       COALESCE(oa.order_count, 0) AS order_count,\n       COALESCE(oa.gross_order_usd, 0.0) AS gross_order_usd,\n       COALESCE(ra.approved_refund_count, 0) AS approved_refund_count,\n       COALESCE(ra.approved_refund_usd, 0.0) AS approved_refund_usd\nFROM customers c\nLEFT JOIN ord_agg oa ON oa.customer_id = c.customer_id\nLEFT JOIN ref_agg ra ON ra.customer_id = c.customer_id\nORDER BY approved_refund_usd DESC, c.customer_id ASC\nLIMIT 25;",
    tutorGuide: {
      conceptSummary:
        'Aggregating orders and approved refunds into customer-grain CTEs before joining guarantees 1:1 accuracy.',
      conceptSummaryTr:
        'Siparişleri ve onaylı iadeleri birleştirmeden önce ayrı CTE’lerde müşteri düzeyine indirmek bire-bir doğruluk sağlar.',
      whyItMatters:
        'Joining customers -> orders -> order_refunds directly inflates gross totals whenever multiple refund entries exist.',
      whyItMattersTr:
        'Tabloları doğrudan zincirlemek birden fazla iade olduğunda sipariş tutarlarını katlar.',
      clauseBreakdown: [
        { clause: 'WITH ord_agg AS (...), ref_agg AS (...)', role: 'Pre-aggregates both streams independently by customer_id.', example: 'WITH ord_agg AS (...), ref_agg AS (...)' },
      ],
      clauseBreakdownTr: [
        { clause: 'WITH ord_agg AS (...), ref_agg AS (...)', role: 'Her iki akışı müşteri düzeyinde bağımsız özetler.', example: 'WITH ord_agg AS (...), ref_agg AS (...)' },
      ],
      commonPitfalls: [
        'Forgetting `refund_status = \'approved\'` includes rejected and pending disputes.',
      ],
      commonPitfallsTr: [
        'Onaylı durum filtresini unutmak reddedilen ve bekleyen iadeleri de toplar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc913',
    code: 'QC-913',
    number: 913,
    title: 'Cumulative Approved Refund Exposure by Reason',
    titleTr: 'Nedene Göre Kümülatif Onaylı İade Tutarı',
    priority: 'P1',
    requesterTeam: 'Financial Risk',
    requesterTeamTr: 'Finansal Risk',
    unitId: 'u09',
    lessonId: 'l32',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Partitioned Cumulative Running Total',
    topicTr: 'Bölümlenmiş Kümülatif Toplam',
    datasetId: 'ecommerce',
    xp: 185,
    estimatedMinutes: 8,
    businessBrief:
      'Financial Risk tracks how approved refund liabilities accumulate chronologically inside each defect or transit reason bucket.',
    businessBriefTr:
      'Finansal Risk ekibi, onaylanmış iade yükümlülüklerinin her iade nedeni kategorisi içinde zamanla nasıl biriktiğini izler.',
    prompt:
      'Filter order_refunds strictly to `approved` records, order chronologically by refund_date ascending and refund_id ascending, and output the first 30 rows containing refund_id, reason, refund_date, refund_amount, and running_reason_refund_usd (the cumulative sum of refund_amount within each reason bucket up to the current row in chronological order, rounded to 2 decimal places).',
    promptTr:
      'order_refunds tablosunu yalnızca `approved` kayıtlarına daraltıp refund_date artan ve refund_id artan sıradaki ilk 30 satır için refund_id, reason, refund_date, refund_amount ve running_reason_refund_usd (her reason grubu içinde kronolojik sırada mevcut satıra kadarki refund_amount kümülatif toplamı, 2 ondalığa yuvarlı) sütunlarını döndürün.',
    acceptanceCriteria: [
      'Exact output columns: refund_id, reason, refund_date, refund_amount, running_reason_refund_usd',
      'Only approved refund_status records are evaluated',
      'Running total resets cleanly per reason and orders by refund_date, refund_id',
      'First 30 rows ordered ascending by refund_date, then refund_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: refund_id, reason, refund_date, refund_amount, running_reason_refund_usd',
      'Yalnızca approved durumundaki iadeler değerlendirilmeli',
      'Kümülatif toplam her reason için sıfırlanıp refund_date, refund_id ile sıralanmalı',
      'refund_date ve refund_id artan sırada ilk 30 satır dönmeli',
    ],
    expectedColumns: ['refund_id', 'reason', 'refund_date', 'refund_amount', 'running_reason_refund_usd'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT refund_id, reason, refund_date, refund_amount,\n       ROUND(SUM(refund_amount) OVER (\n         PARTITION BY reason\n         ORDER BY refund_date ASC, refund_id ASC\n         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n       ), 2) AS running_reason_refund_usd\nFROM order_refunds\nWHERE refund_status = 'approved'\nORDER BY refund_date ASC, refund_id ASC\nLIMIT 30;",
    tutorGuide: {
      conceptSummary:
        'Partitioning a chronological cumulative sum resets accumulation per category while tie-breaking on primary key prevents peers merging.',
      conceptSummaryTr:
        'Bölümlenmiş kümülatif toplam her kategori için sıfırlanırken birincil anahtar aynı gündeki satırları ayırır.',
      whyItMatters:
        'Without `ROWS BETWEEN` and `refund_id`, default `RANGE` frames lump identical dates into shared totals.',
      whyItMattersTr:
        'Fiziksel çerçeve ve benzersiz kimlik olmadan aynı tarihteki kayıtlar ortak toplama sıkışır.',
      clauseBreakdown: [
        { clause: 'SUM(refund_amount) OVER (PARTITION BY reason ORDER BY refund_date, refund_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)', role: 'Computes deterministic per-reason running liability.', example: 'SUM(refund_amount) OVER (PARTITION BY reason ORDER BY refund_date ASC, refund_id ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)' },
      ],
      clauseBreakdownTr: [
        { clause: 'SUM(refund_amount) OVER (PARTITION BY reason ORDER BY refund_date, refund_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)', role: 'Her iade nedeni içinde deterministik birikimli toplam üretir.', example: 'SUM(refund_amount) OVER (PARTITION BY reason ORDER BY refund_date ASC, refund_id ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)' },
      ],
      commonPitfalls: [
        'Omitting `refund_id ASC` inside the window ordering merges same-day refund entries.',
      ],
      commonPitfallsTr: [
        'Pencere sıralamasında `refund_id ASC` unutulursa aynı güne düşen iadeler birleşir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
];
