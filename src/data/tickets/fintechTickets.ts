import type { SqlTicket } from '../../types';

export const FINTECH_TICKETS: SqlTicket[] = [
  // ======================== UNIT 1 ========================
  {
    id: 'qc109',
    code: 'QC-109',
    number: 109,
    title: 'Unique Merchant Category & Country Pairs',
    titleTr: 'Benzersiz Üye İşyeri Kategori ve Ülke Çiftleri',
    priority: 'P3',
    requesterTeam: 'Compliance Risk',
    requesterTeamTr: 'Uyum ve Risk',
    unitId: 'u01',
    lessonId: 'l03',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Tuple Deduplication',
    topicTr: 'Satır Tekilleştirme',
    datasetId: 'fintech',
    xp: 60,
    estimatedMinutes: 3,
    businessBrief:
      'Compliance Risk maintains a jurisdiction-by-MCC matrix derived from registered merchants to verify cross-border clearing coverage.',
    businessBriefTr:
      'Uyum ve Risk ekibi, sınır ötesi takas kapsamını doğrulamak için kayıtlı üye işyerlerinden çıkarılmış tekil ülke ve MCC kategorisi matrisini istiyor.',
    prompt:
      'Produce every unique (country, mcc_category) combination present in merchants. Return country and mcc_category sorted alphabetically by country ascending, then mcc_category ascending.',
    promptTr:
      'merchants tablosundaki tüm benzersiz (country, mcc_category) çiftlerini üretin. Çıktıyı önce country artan, ardından mcc_category artan alfabetik sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: country, mcc_category',
      'Duplicate (country, mcc_category) combinations are removed',
      'Sorted ascending by country, then mcc_category',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: country, mcc_category',
      'Yinelenen (country, mcc_category) ikilileri tekilleştirilmeli',
      'country artan, ardından mcc_category artan sıralanmalı',
    ],
    expectedColumns: ['country', 'mcc_category'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT DISTINCT country, mcc_category\nFROM merchants\nORDER BY country ASC, mcc_category ASC;',
    tutorGuide: {
      conceptSummary:
        'Deduplicating across all projected columns collapses repeated jurisdiction-category pairs into one lookup row per combination.',
      conceptSummaryTr:
        'Seçilen tüm sütunlar üzerinden tekilleştirme, aynı ülke-kategori çiftlerini tek satıra indirger.',
      whyItMatters:
        'Feeds compact compliance coverage tables without redundant merchant rows.',
      whyItMattersTr:
        'Yinelenen işyeri satırları olmadan sade uyum kapsam tabloları üretir.',
      clauseBreakdown: [
        { clause: 'SELECT DISTINCT country, mcc_category', role: 'Deduplicates complete (country, mcc_category) pairs.', example: 'SELECT DISTINCT country, mcc_category FROM merchants' },
      ],
      clauseBreakdownTr: [
        { clause: 'SELECT DISTINCT country, mcc_category', role: 'Tam (country, mcc_category) çiftlerini tekilleştirir.', example: 'SELECT DISTINCT country, mcc_category FROM merchants' },
      ],
      commonPitfalls: [
        'Including `merchant_id` breaks deduplication because IDs are unique.',
      ],
      commonPitfallsTr: [
        '`merchant_id` eklemek her satırı tekil bıraktığı için çiftleri birleştirmez.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc110',
    code: 'QC-110',
    number: 110,
    title: 'Largest Settled Outbound Debit Ledger Slice',
    titleTr: 'En Büyük Ödenmiş Giden Borç İşlemleri',
    priority: 'P2',
    requesterTeam: 'Treasury Ops',
    requesterTeamTr: 'Hazine Operasyonları',
    unitId: 'u01',
    lessonId: 'l04',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Filtered Arithmetic & Sorting',
    topicTr: 'Filtreli Aritmetik ve Sıralama',
    datasetId: 'fintech',
    xp: 65,
    estimatedMinutes: 4,
    businessBrief:
      'Card debits are recorded as negative signed numbers in `transactions`. Treasury Ops wants the 20 largest settled outbound debit magnitudes formatted positively.',
    businessBriefTr:
      'Kart harcamaları `transactions` tablosunda negatif tutar olarak kaydedilir. Hazine Operasyonları, kesinleşmiş (`settled`) en büyük 20 giden `debit` işleminin pozitif tutarını görmek istiyor.',
    prompt:
      'In transactions, filter to settled `debit` entries and output tx_id, account_id, tx_date, and debit_usd (positive magnitude of amount_usd). Return the top 20 sorted from highest debit_usd to lowest, breaking ties by lowest tx_id first.',
    promptTr:
      'transactions tablosunda status değeri `settled` ve tx_type değeri `debit` olan işlemleri süzerek tx_id, account_id, tx_date ve debit_usd (amount_usd tutarının pozitif mutlak büyüklüğü) sütunlarını üretin. En yüksek debit_usd değerinden en düşüğe, eşitlikte en küçük tx_id önce gelecek şekilde ilk 20 satırı döndürün.',
    acceptanceCriteria: [
      'Exact output columns: tx_id, account_id, tx_date, debit_usd',
      'Only settled debit transactions appear',
      'debit_usd is strictly positive magnitude',
      'Top 20 rows sorted descending by debit_usd, ascending by tx_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: tx_id, account_id, tx_date, debit_usd',
      'Yalnızca settled durumundaki debit işlemleri dönmeli',
      'debit_usd pozitif büyüklük olmalı',
      'debit_usd azalan, tx_id artan ilk 20 satır dönmeli',
    ],
    expectedColumns: ['tx_id', 'account_id', 'tx_date', 'debit_usd'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT tx_id, account_id, tx_date,\n       ABS(amount_usd) AS debit_usd\nFROM transactions\nWHERE status = 'settled'\n  AND tx_type = 'debit'\nORDER BY debit_usd DESC, tx_id ASC\nLIMIT 20;",
    tutorGuide: {
      conceptSummary:
        'Taking absolute magnitude converts signed ledger debits into positive spend figures ready for descending ranking.',
      conceptSummaryTr:
        'Mutlak değer almak negatif defter kayıtlarını büyükten küçüğe sıralanabilir pozitif harcama tutarlarına çevirir.',
      whyItMatters:
        'Sorting raw negative debits ascending vs descending confuses analysts reading spend lists.',
      whyItMattersTr:
        'Ham negatif tutarları sıralamak büyük harcama raporlarında işaret karışıklığına yol açar.',
      clauseBreakdown: [
        { clause: 'ABS(amount_usd) AS debit_usd', role: 'Converts negative debits to positive spend.', example: 'ABS(amount_usd) AS debit_usd' },
      ],
      clauseBreakdownTr: [
        { clause: 'ABS(amount_usd) AS debit_usd', role: 'Negatif borcu pozitif harcama tutarına çevirir.', example: 'ABS(amount_usd) AS debit_usd' },
      ],
      commonPitfalls: [
        'Sorting raw `amount_usd DESC` places the smallest `-18` debits first instead of `-3200`.',
      ],
      commonPitfallsTr: [
        'Mutlak değer almadan `amount_usd DESC` sıralamak büyük harcamalar yerine `-18` gibi küçük tutarları başa alır.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 2 ========================
  {
    id: 'qc209',
    code: 'QC-209',
    number: 209,
    title: 'Non-Settled Non-Credit Exception Queue',
    titleTr: 'Kesinleşmemiş Kredi-Dışı İstisna Kuyruğu',
    priority: 'P2',
    requesterTeam: 'Payment Clearing',
    requesterTeamTr: 'Ödeme Takas',
    unitId: 'u02',
    lessonId: 'l06',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Boolean Precedence & Negation',
    topicTr: 'Mantıksal Öncelik ve Olumsuzlama',
    datasetId: 'fintech',
    xp: 75,
    estimatedMinutes: 4,
    businessBrief:
      'Clearing operations reviews card outflows (`debit` or `refund`) stuck in `pending` or `declined` states while excluding incoming ACH `credit` deposits.',
    businessBriefTr:
      'Takas operasyonları, gelen `credit` yatırmalarını hariç tutarak `pending` veya `declined` durumundaki tüm `debit` veya `refund` işlemlerini incelemek istiyor.',
    prompt:
      'From transactions, return tx_id, account_id, tx_type, amount_usd, and status for entries whose status is either `declined` or `pending` AND whose tx_type is NOT `credit`. Return the first 25 rows ordered by tx_id ascending.',
    promptTr:
      'transactions tablosundan status değeri `declined` veya `pending` olan VE tx_type değeri `credit` olmayan ilk 25 işlemin tx_id, account_id, tx_type, amount_usd ve status sütunlarını tx_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: tx_id, account_id, tx_type, amount_usd, status',
      'Only pending or declined non-credit transactions appear',
      'First 25 rows ordered ascending by tx_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: tx_id, account_id, tx_type, amount_usd, status',
      'Yalnızca pending veya declined durumundaki kredi-dışı işlemler dönmeli',
      'tx_id artan sırada ilk 25 satır dönmeli',
    ],
    expectedColumns: ['tx_id', 'account_id', 'tx_type', 'amount_usd', 'status'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT tx_id, account_id, tx_type, amount_usd, status\nFROM transactions\nWHERE (status = 'declined' OR status = 'pending')\n  AND tx_type <> 'credit'\nORDER BY tx_id ASC\nLIMIT 25;",
    tutorGuide: {
      conceptSummary:
        'Parenthesizing status alternatives prevents operator precedence from bypassing the non-credit filter.',
      conceptSummaryTr:
        'Durum seçeneklerini paranteze almak operatör önceliğinin kredi dışlamasını atlamasını engeller.',
      whyItMatters:
        'Keeps incoming ACH deposits separate from card clearing disputes.',
      whyItMattersTr:
        'Gelen mevduat transferlerini kart takas itirazlarından ayrı tutar.',
      clauseBreakdown: [
        { clause: "(status = 'declined' OR status = 'pending') AND tx_type <> 'credit'", role: 'Isolates non-credit exception statuses.', example: "WHERE (status = 'declined' OR status = 'pending') AND tx_type <> 'credit'" },
      ],
      clauseBreakdownTr: [
        { clause: "(status = 'declined' OR status = 'pending') AND tx_type <> 'credit'", role: 'Kredi dışı istisna durumlarını izole eder.', example: "WHERE (status = 'declined' OR status = 'pending') AND tx_type <> 'credit'" },
      ],
      commonPitfalls: [
        'Without parentheses, `declined` credits bypass `tx_type <> \'credit\'`.',
      ],
      commonPitfallsTr: [
        'Parantezsiz kullanımda `declined` durumundaki `credit` satırları filtreyi aşar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc210',
    code: 'QC-210',
    number: 210,
    title: 'High-Severity Cross-Border & Velocity Alerts',
    titleTr: 'Yüksek Riskli Sınır Ötesi ve Hız Uyarıları',
    priority: 'P1',
    requesterTeam: 'Fraud Operations',
    requesterTeamTr: 'Dolandırıcılık Operasyonları',
    unitId: 'u02',
    lessonId: 'l08',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Wildcard & Numeric Band Filtering',
    topicTr: 'Joker Desen ve Sayısal Aralık Filtresi',
    datasetId: 'fintech',
    xp: 80,
    estimatedMinutes: 4,
    businessBrief:
      'Fraud Ops triages alerts scoring 75 through 95 inclusive whose triggered `rule_name` involves either `crypto` or `velocity`.',
    businessBriefTr:
      'Dolandırıcılık Operasyonları, risk skoru 75 ile 95 arasında (dahil) olan ve tetiklenen `rule_name` alanında `crypto` veya `velocity` geçen uyarıları önceliklendiriyor.',
    prompt:
      'Using fraud_alerts, output alert_id, tx_id, risk_score, and rule_name for alerts with risk_score from 75 through 95 inclusive whose rule_name contains `crypto` or `velocity`. Return the top 25 ordered by risk_score descending and alert_id ascending.',
    promptTr:
      'fraud_alerts tablosundan risk_score değeri 75 ile 95 (dahil) aralığında bulunan VE rule_name alanında `crypto` veya `velocity` geçen ilk 25 uyarının alert_id, tx_id, risk_score ve rule_name sütunlarını risk_score azalan, eşitlikte alert_id artan sırayla getirin.',
    acceptanceCriteria: [
      'Exact output columns: alert_id, tx_id, risk_score, rule_name',
      'Includes only risk_score inside [75, 95] inclusive matching crypto or velocity',
      'First 25 rows ordered descending by risk_score, ascending by alert_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: alert_id, tx_id, risk_score, rule_name',
      'Yalnızca [75, 95] aralığında ve crypto veya velocity içeren kurallar dönmeli',
      'risk_score azalan, alert_id artan ilk 25 satır dönmeli',
    ],
    expectedColumns: ['alert_id', 'tx_id', 'risk_score', 'rule_name'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT alert_id, tx_id, risk_score, rule_name\nFROM fraud_alerts\nWHERE risk_score BETWEEN 75 AND 95\n  AND (rule_name LIKE '%crypto%' OR rule_name LIKE '%velocity%')\nORDER BY risk_score DESC, alert_id ASC\nLIMIT 25;",
    tutorGuide: {
      conceptSummary:
        'Combining closed score thresholds with parenthesized wildcard substring matches isolates targeted risk queues cleanly.',
      conceptSummaryTr:
        'Kapalı skor aralığıyla parantezli alt metin eşleştirmesini birleştirmek hedef risk kuyruğunu net ayırır.',
      whyItMatters:
        'Prevents score thresholds from applying to only one branch of the rule filter.',
      whyItMattersTr:
        'Skor eşiğinin yalnızca bir kural dalına bağlanması hatasını önler.',
      clauseBreakdown: [
        { clause: 'BETWEEN 75 AND 95 AND (rule_name LIKE ... OR ...)', role: 'Combines score range with pattern disjunction.', example: "WHERE risk_score BETWEEN 75 AND 95 AND (rule_name LIKE '%crypto%' OR rule_name LIKE '%velocity%')" },
      ],
      clauseBreakdownTr: [
        { clause: 'BETWEEN 75 AND 95 AND (rule_name LIKE ... OR ...)', role: 'Skor aralığıyla desen dallarını birleştirir.', example: "WHERE risk_score BETWEEN 75 AND 95 AND (rule_name LIKE '%crypto%' OR rule_name LIKE '%velocity%')" },
      ],
      commonPitfalls: [
        'Forgetting parentheses lets `velocity` rows below 75 slip into the output.',
      ],
      commonPitfallsTr: [
        'Parantez olmadığında risk skoru 75’in altındaki `velocity` uyarıları listeye sızar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 3 ========================
  {
    id: 'qc309',
    code: 'QC-309',
    number: 309,
    title: 'Direct Deposit & Unresolved Fraud Alert Labeling',
    titleTr: 'Doğrudan Mevduat ve Açık Uyarı Etiketleme',
    priority: 'P2',
    requesterTeam: 'Risk Case Management',
    requesterTeamTr: 'Risk Vaka Yönetimi',
    unitId: 'u03',
    lessonId: 'l10',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Missing Categorical Fallback',
    topicTr: 'Eksik Kategori Tamamlama',
    datasetId: 'fintech',
    xp: 80,
    estimatedMinutes: 4,
    businessBrief:
      'Open fraud alerts carry an unset `resolution` field until an investigator closes the case. Risk Case Management wants unresolved alerts labeled `' + 'OPEN_REVIEW` for daily SLA queues.',
    businessBriefTr:
      'Açık dolandırıcılık uyarılarında uzman incelemesi bitene kadar `resolution` alanı boştur. Vaka Yönetimi, boş kararların `OPEN_REVIEW` etiketiyle doldurulduğu liste istiyor.',
    prompt:
      'From fraud_alerts, output alert_id, tx_id, risk_score, and resolution_label (resolution if set, or exact text `OPEN_REVIEW` when missing) for the first 30 rows ordered from highest risk_score to lowest, breaking ties by alert_id ascending.',
    promptTr:
      'fraud_alerts tablosundan en yüksek risk_score’dan en düşüğe, eşitlikte alert_id artan sırada ilk 30 satır için alert_id, tx_id, risk_score ve resolution_label (resolution boşsa birebir `OPEN_REVIEW` metni) sütunlarını döndürün.',
    acceptanceCriteria: [
      'Exact output columns: alert_id, tx_id, risk_score, resolution_label',
      'Missing resolution entries display exact text OPEN_REVIEW',
      'First 30 rows sorted descending by risk_score, ascending by alert_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: alert_id, tx_id, risk_score, resolution_label',
      'Eksik resolution değerleri birebir OPEN_REVIEW görünmeli',
      'risk_score azalan, alert_id artan ilk 30 satır dönmeli',
    ],
    expectedColumns: ['alert_id', 'tx_id', 'risk_score', 'resolution_label'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT alert_id, tx_id, risk_score,\n       COALESCE(resolution, 'OPEN_REVIEW') AS resolution_label\nFROM fraud_alerts\nORDER BY risk_score DESC, alert_id ASC\nLIMIT 30;",
    tutorGuide: {
      conceptSummary:
        'Fallback substitution turns unknown case outcomes into explicit triage statuses without modifying stored alerts.',
      conceptSummaryTr:
        'Varsayılan tamamlama, incelenmemiş uyarıları kaynak tabloyu değiştirmeden açık kuyruk etiketine dönüştürür.',
      whyItMatters:
        'Downstream triage tools group empty strings and nulls inconsistently unless normalized.',
      whyItMattersTr:
        'Vaka takip araçları boş değerleri gruplarken açık etiketlerle çok daha tutarlı çalışır.',
      clauseBreakdown: [
        { clause: "COALESCE(resolution, 'OPEN_REVIEW')", role: 'Maps NULL resolution to OPEN_REVIEW.', example: "COALESCE(resolution, 'OPEN_REVIEW') AS resolution_label" },
      ],
      clauseBreakdownTr: [
        { clause: "COALESCE(resolution, 'OPEN_REVIEW')", role: 'Boş kararı OPEN_REVIEW olarak etiketler.', example: "COALESCE(resolution, 'OPEN_REVIEW') AS resolution_label" },
      ],
      commonPitfalls: [
        'Filtering to `resolution IS NULL` hides already-triaged alerts that belong in the audit queue.',
      ],
      commonPitfallsTr: [
        'Boşluk filtresi koymak kapanmış vakaları denetim kuyruğundan düşürür.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc310',
    code: 'QC-310',
    number: 310,
    title: 'Standardized Account Profile Slug',
    titleTr: 'Standartlaştırılmış Hesap Profil Kodu',
    priority: 'P3',
    requesterTeam: 'KYC Operations',
    requesterTeamTr: 'KYC Operasyonları',
    unitId: 'u03',
    lessonId: 'l11',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'String Concatenation & Extraction',
    topicTr: 'Metin Birleştirme ve Alt Dilim',
    datasetId: 'fintech',
    xp: 80,
    estimatedMinutes: 4,
    businessBrief:
      'KYC Ops builds normalized verification tags combining each account’s uppercase account type, KYC tier, and 4-digit opening year (e.g., `TREASURY-ENHANCED-2024`).',
    businessBriefTr:
      'KYC Operasyonları her hesap için büyük harfli hesap türü, KYC katmanı ve 4 haneli açılış yılını birleştiren standart doğrulama etiketi oluşturuyor (ör. `TREASURY-ENHANCED-2024`).',
    prompt:
      'From accounts, output account_id, holder_name, and profile_tag constructed as UPPERCASE account_type + `-` + UPPERCASE kyc_tier + `-` + first 4 characters of opened_date. Return the first 25 accounts ordered by account_id ascending.',
    promptTr:
      'accounts tablosundan ilk 25 hesap için account_id, holder_name ve `BÜYÜK_ACCOUNT_TYPE-BÜYÜK_KYC_TIER-AÇILIŞ_YILI` biçiminde (opened_date ilk 4 karakteri alınarak) oluşturulmuş profile_tag sütununu account_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: account_id, holder_name, profile_tag',
      'profile_tag follows exact uppercase hyphenated format TYPE-TIER-YYYY',
      'First 25 rows ordered ascending by account_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: account_id, holder_name, profile_tag',
      'profile_tag tamamen büyük harf TÜR-KATMAN-YIL biçiminde olmalı',
      'account_id artan sırada ilk 25 satır dönmeli',
    ],
    expectedColumns: ['account_id', 'holder_name', 'profile_tag'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT account_id, holder_name,\n       UPPER(account_type) || '-' || UPPER(kyc_tier) || '-' || SUBSTR(opened_date, 1, 4) AS profile_tag\nFROM accounts\nORDER BY account_id ASC\nLIMIT 25;",
    tutorGuide: {
      conceptSummary:
        'Concatenation joins normalized string segments and fixed-width date slices into standardized composite identifiers.',
      conceptSummaryTr:
        'Metin birleştirme operatörü standart harf dönüşümüyle tarih yılını tek bileşik etikette birleştirir.',
      whyItMatters:
        'Creates readable regulatory audit tags directly in SQL without post-processing scripts.',
      whyItMattersTr:
        'Ek betik gerektirmeden doğrudan veritabanında uyumlu denetim etiketleri üretir.',
      clauseBreakdown: [
        { clause: "UPPER(account_type) || '-' || UPPER(kyc_tier) || '-' || SUBSTR(opened_date, 1, 4)", role: 'Builds formatted identifier string.', example: "UPPER(account_type) || '-' || UPPER(kyc_tier) || '-' || SUBSTR(opened_date, 1, 4)" },
      ],
      clauseBreakdownTr: [
        { clause: "UPPER(account_type) || '-' || UPPER(kyc_tier) || '-' || SUBSTR(opened_date, 1, 4)", role: 'Biçimlendirilmiş kimlik etiketini oluşturur.', example: "UPPER(account_type) || '-' || UPPER(kyc_tier) || '-' || SUBSTR(opened_date, 1, 4)" },
      ],
      commonPitfalls: [
        'Using `+` for string concatenation in SQLite attempts numeric addition instead of joining text.',
      ],
      commonPitfallsTr: [
        'SQLite içinde `+` ile metin birleştirmek metni birleştirmek yerine sayısal toplamaya çalışır.',
      ],
    },
    hints: ['SQLite concatenates with ||.'],
    hintsTr: ['SQLite metinleri || ile birleştirir.'],
  },

  // ======================== UNIT 4 ========================
  {
    id: 'qc409',
    code: 'QC-409',
    number: 409,
    title: 'High-Volume Merchant Settlement Summary',
    titleTr: 'Yüksek Hacimli Üye İşyeri Takas Özeti',
    priority: 'P2',
    requesterTeam: 'Acquiring Risk',
    requesterTeamTr: 'Üye İşyeri Riski',
    unitId: 'u04',
    lessonId: 'l16',
    tier: 2,
    rank: 'easy',
    tierLabel: 'Aggregation & Logic',
    topic: 'Post-Group Volume Threshold',
    topicTr: 'Gruplama Sonrası Hacim Eşiği',
    datasetId: 'fintech',
    xp: 95,
    estimatedMinutes: 5,
    businessBrief:
      'Acquiring Risk monitors active merchants that processed at least 75 settled card debit transactions so small low-volume counterparties are filtered out.',
    businessBriefTr:
      'Üye İşyeri Riski ekibi, düşük hacimli satıcıları eleyerek en az 75 kesinleşmiş (`settled`) `debit` işlemi geçiren üye işyerlerini incelemek istiyor.',
    prompt:
      'Using transactions where merchant_id is present, tx_type is `debit`, and status is `settled`, group by merchant_id to compute tx_count and total_debit_usd (positive total spend rounded to 2 decimal places). Keep only merchants with 75 or more qualifying debits, sorted from highest total_debit_usd to lowest.',
    promptTr:
      'transactions tablosundan merchant_id değeri dolu, tx_type `debit` ve status `settled` olan işlemleri merchant_id bazında gruplayarak tx_count ve total_debit_usd (pozitif toplam harcama, 2 ondalığa yuvarlanmış) sütunlarını üretin. Yalnızca en az 75 nitelikli işleme sahip üye işyerlerini total_debit_usd azalan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: merchant_id, tx_count, total_debit_usd',
      'Filters to settled debits with non-missing merchant_id prior to grouping',
      'Retains strictly merchants with tx_count >= 75',
      'Ordered descending by total_debit_usd',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: merchant_id, tx_count, total_debit_usd',
      'Gruplama öncesi settled debit ve dolu merchant_id süzülmeli',
      'Yalnızca tx_count >= 75 olan satıcılar kalmalı',
      'total_debit_usd azalan sırada olmalı',
    ],
    expectedColumns: ['merchant_id', 'tx_count', 'total_debit_usd'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT merchant_id,\n       COUNT(*) AS tx_count,\n       ROUND(SUM(ABS(amount_usd)), 2) AS total_debit_usd\nFROM transactions\nWHERE merchant_id IS NOT NULL\n  AND tx_type = 'debit'\n  AND status = 'settled'\nGROUP BY merchant_id\nHAVING COUNT(*) >= 75\nORDER BY total_debit_usd DESC;",
    tutorGuide: {
      conceptSummary:
        'Combining pre-group row filters with post-group bucket size thresholds isolates statistically significant merchant volume.',
      conceptSummaryTr:
        'Ön satır filtrelerini grup sonrası eşik kontrolüyle birleştirmek yüksek hacimli işyerlerini güvenle ayırır.',
      whyItMatters:
        'Direct deposits have NULL merchant_id and must be filtered before grouping.',
      whyItMattersTr:
        'Doğrudan yatırmalarda merchant_id boş olduğu için gruplama öncesi temizlenmelidir.',
      clauseBreakdown: [
        { clause: 'HAVING COUNT(*) >= 75', role: 'Drops low-volume merchant buckets cleanly.', example: 'HAVING COUNT(*) >= 75' },
      ],
      clauseBreakdownTr: [
        { clause: 'HAVING COUNT(*) >= 75', role: 'Düşük hacimli satıcı gruplarını eler.', example: 'HAVING COUNT(*) >= 75' },
      ],
      commonPitfalls: [
        'Summing negative `amount_usd` without `ABS` reverses total spend ordering.',
      ],
      commonPitfallsTr: [
        'Negatif `amount_usd` değerini mutlak değerle pozitife çevirmemek toplam harcama sıralamasını ters çevirir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc410',
    code: 'QC-410',
    number: 410,
    title: 'Monthly Settled Cashflow Cohort Ledger',
    titleTr: 'Aylık Kesinleşmiş Nakit Akışı Kohortu',
    priority: 'P1',
    requesterTeam: 'Treasury Reporting',
    requesterTeamTr: 'Hazine Raporlama',
    unitId: 'u04',
    lessonId: 'l18',
    tier: 2,
    rank: 'easy',
    tierLabel: 'Aggregation & Logic',
    topic: 'Monthly Calendar Cohort Grouping',
    topicTr: 'Aylık Takvim Kohortu Gruplama',
    datasetId: 'fintech',
    xp: 100,
    estimatedMinutes: 5,
    businessBrief:
      'Treasury Reporting reconciles monthly net cashflow across all settled ledger entries (`credit` inflows, `debit` outflows, and `refund` reversals).',
    businessBriefTr:
      'Hazine Raporlama, tüm kesinleşmiş (`settled`) işlemler üzerinden aylık net nakit akışını (`credit`, `debit`, `refund` toplamı) izliyor.',
    prompt:
      'For transactions with status `settled`, aggregate by YYYY-MM month (`tx_month`) extracted from tx_date to compute tx_month, settled_tx_count, and net_cashflow_usd (signed sum of amount_usd rounded to 2 decimal places). Order chronologically by tx_month ascending.',
    promptTr:
      'status değeri `settled` olan transactions kayıtlarını tx_date tarihinden çıkarılan YYYY-MM ay değerine (`tx_month`) göre gruplayarak tx_month, settled_tx_count ve net_cashflow_usd (işaretli amount_usd toplamı, 2 ondalığa yuvarlanmış) sütunlarını tx_month kronolojik artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: tx_month, settled_tx_count, net_cashflow_usd',
      'Only settled transactions are included',
      'Grouped by YYYY-MM month and sorted chronologically ascending',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: tx_month, settled_tx_count, net_cashflow_usd',
      'Yalnızca settled işlemler dahil edilmeli',
      'YYYY-MM ayına göre gruplanıp kronolojik artan sıralanmalı',
    ],
    expectedColumns: ['tx_month', 'settled_tx_count', 'net_cashflow_usd'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT STRFTIME('%Y-%m', tx_date) AS tx_month,\n       COUNT(*) AS settled_tx_count,\n       ROUND(SUM(amount_usd), 2) AS net_cashflow_usd\nFROM transactions\nWHERE status = 'settled'\nGROUP BY STRFTIME('%Y-%m', tx_date)\nORDER BY tx_month ASC;",
    tutorGuide: {
      conceptSummary:
        'Formatting ISO dates into `YYYY-MM` period buckets collapses daily movements into clean monthly cashflow cohorts.',
      conceptSummaryTr:
        'ISO tarihlerini `YYYY-MM` dönemlerine çevirmek günlük hareketleri aylık nakit akışı kohortlarında toplar.',
      whyItMatters:
        'Preserves signed double-entry net flow across credits, debits, and refunds automatically.',
      whyItMattersTr:
        'Artı ve eksi işaretli hareketlerin aylık net bakiyeye doğrudan yansımasını sağlar.',
      clauseBreakdown: [
        { clause: "STRFTIME('%Y-%m', tx_date)", role: 'Buckets posting dates into YYYY-MM strings.', example: "STRFTIME('%Y-%m', tx_date) AS tx_month" },
      ],
      clauseBreakdownTr: [
        { clause: "STRFTIME('%Y-%m', tx_date)", role: 'İşlem tarihlerini YYYY-MM aylarına böler.', example: "STRFTIME('%Y-%m', tx_date) AS tx_month" },
      ],
      commonPitfalls: [
        'Forgetting `WHERE status = \'settled\'` mixes declined and pending items into cleared cashflow.',
      ],
      commonPitfallsTr: [
        '`settled` filtresini unutmak reddedilen işlemleri de net nakit akışına katar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 5 ========================
  {
    id: 'qc509',
    code: 'QC-509',
    number: 509,
    title: 'Settled Card Spend by Merchant Category',
    titleTr: 'Üye İşyeri Kategorisine Göre Kesinleşmiş Harcama',
    priority: 'P1',
    requesterTeam: 'Card Product Analytics',
    requesterTeamTr: 'Kart Ürün Analitiği',
    unitId: 'u05',
    lessonId: 'l19',
    tier: 3,
    rank: 'normal',
    tierLabel: 'Multi-Table Joins',
    topic: 'Inner Join Category Rollup',
    topicTr: 'Kategori Boyutu İç Birleştirme',
    datasetId: 'fintech',
    xp: 110,
    estimatedMinutes: 5,
    businessBrief:
      'Card Product Analytics tracks gross settled `debit` spend across merchant MCC verticals (`SaaS`, `Travel`, `Crypto`, `Dining`, `Retail`).',
    businessBriefTr:
      'Kart Ürün Analitiği, `SaaS`, `Travel`, `Crypto`, `Dining` ve `Retail` kategorilerindeki kesinleşmiş (`settled`) kart harcama hacmini görmek istiyor.',
    prompt:
      'Join transactions and merchants for settled `debit` transactions only, and report mcc_category, debit_count, and total_spend_usd (positive spend sum rounded to 2 decimal places). Sort from highest total_spend_usd to lowest.',
    promptTr:
      'transactions ve merchants tablolarını yalnızca status = `settled` ve tx_type = `debit` işlemleri için birleştirin; her mcc_category için debit_count ve total_spend_usd (pozitif harcama toplamı, 2 ondalığa yuvarlanmış) değerlerini total_spend_usd azalan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: mcc_category, debit_count, total_spend_usd',
      'Only settled debits joined to merchants are summed',
      'Sorted descending by total_spend_usd',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: mcc_category, debit_count, total_spend_usd',
      'Yalnızca settled debit işlemleri dahil edilmeli',
      'total_spend_usd azalan sırada olmalı',
    ],
    expectedColumns: ['mcc_category', 'debit_count', 'total_spend_usd'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT m.mcc_category,\n       COUNT(t.tx_id) AS debit_count,\n       ROUND(SUM(ABS(t.amount_usd)), 2) AS total_spend_usd\nFROM transactions t\nINNER JOIN merchants m ON m.merchant_id = t.merchant_id\nWHERE t.status = 'settled'\n  AND t.tx_type = 'debit'\nGROUP BY m.mcc_category\nORDER BY total_spend_usd DESC;",
    tutorGuide: {
      conceptSummary:
        'Inner joining `transactions` to `merchants` naturally filters out direct-deposit credits whose `merchant_id` is absent while enriching card debits with MCC verticals.',
      conceptSummaryTr:
        '`transactions` ve `merchants` iç birleştirmesi üye işyeri kimliği boş olan mevduatları elerken kart harcamalarını kategoriye bağlar.',
      whyItMatters:
        'Isolates merchant-facing card economics cleanly.',
      whyItMattersTr:
        'Üye işyeri bazlı kart ekonomisini net biçimde raporlar.',
      clauseBreakdown: [
        { clause: 'INNER JOIN merchants m ON m.merchant_id = t.merchant_id', role: 'Attaches mcc_category to merchant transactions.', example: 'INNER JOIN merchants m ON m.merchant_id = t.merchant_id' },
      ],
      clauseBreakdownTr: [
        { clause: 'INNER JOIN merchants m ON m.merchant_id = t.merchant_id', role: 'İşlemlere mcc_category boyutunu bağlar.', example: 'INNER JOIN merchants m ON m.merchant_id = t.merchant_id' },
      ],
      commonPitfalls: [
        'Forgetting `t.tx_type = \'debit\'` allows merchant `refund` credits to shrink spend totals.',
      ],
      commonPitfallsTr: [
        '`tx_type = \'debit\'` koşulunu unutmak iade (`refund`) tutarlarını harcamaya karıştırır.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc510',
    code: 'QC-510',
    number: 510,
    title: 'All-Account Open Fraud Alert Exposure Roster',
    titleTr: 'Tüm Hesaplar İçin Açık Uyarı Sayısı Dizini',
    priority: 'P1',
    requesterTeam: 'Compliance Monitoring',
    requesterTeamTr: 'Uyum İzleme',
    unitId: 'u05',
    lessonId: 'l20',
    tier: 3,
    rank: 'normal',
    tierLabel: 'Multi-Table Joins',
    topic: 'Left-Preserving Multi-Hop Join',
    topicTr: 'Sol Koruyucu Çok Adımlı Birleştirme',
    datasetId: 'fintech',
    xp: 125,
    estimatedMinutes: 6,
    businessBrief:
      'Compliance Monitoring wants every account in `accounts` listed alongside its count of unresolved open fraud alerts (`resolution` missing), preserving zero-alert accounts in full.',
    businessBriefTr:
      'Uyum İzleme ekibi, hiç açık uyarısı olmayan hesapları da kaybetmeden tüm hesapların henüz çözülmemiş (`resolution` alanı boş) dolandırıcılık uyarı sayısını listelemek istiyor.',
    prompt:
      'Preserve every account from accounts (first 25 ordered by open_alerts descending then account_id ascending), joining transactions and fraud_alerts so only unresolved alerts (missing resolution) are counted in open_alerts (0 if none). Output account_id, holder_name, account_type, and open_alerts.',
    promptTr:
      'accounts tablosundaki her hesabı koruyarak transactions ve fraud_alerts üzerinden yalnızca resolution alanı eksik açık uyarıları sayın (yoksa 0). İlk 25 satır için account_id, holder_name, account_type ve open_alerts sütunlarını open_alerts azalan, eşitlikte account_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: account_id, holder_name, account_type, open_alerts',
      'Accounts with zero transactions or zero open alerts remain with open_alerts = 0',
      'Resolved alerts (confirmed_fraud / false_positive) must NOT be counted',
      'First 25 rows ordered descending by open_alerts, ascending by account_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: account_id, holder_name, account_type, open_alerts',
      'Hiç açık uyarısı olmayan hesaplar open_alerts = 0 ile kalmalı',
      'Çözülmüş uyarılar sayıma girmemeli',
      'open_alerts azalan, account_id artan ilk 25 satır dönmeli',
    ],
    expectedColumns: ['account_id', 'holder_name', 'account_type', 'open_alerts'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT a.account_id, a.holder_name, a.account_type,\n       COUNT(fa.alert_id) AS open_alerts\nFROM accounts a\nLEFT JOIN transactions t ON t.account_id = a.account_id\nLEFT JOIN fraud_alerts fa\n  ON fa.tx_id = t.tx_id\n AND fa.resolution IS NULL\nGROUP BY a.account_id, a.holder_name, a.account_type\nORDER BY open_alerts DESC, a.account_id ASC\nLIMIT 25;',
    tutorGuide: {
      conceptSummary:
        'Chained left-preserving joins with the nullable right-side resolution check placed directly inside the match predicate preserve clean accounts with zero open alerts.',
      conceptSummaryTr:
        'Zincirleme sol birleştirmede sağ tablo koşulunu eşleşme (`ON`) içine koymak açık uyarısız hesapları korur.',
      whyItMatters:
        'Placing `fa.resolution IS NULL` in `WHERE` fails because unmatched rows also have NULL `fa.resolution`—WAIT: actually here `WHERE fa.resolution IS NULL` STILL keeps unmatched rows AND open rows, whereas `fa.resolution = ...` in `WHERE` would drop! Wait—putting `fa.resolution IS NULL` in `ON` is the exact cleanest way because `COUNT(fa.alert_id)` only counts matching unresolved alerts!',
      whyItMattersTr:
        '`ON fa.resolution IS NULL` koşulu ile `COUNT(fa.alert_id)` yalnızca çözümlenmemiş açık uyarı kimliklerini sayar.',
      clauseBreakdown: [
        { clause: 'LEFT JOIN fraud_alerts fa ON fa.tx_id = t.tx_id AND fa.resolution IS NULL', role: 'Attaches only open alerts without dropping accounts.', example: 'LEFT JOIN fraud_alerts fa ON fa.tx_id = t.tx_id AND fa.resolution IS NULL' },
      ],
      clauseBreakdownTr: [
        { clause: 'LEFT JOIN fraud_alerts fa ON fa.tx_id = t.tx_id AND fa.resolution IS NULL', role: 'Hesapları silmeden yalnız açık uyarıları bağlar.', example: 'LEFT JOIN fraud_alerts fa ON fa.tx_id = t.tx_id AND fa.resolution IS NULL' },
      ],
      commonPitfalls: [
        'Using `COUNT(*)` turns zero-alert accounts into `1`!',
      ],
      commonPitfallsTr: [
        '`COUNT(*)` kullanmak sıfır uyarılı hesapları `1` olarak sayar!',
      ],
    },
    hints: ['Count fa.alert_id, not *.'],
    hintsTr: ['Yıldız değil fa.alert_id sayın.'],
  },

  // ======================== UNIT 6 ========================
  {
    id: 'qc609',
    code: 'QC-609',
    number: 609,
    title: 'Above-Average Settled Debit Magnitudes',
    titleTr: 'Ortalama Üstü Kesinleşmiş Harcama İşlemleri',
    priority: 'P2',
    requesterTeam: 'Spend Surveillance',
    requesterTeamTr: 'Harcama Gözetimi',
    unitId: 'u06',
    lessonId: 'l25',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Scalar Benchmark Subquery',
    topicTr: 'Skaler Kıyas Alt Sorgusu',
    datasetId: 'fintech',
    xp: 125,
    estimatedMinutes: 5,
    businessBrief:
      'Spend Surveillance flags unusually large settled card debits whose positive magnitude strictly exceeds the platform-wide average magnitude of settled debits.',
    businessBriefTr:
      'Harcama Gözetimi ekibi, pozitif tutarı platform genelindeki tüm kesinleşmiş `debit` işlemlerinin ortalama harcama büyüklüğünden yüksek olan işlemleri listelemek istiyor.',
    prompt:
      'From transactions, return tx_id, account_id, tx_date, and debit_usd (positive magnitude of amount_usd) strictly for settled `debit` rows whose positive magnitude exceeds the overall settled debit average magnitude. Return the top 25 sorted from highest debit_usd to lowest, breaking ties by tx_id ascending.',
    promptTr:
      'transactions tablosundan yalnızca status = `settled` ve tx_type = `debit` işlemleri arasında pozitif tutarı (debit_usd) tüm kesinleşmiş debit işlemlerinin ortalama büyüklüğünden kesin olarak büyük olan ilk 25 işlemin tx_id, account_id, tx_date ve debit_usd sütunlarını debit_usd azalan, eşitlikte tx_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: tx_id, account_id, tx_date, debit_usd',
      'Benchmark average includes strictly settled debit magnitudes (excluding credits/refunds)',
      'Top 25 rows sorted descending by debit_usd, ascending by tx_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: tx_id, account_id, tx_date, debit_usd',
      'Ortalama kıyas yalnızca settled debit büyüklüklerinden hesaplanmalı',
      'debit_usd azalan, tx_id artan ilk 25 satır dönmeli',
    ],
    expectedColumns: ['tx_id', 'account_id', 'tx_date', 'debit_usd'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT tx_id, account_id, tx_date,\n       ABS(amount_usd) AS debit_usd\nFROM transactions\nWHERE status = 'settled'\n  AND tx_type = 'debit'\n  AND ABS(amount_usd) > (\n    SELECT AVG(ABS(amount_usd))\n    FROM transactions\n    WHERE status = 'settled'\n      AND tx_type = 'debit'\n  )\nORDER BY debit_usd DESC, tx_id ASC\nLIMIT 25;",
    tutorGuide: {
      conceptSummary:
        'Scoping the scalar average subquery strictly to settled debits prevents large positive credits from distorting the debit spend threshold.',
      conceptSummaryTr:
        'Skaler ortalama alt sorgusunu settled debit ile sınırlamak yüksek tutarlı mevduatların eşiği bozmasını önler.',
      whyItMatters:
        'Signed credits and negative debits mixed in a single average cancel toward zero.',
      whyItMattersTr:
        'Artı mevduatlarla eksi harcamaları tek ortalamada toplamak eşiği anlamsızlaştırır.',
      clauseBreakdown: [
        { clause: 'AND ABS(amount_usd) > (SELECT AVG(ABS(amount_usd)) ...)', role: 'Benchmarks spend magnitude against dynamic settled debit mean.', example: "SELECT AVG(ABS(amount_usd)) FROM transactions WHERE status = 'settled' AND tx_type = 'debit'" },
      ],
      clauseBreakdownTr: [
        { clause: 'AND ABS(amount_usd) > (SELECT AVG(ABS(amount_usd)) ...)', role: 'Harcama büyüklüğünü dinamik ortalamayla kıyaslar.', example: "SELECT AVG(ABS(amount_usd)) FROM transactions WHERE status = 'settled' AND tx_type = 'debit'" },
      ],
      commonPitfalls: [
        'Forgetting `ABS` inside the subquery compares positive magnitudes against negative numbers.',
      ],
      commonPitfallsTr: [
        'Alt sorguda `ABS` kullanmamak pozitif sayıyı negatif ortalamayla kıyaslar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc610',
    code: 'QC-610',
    number: 610,
    title: 'Zero-Confirmed-Fraud Clean Merchants',
    titleTr: 'Kesinleşmiş Dolandırıcılığı Olmayan Temiz Üye İşyerleri',
    priority: 'P2',
    requesterTeam: 'Merchant Trust',
    requesterTeamTr: 'İşyeri Güveni',
    unitId: 'u06',
    lessonId: 'l27',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Anti-Semi-Join Verification',
    topicTr: 'Yokluk Denetimi (Anti-Semi-Join)',
    datasetId: 'fintech',
    xp: 130,
    estimatedMinutes: 6,
    businessBrief:
      'Merchant Trust certifies counterparties in `merchants` that have zero transactions linked to a `confirmed_fraud` resolution in `fraud_alerts`.',
    businessBriefTr:
      'İşyeri Güveni ekibi, `fraud_alerts` tablosunda `confirmed_fraud` olarak kesinleşmiş hiçbir işlemi bulunmayan temiz üye işyerlerini listelemek istiyor.',
    prompt:
      'Using merchants, output merchant_id, merchant_name, mcc_category, and country for merchants that have zero linked `confirmed_fraud` records in fraud_alerts (via transactions). Sort by merchant_id ascending.',
    promptTr:
      'merchants tablosundan, transactions üzerinden fraud_alerts içinde hiçbir `confirmed_fraud` kaydı bulunmayan üye işyerlerinin merchant_id, merchant_name, mcc_category ve country sütunlarını merchant_id artan sırayla getirin.',
    acceptanceCriteria: [
      'Exact output columns: merchant_id, merchant_name, mcc_category, country',
      'Excludes any merchant with at least one confirmed_fraud alert',
      'Keeps merchants with false_positive or open alerts if zero confirmed_fraud exist',
      'Ordered ascending by merchant_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: merchant_id, merchant_name, mcc_category, country',
      'En az bir confirmed_fraud uyarısı bulunan üye işyerleri dışlanmalı',
      'Yalnız false_positive veya açık uyarısı olanlar listede kalmalı',
      'merchant_id artan sırayla dönmeli',
    ],
    expectedColumns: ['merchant_id', 'merchant_name', 'mcc_category', 'country'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT m.merchant_id, m.merchant_name, m.mcc_category, m.country\nFROM merchants m\nWHERE NOT EXISTS (\n  SELECT 1\n  FROM transactions t\n  INNER JOIN fraud_alerts fa ON fa.tx_id = t.tx_id\n  WHERE t.merchant_id = m.merchant_id\n    AND fa.resolution = 'confirmed_fraud'\n)\nORDER BY m.merchant_id ASC;",
    tutorGuide: {
      conceptSummary:
        'Negative existence tests verify absence of confirmed fraud events cleanly across multi-table relationships while tolerating benign or open alerts.',
      conceptSummaryTr:
        'Yokluk testi, birden fazla tablo üzerinden yalnızca kesinleşmiş dolandırıcılığın yokluğunu güvenli biçimde sınar.',
      whyItMatters:
        'Immune to NULL `resolution` traps that break unguarded negative set subqueries.',
      whyItMattersTr:
        'Boş `resolution` değerlerinin neden olduğu klasik alt sorgu hatalarından tamamen korunur.',
      clauseBreakdown: [
        { clause: 'WHERE NOT EXISTS (SELECT 1 ... confirmed_fraud)', role: 'Checks absence of confirmed fraud per merchant.', example: "WHERE t.merchant_id = m.merchant_id AND fa.resolution = 'confirmed_fraud'" },
      ],
      clauseBreakdownTr: [
        { clause: 'WHERE NOT EXISTS (SELECT 1 ... confirmed_fraud)', role: 'İşyeri başına confirmed_fraud yokluğunu sınar.', example: "WHERE t.merchant_id = m.merchant_id AND fa.resolution = 'confirmed_fraud'" },
      ],
      commonPitfalls: [
        'Testing `fa.resolution <> \'confirmed_fraud\'` keeps merchants who have BOTH confirmed fraud and false positives!',
      ],
      commonPitfallsTr: [
        'Eşitsizlik filtresi hem confirmed_fraud hem false_positive uyarısı olan işyerlerini kaçırır!',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 7 ========================
  {
    id: 'qc709',
    code: 'QC-709',
    number: 709,
    title: 'Multi-Branch Account Balance & Fraud Exposure',
    titleTr: 'Çok Dallı Hesap Bakiyesi ve Uyarı Maruziyeti',
    priority: 'P1',
    requesterTeam: 'Enterprise Risk',
    requesterTeamTr: 'Kurumsal Risk',
    unitId: 'u07',
    lessonId: 'l28',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Fan-Out-Free Ledger & Alert Integration',
    topicTr: 'Çoğalmasız Defter ve Uyarı Birleşimi',
    datasetId: 'fintech',
    xp: 150,
    estimatedMinutes: 7,
    businessBrief:
      'Enterprise Risk combines settled net account balance (`credit + debit + refund`) with total fraud alert count and peak risk score per account in a single scorecard without double-counting transactions across alerts.',
    businessBriefTr:
      'Kurumsal Risk ekibi, her hesap için kesinleşmiş net bakiye ile toplam dolandırıcılık uyarı sayısını ve en yüksek risk skorunu işlem bakiyelerini şişirmeden tek özet tabloda görmek istiyor.',
    prompt:
      'Stage settled ledger balances per account_id separately from alert statistics (alert_count and max_risk_score) per account_id, then return the top 25 accounts ordered by settled_balance descending and account_id ascending, outputting account_id, holder_name, settled_balance (0.0 if none, rounded to 2 decimal places), alert_count (0 if none), and max_risk_score (0 if none).',
    promptTr:
      'Hesap başına kesinleşmiş net bakiyeyi uyarı istatistiklerinden (alert_count ve max_risk_score) ayrı bloklarda özetleyin; ardından tüm hesaplar içinden settled_balance azalan, eşitlikte account_id artan ilk 25 satır için account_id, holder_name, settled_balance (yoksa 0.0, 2 ondalığa yuvarlanmış), alert_count (yoksa 0) ve max_risk_score (yoksa 0) sütunlarını döndürün.',
    acceptanceCriteria: [
      'Exact output columns: account_id, holder_name, settled_balance, alert_count, max_risk_score',
      'Settled balance sums strictly settled transactions once (never multiplied by alerts)',
      'Missing metrics default to 0 / 0.0',
      'First 25 rows ordered descending by settled_balance, ascending by account_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: account_id, holder_name, settled_balance, alert_count, max_risk_score',
      'Kesinleşmiş bakiye uyarılarla çarpılmadan tam 1 kez toplanmalı',
      'Eksik metrikler 0 / 0.0 olmalı',
      'settled_balance azalan, account_id artan ilk 25 satır dönmeli',
    ],
    expectedColumns: ['account_id', 'holder_name', 'settled_balance', 'alert_count', 'max_risk_score'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "WITH ledger_stats AS (\n  SELECT account_id,\n         ROUND(SUM(amount_usd), 2) AS settled_balance\n  FROM transactions\n  WHERE status = 'settled'\n  GROUP BY account_id\n),\nalert_stats AS (\n  SELECT t.account_id,\n         COUNT(fa.alert_id) AS alert_count,\n         MAX(fa.risk_score) AS max_risk_score\n  FROM fraud_alerts fa\n  INNER JOIN transactions t ON t.tx_id = fa.tx_id\n  GROUP BY t.account_id\n)\nSELECT a.account_id, a.holder_name,\n       COALESCE(ls.settled_balance, 0.0) AS settled_balance,\n       COALESCE(als.alert_count, 0) AS alert_count,\n       COALESCE(als.max_risk_score, 0) AS max_risk_score\nFROM accounts a\nLEFT JOIN ledger_stats ls ON ls.account_id = a.account_id\nLEFT JOIN alert_stats als ON als.account_id = a.account_id\nORDER BY settled_balance DESC, a.account_id ASC\nLIMIT 25;",
    tutorGuide: {
      conceptSummary:
        'Aggregating financial ledger sums and alert metrics independently to `account_id` before joining preserves exact ledger accounting.',
      conceptSummaryTr:
        'Defter bakiyelerini ve uyarı metriklerini birleştirmeden önce ayrı ayrı `account_id` düzeyine indirmek hesaplama doğruluğunu korur.',
      whyItMatters:
        'Prevents multi-alert transactions from distorting settled cash balances.',
      whyItMattersTr:
        'Uyarılı işlemlerin nakit bakiyesini bozmasını engeller.',
      clauseBreakdown: [
        { clause: 'WITH ledger_stats AS (...), alert_stats AS (...)', role: 'Isolates ledger and alert branches before joining accounts.', example: 'WITH ledger_stats AS (...), alert_stats AS (...)' },
      ],
      clauseBreakdownTr: [
        { clause: 'WITH ledger_stats AS (...), alert_stats AS (...)', role: 'Defter ve uyarı dallarını ayrı ayrı özetler.', example: 'WITH ledger_stats AS (...), alert_stats AS (...)' },
      ],
      commonPitfalls: [
        'Forgetting `COALESCE(..., 0)` leaves missing alerts as NULL.',
      ],
      commonPitfallsTr: [
        'Varsayılan 0 atamamak uyarısı olmayan hesaplarda NULL bırakır.',
      ],
    },
    hints: ['Isolate balance and alert aggregations.'],
    hintsTr: ['Bakiye ve uyarı özetlerini ayır.'],
  },
  {
    id: 'qc710',
    code: 'QC-710',
    number: 710,
    title: 'Zero-Filled Early August Clearing Series',
    titleTr: 'Sıfır Dolgulu Ağustos Başlangıcı Takas Serisi',
    priority: 'P2',
    requesterTeam: 'Settlement Ops',
    requesterTeamTr: 'Takas Operasyonları',
    unitId: 'u07',
    lessonId: 'l35',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Recursive Date Series',
    topicTr: 'Özyinelemeli Tarih Serisi',
    datasetId: 'fintech',
    xp: 155,
    estimatedMinutes: 8,
    businessBrief:
      'Settlement Ops generates an unbroken 12-day reconciliation ledger covering `2025-08-01` through `2025-08-12`, displaying `0` settled volume on quiet dates.',
    businessBriefTr:
      'Takas Operasyonları, `2025-08-01` ile `2025-08-12` arasındaki 12 günlük dönemde işlem olmayan günlerin `0` olarak göründüğü kesintisiz mutabakat takvimi oluşturmak istiyor.',
    prompt:
      'Generate a contiguous daily date spine from `2025-08-01` through `2025-08-12` inclusive, attach `settled` transactions on tx_date, and output day_date, settled_count (0 if none), and net_settled_usd (0.0 if none, rounded to 2 decimal places). Order chronologically by day_date ascending.',
    promptTr:
      '`2025-08-01` ile `2025-08-12` (her ikisi dahil) arasında kesintisiz günlük takvim oluşturun ve status = `settled` işlemlerini tx_date üzerinden bağlayarak day_date, settled_count (yoksa 0) ve net_settled_usd (yoksa 0.0, 2 ondalığa yuvarlanmış) sütunlarını day_date artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: day_date, settled_count, net_settled_usd',
      'Returns strictly 12 consecutive days from 2025-08-01 through 2025-08-12',
      'Only settled transactions are summed; quiet days show 0 and 0.0',
      'Ordered ascending by day_date',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: day_date, settled_count, net_settled_usd',
      '2025-08-01 ile 2025-08-12 arasını kesintisiz kapsayan tam 12 gün dönmeli',
      'Yalnız settled işlemler toplanmalı; boş günler 0 ve 0.0 olmalı',
      'day_date artan sırayla döndürülmeli',
    ],
    expectedColumns: ['day_date', 'settled_count', 'net_settled_usd'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "WITH RECURSIVE spine AS (\n  SELECT DATE('2025-08-01') AS day_date\n  UNION ALL\n  SELECT DATE(day_date, '+1 day')\n  FROM spine\n  WHERE day_date < '2025-08-12'\n)\nSELECT s.day_date,\n       COUNT(t.tx_id) AS settled_count,\n       ROUND(COALESCE(SUM(t.amount_usd), 0.0), 2) AS net_settled_usd\nFROM spine s\nLEFT JOIN transactions t\n  ON t.tx_date = s.day_date\n AND t.status = 'settled'\nGROUP BY s.day_date\nORDER BY s.day_date ASC;",
    tutorGuide: {
      conceptSummary:
        'Placing the `settled` filter inside the outer join match condition keeps empty calendar dates intact while excluding pending/declined noise.',
      conceptSummaryTr:
        'Kesinleşme filtresini dış birleştirme eşleşmesinin içine koymak boş günleri silmeden sadece onaylı işlemleri toplar.',
      whyItMatters:
        'Financial reconciliation timelines cannot omit weekends or quiet days.',
      whyItMattersTr:
        'Finansal mutabakat zaman serilerinde hafta sonları veya boş günler kaybolmamalıdır.',
      clauseBreakdown: [
        { clause: "LEFT JOIN transactions t ON t.tx_date = s.day_date AND t.status = 'settled'", role: 'Preserves calendar dates without settled activity.', example: "LEFT JOIN transactions t ON t.tx_date = s.day_date AND t.status = 'settled'" },
      ],
      clauseBreakdownTr: [
        { clause: "LEFT JOIN transactions t ON t.tx_date = s.day_date AND t.status = 'settled'", role: 'Boş günleri düşürmeden settled işlemleri bağlar.', example: "LEFT JOIN transactions t ON t.tx_date = s.day_date AND t.status = 'settled'" },
      ],
      commonPitfalls: [
        'Putting `t.status = \'settled\'` inside WHERE turns empty days invisible.',
      ],
      commonPitfallsTr: [
        'Durum filtresini WHERE içine koymak işlemsiz günleri listeden siler.',
      ],
    },
    hints: ['Filter transaction status inside join.'],
    hintsTr: ['İşlem durumunu birleştirmede süzün.'],
  },

  // ======================== UNIT 8 ========================
  {
    id: 'qc809',
    code: 'QC-809',
    number: 809,
    title: 'Account Type Share of Settled Credit Inflows',
    titleTr: 'Kesinleşmiş Girişlerin Hesap Türü Payı',
    priority: 'P1',
    requesterTeam: 'Deposits Strategy',
    requesterTeamTr: 'Mevduat Stratejisi',
    unitId: 'u08',
    lessonId: 'l29',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Unpartitioned Global Window Ratio',
    topicTr: 'Küresel Pencere Oranı',
    datasetId: 'fintech',
    xp: 165,
    estimatedMinutes: 7,
    businessBrief:
      'Deposits Strategy tracks how settled ACH `credit` inflows distribute across `Checking`, `Savings`, and `Treasury` account tiers.',
    businessBriefTr:
      'Mevduat Stratejisi ekibi, kesinleşmiş `credit` para girişlerinin `Checking`, `Savings` ve `Treasury` hesap türleri arasındaki toplam tutarını ve yüzde payını istiyor.',
    prompt:
      'Joining accounts and transactions strictly for settled `credit` inflows, output account_type, total_credits_usd (rounded to 2 decimal places), and pct_of_inflows (share of total settled credits across all account types, rounded to 2 decimal places). Sort from highest total_credits_usd to lowest.',
    promptTr:
      'accounts ve transactions tablolarını yalnızca status = `settled` ve tx_type = `credit` işlemleri için birleştirin; her account_type için total_credits_usd (2 ondalığa yuvarlanmış) ve pct_of_inflows (tüm hesap türleri toplamı içindeki yüzde payı, 2 ondalığa yuvarlanmış) sütunlarını total_credits_usd azalan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: account_type, total_credits_usd, pct_of_inflows',
      'Only settled credit transactions are summed',
      'pct_of_inflows across all account types sums to ~100.00',
      'Sorted descending by total_credits_usd',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: account_type, total_credits_usd, pct_of_inflows',
      'Yalnızca settled credit işlemleri toplanmalı',
      'pct_of_inflows toplamı ~100.00 olmalı',
      'total_credits_usd azalan sırada olmalı',
    ],
    expectedColumns: ['account_type', 'total_credits_usd', 'pct_of_inflows'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT a.account_type,\n       ROUND(SUM(t.amount_usd), 2) AS total_credits_usd,\n       ROUND(100.0 * SUM(t.amount_usd) / SUM(SUM(t.amount_usd)) OVER (), 2) AS pct_of_inflows\nFROM accounts a\nINNER JOIN transactions t ON t.account_id = a.account_id\nWHERE t.status = 'settled'\n  AND t.tx_type = 'credit'\nGROUP BY a.account_type\nORDER BY total_credits_usd DESC;",
    tutorGuide: {
      conceptSummary:
        'A nested grand-total window computes percentage contribution across account segments after grouping.',
      conceptSummaryTr:
        'Gruplama sonrası boş pencere toplamı her hesap türünün toplam mevduat içindeki payını tek geçişte verir.',
      whyItMatters:
        'Cleanly evaluates capital concentration across retail vs treasury deposits.',
      whyItMattersTr:
        'Bireysel ve kurumsal hazine mevduat yoğunluğunu hızla gösterir.',
      clauseBreakdown: [
        { clause: 'SUM(SUM(t.amount_usd)) OVER ()', role: 'Divides each tier inflow by total platform inflows.', example: '100.0 * SUM(t.amount_usd) / SUM(SUM(t.amount_usd)) OVER ()' },
      ],
      clauseBreakdownTr: [
        { clause: 'SUM(SUM(t.amount_usd)) OVER ()', role: 'Her hesap türü toplamını genel giriş toplamına böler.', example: '100.0 * SUM(t.amount_usd) / SUM(SUM(t.amount_usd)) OVER ()' },
      ],
      commonPitfalls: [
        'Forgetting `t.tx_type = \'credit\'` mixes debits and refunds into deposit totals.',
      ],
      commonPitfallsTr: [
        '`tx_type = \'credit\'` filtresini unutmak harcama ve iadeleri mevduat girişine karıştırır.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc810',
    code: 'QC-810',
    number: 810,
    title: 'Fraud Alert Severity Quartile Bucketing',
    titleTr: 'Dolandırıcılık Uyarı Şiddeti Çeyreklik Dilimleri',
    priority: 'P2',
    requesterTeam: 'Risk Analytics',
    requesterTeamTr: 'Risk Analitiği',
    unitId: 'u08',
    lessonId: 'l30',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Quantile Distribution Bucketing',
    topicTr: 'Çeyreklik Dilimleme',
    datasetId: 'fintech',
    xp: 170,
    estimatedMinutes: 7,
    businessBrief:
      'Risk Analytics splits every alert in `fraud_alerts` into 4 equal-sized severity quartiles (Quartile 1 = highest risk scores, Quartile 4 = lowest risk scores) for tiered SLA routing.',
    businessBriefTr:
      'Risk Analitiği, kademeli inceleme yönlendirmesi için `fraud_alerts` tablosundaki tüm uyarıları risk skoruna göre 4 eşit çeyrek dilime (1 = en yüksek risk, 4 = en düşük risk) bölmek istiyor.',
    prompt:
      'Assign every alert in fraud_alerts to a 4-bucket severity quartile (`risk_quartile` from 1 to 4, highest risk_score first, breaking ties by lowest alert_id first). Output the first 25 rows with alert_id, tx_id, risk_score, rule_name, and risk_quartile ordered by risk_score descending and alert_id ascending.',
    promptTr:
      'fraud_alerts tablosundaki tüm uyarıları risk_score azalan, eşitlikte alert_id artan sırada 4 eşit çeyrek dilime (1 ile 4 arası `risk_quartile`; en yüksek risk 1. dilimde) ayırın. İlk 25 satır için alert_id, tx_id, risk_score, rule_name ve risk_quartile sütunlarını risk_score azalan, alert_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: alert_id, tx_id, risk_score, rule_name, risk_quartile',
      'risk_quartile partitions sorted alerts evenly into integers 1 through 4',
      'First 25 rows ordered descending by risk_score, ascending by alert_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: alert_id, tx_id, risk_score, rule_name, risk_quartile',
      'risk_quartile uyarıları 1-4 arası 4 eşit dilime bölmeli',
      'risk_score azalan, alert_id artan ilk 25 satır dönmeli',
    ],
    expectedColumns: ['alert_id', 'tx_id', 'risk_score', 'rule_name', 'risk_quartile'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT alert_id, tx_id, risk_score, rule_name,\n       NTILE(4) OVER (ORDER BY risk_score DESC, alert_id ASC) AS risk_quartile\nFROM fraud_alerts\nORDER BY risk_score DESC, alert_id ASC\nLIMIT 25;',
    tutorGuide: {
      conceptSummary:
        'Equi-height window bucketing divides an ordered stream into N balanced cohorts dynamically regardless of score skew.',
      conceptSummaryTr:
        'Eşit boyutlu pencere dilimleme, skor dağılımı ne olursa olsun sıralanmış akışı N dengeli kademeye böler.',
      whyItMatters:
        'Balances investigator queue workloads across fixed capacity tiers.',
      whyItMattersTr:
        'İnceleme kuyruğu iş yükünü sabit sayıda dilime dengeli biçimde dağıtır.',
      clauseBreakdown: [
        { clause: 'NTILE(4) OVER (ORDER BY risk_score DESC, alert_id ASC)', role: 'Splits sorted alerts into quartiles 1..4.', example: 'NTILE(4) OVER (ORDER BY risk_score DESC, alert_id ASC) AS risk_quartile' },
      ],
      clauseBreakdownTr: [
        { clause: 'NTILE(4) OVER (ORDER BY risk_score DESC, alert_id ASC)', role: 'Sıralı uyarıları 1-4 çeyreklerine ayırır.', example: 'NTILE(4) OVER (ORDER BY risk_score DESC, alert_id ASC) AS risk_quartile' },
      ],
      commonPitfalls: [
        'Sorting ascending puts lowest-risk alerts into Quartile 1.',
      ],
      commonPitfallsTr: [
        'Artan sıralamak en düşük riskli uyarıları 1. çeyreğe yerleştirir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 9 ========================
  {
    id: 'qc909',
    code: 'QC-909',
    number: 909,
    title: 'Per-Account Cumulative Running Ledger Balance',
    titleTr: 'Hesap Bazlı Kümülatif Çalışan Defter Bakiyesi',
    priority: 'P1',
    requesterTeam: 'Core Banking',
    requesterTeamTr: 'Çekirdek Bankacılık',
    unitId: 'u09',
    lessonId: 'l32',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Partitioned Cumulative Balance Frame',
    topicTr: 'Bölümlenmiş Kümülatif Bakiye Çerçevesi',
    datasetId: 'fintech',
    xp: 180,
    estimatedMinutes: 8,
    businessBrief:
      'Core Banking generates customer account statements displaying the exact running balance after every settled transaction without merging same-day postings.',
    businessBriefTr:
      'Çekirdek Bankacılık, müşteri hesap ekstrelerinde her kesinleşmiş (`settled`) işlem sonrasında aynı günkü hareketlerde dahi adım adım güncellenen net bakiyeyi göstermek istiyor.',
    prompt:
      'For settled transactions only, calculate running_balance (cumulative sum of signed amount_usd per account_id ordered chronologically by tx_date ascending and tx_id ascending up to the current row, rounded to 2 decimal places). Return the first 30 rows ordered by account_id ascending, tx_date ascending, and tx_id ascending with columns account_id, tx_id, tx_date, amount_usd, and running_balance.',
    promptTr:
      'Yalnızca status = `settled` işlemler için her account_id içinde tx_date artan ve tx_id artan sırada baştan mevcut satıra kadar biriken işaretli amount_usd toplamını (running_balance, 2 ondalığa yuvarlanmış) hesaplayın. account_id, tx_date, tx_id artan sırada ilk 30 satır için account_id, tx_id, tx_date, amount_usd ve running_balance sütunlarını döndürün.',
    acceptanceCriteria: [
      'Exact output columns: account_id, tx_id, tx_date, amount_usd, running_balance',
      'Excludes pending and declined transactions',
      'Balance resets cleanly per account_id and updates row-by-row on identical dates',
      'First 30 rows ordered ascending by account_id, tx_date, tx_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: account_id, tx_id, tx_date, amount_usd, running_balance',
      'pending ve declined işlemler hariç tutulmalı',
      'Bakiye her account_id için sıfırlanmalı ve aynı tarihte dahi satır satır güncellenmeli',
      'account_id, tx_date, tx_id artan sırada ilk 30 satır dönmeli',
    ],
    expectedColumns: ['account_id', 'tx_id', 'tx_date', 'amount_usd', 'running_balance'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT account_id, tx_id, tx_date, amount_usd,\n       ROUND(SUM(amount_usd) OVER (\n         PARTITION BY account_id\n         ORDER BY tx_date ASC, tx_id ASC\n         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n       ), 2) AS running_balance\nFROM transactions\nWHERE status = 'settled'\nORDER BY account_id ASC, tx_date ASC, tx_id ASC\nLIMIT 30;",
    tutorGuide: {
      conceptSummary:
        'Partitioning by `account_id` with an explicit physical frame builds deterministic running ledger balances on every posting.',
      conceptSummaryTr:
        'Hesaba göre bölümleme ve fiziksel satır çerçevesi her işlemde kesin ekstre bakiyesi üretir.',
      whyItMatters:
        'Pending and declined transactions must never alter settled statement balances.',
      whyItMattersTr:
        'Bekleyen veya reddedilen işlemler kesinleşmiş hesap ekstresini etkilememelidir.',
      clauseBreakdown: [
        { clause: 'PARTITION BY account_id ORDER BY tx_date, tx_id ROWS BETWEEN ...', role: 'Tracks exact per-account running ledger balance.', example: 'SUM(amount_usd) OVER (PARTITION BY account_id ORDER BY tx_date ASC, tx_id ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)' },
      ],
      clauseBreakdownTr: [
        { clause: 'PARTITION BY account_id ORDER BY tx_date, tx_id ROWS BETWEEN ...', role: 'Hesap bazlı adım adım bakiyeyi izler.', example: 'SUM(amount_usd) OVER (PARTITION BY account_id ORDER BY tx_date ASC, tx_id ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)' },
      ],
      commonPitfalls: [
        'Omitting `ROWS BETWEEN` merges multiple same-day transactions into one shared balance.',
      ],
      commonPitfallsTr: [
        'Fiziksel satır çerçevesini atlamak aynı günkü birden fazla işleme aynı bakiyeyi yazar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc910',
    code: 'QC-910',
    number: 910,
    title: 'Inter-Transaction Elapsed Days Per Account',
    titleTr: 'Hesap Bazlı İşlemler Arası Geçen Gün',
    priority: 'P2',
    requesterTeam: 'Velocity Risk',
    requesterTeamTr: 'Hız Riski Ekibi',
    unitId: 'u09',
    lessonId: 'l31',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Sequential Date Gap Analysis',
    topicTr: 'Ardışık Tarih Boşluğu Analizi',
    datasetId: 'fintech',
    xp: 175,
    estimatedMinutes: 8,
    businessBrief:
      'Velocity Risk measures how many days elapsed since an account’s immediately preceding settled transaction to spot bursty activity.',
    businessBriefTr:
      'Hız Riski ekibi, ani işlem patlamalarını yakalamak için aynı hesabın bir önceki kesinleşmiş (`settled`) işleminden bu yana kaç gün geçtiğini ölçmek istiyor.',
    prompt:
      'Considering settled transactions only, compute prev_tx_date and days_since_prev (whole integer days elapsed between prev_tx_date and tx_date; missing on each account’s first transaction) per account_id ordered by tx_date ascending and tx_id ascending. Return the first 30 rows sorted by account_id ascending, tx_date ascending, and tx_id ascending with columns account_id, tx_id, tx_date, prev_tx_date, and days_since_prev.',
    promptTr:
      'Yalnızca status = `settled` işlemler için her account_id içinde tx_date artan ve tx_id artan sırada prev_tx_date ve days_since_prev (prev_tx_date ile tx_date arasındaki tam gün farkı; her hesabın ilk işleminde boş) sütunlarını hesaplayın. account_id, tx_date, tx_id artan sırada ilk 30 satır için account_id, tx_id, tx_date, prev_tx_date ve days_since_prev sütunlarını döndürün.',
    acceptanceCriteria: [
      'Exact output columns: account_id, tx_id, tx_date, prev_tx_date, days_since_prev',
      'Each account’s earliest settled transaction leaves prev_tx_date and days_since_prev missing',
      'days_since_prev equals integer day difference between consecutive posting dates',
      'First 30 rows ordered ascending by account_id, tx_date, tx_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: account_id, tx_id, tx_date, prev_tx_date, days_since_prev',
      'Her hesabın ilk settled işleminde prev_tx_date ve days_since_prev boş olmalı',
      'days_since_prev ardışık iki tarih arasındaki tam gün farkı olmalı',
      'account_id, tx_date, tx_id artan ilk 30 satır dönmeli',
    ],
    expectedColumns: ['account_id', 'tx_id', 'tx_date', 'prev_tx_date', 'days_since_prev'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "WITH ordered_tx AS (\n  SELECT account_id, tx_id, tx_date,\n         LAG(tx_date) OVER (PARTITION BY account_id ORDER BY tx_date ASC, tx_id ASC) AS prev_tx_date\n  FROM transactions\n  WHERE status = 'settled'\n)\nSELECT account_id, tx_id, tx_date, prev_tx_date,\n       CAST(JULIANDAY(tx_date) - JULIANDAY(prev_tx_date) AS INTEGER) AS days_since_prev\nFROM ordered_tx\nORDER BY account_id ASC, tx_date ASC, tx_id ASC\nLIMIT 30;",
    tutorGuide: {
      conceptSummary:
        'Staging the prior posting date in a CTE lets you compute clean elapsed day deltas via Julian day subtraction.',
      conceptSummaryTr:
        'Önceki işlem tarihini bir CTE içinde almak ardışık gün farkını Julian gün çıkarmasıyla temizce hesaplamanızı sağlar.',
      whyItMatters:
        'Detects multi-transaction rapid-fire bursts (`0` days elapsed) without self-joins.',
      whyItMattersTr:
        'Aynı gün içindeki çoklu işlem patlamalarını (`0` gün) öz-birleştirme olmadan yakalar.',
      clauseBreakdown: [
        { clause: 'CAST(JULIANDAY(tx_date) - JULIANDAY(prev_tx_date) AS INTEGER)', role: 'Computes exact day difference between ISO dates.', example: 'CAST(JULIANDAY(tx_date) - JULIANDAY(prev_tx_date) AS INTEGER)' },
      ],
      clauseBreakdownTr: [
        { clause: 'CAST(JULIANDAY(tx_date) - JULIANDAY(prev_tx_date) AS INTEGER)', role: 'İki ISO tarih arasındaki tam gün farkını verir.', example: 'CAST(JULIANDAY(tx_date) - JULIANDAY(prev_tx_date) AS INTEGER)' },
      ],
      commonPitfalls: [
        'Subtracting ISO date strings directly with `-` subtracts only the leading year numbers!',
      ],
      commonPitfallsTr: [
        'Tarih metinlerini doğrudan `-` ile çıkarmak yalnızca başlangıçtaki yıl sayılarını çıkarır!',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 10 ========================
  {
    id: 'qc1009',
    code: 'QC-1009',
    number: 1009,
    title: 'Covering Index Statement Query Plan Verification',
    titleTr: 'Kapsayıcı İndeks Ekstre Plan Doğrulaması',
    priority: 'P1',
    requesterTeam: 'Banking DBA',
    requesterTeamTr: 'Bankacılık Veritabanı',
    unitId: 'u10',
    lessonId: 'l33',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Covering B-Tree Index Verification',
    topicTr: 'Kapsayıcı B-Tree İndeks Doğrulaması',
    datasetId: 'fintech',
    xp: 190,
    estimatedMinutes: 7,
    businessBrief:
      'Account balance lookups filter `transactions` by `account_id` and `status` while reading only `amount_usd`. Build a covering index containing all three columns so the engine serves queries without touching main table rows.',
    businessBriefTr:
      'Hesap bakiye sorguları `transactions` tablosunu `account_id` ve `status` üzerinden süzüp yalnızca `amount_usd` okuyor. Ana tabloya hiç dokunmadan indeks üzerinden yanıt veren kapsayıcı indeksi oluşturup fiziksel planı doğrulayın.',
    prompt:
      'Create a covering index named `idx_tx_acct_status_amt` on `transactions(account_id, status, amount_usd)`, then output the SQLite query execution plan diagnostics for retrieving amount_usd from transactions where account_id = 1 and status = `settled`.',
    promptTr:
      '`transactions(account_id, status, amount_usd)` üzerinde `idx_tx_acct_status_amt` adlı kapsayıcı indeksi oluşturun ve account_id = 1 ile status = `settled` koşulunda yalnız amount_usd okuyan sorgunun fiziksel yürütme planını döndürün.',
    acceptanceCriteria: [
      'Creates covering index strictly named idx_tx_acct_status_amt on transactions(account_id, status, amount_usd)',
      'Query plan shows SEARCH transactions USING COVERING INDEX idx_tx_acct_status_amt',
    ],
    acceptanceCriteriaTr: [
      'transactions(account_id, status, amount_usd) üzerinde idx_tx_acct_status_amt indeksi kurulmalı',
      'Planda SEARCH transactions USING COVERING INDEX idx_tx_acct_status_amt görünmeli',
    ],
    expectedColumns: ['id', 'parent', 'notused', 'detail'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "CREATE INDEX idx_tx_acct_status_amt ON transactions(account_id, status, amount_usd);\nEXPLAIN QUERY PLAN\nSELECT amount_usd\nFROM transactions\nWHERE account_id = 1\n  AND status = 'settled';",
    tutorGuide: {
      conceptSummary:
        'Appending projected payload columns (`amount_usd`) after equality filter keys (`account_id, status`) yields an index-only covering scan.',
      conceptSummaryTr:
        'Eşitlik anahtarlarının sonuna sorgulanan sütunu (`amount_usd`) eklemek ana tabloya uğramadan kapsayıcı indeks taraması sağlar.',
      whyItMatters:
        'Eliminates random heap lookups on high-frequency balance reads.',
      whyItMattersTr:
        'Sık tekrarlanan bakiye okumalarında ana tablo erişimini sıfırlar.',
      clauseBreakdown: [
        { clause: 'CREATE INDEX idx_tx_acct_status_amt ON transactions(account_id, status, amount_usd)', role: 'Builds index-only covering B-Tree.', example: 'CREATE INDEX idx_tx_acct_status_amt ON transactions(account_id, status, amount_usd);' },
      ],
      clauseBreakdownTr: [
        { clause: 'CREATE INDEX idx_tx_acct_status_amt ON transactions(account_id, status, amount_usd)', role: 'Yalnız-indeks kapsayıcı B-Tree oluşturur.', example: 'CREATE INDEX idx_tx_acct_status_amt ON transactions(account_id, status, amount_usd);' },
      ],
      commonPitfalls: [
        'Selecting extra unindexed columns (such as `tx_date`) falls back from COVERING INDEX to regular INDEX.',
      ],
      commonPitfallsTr: [
        'İndeks dışındaki sütunları okumak kapsayıcı taramayı normal indeks aramasına düşürür.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc1010',
    code: 'QC-1010',
    number: 1010,
    title: 'Quarantined Ledger Hold Staging & Cleanup',
    titleTr: 'Karantina Hesap Blokesi Geçici Tablosu ve Temizliği',
    priority: 'P1',
    requesterTeam: 'Fraud Engineering',
    requesterTeamTr: 'Dolandırıcılık Mühendisliği',
    unitId: 'u10',
    lessonId: 'l34',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Check Constraints & Scoped Cleanup',
    topicTr: 'Kontrol Kısıtları ve Kapsamlı Temizlik',
    datasetId: 'fintech',
    xp: 190,
    estimatedMinutes: 8,
    businessBrief:
      'Fraud Engineering stages temporary compliance holds in a constrained scratchpad table ensuring zero-dollar holds are impossible and cleared holds get purged cleanly.',
    businessBriefTr:
      'Dolandırıcılık Mühendisliği, sıfır tutarlı bloke kaydını engelleyen kısıtlı geçici bir tabloda uyumluluk blokelerini yönetip çözülen kayıtları temizliyor.',
    prompt:
      'Create a temporary table `tx_hold_queue` with `tx_id` (integer primary key), `hold_usd` (real strictly > 0), and `state` (`OPEN` or `CLEARED`). Insert (5006, 2500.0, `OPEN`), (5009, 3100.0, `OPEN`), and (5011, 4800.0, `CLEARED`). Next, remove only `CLEARED` rows from `tx_hold_queue` and output remaining rows ordered by tx_id ascending.',
    promptTr:
      '`tx_id` (tam sayı birincil anahtar), `hold_usd` (> 0 gerçek sayı) ve `state` (`OPEN` veya `CLEARED`) sütunlarına sahip geçici `tx_hold_queue` tablosunu oluşturun. (5006, 2500.0, `OPEN`), (5009, 3100.0, `OPEN`) ve (5011, 4800.0, `CLEARED`) satırlarını ekleyin. Ardından yalnızca `CLEARED` satırlarını silip kalanları tx_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: tx_id, hold_usd, state',
      'Schema enforces positive hold_usd (> 0) and valid state domain constraints',
      'Returns strictly 2 OPEN rows (5006, 5009) ordered ascending by tx_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: tx_id, hold_usd, state',
      'Şema pozitif hold_usd ve geçerli state domain kısıtlarını tanımlamalı',
      'Yalnızca 2 OPEN satırı (5006, 5009) tx_id artan sırayla dönmeli',
    ],
    expectedColumns: ['tx_id', 'hold_usd', 'state'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "DROP TABLE IF EXISTS tx_hold_queue;\nCREATE TEMP TABLE tx_hold_queue (\n  tx_id INTEGER PRIMARY KEY,\n  hold_usd REAL NOT NULL CHECK (hold_usd > 0),\n  state TEXT NOT NULL CHECK (state IN ('OPEN', 'CLEARED'))\n);\nINSERT INTO tx_hold_queue VALUES\n  (5006, 2500.0, 'OPEN'),\n  (5009, 3100.0, 'OPEN'),\n  (5011, 4800.0, 'CLEARED');\nDELETE FROM tx_hold_queue WHERE state = 'CLEARED';\nSELECT tx_id, hold_usd, state\nFROM tx_hold_queue\nORDER BY tx_id ASC;",
    tutorGuide: {
      conceptSummary:
        'Database-level domain constraints reject malformed hold magnitudes and invalid state labels at insert time before scoped cleanup runs.',
      conceptSummaryTr:
        'Veritabanı düzeyindeki kontrol kısıtları geçersiz tutar ve durumları ekleme anında reddeder.',
      whyItMatters:
        'Protects financial staging tables from corrupt state transitions.',
      whyItMattersTr:
        'Finansal geçici tabloları hatalı durum geçişlerinden korur.',
      clauseBreakdown: [
        { clause: "CHECK (hold_usd > 0) ... CHECK (state IN ('OPEN', 'CLEARED'))", role: 'Enforces ledger hold invariants.', example: "hold_usd REAL NOT NULL CHECK (hold_usd > 0)" },
      ],
      clauseBreakdownTr: [
        { clause: "CHECK (hold_usd > 0) ... CHECK (state IN ('OPEN', 'CLEARED'))", role: 'Bloke tutarı ve durum kurallarını korur.', example: "hold_usd REAL NOT NULL CHECK (hold_usd > 0)" },
      ],
      commonPitfalls: [
        'Forgetting `WHERE state = \'CLEARED\'` on deletion wipes open holds as well!',
      ],
      commonPitfallsTr: [
        'Silme işleminde `WHERE` koşulunu unutmak açık blokeleri de siler!',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  // ======================== EXPANSION TICKETS ========================
  {
    id: 'qc115',
    code: 'QC-115',
    number: 115,
    title: 'High-Limit Frozen Card Audit Queue',
    titleTr: 'Yüksek Limitli Dondurulmuş Kart Denetim Listesi',
    priority: 'P2',
    requesterTeam: 'Card Operations',
    requesterTeamTr: 'Kart Operasyonları',
    unitId: 'u01',
    lessonId: 'l05',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Filtered Top-Limit Projection',
    topicTr: 'Filtreli En Yüksek Limit Listeleme',
    datasetId: 'fintech',
    xp: 65,
    estimatedMinutes: 3,
    businessBrief:
      'Card Operations reviews frozen payment cards carrying large monthly spend caps to accelerate security re-issuance checks.',
    businessBriefTr:
      'Kart Operasyonları ekibi, güvenlik incelemelerini hızlandırmak amacıyla yüksek aylık harcama limitine sahip dondurulmuş kartları sıralar.',
    prompt:
      'From cards, retrieve the 20 frozen cards (is_frozen = 1) with the highest monthly_limit_usd, returning card_id, account_id, card_network, card_tier, and monthly_limit_usd sorted descending by monthly_limit_usd, breaking ties by lowest card_id first.',
    promptTr:
      'cards tablosundan dondurulmuş durumdaki (is_frozen = 1) en yüksek monthly_limit_usd limitine sahip ilk 20 kartı; card_id, account_id, card_network, card_tier ve monthly_limit_usd sütunlarıyla monthly_limit_usd azalan, eşitlikte en küçük card_id önce gelecek şekilde döndürün.',
    acceptanceCriteria: [
      'Exact output columns: card_id, account_id, card_network, card_tier, monthly_limit_usd',
      'Only frozen cards (is_frozen = 1) are returned',
      'First 20 rows ordered descending by monthly_limit_usd, ascending by card_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: card_id, account_id, card_network, card_tier, monthly_limit_usd',
      'Yalnızca dondurulmuş kartlar (is_frozen = 1) dönmeli',
      'monthly_limit_usd azalan, card_id artan ilk 20 satır dönmeli',
    ],
    expectedColumns: ['card_id', 'account_id', 'card_network', 'card_tier', 'monthly_limit_usd'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT card_id, account_id, card_network, card_tier, monthly_limit_usd\nFROM cards\nWHERE is_frozen = 1\nORDER BY monthly_limit_usd DESC, card_id ASC\nLIMIT 20;',
    tutorGuide: {
      conceptSummary:
        'Combining an active/frozen flag filter with descending limit sorting surfaces highest-risk frozen instruments first.',
      conceptSummaryTr:
        'Kart durum filtresini azalan limit sıralamasıyla birleştirmek en yüksek riskli dondurulmuş kartları öne alır.',
      whyItMatters:
        'Deterministic tie-breaking on card_id ensures reproducible audit slices across corporate tiers.',
      whyItMattersTr:
        'card_id üzerindeki deterministik sıralama kurumsal limit eşitliklerinde tutarlı sonuç üretir.',
      clauseBreakdown: [
        { clause: 'WHERE is_frozen = 1 ORDER BY monthly_limit_usd DESC, card_id ASC LIMIT 20', role: 'Filters frozen cards and prioritizes largest caps.', example: 'WHERE is_frozen = 1 ORDER BY monthly_limit_usd DESC, card_id ASC LIMIT 20' },
      ],
      clauseBreakdownTr: [
        { clause: 'WHERE is_frozen = 1 ORDER BY monthly_limit_usd DESC, card_id ASC LIMIT 20', role: 'Dondurulmuş kartları filtreleyip en yüksek limitli 20 tanesini seçer.', example: 'WHERE is_frozen = 1 ORDER BY monthly_limit_usd DESC, card_id ASC LIMIT 20' },
      ],
      commonPitfalls: [
        'Forgetting `is_frozen = 1` mixes active Corporate cards into the security freeze queue.',
      ],
      commonPitfallsTr: [
        '`is_frozen = 1` filtresini unutmak aktif kurumsal kartları inceleme listesine karıştırır.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc315',
    code: 'QC-315',
    number: 315,
    title: 'Normalized Chargeback Outcome & Cents Feed',
    titleTr: 'Standartlaştırılmış İtiraz Sonucu ve Sent Dönüşümü',
    priority: 'P2',
    requesterTeam: 'Dispute Ops',
    requesterTeamTr: 'İtiraz Operasyonları',
    unitId: 'u03',
    lessonId: 'l12',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Null Substitution & Integer Cents Casting',
    topicTr: 'Boş Değer İkamesi ve Tam Sayı Sent Dönüşümü',
    datasetId: 'fintech',
    xp: 90,
    estimatedMinutes: 4,
    businessBrief:
      'Settlement gateways ingest chargeback exposure strictly in integer cents alongside a default `unassigned` outcome tag for newly filed disputes.',
    businessBriefTr:
      'Ödeme takas sistemleri itiraz tutarlarını tam sayı sent cinsinden alır ve henüz sonuçlanmamış yeni dosyalar için `unassigned` etiketi bekler.',
    prompt:
      'From chargebacks, return the top 25 disputes sorted descending by disputed_usd and ascending by chargeback_id, outputting chargeback_id, reason_code, disputed_usd (rounded to 2 decimals), outcome_label (outcome when present, or `unassigned` when missing), and disputed_cents (disputed_usd multiplied by 100 rounded to 0 decimals as an integer).',
    promptTr:
      'chargebacks tablosundan disputed_usd azalan ve chargeback_id artan sıradaki ilk 25 itiraz için chargeback_id, reason_code, disputed_usd (2 ondalığa yuvarlı), outcome_label (outcome doluysa kendisi, boşsa `unassigned`) ve disputed_cents (disputed_usd tutarının 100 ile çarpılıp 0 ondalığa yuvarlanmış tam sayı değeri) sütunlarını döndürün.',
    acceptanceCriteria: [
      'Exact output columns: chargeback_id, reason_code, disputed_usd, outcome_label, disputed_cents',
      'Missing outcomes output `unassigned`',
      'disputed_cents is an integer representation of USD * 100',
      'First 25 rows ordered descending by disputed_usd, ascending by chargeback_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: chargeback_id, reason_code, disputed_usd, outcome_label, disputed_cents',
      'Boş outcome değerleri `unassigned` olarak dönmeli',
      'disputed_cents değeri USD * 100 tam sayısı olmalı',
      'disputed_usd azalan, chargeback_id artan ilk 25 satır dönmeli',
    ],
    expectedColumns: ['chargeback_id', 'reason_code', 'disputed_usd', 'outcome_label', 'disputed_cents'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT chargeback_id, reason_code,\n       ROUND(disputed_usd, 2) AS disputed_usd,\n       COALESCE(outcome, 'unassigned') AS outcome_label,\n       CAST(ROUND(disputed_usd * 100, 0) AS INTEGER) AS disputed_cents\nFROM chargebacks\nORDER BY disputed_usd DESC, chargeback_id ASC\nLIMIT 25;",
    tutorGuide: {
      conceptSummary:
        'Combining rounded floating-point multiplication with explicit integer casting prevents IEEE-754 cent drift.',
      conceptSummaryTr:
        'Ondalık çarpımı önce yuvarlayıp ardından tam sayıya çevirmek kayan noktalı sent sapmalarını önler.',
      whyItMatters:
        'Payment networks reject floating-point amounts and require whole-cent integer ledgers.',
      whyItMattersTr:
        'Ödeme ağları kayan noktalı tutarları kabul etmez, tam sayı sent cinsinden veri ister.',
      clauseBreakdown: [
        { clause: 'CAST(ROUND(disputed_usd * 100, 0) AS INTEGER)', role: 'Converts rounded dollars to whole cents safely.', example: 'CAST(ROUND(disputed_usd * 100, 0) AS INTEGER) AS disputed_cents' },
      ],
      clauseBreakdownTr: [
        { clause: 'CAST(ROUND(disputed_usd * 100, 0) AS INTEGER)', role: 'Yuvarlanmış dolar tutarını güvenle tam sayı sente çevirir.', example: 'CAST(ROUND(disputed_usd * 100, 0) AS INTEGER) AS disputed_cents' },
      ],
      commonPitfalls: [
        'Casting directly without rounding first can truncate `.999999` values down by 1 cent.',
      ],
      commonPitfallsTr: [
        'Önce yuvarlamadan tam sayıya çevirmek `.999999` değerlerini 1 sent eksik kesebilir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc515',
    code: 'QC-515',
    number: 515,
    title: 'Treasury Account Card Exposure & Freeze Summary',
    titleTr: 'Hazine Hesapları Kart Dağılımı ve Dondurma Özeti',
    priority: 'P1',
    requesterTeam: 'Card Issuing Risk',
    requesterTeamTr: 'Kart İhraç Riski',
    unitId: 'u05',
    lessonId: 'l20',
    tier: 3,
    rank: 'normal',
    tierLabel: 'Multi-Table Joins',
    topic: 'Preserving Treasury Accounts With Card Rollups',
    topicTr: 'Hazine Hesaplarını Koruyarak Kart Özeti Çıkarma',
    datasetId: 'fintech',
    xp: 125,
    estimatedMinutes: 6,
    businessBrief:
      'Card Issuing Risk verifies every Treasury-tier corporate account’s issued cards, frozen count, and peak card limit—retaining Treasury accounts even if zero cards are issued.',
    businessBriefTr:
      'Kart İhraç Riski, her Hazine (Treasury) hesabına bağlı toplam kart sayısını, dondurulmuş kart adedini ve en yüksek kart limitini kartı hiç olmayan hesapları da koruyarak inceler.',
    prompt:
      'Preserve every `Treasury` account (account_type = `Treasury`) in accounts and connect any linked cards to output the first 25 accounts sorted by account_id ascending: account_id, holder_name, total_cards (0 if none), frozen_cards (count with is_frozen = 1, 0 if none), and max_limit_usd (highest monthly_limit_usd, 0.0 if none).',
    promptTr:
      'accounts tablosundaki tüm `Treasury` (account_type = `Treasury`) hesaplarını koruyarak cards tablosuyla bağlayın ve account_id artan sıradaki ilk 25 hesap için account_id, holder_name, total_cards (yoksa 0), frozen_cards (is_frozen = 1 kart sayısı, yoksa 0) ve max_limit_usd (en yüksek monthly_limit_usd, yoksa 0.0) sütunlarını döndürün.',
    acceptanceCriteria: [
      'Exact output columns: account_id, holder_name, total_cards, frozen_cards, max_limit_usd',
      'Strictly includes Treasury accounts while preserving accounts without cards',
      'Defaults missing card metrics to 0 or 0.0',
      'First 25 rows ordered ascending by account_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: account_id, holder_name, total_cards, frozen_cards, max_limit_usd',
      'Yalnızca Treasury hesapları alınmalı ve kartı olmayan hesaplar da korunmalı',
      'Eksik kart metrikleri 0 veya 0.0 olmalı',
      'account_id artan ilk 25 satır dönmeli',
    ],
    expectedColumns: ['account_id', 'holder_name', 'total_cards', 'frozen_cards', 'max_limit_usd'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT a.account_id, a.holder_name,\n       COUNT(c.card_id) AS total_cards,\n       COALESCE(SUM(CASE WHEN c.is_frozen = 1 THEN 1 ELSE 0 END), 0) AS frozen_cards,\n       COALESCE(MAX(c.monthly_limit_usd), 0.0) AS max_limit_usd\nFROM accounts a\nLEFT JOIN cards c ON c.account_id = a.account_id\nWHERE a.account_type = 'Treasury'\nGROUP BY a.account_id, a.holder_name\nORDER BY a.account_id ASC\nLIMIT 25;",
    tutorGuide: {
      conceptSummary:
        'Preserving parent accounts with an outer join plus parent-table type filtering guarantees complete Treasury visibility.',
      conceptSummaryTr:
        'Üst tabloyu dış birleştirmeyle koruyup hesap türünü üst tablo üzerinde filtrelemek tüm Hazine hesaplarını görünür kılar.',
      whyItMatters:
        'Conditional aggregation sums frozen cards without sacrificing total issued card counts.',
      whyItMattersTr:
        'Koşullu toplama toplam kart sayısını bozmadan dondurulmuş kartları sayar.',
      clauseBreakdown: [
        { clause: "LEFT JOIN cards c ... WHERE a.account_type = 'Treasury'", role: 'Keeps all Treasury accounts with or without cards.', example: "LEFT JOIN cards c ON c.account_id = a.account_id WHERE a.account_type = 'Treasury'" },
      ],
      clauseBreakdownTr: [
        { clause: "LEFT JOIN cards c ... WHERE a.account_type = 'Treasury'", role: 'Kartı olsun ya da olmasın tüm Treasury hesaplarını korur.', example: "LEFT JOIN cards c ON c.account_id = a.account_id WHERE a.account_type = 'Treasury'" },
      ],
      commonPitfalls: [
        'Filtering `c.is_frozen = 1` in WHERE converts the outer join into an inner join and drops accounts with 0 frozen cards.',
      ],
      commonPitfallsTr: [
        '`c.is_frozen = 1` koşulunu WHERE içine koymak dondurulmuş kartı olmayan hesapları eler.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc815',
    code: 'QC-815',
    number: 815,
    title: 'Chargeback Dollar Share by Merchant Category',
    titleTr: 'Üye İş Yeri Kategorisine Göre İtiraz Dolar Payı',
    priority: 'P1',
    requesterTeam: 'Merchant Risk',
    requesterTeamTr: 'Üye İş Yeri Riski',
    unitId: 'u08',
    lessonId: 'l29',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Multi-Hop Window Share Breakdown',
    topicTr: 'Çok Adımlı Pencere Pay Dağılımı',
    datasetId: 'fintech',
    xp: 175,
    estimatedMinutes: 8,
    businessBrief:
      'Merchant Risk ranks MCC verticals by total disputed dollar volume alongside each category’s exact percentage share of total chargeback exposure.',
    businessBriefTr:
      'Üye İş Yeri Riski ekibi, her ticari kategoriye (`mcc_category`) düşen itiraz tutarını ve toplam itiraz yükü içindeki yüzde payını hesaplar.',
    prompt:
      'Connect chargebacks, transactions, and merchants, then compute per mcc_category: mcc_category, dispute_count, total_disputed_usd (sum of disputed_usd rounded to 2 decimals), and pct_of_disputed_usd (percentage share of overall merchant chargeback dollars rounded to 2 decimals). Sort descending by total_disputed_usd, then ascending by mcc_category.',
    promptTr:
      'chargebacks, transactions ve merchants tablolarını birleştirerek her mcc_category için dispute_count, total_disputed_usd (disputed_usd toplamı 2 ondalığa yuvarlı) ve pct_of_disputed_usd (genel itiraz dolar toplamındaki yüzde payı, 2 ondalığa yuvarlı) sütunlarını total_disputed_usd azalan, eşitlikte mcc_category artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: mcc_category, dispute_count, total_disputed_usd, pct_of_disputed_usd',
      'pct_of_disputed_usd sums across all categories to ~100.00',
      'Ordered descending by total_disputed_usd, ascending by mcc_category',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: mcc_category, dispute_count, total_disputed_usd, pct_of_disputed_usd',
      'Tüm kategorilerin pct_of_disputed_usd toplamı ~100.00 olmalı',
      'total_disputed_usd azalan, mcc_category artan sırada dönmeli',
    ],
    expectedColumns: ['mcc_category', 'dispute_count', 'total_disputed_usd', 'pct_of_disputed_usd'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT m.mcc_category,\n       COUNT(*) AS dispute_count,\n       ROUND(SUM(cb.disputed_usd), 2) AS total_disputed_usd,\n       ROUND(100.0 * SUM(cb.disputed_usd) / SUM(SUM(cb.disputed_usd)) OVER (), 2) AS pct_of_disputed_usd\nFROM chargebacks cb\nINNER JOIN transactions t ON t.tx_id = cb.tx_id\nINNER JOIN merchants m ON m.merchant_id = t.merchant_id\nGROUP BY m.mcc_category\nORDER BY total_disputed_usd DESC, m.mcc_category ASC;',
    tutorGuide: {
      conceptSummary:
        'An empty grand-total window over category sums derives concentration percentages without extra subqueries.',
      conceptSummaryTr:
        'Kategori toplamları üzerinden boş genel toplam penceresi almak ek alt sorgu yazmadan yoğunlaşma yüzdelerini verir.',
      whyItMatters:
        'High-chargeback MCC verticals expose card-scheme compliance breach thresholds early.',
      whyItMattersTr:
        'Yüksek itiraz oranlı kategoriler kart şeması uyum sınırlarını erkenden gösterir.',
      clauseBreakdown: [
        { clause: 'SUM(SUM(cb.disputed_usd)) OVER ()', role: 'Sums all category totals into one global denominator.', example: '100.0 * SUM(cb.disputed_usd) / SUM(SUM(cb.disputed_usd)) OVER ()' },
      ],
      clauseBreakdownTr: [
        { clause: 'SUM(SUM(cb.disputed_usd)) OVER ()', role: 'Tüm kategori toplamlarını tek küresel paydada toplar.', example: '100.0 * SUM(cb.disputed_usd) / SUM(SUM(cb.disputed_usd)) OVER ()' },
      ],
      commonPitfalls: [
        'Forgetting `100.0 *` causes truncation if whole numbers occur.',
      ],
      commonPitfallsTr: [
        '`100.0 *` yerine tam sayı çarpanı kullanmak ondalık kesmeye yol açabilir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc915',
    code: 'QC-915',
    number: 915,
    title: 'Cumulative Per-Account Chargeback Exposure',
    titleTr: 'Hesap Bazlı Kümülatif İtiraz Tutarı',
    priority: 'P1',
    requesterTeam: 'Fraud Analytics',
    requesterTeamTr: 'Dolandırıcılık Analitiği',
    unitId: 'u09',
    lessonId: 'l32',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Account-Partitioned Running Dispute Frame',
    topicTr: 'Hesap Bölümlü Birikimli İtiraz Çerçevesi',
    datasetId: 'fintech',
    xp: 185,
    estimatedMinutes: 8,
    businessBrief:
      'Fraud Analytics monitors how disputed chargeback dollars accumulate per cardholder account across chronological dispute filing dates.',
    businessBriefTr:
      'Dolandırıcılık Analitiği, her hesap sahibinin açtığı itiraz tutarlarının dosya açılış tarihine göre kümülatif seyrini izler.',
    prompt:
      'Connect chargebacks to transactions and inspect the first 30 disputes ordered by account_id ascending, opened_date ascending, and chargeback_id ascending. Output account_id, chargeback_id, opened_date, disputed_usd, and account_cum_disputed_usd (cumulative sum of disputed_usd per account_id ordered by opened_date ascending and chargeback_id ascending, rounded to 2 decimal places).',
    promptTr:
      'chargebacks ile transactions tablolarını birleştirerek account_id artan, opened_date artan ve chargeback_id artan sıradaki ilk 30 kayıt için account_id, chargeback_id, opened_date, disputed_usd ve account_cum_disputed_usd (her account_id içinde opened_date artan ve chargeback_id artan sırada disputed_usd kümülatif toplamı, 2 ondalığa yuvarlı) sütunlarını döndürün.',
    acceptanceCriteria: [
      'Exact output columns: account_id, chargeback_id, opened_date, disputed_usd, account_cum_disputed_usd',
      'Cumulative total partitions cleanly by account_id and breaks same-day ties by chargeback_id',
      'First 30 rows ordered ascending by account_id, opened_date, chargeback_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: account_id, chargeback_id, opened_date, disputed_usd, account_cum_disputed_usd',
      'Kümülatif toplam account_id bazında sıfırlanıp aynı gün eşitliğini chargeback_id ile bozmalı',
      'account_id, opened_date, chargeback_id artan ilk 30 satır dönmeli',
    ],
    expectedColumns: ['account_id', 'chargeback_id', 'opened_date', 'disputed_usd', 'account_cum_disputed_usd'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT t.account_id, cb.chargeback_id, cb.opened_date, cb.disputed_usd,\n       ROUND(SUM(cb.disputed_usd) OVER (\n         PARTITION BY t.account_id\n         ORDER BY cb.opened_date ASC, cb.chargeback_id ASC\n         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n       ), 2) AS account_cum_disputed_usd\nFROM chargebacks cb\nINNER JOIN transactions t ON t.tx_id = cb.tx_id\nORDER BY t.account_id ASC, cb.opened_date ASC, cb.chargeback_id ASC\nLIMIT 30;',
    tutorGuide: {
      conceptSummary:
        'Partitioning running sums by parent account ID with an explicit physical frame prevents multi-dispute peers from collapsing.',
      conceptSummaryTr:
        'Kümülatif toplamı hesap kimliğine göre bölümlemek ve fiziksel çerçeve belirlemek aynı günlü itirazların karışmasını engeller.',
      whyItMatters:
        'Detects serial chargeback abuse patterns early per cardholder.',
      whyItMattersTr:
        'Kart sahibi bazında tekrarlayan itiraz suistimallerini erkenden ortaya çıkarır.',
      clauseBreakdown: [
        { clause: 'SUM(cb.disputed_usd) OVER (PARTITION BY t.account_id ORDER BY cb.opened_date ASC, cb.chargeback_id ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)', role: 'Accumulates disputed dollars per account deterministically.', example: 'SUM(cb.disputed_usd) OVER (PARTITION BY t.account_id ORDER BY cb.opened_date ASC, cb.chargeback_id ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)' },
      ],
      clauseBreakdownTr: [
        { clause: 'SUM(cb.disputed_usd) OVER (PARTITION BY t.account_id ORDER BY cb.opened_date ASC, cb.chargeback_id ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)', role: 'Hesap başına itiraz tutarlarını deterministik biriktirir.', example: 'SUM(cb.disputed_usd) OVER (PARTITION BY t.account_id ORDER BY cb.opened_date ASC, cb.chargeback_id ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)' },
      ],
      commonPitfalls: [
        'Omitting `ROWS BETWEEN` merges multiple disputes opened on the same calendar date.',
      ],
      commonPitfallsTr: [
        'Fiziksel pencere çerçevesini yazmamak aynı gün açılan itirazların toplamını birleştirir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
];
