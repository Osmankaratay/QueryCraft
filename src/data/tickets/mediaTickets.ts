import type { SqlTicket } from '../../types';

export const MEDIA_TICKETS: SqlTicket[] = [
  // ======================== UNIT 1 ========================
  {
    id: 'qc111',
    code: 'QC-111',
    number: 111,
    title: 'Audio Catalog Duration in Minutes',
    titleTr: 'Dakika Cinsinden Ses Kataloğu Süresi',
    priority: 'P3',
    requesterTeam: 'Catalog Editorial',
    requesterTeamTr: 'Katalog Editörlüğü',
    unitId: 'u01',
    lessonId: 'l02',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Float Arithmetic Projection',
    topicTr: 'Ondalıklı Aritmetik Seçimi',
    datasetId: 'media',
    xp: 60,
    estimatedMinutes: 3,
    businessBrief:
      'StreamPulse Editorial displays track and podcast runtimes in minutes rather than raw seconds on editorial curation sheets.',
    businessBriefTr:
      'StreamPulse Editörlüğü, parça ve podcast sürelerini ham saniye yerine dakika cinsinden göstermek istiyor.',
    prompt:
      'Using tracks, return track_id, title, release_year, and duration_min (duration_sec divided by 60.0 rounded to 2 decimal places). Return the 20 longest entries sorted from highest duration_min to lowest, breaking ties by lowest track_id first.',
    promptTr:
      'tracks tablosundan track_id, title, release_year ve duration_min (duration_sec / 60.0 değerinin 2 ondalığa yuvarlanmış hali) sütunlarını üretin. En uzun duration_min değerinden en kısaya, eşitlikte en küçük track_id önce gelecek şekilde ilk 20 kaydı döndürün.',
    acceptanceCriteria: [
      'Exact output columns: track_id, title, release_year, duration_min',
      'duration_min preserves fractional precision rounded to 2 decimal places',
      'First 20 rows ordered descending by duration_min, ascending by track_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: track_id, title, release_year, duration_min',
      'duration_min kesirli hassasiyeti 2 ondalığa yuvarlanmış korumalı',
      'duration_min azalan, track_id artan ilk 20 satır dönmeli',
    ],
    expectedColumns: ['track_id', 'title', 'release_year', 'duration_min'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT track_id, title, release_year,\n       ROUND(duration_sec / 60.0, 2) AS duration_min\nFROM tracks\nORDER BY duration_min DESC, track_id ASC\nLIMIT 20;',
    tutorGuide: {
      conceptSummary:
        'Dividing integer seconds by floating `60.0` converts durations into fractional minutes without integer truncation.',
      conceptSummaryTr:
        'Tam sayı saniyeyi ondalıklı `60.0` ile bölmek tam sayı kesmesi olmadan dakika değeri üretir.',
      whyItMatters:
        'Integer `duration_sec / 60` loses up to 59 seconds per track silently.',
      whyItMattersTr:
        'Tam sayı `duration_sec / 60` her parçada 59 saniyeye kadar kayba yol açar.',
      clauseBreakdown: [
        { clause: 'ROUND(duration_sec / 60.0, 2) AS duration_min', role: 'Promotes integer division to float minutes.', example: 'ROUND(duration_sec / 60.0, 2) AS duration_min' },
      ],
      clauseBreakdownTr: [
        { clause: 'ROUND(duration_sec / 60.0, 2) AS duration_min', role: 'Ondalıklı dakika hesaplar.', example: 'ROUND(duration_sec / 60.0, 2) AS duration_min' },
      ],
      commonPitfalls: [
        'Using `/ 60` instead of `/ 60.0` truncates fractional minutes in SQLite.',
      ],
      commonPitfallsTr: [
        '`/ 60.0` yerine `/ 60` yazmak kesirli dakikaları atar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc112',
    code: 'QC-112',
    number: 112,
    title: '2025 Catalog Release Directory',
    titleTr: '2025 Yılı Katalog Yayın Dizini',
    priority: 'P3',
    requesterTeam: 'New Releases',
    requesterTeamTr: 'Yeni Çıkanlar',
    unitId: 'u01',
    lessonId: 'l04',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Single-Predicate Filter & Alphabetical Sort',
    topicTr: 'Tek Koşul Filtresi ve Alfabetik Sıralama',
    datasetId: 'media',
    xp: 60,
    estimatedMinutes: 3,
    businessBrief:
      'New Releases editorial teams are assembling an alphabetical index of every 2025 audio release in the catalog.',
    businessBriefTr:
      'Yeni Çıkanlar ekibi, katalogdaki 2025 yılına ait tüm yayınların alfabetik dizinini çıkarmak istiyor.',
    prompt:
      'From tracks, retrieve track_id, creator_id, title, and duration_sec exclusively for releases with release_year equal to 2025. Sort alphabetically by title ascending, breaking ties by track_id ascending.',
    promptTr:
      'tracks tablosundan yalnızca release_year değeri 2025 olan kayıtların track_id, creator_id, title ve duration_sec sütunlarını title alfabetik artan, eşitlikte track_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: track_id, creator_id, title, duration_sec',
      'Only tracks released in 2025 appear',
      'Ordered ascending by title, then track_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: track_id, creator_id, title, duration_sec',
      'Yalnızca 2025 çıkışlı parçalar dönmeli',
      'title artan, ardından track_id artan sırada olmalı',
    ],
    expectedColumns: ['track_id', 'creator_id', 'title', 'duration_sec'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT track_id, creator_id, title, duration_sec\nFROM tracks\nWHERE release_year = 2025\nORDER BY title ASC, track_id ASC;',
    tutorGuide: {
      conceptSummary:
        'Filtering exact release years and breaking alphabetical ties by primary key creates clean catalog listings.',
      conceptSummaryTr:
        'Kesin çıkış yılı filtresiyle alfabetik sıralamayı birincil anahtarla desteklemek tutarlı katalog çıktısı sağlar.',
      whyItMatters:
        'Integer columns filter directly against numeric literals without quotes.',
      whyItMattersTr:
        'Tam sayı sütunlar tırnaksız sayısal sabitlerle karşılaştırılır.',
      clauseBreakdown: [
        { clause: 'WHERE release_year = 2025', role: 'Keeps 2025 catalog entries only.', example: 'WHERE release_year = 2025' },
      ],
      clauseBreakdownTr: [
        { clause: 'WHERE release_year = 2025', role: 'Yalnızca 2025 yayınlarını seçer.', example: 'WHERE release_year = 2025' },
      ],
      commonPitfalls: [
        'Forgetting `track_id ASC` leaves identical-title items loosely ordered.',
      ],
      commonPitfallsTr: [
        '`track_id ASC` eklememek aynı başlıklı kayıtlarda sırayı belirsiz bırakır.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 2 ========================
  {
    id: 'qc211',
    code: 'QC-211',
    number: 211,
    title: 'Radio-Friendly Duration Window Releases',
    titleTr: 'Radyo Uygunluğu Süre Bandı Yayınları',
    priority: 'P3',
    requesterTeam: 'Playlist Curation',
    requesterTeamTr: 'Çalma Listesi Kürasyonu',
    unitId: 'u02',
    lessonId: 'l07',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Inclusive Range & Year List',
    topicTr: 'Kapsayıcı Aralık ve Yıl Kümesi',
    datasetId: 'media',
    xp: 75,
    estimatedMinutes: 4,
    businessBrief:
      'Playlist Curation builds a modern focus mix targeting 2024 or 2025 tracks running strictly between 180 and 280 seconds inclusive.',
    businessBriefTr:
      'Çalma Listesi Kürasyonu, 2024 veya 2025 çıkışlı olup süresi 180 ile 280 saniye (dahil) arasında kalan parçaları listelemek istiyor.',
    prompt:
      'From tracks, output track_id, title, duration_sec, and release_year for tracks released in 2024 or 2025 whose duration_sec runs from 180 through 280 inclusive. Return the first 25 ordered from shortest duration_sec to longest, breaking ties by track_id ascending.',
    promptTr:
      'tracks tablosundan release_year değeri 2024 veya 2025 olan ve duration_sec değeri 180 ile 280 saniye (her ikisi dahil) aralığında bulunan ilk 25 parçanın track_id, title, duration_sec ve release_year sütunlarını duration_sec artan, eşitlikte track_id artan sırayla getirin.',
    acceptanceCriteria: [
      'Exact output columns: track_id, title, duration_sec, release_year',
      'Only 2024/2025 releases inside [180, 280] seconds inclusive appear',
      'First 25 rows sorted ascending by duration_sec, ascending by track_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: track_id, title, duration_sec, release_year',
      'Yalnızca [180, 280] aralığındaki 2024/2025 parçaları yer almalı',
      'duration_sec ve track_id artan ilk 25 satır dönmeli',
    ],
    expectedColumns: ['track_id', 'title', 'duration_sec', 'release_year'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT track_id, title, duration_sec, release_year\nFROM tracks\nWHERE release_year IN (2024, 2025)\n  AND duration_sec BETWEEN 180 AND 280\nORDER BY duration_sec ASC, track_id ASC\nLIMIT 25;',
    tutorGuide: {
      conceptSummary:
        'Combining discrete year membership with an inclusive duration envelope filters modern radio-length tracks cleanly.',
      conceptSummaryTr:
        'Ayrık yıl kümesiyle kapsayıcı süre aralığını birleştirmek radyo uzunluğundaki güncel parçaları süzer.',
      whyItMatters:
        'Inclusive endpoints retain exact 3-minute (180s) intros.',
      whyItMattersTr:
        'Kapsayıcı sınırlar tam 180 saniyelik parçaların atlanmasını önler.',
      clauseBreakdown: [
        { clause: 'release_year IN (2024, 2025) AND duration_sec BETWEEN 180 AND 280', role: 'Combines year set and closed length range.', example: 'WHERE release_year IN (2024, 2025) AND duration_sec BETWEEN 180 AND 280' },
      ],
      clauseBreakdownTr: [
        { clause: 'release_year IN (2024, 2025) AND duration_sec BETWEEN 180 AND 280', role: 'Yıl kümesiyle kapalı süre aralığını birleştirir.', example: 'WHERE release_year IN (2024, 2025) AND duration_sec BETWEEN 180 AND 280' },
      ],
      commonPitfalls: [
        'Exclusive `<` / `>` drops 180s or 280s edge tracks.',
      ],
      commonPitfallsTr: [
        'Açık aralık yazmak tam 180 ve 280 saniyelik parçaları dışlar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc212',
    code: 'QC-212',
    number: 212,
    title: 'Long-Form Session & Episode Catalog Filter',
    titleTr: 'Uzun Biçimli Oturum ve Bölüm Kataloğu Filtresi',
    priority: 'P3',
    requesterTeam: 'Podcast Discovery',
    requesterTeamTr: 'Podcast Keşif',
    unitId: 'u02',
    lessonId: 'l08',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Multi-Pattern Title Search',
    topicTr: 'Çoklu Desen Başlık Araması',
    datasetId: 'media',
    xp: 75,
    estimatedMinutes: 4,
    businessBrief:
      'Podcast Discovery surfaces extended tracks (600+ seconds) whose titles include either `Session` or `Ep`.',
    businessBriefTr:
      'Podcast Keşif ekibi, süresi en az 600 saniye olan ve başlığında `Session` veya `Ep` kelimesi geçen uzun biçimli yayınları listelemek istiyor.',
    prompt:
      'From tracks, return track_id, title, duration_sec, and release_year for releases lasting 600 seconds or longer whose title contains `Session` or `Ep`. Return the first 25 rows ordered by duration_sec descending and track_id ascending.',
    promptTr:
      'tracks tablosundan süresi en az 600 saniye olan VE başlığında `Session` veya `Ep` geçen ilk 25 yayının track_id, title, duration_sec ve release_year sütunlarını duration_sec azalan, eşitlikte track_id artan sırayla getirin.',
    acceptanceCriteria: [
      'Exact output columns: track_id, title, duration_sec, release_year',
      'All returned rows have duration_sec >= 600 and match Session or Ep',
      'First 25 rows sorted descending by duration_sec, ascending by track_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: track_id, title, duration_sec, release_year',
      'Tüm satırlar duration_sec >= 600 ve Session/Ep eşleşmesi taşımalı',
      'duration_sec azalan, track_id artan ilk 25 satır dönmeli',
    ],
    expectedColumns: ['track_id', 'title', 'duration_sec', 'release_year'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT track_id, title, duration_sec, release_year\nFROM tracks\nWHERE duration_sec >= 600\n  AND (title LIKE '%Session%' OR title LIKE '%Ep%')\nORDER BY duration_sec DESC, track_id ASC\nLIMIT 25;",
    tutorGuide: {
      conceptSummary:
        'Parenthesizing wildcard title disjunctions protects the 600-second floor across both title patterns.',
      conceptSummaryTr:
        'Başlık desenlerinin OR koşulunu paranteze almak 600 saniye eşiğinin her iki desen için de geçerli olmasını sağlar.',
      whyItMatters:
        'Without parentheses, short 3-minute `Session Track` entries leak through.',
      whyItMattersTr:
        'Parantez olmadığında 3 dakikalık kısa `Session Track` parçaları da listeye girer.',
      clauseBreakdown: [
        { clause: "duration_sec >= 600 AND (title LIKE '%Session%' OR title LIKE '%Ep%')", role: 'Applies duration floor to both patterns.', example: "WHERE duration_sec >= 600 AND (title LIKE '%Session%' OR title LIKE '%Ep%')" },
      ],
      clauseBreakdownTr: [
        { clause: "duration_sec >= 600 AND (title LIKE '%Session%' OR title LIKE '%Ep%')", role: 'Süre eşiğini her iki desen için uygular.', example: "WHERE duration_sec >= 600 AND (title LIKE '%Session%' OR title LIKE '%Ep%')" },
      ],
      commonPitfalls: [
        'Dropping parentheses pulls short `Session Track` items under 600 seconds.',
      ],
      commonPitfallsTr: [
        'Parantezleri unutmak 600 saniyenin altındaki `Session` parçalarını getirir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 3 ========================
  {
    id: 'qc311',
    code: 'QC-311',
    number: 311,
    title: 'Subscriber Cohort Tag Normalization',
    titleTr: 'Dinleyici Kohort Etiket Normalizasyonu',
    priority: 'P3',
    requesterTeam: 'Growth CRM',
    requesterTeamTr: 'Büyüme CRM',
    unitId: 'u03',
    lessonId: 'l11',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'String Concatenation & Case Folding',
    topicTr: 'Metin Birleştirme ve Harf Dönüşümü',
    datasetId: 'media',
    xp: 80,
    estimatedMinutes: 4,
    businessBrief:
      'Growth CRM expects uniform lowercase cohort tags formatted as `<COUNTRY_LOWER>:<PLAN_LOWER>` for ad-audience syncing.',
    businessBriefTr:
      'Büyüme CRM ekibi, reklam eşleştirme servisi için `<ülke_küçük>:<plan_küçük>` biçiminde tamamen küçük harfli dinleyici kohort etiketleri istiyor.',
    prompt:
      'From listeners, output listener_id, username, and cohort_tag built as lowercase country + `:` + lowercase plan. Return the first 25 listeners ordered by listener_id ascending.',
    promptTr:
      'listeners tablosundan ilk 25 dinleyici için listener_id, username ve küçük harfli country + `:` + küçük harfli plan biçiminde oluşturulmuş cohort_tag sütununu listener_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: listener_id, username, cohort_tag',
      'cohort_tag is strictly lowercase in exact <country>:<plan> format',
      'First 25 rows ordered ascending by listener_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: listener_id, username, cohort_tag',
      'cohort_tag tamamen küçük harfli <ülke>:<plan> biçiminde olmalı',
      'listener_id artan ilk 25 satır dönmeli',
    ],
    expectedColumns: ['listener_id', 'username', 'cohort_tag'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT listener_id, username,\n       LOWER(country) || ':' || LOWER(plan) AS cohort_tag\nFROM listeners\nORDER BY listener_id ASC\nLIMIT 25;",
    tutorGuide: {
      conceptSummary:
        'Case folding paired with concatenation produces machine-friendly normalized audience keys.',
      conceptSummaryTr:
        'Küçük harf dönüşümü ile metin birleştirme hedef kitle anahtarlarını standartlaştırır.',
      whyItMatters:
        'Prevents `HiFi Plus` casing discrepancies in case-sensitive ingestion pipelines.',
      whyItMattersTr:
        'Harf duyarlı dış aktarım sistemlerinde büyük/küçük harf uyumsuzluğunu önler.',
      clauseBreakdown: [
        { clause: "LOWER(country) || ':' || LOWER(plan)", role: 'Normalizes and joins country and plan.', example: "LOWER(country) || ':' || LOWER(plan) AS cohort_tag" },
      ],
      clauseBreakdownTr: [
        { clause: "LOWER(country) || ':' || LOWER(plan)", role: 'Ülke ve planı küçük harfle birleştirir.', example: "LOWER(country) || ':' || LOWER(plan) AS cohort_tag" },
      ],
      commonPitfalls: [
        'Forgetting to fold `plan` leaves uppercase letters inside `HiFi Plus`.',
      ],
      commonPitfallsTr: [
        '`plan` alanını küçük harfe çevirmemek `HiFi Plus` içinde büyük harf bırakır.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc312',
    code: 'QC-312',
    number: 312,
    title: 'Zero-Safe Creator Track Minutes Precision',
    titleTr: 'Sıfır Korumalı Parça Dakika Hassasiyeti',
    priority: 'P3',
    requesterTeam: 'Encoding Ops',
    requesterTeamTr: 'Kodlama Operasyonları',
    unitId: 'u03',
    lessonId: 'l12',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Explicit Cast & Safe Ratio',
    topicTr: 'Açık Tür Dönüşümü ve Güvenli Oran',
    datasetId: 'media',
    xp: 85,
    estimatedMinutes: 4,
    businessBrief:
      'Encoding Ops compares `played_sec` in `streams` against a 300-second (5-minute) benchmark block, guarding against integer division truncation.',
    businessBriefTr:
      'Kodlama Operasyonları, `streams` tablosundaki dinlenen süreyi tam sayı bölme kaybı olmadan 5 dakikalık (300 sn) blok birimine dönüştürmek istiyor.',
    prompt:
      'From streams, return stream_id, track_id, played_sec, and five_min_blocks (played_sec cast explicitly as floating-point real divided by 300, rounded to 3 decimal places) for the top 25 longest streams ordered by played_sec descending and stream_id ascending.',
    promptTr:
      'streams tablosundan en uzun dinlenen ilk 25 akış için (played_sec azalan, eşitlikte stream_id artan) stream_id, track_id, played_sec ve five_min_blocks (played_sec değerinin açıkça ondalıklı gerçek sayıya çevrilip 300’e bölünmüş ve 3 ondalığa yuvarlanmış hali) sütunlarını döndürün.',
    acceptanceCriteria: [
      'Exact output columns: stream_id, track_id, played_sec, five_min_blocks',
      'Retains 3 decimal places without integer truncation',
      'First 25 rows sorted descending by played_sec, ascending by stream_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: stream_id, track_id, played_sec, five_min_blocks',
      'Tam sayı kesmesi olmadan 3 ondalık hassasiyet korunmalı',
      'played_sec azalan, stream_id artan ilk 25 satır dönmeli',
    ],
    expectedColumns: ['stream_id', 'track_id', 'played_sec', 'five_min_blocks'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT stream_id, track_id, played_sec,\n       ROUND(CAST(played_sec AS REAL) / 300, 3) AS five_min_blocks\nFROM streams\nORDER BY played_sec DESC, stream_id ASC\nLIMIT 25;',
    tutorGuide: {
      conceptSummary:
        'Casting an integer dividend to `REAL` forces floating-point division even when dividing by an integer literal.',
      conceptSummaryTr:
        'Tam sayı bölüneni `REAL` türüne çevirmek bölen tam sayı olsa bile ondalıklı bölme yapılmasını zorlar.',
      whyItMatters:
        'Essential whenever dividing two stored integer columns cleanly.',
      whyItMattersTr:
        'İki tam sayı sütunu bölerken ondalık hassasiyeti korumanın temel yoludur.',
      clauseBreakdown: [
        { clause: 'ROUND(CAST(played_sec AS REAL) / 300, 3)', role: 'Forces floating-point division before rounding.', example: 'ROUND(CAST(played_sec AS REAL) / 300, 3) AS five_min_blocks' },
      ],
      clauseBreakdownTr: [
        { clause: 'ROUND(CAST(played_sec AS REAL) / 300, 3)', role: 'Yuvarlama öncesi ondalıklı bölmeyi garanti eder.', example: 'ROUND(CAST(played_sec AS REAL) / 300, 3) AS five_min_blocks' },
      ],
      commonPitfalls: [
        'Writing `played_sec / 300` in SQLite discards all decimal digits.',
      ],
      commonPitfallsTr: [
        'Doğrudan `played_sec / 300` yazmak tüm ondalıkları atar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 4 ========================
  {
    id: 'qc411',
    code: 'QC-411',
    number: 411,
    title: 'Subscriber Country & Plan Tier Distribution',
    titleTr: 'Ülke ve Plan Katmanına Göre Dinleyici Dağılımı',
    priority: 'P2',
    requesterTeam: 'Regional Growth',
    requesterTeamTr: 'Bölgesel Büyüme',
    unitId: 'u04',
    lessonId: 'l15',
    tier: 2,
    rank: 'easy',
    tierLabel: 'Aggregation & Logic',
    topic: 'Multi-Column Grouping',
    topicTr: 'Çok Sütunlu Gruplama',
    datasetId: 'media',
    xp: 90,
    estimatedMinutes: 5,
    businessBrief:
      'Regional Growth needs an exact subscriber count matrix grouped by both `country` and subscription `plan` tier.',
    businessBriefTr:
      'Bölgesel Büyüme ekibi, hem `country` hem de `plan` katmanına göre gruplanmış dinleyici sayısı matrisini istiyor.',
    prompt:
      'From listeners, compute listener_count for every (country, plan) pair present. Sort alphabetically by country ascending, then from highest listener_count to lowest, breaking ties by plan ascending.',
    promptTr:
      'listeners tablosundan her (country, plan) ikilisi için listener_count değerini hesaplayın. Önce country artan, ardından listener_count azalan ve eşitlikte plan artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: country, plan, listener_count',
      'Every existing (country, plan) pair produces 1 aggregated row',
      'Sorted ascending by country, descending by listener_count, ascending by plan',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: country, plan, listener_count',
      'Mevcut her (country, plan) çifti 1 satır üretmeli',
      'country artan, listener_count azalan, plan artan sırada olmalı',
    ],
    expectedColumns: ['country', 'plan', 'listener_count'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT country, plan,\n       COUNT(*) AS listener_count\nFROM listeners\nGROUP BY country, plan\nORDER BY country ASC, listener_count DESC, plan ASC;',
    tutorGuide: {
      conceptSummary:
        'Grouping by both territory and tier fixes output granularity at the territory-plan intersection.',
      conceptSummaryTr:
        'Hem ülke hem plana göre gruplamak çıktı tanecikliliğini ülke-plan kesişimine oturtur.',
      whyItMatters:
        'Supports regional pricing mix analysis across markets.',
      whyItMattersTr:
        'Pazarlar arası abonelik paketi dağılımını net gösterir.',
      clauseBreakdown: [
        { clause: 'GROUP BY country, plan', role: 'Consolidates listeners by country and plan.', example: 'GROUP BY country, plan' },
      ],
      clauseBreakdownTr: [
        { clause: 'GROUP BY country, plan', role: 'Dinleyicileri ülke ve plana göre gruplar.', example: 'GROUP BY country, plan' },
      ],
      commonPitfalls: [
        'Forgetting `plan` in the grouping columns fails standard SQL rules.',
      ],
      commonPitfallsTr: [
        '`plan` sütununu gruplamaya eklememek hatalı kümeleme üretir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc412',
    code: 'QC-412',
    number: 412,
    title: 'Per-Track Skip Rate & Playback Pivot',
    titleTr: 'Parça Başına Atlama Oranı ve Dinleme Özeti',
    priority: 'P1',
    requesterTeam: 'Recommendations ML',
    requesterTeamTr: 'Öneri Sistemleri',
    unitId: 'u04',
    lessonId: 'l17',
    tier: 2,
    rank: 'easy',
    tierLabel: 'Aggregation & Logic',
    topic: 'Conditional Skip Ratio Pivot',
    topicTr: 'Koşullu Atlama Oranı Pivotu',
    datasetId: 'media',
    xp: 105,
    estimatedMinutes: 6,
    businessBrief:
      'Recommendations engineers track completion vs early-skip behavior (`skipped = 1`) per `track_id`, focusing on tracks with at least 20 stream events.',
    businessBriefTr:
      'Öneri Sistemleri ekibi, en az 20 dinlenme olayı olan parçaların tamamlanma ve erken atlama (`skipped = 1`) yüzdesini izlemek istiyor.',
    prompt:
      'Using streams, group by track_id to calculate total_streams, completed_streams (skipped = 0), skipped_streams (skipped = 1), and skip_rate_pct (percentage of total_streams skipped, rounded to 2 decimal places). Keep only tracks with 20 or more total_streams, sorted from highest skip_rate_pct to lowest and track_id ascending (first 25 rows).',
    promptTr:
      'streams tablosundan her track_id için total_streams, completed_streams (skipped = 0), skipped_streams (skipped = 1) ve skip_rate_pct (atlanan akış yüzdesi, 2 ondalığa yuvarlanmış) değerlerini hesaplayın. Yalnızca en az 20 total_streams alan parçaları skip_rate_pct azalan, eşitlikte track_id artan ilk 25 satır olarak getirin.',
    acceptanceCriteria: [
      'Exact output columns: track_id, total_streams, completed_streams, skipped_streams, skip_rate_pct',
      'Retains tracks with total_streams >= 20 only',
      'skip_rate_pct avoids integer division truncation',
      'First 25 rows sorted descending by skip_rate_pct, ascending by track_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: track_id, total_streams, completed_streams, skipped_streams, skip_rate_pct',
      'Yalnızca total_streams >= 20 parçalar kalmalı',
      'skip_rate_pct tam sayı bölme kaybı yaşamamalı',
      'skip_rate_pct azalan, track_id artan ilk 25 satır dönmeli',
    ],
    expectedColumns: ['track_id', 'total_streams', 'completed_streams', 'skipped_streams', 'skip_rate_pct'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT track_id,\n       COUNT(*) AS total_streams,\n       SUM(CASE WHEN skipped = 0 THEN 1 ELSE 0 END) AS completed_streams,\n       SUM(CASE WHEN skipped = 1 THEN 1 ELSE 0 END) AS skipped_streams,\n       ROUND(100.0 * SUM(CASE WHEN skipped = 1 THEN 1 ELSE 0 END) / COUNT(*), 2) AS skip_rate_pct\nFROM streams\nGROUP BY track_id\nHAVING COUNT(*) >= 20\nORDER BY skip_rate_pct DESC, track_id ASC\nLIMIT 25;',
    tutorGuide: {
      conceptSummary:
        'Single-scan conditional pivots paired with sample-size filtering deliver reliable skip-rate telemetry.',
      conceptSummaryTr:
        'Tek taramalı koşullu pivotları örneklem büyüklüğü eşiğiyle birleştirmek güvenilir atlama oranları üretir.',
      whyItMatters:
        'Low-sample tracks with 1 skip out of 2 plays distort recommendation penalties.',
      whyItMattersTr:
        'Düşük dinlenmeli parçalardaki 1 atlama oranı yapay olarak %50 gösterebilir.',
      clauseBreakdown: [
        { clause: 'HAVING COUNT(*) >= 20', role: 'Restricts to tracks with >= 20 streams.', example: 'HAVING COUNT(*) >= 20' },
      ],
      clauseBreakdownTr: [
        { clause: 'HAVING COUNT(*) >= 20', role: 'En az 20 dinlenmeli parçaları tutar.', example: 'HAVING COUNT(*) >= 20' },
      ],
      commonPitfalls: [
        'Forgetting `100.0` turns skip percentages into `0`.',
      ],
      commonPitfallsTr: [
        '`100.0` kullanmamak atlama yüzdesini `0` hesaplar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 5 ========================
  {
    id: 'qc511',
    code: 'QC-511',
    number: 511,
    title: 'Listening Minutes by Creator Primary Genre',
    titleTr: 'İçerik Üreticisi Türüne Göre Dinlenme Dakikası',
    priority: 'P1',
    requesterTeam: 'Royalty Accounting',
    requesterTeamTr: 'Telif Muhasebesi',
    unitId: 'u05',
    lessonId: 'l22',
    tier: 3,
    rank: 'normal',
    tierLabel: 'Multi-Table Joins',
    topic: 'Three-Table Schema Traversal',
    topicTr: 'Üç Tablolu Şema Geçişi',
    datasetId: 'media',
    xp: 115,
    estimatedMinutes: 6,
    businessBrief:
      'Royalty payouts allocate pool budgets by `primary_genre` stored on `creators`, which connects to `streams` only through `tracks`.',
    businessBriefTr:
      'Telif havuzu ödemeleri `creators` tablosundaki `primary_genre` alanına göre yapılır ve `streams` ile bağlantısı `tracks` üzerinden kurulur.',
    prompt:
      'Connect creators, tracks, and streams to report primary_genre, stream_count, and total_minutes (sum of played_sec divided by 60.0, rounded to 2 decimal places) per genre. Sort from highest total_minutes to lowest.',
    promptTr:
      'creators, tracks ve streams tablolarını bağlayarak her primary_genre için stream_count ve total_minutes (played_sec toplamının 60.0’a bölünüp 2 ondalığa yuvarlanmış hali) değerlerini total_minutes azalan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: primary_genre, stream_count, total_minutes',
      'Traverses creators -> tracks -> streams accurately without omitting genres',
      'Sorted descending by total_minutes',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: primary_genre, stream_count, total_minutes',
      'creators -> tracks -> streams zinciri doğru bağlanmalı',
      'total_minutes azalan sırada dönmeli',
    ],
    expectedColumns: ['primary_genre', 'stream_count', 'total_minutes'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT c.primary_genre,\n       COUNT(s.stream_id) AS stream_count,\n       ROUND(SUM(s.played_sec) / 60.0, 2) AS total_minutes\nFROM creators c\nINNER JOIN tracks t ON t.creator_id = c.creator_id\nINNER JOIN streams s ON s.track_id = t.track_id\nGROUP BY c.primary_genre\nORDER BY total_minutes DESC;',
    tutorGuide: {
      conceptSummary:
        'Chaining many-to-one dimension lookups (`streams -> tracks -> creators`) rolls up playback telemetry without altering stream grain.',
      conceptSummaryTr:
        'Çoktan-bire boyut zincirini (`streams -> tracks -> creators`) bağlamak akış tanecikliliğini bozmadan tür toplamlarını verir.',
      whyItMatters:
        'Avoids denormalizing creator metadata onto every playback log row.',
      whyItMattersTr:
        'Her dinlenme satırında sanatçı bilgisini tekrarlamadan telif hesaplamayı sağlar.',
      clauseBreakdown: [
        { clause: 'INNER JOIN tracks ... INNER JOIN streams ...', role: 'Bridges creators to playback events.', example: 'INNER JOIN tracks t ON ... INNER JOIN streams s ON ...' },
      ],
      clauseBreakdownTr: [
        { clause: 'INNER JOIN tracks ... INNER JOIN streams ...', role: 'Sanatçıları dinlenme olaylarına bağlar.', example: 'INNER JOIN tracks t ON ... INNER JOIN streams s ON ...' },
      ],
      commonPitfalls: [
        'Joining `listeners` unnecessarily is not needed here and risks accidental column mismatches.',
      ],
      commonPitfallsTr: [
        'Bu özet için `listeners` tablosunu bağlamak gereksizdir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc512',
    code: 'QC-512',
    number: 512,
    title: 'All-Creator Catalog & Verified Track Footprint',
    titleTr: 'Tüm İçerik Üreticileri İçin Katalog ve Akış Özeti',
    priority: 'P2',
    requesterTeam: 'Creator Relations',
    requesterTeamTr: 'Üretici İlişkileri',
    unitId: 'u05',
    lessonId: 'l20',
    tier: 3,
    rank: 'normal',
    tierLabel: 'Multi-Table Joins',
    topic: 'Left-Preserving Multi-Table Join',
    topicTr: 'Sol Koruyucu Çoklu Birleştirme',
    datasetId: 'media',
    xp: 120,
    estimatedMinutes: 6,
    businessBrief:
      'Creator Relations audits every creator in `creators` alongside how many distinct tracks they published and how many non-skipped completed plays (`skipped = 0`) those tracks earned—without dropping any creator with zero plays.',
    businessBriefTr:
      'Üretici İlişkileri ekibi, sıfır dinlenmeli sanatçıları kaybetmeden tüm `creators` kayıtlarının yayınladığı benzersiz parça sayısını ve atlanmadan tamamlanan (`skipped = 0`) dinlenme sayısını istiyor.',
    prompt:
      'Preserve every creator in creators, matching tracks and only non-skipped streams (skipped = 0) to output creator_id, creator_name, track_count (0 if none), and completed_plays (0 if none). Sort from highest completed_plays to lowest, breaking ties by creator_id ascending.',
    promptTr:
      'creators tablosundaki tüm üreticileri koruyarak tracks ve yalnızca atlanmamış (skipped = 0) streams kayıtlarını eşleştirin; her üretici için creator_id, creator_name, track_count (yoksa 0) ve completed_plays (yoksa 0) sütunlarını completed_plays azalan, eşitlikte creator_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: creator_id, creator_name, track_count, completed_plays',
      'All creators remain in the result even with 0 completed plays',
      'Skipped streams (skipped = 1) must NOT inflate completed_plays',
      'track_count counts unique published tracks per creator',
      'Ordered descending by completed_plays, ascending by creator_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: creator_id, creator_name, track_count, completed_plays',
      '0 dinlenmesi olan üreticiler dahi listede kalmalı',
      'Atlanan (skipped = 1) akışlar completed_plays değerine eklenmemeli',
      'track_count benzersiz parça sayısını göstermeli',
      'completed_plays azalan, creator_id artan olmalı',
    ],
    expectedColumns: ['creator_id', 'creator_name', 'track_count', 'completed_plays'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT c.creator_id, c.creator_name,\n       COUNT(DISTINCT t.track_id) AS track_count,\n       COUNT(s.stream_id) AS completed_plays\nFROM creators c\nLEFT JOIN tracks t ON t.creator_id = c.creator_id\nLEFT JOIN streams s\n  ON s.track_id = t.track_id\n AND s.skipped = 0\nGROUP BY c.creator_id, c.creator_name\nORDER BY completed_plays DESC, c.creator_id ASC;',
    tutorGuide: {
      conceptSummary:
        'Using `COUNT(DISTINCT t.track_id)` avoids inflating track counts across multiple stream rows, while `ON s.skipped = 0` preserves zero-play creators.',
      conceptSummaryTr:
        '`COUNT(DISTINCT t.track_id)` çoklu akışlarda parça sayısını korurken `ON s.skipped = 0` sıfır dinlenmeli üreticileri tutar.',
      whyItMatters:
        'Protects catalog metrics from fan-out distortion and outer-join collapse.',
      whyItMattersTr:
        'Katalog metriklerini hem satır çoğalmasından hem de sol satır kaybından korur.',
      clauseBreakdown: [
        { clause: 'LEFT JOIN streams s ON s.track_id = t.track_id AND s.skipped = 0', role: 'Preserves creators even if all plays were skipped.', example: 'LEFT JOIN streams s ON s.track_id = t.track_id AND s.skipped = 0' },
      ],
      clauseBreakdownTr: [
        { clause: 'LEFT JOIN streams s ON s.track_id = t.track_id AND s.skipped = 0', role: 'Tüm akışları atlansa bile üreticiyi korur.', example: 'LEFT JOIN streams s ON s.track_id = t.track_id AND s.skipped = 0' },
      ],
      commonPitfalls: [
        'Using `COUNT(t.track_id)` without `DISTINCT` counts track IDs once per stream!',
      ],
      commonPitfallsTr: [
        '`DISTINCT` olmadan `COUNT(t.track_id)` yazmak parça sayısını dinlenme sayısı kadar şişirir!',
      ],
    },
    hints: ['Deduplicate track count across streams.'],
    hintsTr: ['Parça sayımını tekilleştirin.'],
  },

  // ======================== UNIT 6 ========================
  {
    id: 'qc611',
    code: 'QC-611',
    number: 611,
    title: 'Cross-Genre Electronic & Jazz Listeners',
    titleTr: 'Hem Electronic Hem Jazz Dinleyen Kullanıcılar',
    priority: 'P2',
    requesterTeam: 'Personalization',
    requesterTeamTr: 'Kişiselleştirme',
    unitId: 'u06',
    lessonId: 'l24',
    tier: 3,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Set Intersection',
    topicTr: 'Küme Kesişimi',
    datasetId: 'media',
    xp: 130,
    estimatedMinutes: 6,
    businessBrief:
      'Personalization targets listeners who streamed BOTH `Electronic` creators AND `Jazz` creators so cross-genre fusion playlists reach receptive subscribers.',
    businessBriefTr:
      'Kişiselleştirme ekibi, hem `Electronic` hem de `Jazz` türündeki üreticileri dinlemiş ortak `listener_id` kimliklerini bulmak istiyor.',
    prompt:
      'Return listener_id values for listeners who streamed at least one track from an `Electronic` creator AND at least one track from a `Jazz` creator. Sort ascending by listener_id.',
    promptTr:
      'Hem `Electronic` türünde bir üreticinin parçasını hem de `Jazz` türünde bir üreticinin parçasını dinlemiş ortak listener_id değerlerini artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output column: listener_id',
      'Only listener_ids present in both Electronic and Jazz playback sets appear',
      'Sorted ascending by listener_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunu: listener_id',
      'Yalnızca hem Electronic hem Jazz dinlemiş dinleyiciler dönmeli',
      'listener_id artan sırada olmalı',
    ],
    expectedColumns: ['listener_id'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT s.listener_id\nFROM streams s\nINNER JOIN tracks t ON t.track_id = s.track_id\nINNER JOIN creators c ON c.creator_id = t.creator_id\nWHERE c.primary_genre = 'Electronic'\nINTERSECT\nSELECT s.listener_id\nFROM streams s\nINNER JOIN tracks t ON t.track_id = s.track_id\nINNER JOIN creators c ON c.creator_id = t.creator_id\nWHERE c.primary_genre = 'Jazz'\nORDER BY listener_id ASC;",
    tutorGuide: {
      conceptSummary:
        'Intersecting two single-column listener streams yields the exact cross-genre overlap cleanly and deduplicated.',
      conceptSummaryTr:
        'İki tek sütunlu dinleyici akışının kesişimi türler arası ortak kitleyi tekilleştirilmiş biçimde verir.',
      whyItMatters:
        'Row-level filters cannot simultaneously require two mutually exclusive creator genres on one stream event.',
      whyItMattersTr:
        'Tek bir akış satırında iki farklı tür bulunamayacağı için kesişim operatörü ideal çözümdür.',
      clauseBreakdown: [
        { clause: 'INTERSECT', role: 'Keeps listener_ids appearing in both genre streams.', example: "WHERE c.primary_genre = 'Electronic' INTERSECT ... WHERE c.primary_genre = 'Jazz'" },
      ],
      clauseBreakdownTr: [
        { clause: 'INTERSECT', role: 'Her iki tür kümesinde yer alan dinleyicileri tutar.', example: "WHERE c.primary_genre = 'Electronic' INTERSECT ... WHERE c.primary_genre = 'Jazz'" },
      ],
      commonPitfalls: [
        'Using `UNION` returns listeners of EITHER genre instead of BOTH.',
      ],
      commonPitfallsTr: [
        '`UNION` kullanmak ikisini birden değil, birini VEYA diğerini dinleyenleri getirir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc612',
    code: 'QC-612',
    number: 612,
    title: 'Tracks Exceeding Their Creator Average Runtime',
    titleTr: 'Üreticisinin Ortalama Süresini Aşan Parçalar',
    priority: 'P2',
    requesterTeam: 'Editorial Quality',
    requesterTeamTr: 'Editoryal Kalite',
    unitId: 'u06',
    lessonId: 'l26',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Correlated Creator Benchmark',
    topicTr: 'İlişkili Üretici Kıyaslaması',
    datasetId: 'media',
    xp: 135,
    estimatedMinutes: 6,
    businessBrief:
      'Podcast creators run 20–30 minutes while electronic tracks run 3–4 minutes. Editorial Quality wants tracks strictly longer than their own `creator_id`’s average `duration_sec`.',
    businessBriefTr:
      'Podcast’ler 20-30 dakika, elektronik parçalar 3-4 dakika sürdüğü için Editoryal Kalite her parçayı kendi `creator_id` ortalamasıyla kıyaslayıp üzerinde kalanları görmek istiyor.',
    prompt:
      'From tracks, return track_id, creator_id, title, and duration_sec for releases whose duration_sec is strictly greater than the average duration_sec of all tracks belonging to that same creator_id. Return the first 25 ordered by duration_sec descending and track_id ascending.',
    promptTr:
      'tracks tablosundan duration_sec değeri aynı creator_id’ye ait tüm parçaların ortalama duration_sec değerinden kesin olarak büyük olan ilk 25 kaydın track_id, creator_id, title ve duration_sec sütunlarını duration_sec azalan, eşitlikte track_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: track_id, creator_id, title, duration_sec',
      'Comparison uses strictly each track’s own creator_id average duration',
      'First 25 rows ordered descending by duration_sec, ascending by track_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: track_id, creator_id, title, duration_sec',
      'Kıyas yalnızca aynı creator_id ortalamasına göre yapılmalı',
      'duration_sec azalan, track_id artan ilk 25 satır dönmeli',
    ],
    expectedColumns: ['track_id', 'creator_id', 'title', 'duration_sec'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT t.track_id, t.creator_id, t.title, t.duration_sec\nFROM tracks t\nWHERE t.duration_sec > (\n  SELECT AVG(t2.duration_sec)\n  FROM tracks t2\n  WHERE t2.creator_id = t.creator_id\n)\nORDER BY t.duration_sec DESC, t.track_id ASC\nLIMIT 25;',
    tutorGuide: {
      conceptSummary:
        'Correlating `t2.creator_id = t.creator_id` evaluates each artist’s own runtime baseline dynamically per candidate row.',
      conceptSummaryTr:
        '`t2.creator_id = t.creator_id` bağlantısı her satır için o sanatçının kendi süre ortalamasını dinamik hesaplar.',
      whyItMatters:
        'Avoids letting long podcasts hide extended electronic mixes.',
      whyItMattersTr:
        'Uzun podcast’lerin uzun müzik parçalarını gizlemesini önler.',
      clauseBreakdown: [
        { clause: 'WHERE t.duration_sec > (SELECT AVG(...) WHERE t2.creator_id = t.creator_id)', role: 'Benchmarks within creator_id.', example: 'WHERE t2.creator_id = t.creator_id' },
      ],
      clauseBreakdownTr: [
        { clause: 'WHERE t.duration_sec > (SELECT AVG(...) WHERE t2.creator_id = t.creator_id)', role: 'Aynı creator_id içinde kıyaslar.', example: 'WHERE t2.creator_id = t.creator_id' },
      ],
      commonPitfalls: [
        'Dropping the correlation predicate falls back to global catalog average.',
      ],
      commonPitfallsTr: [
        'İlişkilendirmeyi unutmak genel katalog ortalamasını kullanır.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 7 ========================
  {
    id: 'qc711',
    code: 'QC-711',
    number: 711,
    title: 'Multi-Stage Creator Avg Plays Per Track',
    titleTr: 'Çok Aşamalı Üretici Parça Başına Ortalama Dinlenme',
    priority: 'P1',
    requesterTeam: 'Creator Monetization',
    requesterTeamTr: 'Üretici Gelirleştirme',
    unitId: 'u07',
    lessonId: 'l28',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Linear Two-Stage Pipeline',
    topicTr: 'Doğrusal İki Aşamalı Boru Hattı',
    datasetId: 'media',
    xp: 145,
    estimatedMinutes: 7,
    businessBrief:
      'Creator Monetization evaluates catalog productivity by computing per-track stream counts first, then averaging stream yield per track up to each creator.',
    businessBriefTr:
      'Üretici Gelirleştirme ekibi, önce her parçanın toplam dinlenme sayısını hesaplayıp ardından üretici başına parça başına düşen ortalama dinlenmeyi bulmak istiyor.',
    prompt:
      'First compute total_streams per track_id (including tracks with 0 streams via left-preserving match), then aggregate to creator level returning creator_id, creator_name, catalog_tracks, and avg_streams_per_track (average of track total_streams across that creator’s catalog, rounded to 2 decimal places). Sort from highest avg_streams_per_track to lowest, breaking ties by creator_id ascending (all 24 creators).',
    promptTr:
      'Önce her parça (track_id) için toplam dinlenme sayısını (0 dinlenmesi olanlar dahil) hesaplayın; ardından üretici düzeyine toplayarak tüm üreticiler için creator_id, creator_name, catalog_tracks ve avg_streams_per_track (üreticinin parçalarının ortalama dinlenme sayısı, 2 ondalığa yuvarlanmış) sütunlarını avg_streams_per_track azalan, eşitlikte creator_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: creator_id, creator_name, catalog_tracks, avg_streams_per_track',
      'Track totals are computed in stage 1 before averaging per creator in stage 2',
      'Ordered descending by avg_streams_per_track, ascending by creator_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: creator_id, creator_name, catalog_tracks, avg_streams_per_track',
      '1. aşamada parça toplamları hesaplanıp 2. aşamada üretici ortalaması alınmalı',
      'avg_streams_per_track azalan, creator_id artan sırada olmalı',
    ],
    expectedColumns: ['creator_id', 'creator_name', 'catalog_tracks', 'avg_streams_per_track'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'WITH track_plays AS (\n  SELECT t.track_id, t.creator_id,\n         COUNT(s.stream_id) AS play_count\n  FROM tracks t\n  LEFT JOIN streams s ON s.track_id = t.track_id\n  GROUP BY t.track_id, t.creator_id\n)\nSELECT c.creator_id, c.creator_name,\n       COUNT(tp.track_id) AS catalog_tracks,\n       ROUND(AVG(tp.play_count), 2) AS avg_streams_per_track\nFROM creators c\nINNER JOIN track_plays tp ON tp.creator_id = c.creator_id\nGROUP BY c.creator_id, c.creator_name\nORDER BY avg_streams_per_track DESC, c.creator_id ASC;',
    tutorGuide: {
      conceptSummary:
        'Staging per-track counts inside an initial CTE enables clean average-of-totals rollup per artist in stage two.',
      conceptSummaryTr:
        'İlk aşamada parça başına dinlenme sayısını çıkarmak, ikinci aşamada sanatçı başına temiz ortalama almayı mümkün kılar.',
      whyItMatters:
        'SQL forbids nested `AVG(COUNT(*))` directly in one query block.',
      whyItMattersTr:
        'SQL tek blokta doğrudan `AVG(COUNT(*))` yazılmasına izin vermez.',
      clauseBreakdown: [
        { clause: 'WITH track_plays AS (...)', role: 'Materializes track-grain play counts cleanly.', example: 'WITH track_plays AS (SELECT t.track_id, t.creator_id, COUNT(s.stream_id) AS play_count ...)' },
      ],
      clauseBreakdownTr: [
        { clause: 'WITH track_plays AS (...)', role: 'Parça düzeyindeki dinlenme sayılarını hazırlar.', example: 'WITH track_plays AS (SELECT t.track_id, t.creator_id, COUNT(s.stream_id) AS play_count ...)' },
      ],
      commonPitfalls: [
        'Using `COUNT(*)` inside `track_plays` turns 0-play tracks into `1`.',
      ],
      commonPitfallsTr: [
        '`track_plays` içinde `COUNT(*)` kullanmak 0 dinlenmeli parçayı `1` sayar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc712',
    code: 'QC-712',
    number: 712,
    title: 'Zero-Filled September Daily Streaming Series',
    titleTr: 'Sıfır Dolgulu Eylül Günlük Akış Serisi',
    priority: 'P2',
    requesterTeam: 'Audience Analytics',
    requesterTeamTr: 'İzleyici Analitiği',
    unitId: 'u07',
    lessonId: 'l35',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Recursive Daily Series Spine',
    topicTr: 'Özyinelemeli Günlük Seri Omurgası',
    datasetId: 'media',
    xp: 155,
    estimatedMinutes: 8,
    businessBrief:
      'Audience Analytics reports daily stream counts across `2025-09-01` through `2025-09-12` without dropping low-activity calendar dates.',
    businessBriefTr:
      'İzleyici Analitiği, `2025-09-01` ile `2025-09-12` arasındaki günlük akış sayısını sessiz günler kaybolmadan raporlamak istiyor.',
    prompt:
      'Generate a contiguous daily date spine from `2025-09-01` through `2025-09-12` inclusive, join streams on stream_date, and output day_date, stream_count (0 if none), and played_minutes (sum of played_sec divided by 60.0, 0.0 if none, rounded to 2 decimal places). Order chronologically by day_date ascending.',
    promptTr:
      '`2025-09-01` ile `2025-09-12` (her ikisi dahil) arasında kesintisiz günlük tarih serisi üretip streams kayıtlarını stream_date üzerinden bağlayın; day_date, stream_count (yoksa 0) ve played_minutes (played_sec toplamı / 60.0, yoksa 0.0, 2 ondalığa yuvarlanmış) sütunlarını day_date artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: day_date, stream_count, played_minutes',
      'Returns strictly 12 consecutive dates from 2025-09-01 through 2025-09-12',
      'Days without streams display 0 and 0.0',
      'Sorted ascending by day_date',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: day_date, stream_count, played_minutes',
      '2025-09-01’den 2025-09-12’ye kesintisiz tam 12 tarih dönmeli',
      'Akış olmayan günlerde 0 ve 0.0 dönmeli',
      'day_date artan sırayla olmalı',
    ],
    expectedColumns: ['day_date', 'stream_count', 'played_minutes'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "WITH RECURSIVE sep_days AS (\n  SELECT DATE('2025-09-01') AS day_date\n  UNION ALL\n  SELECT DATE(day_date, '+1 day')\n  FROM sep_days\n  WHERE day_date < '2025-09-12'\n)\nSELECT d.day_date,\n       COUNT(s.stream_id) AS stream_count,\n       ROUND(COALESCE(SUM(s.played_sec), 0.0) / 60.0, 2) AS played_minutes\nFROM sep_days d\nLEFT JOIN streams s ON s.stream_date = d.day_date\nGROUP BY d.day_date\nORDER BY d.day_date ASC;",
    tutorGuide: {
      conceptSummary:
        'A recursive calendar series left-joined to playback streams guarantees complete daily coverage.',
      conceptSummaryTr:
        'Özyinelemeli tarih serisini sol birleştirmeyle akışlara bağlamak kesintisiz günlük kapsama sağlar.',
      whyItMatters:
        'Missing quiet dates break consecutive week-over-week pacing calculations.',
      whyItMattersTr:
        'Boş tarihlerin eksilmesi haftadan haftaya tempo hesaplamalarını bozar.',
      clauseBreakdown: [
        { clause: "DATE(day_date, '+1 day') ... WHERE day_date < '2025-09-12'", role: 'Generates 12 contiguous dates.', example: "SELECT DATE(day_date, '+1 day') FROM sep_days WHERE day_date < '2025-09-12'" },
      ],
      clauseBreakdownTr: [
        { clause: "DATE(day_date, '+1 day') ... WHERE day_date < '2025-09-12'", role: '12 ardışık tarih üretir.', example: "SELECT DATE(day_date, '+1 day') FROM sep_days WHERE day_date < '2025-09-12'" },
      ],
      commonPitfalls: [
        'Dividing `COALESCE(SUM(...), 0)` by `60` instead of `60.0` loses fractional minutes.',
      ],
      commonPitfallsTr: [
        '`60.0` yerine `60` böleni kullanmak kesirli dakikaları atar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 8 ========================
  {
    id: 'qc811',
    code: 'QC-811',
    number: 811,
    title: 'Track Contribution Within Creator Catalog',
    titleTr: 'Üretici Kataloğu İçinde Parça Payı',
    priority: 'P1',
    requesterTeam: 'A&R Insights',
    requesterTeamTr: 'A&R İçgörüleri',
    unitId: 'u08',
    lessonId: 'l29',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Partitioned Contribution Share',
    topicTr: 'Bölümlenmiş Katkı Payı',
    datasetId: 'media',
    xp: 165,
    estimatedMinutes: 7,
    businessBrief:
      'A&R analysts evaluate whether a creator’s streaming volume depends on one breakout hit or distributes across their catalog by computing each track’s percentage of its creator’s total played seconds.',
    businessBriefTr:
      'A&R analistleri, bir üreticinin başarısının tek bir parçaya mı dayandığını yoksa kataloğa mı yayıldığını görmek için her parçanın kendi üreticisinin toplam dinlenme süresi içindeki payını istiyor.',
    prompt:
      'Join tracks and streams to calculate track_played_sec per track, alongside pct_of_creator_plays (track_played_sec as a percentage of that creator_id’s total played_sec, rounded to 2 decimal places). Return the first 25 rows outputting creator_id, track_id, title, track_played_sec, and pct_of_creator_plays sorted by creator_id ascending, pct_of_creator_plays descending, and track_id ascending.',
    promptTr:
      'tracks ve streams tablolarını bağlayarak her parça için track_played_sec ve pct_of_creator_plays (aynı creator_id toplam oynatma süresi içindeki yüzde payı, 2 ondalığa yuvarlanmış) sütunlarını üretin. İlk 25 satır için creator_id, track_id, title, track_played_sec ve pct_of_creator_plays sütunlarını creator_id artan, pct_of_creator_plays azalan, track_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: creator_id, track_id, title, track_played_sec, pct_of_creator_plays',
      'pct_of_creator_plays sums to ~100.00 within each creator_id',
      'First 25 rows ordered ascending by creator_id, descending by pct_of_creator_plays, ascending by track_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: creator_id, track_id, title, track_played_sec, pct_of_creator_plays',
      'Her creator_id içinde pct_of_creator_plays toplamı ~100.00 olmalı',
      'creator_id artan, pct_of_creator_plays azalan, track_id artan ilk 25 satır dönmeli',
    ],
    expectedColumns: ['creator_id', 'track_id', 'title', 'track_played_sec', 'pct_of_creator_plays'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT t.creator_id, t.track_id, t.title,\n       SUM(s.played_sec) AS track_played_sec,\n       ROUND(100.0 * SUM(s.played_sec) / SUM(SUM(s.played_sec)) OVER (PARTITION BY t.creator_id), 2) AS pct_of_creator_plays\nFROM tracks t\nINNER JOIN streams s ON s.track_id = t.track_id\nGROUP BY t.creator_id, t.track_id, t.title\nORDER BY t.creator_id ASC, pct_of_creator_plays DESC, t.track_id ASC\nLIMIT 25;',
    tutorGuide: {
      conceptSummary:
        'Partitioning the nested sum window by `t.creator_id` gives each track’s share of its creator’s plays without extra joins.',
      conceptSummaryTr:
        'İç içe toplam penceresini `t.creator_id` ile bölümlemek ek birleştirme olmadan her parçanın sanatçı payını hesaplar.',
      whyItMatters:
        'Quantifies catalog hit dependency across all artists in one scan.',
      whyItMattersTr:
        'Tek sorguda tüm sanatçıların tek parça bağımlılığını ölçer.',
      clauseBreakdown: [
        { clause: 'SUM(SUM(s.played_sec)) OVER (PARTITION BY t.creator_id)', role: 'Computes creator total across grouped track rows.', example: 'SUM(SUM(s.played_sec)) OVER (PARTITION BY t.creator_id)' },
      ],
      clauseBreakdownTr: [
        { clause: 'SUM(SUM(s.played_sec)) OVER (PARTITION BY t.creator_id)', role: 'Parça grupları üzerinden sanatçı toplamını alır.', example: 'SUM(SUM(s.played_sec)) OVER (PARTITION BY t.creator_id)' },
      ],
      commonPitfalls: [
        'Missing `PARTITION BY t.creator_id` divides by global platform playback instead of creator total.',
      ],
      commonPitfallsTr: [
        'Bölümlemeyi unutmak sanatçı toplamı yerine tüm platform toplamına böler.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc812',
    code: 'QC-812',
    number: 812,
    title: 'Top 2 Most-Played Tracks Per Genre',
    titleTr: 'Tür Başına En Çok Dinlenen İlk 2 Parça',
    priority: 'P1',
    requesterTeam: 'Editorial Charts',
    requesterTeamTr: 'Editoryal Listeler',
    unitId: 'u08',
    lessonId: 'l30',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Per-Genre Top-N Ranking',
    topicTr: 'Tür Başına İlk-N Sıralama',
    datasetId: 'media',
    xp: 170,
    estimatedMinutes: 7,
    businessBrief:
      'Editorial Charts publishes a balanced Top-2 tracks showcase per `primary_genre` ranked by total seconds streamed.',
    businessBriefTr:
      'Editoryal Listeler ekibi, her `primary_genre` içinde toplam dinlenme saniyesine göre en iyi tam 2 parçayı yayınlamak istiyor.',
    prompt:
      'Join creators, tracks, and streams to sum total_played_sec per track, then rank tracks within each primary_genre from highest total_played_sec to lowest (breaking ties by lowest track_id first) and retain strictly ranks 1 and 2 per genre. Output primary_genre, track_id, title, total_played_sec, and genre_rank ordered by primary_genre ascending and genre_rank ascending.',
    promptTr:
      'creators, tracks ve streams tablolarını bağlayarak parça bazında total_played_sec hesaplayın; ardından her primary_genre içinde en yüksek total_played_sec değerinden en düşüğe (eşitlikte en küçük track_id önce) sıralayıp her türden yalnızca 1. ve 2. sıradaki parçaları alın. primary_genre, track_id, title, total_played_sec ve genre_rank sütunlarını primary_genre artan, genre_rank artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: primary_genre, track_id, title, total_played_sec, genre_rank',
      'Returns strictly 2 tracks per primary_genre (8 rows across 4 genres)',
      'Ordered ascending by primary_genre, then genre_rank',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: primary_genre, track_id, title, total_played_sec, genre_rank',
      'Her tür için tam 2 parça (4 türde toplam 8 satır) dönmeli',
      'primary_genre artan, genre_rank artan sırada olmalı',
    ],
    expectedColumns: ['primary_genre', 'track_id', 'title', 'total_played_sec', 'genre_rank'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'WITH track_totals AS (\n  SELECT c.primary_genre, t.track_id, t.title,\n         SUM(s.played_sec) AS total_played_sec\n  FROM creators c\n  INNER JOIN tracks t ON t.creator_id = c.creator_id\n  INNER JOIN streams s ON s.track_id = t.track_id\n  GROUP BY c.primary_genre, t.track_id, t.title\n),\nranked AS (\n  SELECT primary_genre, track_id, title, total_played_sec,\n         ROW_NUMBER() OVER (PARTITION BY primary_genre ORDER BY total_played_sec DESC, track_id ASC) AS genre_rank\n  FROM track_totals\n)\nSELECT primary_genre, track_id, title, total_played_sec, genre_rank\nFROM ranked\nWHERE genre_rank <= 2\nORDER BY primary_genre ASC, genre_rank ASC;',
    tutorGuide: {
      conceptSummary:
        'Aggregating track plays in stage one and numbering per genre in stage two cleanly extracts balanced Top-2 lists per category.',
      conceptSummaryTr:
        'İlk aşamada parça toplamlarını alıp ikinci aşamada tür içinde numaralandırmak dengeli İlk-2 listeleri üretir.',
      whyItMatters:
        'Prevents long-duration podcasts from dominating global top-streamed charts.',
      whyItMattersTr:
        'Uzun podcast’lerin müzik türlerini liste dışına itmesini engeller.',
      clauseBreakdown: [
        { clause: 'ROW_NUMBER() OVER (PARTITION BY primary_genre ORDER BY total_played_sec DESC, track_id ASC)', role: 'Assigns deterministic rank 1..N per genre.', example: 'ROW_NUMBER() OVER (PARTITION BY primary_genre ORDER BY total_played_sec DESC, track_id ASC)' },
      ],
      clauseBreakdownTr: [
        { clause: 'ROW_NUMBER() OVER (PARTITION BY primary_genre ORDER BY total_played_sec DESC, track_id ASC)', role: 'Her tür içinde 1..N sıra numarası atar.', example: 'ROW_NUMBER() OVER (PARTITION BY primary_genre ORDER BY total_played_sec DESC, track_id ASC)' },
      ],
      commonPitfalls: [
        'Applying window numbering directly without grouping first ranks individual stream events rather than tracks.',
      ],
      commonPitfallsTr: [
        'Önce parça düzeyinde toplam almadan numaralandırmak parça yerine tekil akışları sıralar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 9 ========================
  {
    id: 'qc911',
    code: 'QC-911',
    number: 911,
    title: 'Subscriber Re-Engagement Interval Days',
    titleTr: 'Dinleyici Tekrar Etkileşim Gün Aralığı',
    priority: 'P2',
    requesterTeam: 'Retention Science',
    requesterTeamTr: 'Tutundurma Bilimi',
    unitId: 'u09',
    lessonId: 'l31',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Sequential Return Cadence',
    topicTr: 'Ardışık Dönüş Sıklığı Analizi',
    datasetId: 'media',
    xp: 175,
    estimatedMinutes: 8,
    businessBrief:
      'Retention Science tracks how many calendar days pass between consecutive stream events for each `listener_id` to detect engagement decay.',
    businessBriefTr:
      'Tutundurma Bilimi ekibi, dinleyici kopmalarını saptamak için her `listener_id` adına ardışık akışlar arasında kaç gün geçtiğini ölçmek istiyor.',
    prompt:
      'Across streams partitioned by listener_id and sorted by stream_date ascending and stream_id ascending, compute prev_stream_date and gap_days (whole integer days elapsed between prev_stream_date and stream_date; missing on each listener’s initial stream). Return the first 30 rows ordered by listener_id ascending, stream_date ascending, and stream_id ascending with columns listener_id, stream_id, stream_date, prev_stream_date, and gap_days.',
    promptTr:
      'streams tablosunda her listener_id içinde stream_date artan ve stream_id artan sırada prev_stream_date ve gap_days (prev_stream_date ile stream_date arasındaki tam gün farkı; her dinleyicinin ilk akışında boş) sütunlarını hesaplayın. listener_id, stream_date, stream_id artan sırada ilk 30 satır için listener_id, stream_id, stream_date, prev_stream_date ve gap_days sütunlarını döndürün.',
    acceptanceCriteria: [
      'Exact output columns: listener_id, stream_id, stream_date, prev_stream_date, gap_days',
      'Resets cleanly at each listener_id boundary',
      'First stream per listener leaves prev_stream_date and gap_days missing',
      'First 30 rows ordered ascending by listener_id, stream_date, stream_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: listener_id, stream_id, stream_date, prev_stream_date, gap_days',
      'Her listener_id sınırında sıfırlanmalı',
      'Her dinleyicinin ilk akışında prev_stream_date ve gap_days boş olmalı',
      'listener_id, stream_date, stream_id artan ilk 30 satır dönmeli',
    ],
    expectedColumns: ['listener_id', 'stream_id', 'stream_date', 'prev_stream_date', 'gap_days'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'WITH seq AS (\n  SELECT listener_id, stream_id, stream_date,\n         LAG(stream_date) OVER (PARTITION BY listener_id ORDER BY stream_date ASC, stream_id ASC) AS prev_stream_date\n  FROM streams\n)\nSELECT listener_id, stream_id, stream_date, prev_stream_date,\n       CAST(JULIANDAY(stream_date) - JULIANDAY(prev_stream_date) AS INTEGER) AS gap_days\nFROM seq\nORDER BY listener_id ASC, stream_date ASC, stream_id ASC\nLIMIT 30;',
    tutorGuide: {
      conceptSummary:
        'Partitioned lookback combined with Julian-day subtraction computes inter-session cadence cleanly.',
      conceptSummaryTr:
        'Bölümlenmiş geri bakış ve Julian gün çıkarması oturumlar arası dönüş süresini hatasız hesaplar.',
      whyItMatters:
        'Feeds habit-loop retention models without complex self-joins.',
      whyItMattersTr:
        'Karmaşık öz-birleştirmeler olmadan tutundurma modellerine doğrudan girdi üretir.',
      clauseBreakdown: [
        { clause: 'LAG(stream_date) OVER (PARTITION BY listener_id ...)', role: 'Fetches listener’s prior stream date.', example: 'LAG(stream_date) OVER (PARTITION BY listener_id ORDER BY stream_date ASC, stream_id ASC)' },
      ],
      clauseBreakdownTr: [
        { clause: 'LAG(stream_date) OVER (PARTITION BY listener_id ...)', role: 'Dinleyicinin önceki akış tarihini getirir.', example: 'LAG(stream_date) OVER (PARTITION BY listener_id ORDER BY stream_date ASC, stream_id ASC)' },
      ],
      commonPitfalls: [
        'Forgetting `stream_id ASC` tie-breaking when two streams occur on the same date.',
      ],
      commonPitfallsTr: [
        'Aynı tarihteki çoklu akışlarda `stream_id ASC` kırıcısını unutmak.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc912',
    code: 'QC-912',
    number: 912,
    title: 'Trailing 5-Stream Rolling Playback Average',
    titleTr: 'Son 5 Akışlık Hareketli Dinlenme Ortalaması',
    priority: 'P2',
    requesterTeam: 'Player Quality',
    requesterTeamTr: 'Oynatıcı Kalitesi',
    unitId: 'u09',
    lessonId: 'l32',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Sliding 5-Row Moving Average',
    topicTr: '5 Satırlık Kayan Ortalama Çerçevesi',
    datasetId: 'media',
    xp: 180,
    estimatedMinutes: 8,
    businessBrief:
      'Player Quality smooths playback duration telemetry across consecutive streams using a trailing 5-event moving window.',
    businessBriefTr:
      'Oynatıcı Kalitesi ekibi, ardışık dinlenmelerde ani sıçramaları yumuşatmak için son 5 akışı kapsayan hareketli ortalama hesaplamak istiyor.',
    prompt:
      'Sort streams chronologically by stream_date ascending and stream_id ascending, and return the first 30 rows with stream_id, stream_date, played_sec, and rolling_5_avg_sec (average played_sec across the current row and up to 4 preceding rows, rounded to 2 decimal places).',
    promptTr:
      'streams tablosunu stream_date artan ve stream_id artan sırayla dizerek ilk 30 satır için stream_id, stream_date, played_sec ve rolling_5_avg_sec (mevcut satır ve en fazla önceki 4 satırın played_sec ortalaması, 2 ondalığa yuvarlanmış) sütunlarını döndürün.',
    acceptanceCriteria: [
      'Exact output columns: stream_id, stream_date, played_sec, rolling_5_avg_sec',
      'Physical sliding window covers up to 4 preceding rows through current row',
      'First 30 rows ordered ascending by stream_date, then stream_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: stream_id, stream_date, played_sec, rolling_5_avg_sec',
      'Fiziksel kayan pencere en fazla önceki 4 satırdan mevcut satıra kadar uzanmalı',
      'stream_date ve stream_id artan ilk 30 satır dönmeli',
    ],
    expectedColumns: ['stream_id', 'stream_date', 'played_sec', 'rolling_5_avg_sec'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT stream_id, stream_date, played_sec,\n       ROUND(AVG(played_sec) OVER (\n         ORDER BY stream_date ASC, stream_id ASC\n         ROWS BETWEEN 4 PRECEDING AND CURRENT ROW\n       ), 2) AS rolling_5_avg_sec\nFROM streams\nORDER BY stream_date ASC, stream_id ASC\nLIMIT 30;',
    tutorGuide: {
      conceptSummary:
        'A physical sliding window of 4 preceding rows plus the current row establishes an exact 5-observation moving average.',
      conceptSummaryTr:
        'Önceki 4 satır artı mevcut satır fiziksel penceresi tam 5 gözlemlik hareketli ortalama verir.',
      whyItMatters:
        'Reveals playback engagement shifts smoothly over noisy individual streams.',
      whyItMattersTr:
        'Tekil akış gürültüsünü filtreleyerek dinlenme eğilimini netleştirir.',
      clauseBreakdown: [
        { clause: 'ROWS BETWEEN 4 PRECEDING AND CURRENT ROW', role: 'Bounds sliding frame at 5 streams.', example: 'AVG(played_sec) OVER (ORDER BY stream_date, stream_id ROWS BETWEEN 4 PRECEDING AND CURRENT ROW)' },
      ],
      clauseBreakdownTr: [
        { clause: 'ROWS BETWEEN 4 PRECEDING AND CURRENT ROW', role: 'Kayan pencereyi 5 akışla sınırlar.', example: 'AVG(played_sec) OVER (ORDER BY stream_date, stream_id ROWS BETWEEN 4 PRECEDING AND CURRENT ROW)' },
      ],
      commonPitfalls: [
        'Using `5 PRECEDING` computes a 6-row average instead of 5!',
      ],
      commonPitfallsTr: [
        '`5 PRECEDING` yazmak 5 değil 6 satırlık ortalama hesaplar!',
      ],
    },
    hints: ['Use 4 preceding plus current.'],
    hintsTr: ['Önceki 4 ve mevcut satır.'],
  },

  // ======================== UNIT 10 ========================
  {
    id: 'qc1011',
    code: 'QC-1011',
    number: 1011,
    title: 'Track Completion Covering Index Verification',
    titleTr: 'Parça Tamamlama Kapsayıcı İndeks Doğrulaması',
    priority: 'P1',
    requesterTeam: 'Streaming Storage',
    requesterTeamTr: 'Akış Depolama Ekibi',
    unitId: 'u10',
    lessonId: 'l33',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Covering Index Query Plan',
    topicTr: 'Kapsayıcı İndeks Sorgu Planı',
    datasetId: 'media',
    xp: 190,
    estimatedMinutes: 7,
    businessBrief:
      'Royalty services tally `played_sec` for a given `track_id` and non-skipped status (`skipped = 0`). Create a covering index across all three columns and verify index-only execution via the live query planner.',
    businessBriefTr:
      'Telif servisi belirli bir `track_id` ve `skipped = 0` için `played_sec` değerlerini okuyor. Üç sütunu kapsayan indeksi oluşturup fiziksel plan çıktısında ana tabloya dokunulmadığını doğrulayın.',
    prompt:
      'Create a covering index named `idx_streams_track_skip_sec` on `streams(track_id, skipped, played_sec)`, then output the SQLite query execution plan diagnostics for retrieving played_sec from streams where track_id = 101 and skipped = 0.',
    promptTr:
      '`streams(track_id, skipped, played_sec)` üzerinde `idx_streams_track_skip_sec` adlı kapsayıcı indeksi oluşturun ve track_id = 101 ile skipped = 0 koşulunda yalnızca played_sec okuyan sorgunun fiziksel yürütme planını döndürün.',
    acceptanceCriteria: [
      'Creates covering index strictly named idx_streams_track_skip_sec on streams(track_id, skipped, played_sec)',
      'Query plan shows SEARCH streams USING COVERING INDEX idx_streams_track_skip_sec',
    ],
    acceptanceCriteriaTr: [
      'streams(track_id, skipped, played_sec) üzerinde idx_streams_track_skip_sec indeksi kurulmalı',
      'Planda SEARCH streams USING COVERING INDEX idx_streams_track_skip_sec görülmeli',
    ],
    expectedColumns: ['id', 'parent', 'notused', 'detail'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'CREATE INDEX idx_streams_track_skip_sec ON streams(track_id, skipped, played_sec);\nEXPLAIN QUERY PLAN\nSELECT played_sec\nFROM streams\nWHERE track_id = 101\n  AND skipped = 0;',
    tutorGuide: {
      conceptSummary:
        'Including `played_sec` at the tail of `(track_id, skipped, played_sec)` satisfies both filters and output projection purely from the B-Tree leaf.',
      conceptSummaryTr:
        '`played_sec` alanını indeks sonuna eklemek hem filtreyi hem çıktıyı doğrudan B-Tree yapraklarından okur.',
      whyItMatters:
        'Achieves zero heap-table reads during high-throughput royalty rollups.',
      whyItMattersTr:
        'Yoğun telif hesaplamalarında ana tablo okuma maliyetini sıfıra indirir.',
      clauseBreakdown: [
        { clause: 'CREATE INDEX idx_streams_track_skip_sec ON streams(track_id, skipped, played_sec)', role: 'Builds index-only covering tree.', example: 'CREATE INDEX idx_streams_track_skip_sec ON streams(track_id, skipped, played_sec);' },
      ],
      clauseBreakdownTr: [
        { clause: 'CREATE INDEX idx_streams_track_skip_sec ON streams(track_id, skipped, played_sec)', role: 'Kapsayıcı B-Tree indeksi kurar.', example: 'CREATE INDEX idx_streams_track_skip_sec ON streams(track_id, skipped, played_sec);' },
      ],
      commonPitfalls: [
        'Selecting `stream_date` breaks covering status because it is absent from the index.',
      ],
      commonPitfallsTr: [
        'İndeks dışından `stream_date` okumak kapsayıcı indeks avantajını bozar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc1012',
    code: 'QC-1012',
    number: 1012,
    title: 'Idempotent Creator Royalty Cache Upsert',
    titleTr: 'Tekrarlanabilir Üretici Telif Önbelleği Upsert',
    priority: 'P1',
    requesterTeam: 'Payout Platform',
    requesterTeamTr: 'Ödeme Platformu',
    unitId: 'u10',
    lessonId: 'l36',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Idempotent Conflict Upsert',
    topicTr: 'Çakışma Güvenli Upsert',
    datasetId: 'media',
    xp: 190,
    estimatedMinutes: 8,
    businessBrief:
      'Payout Platform refreshes creator payout ledger caches incrementally: colliding `creator_id` entries overwrite `payout_usd` while new creators insert cleanly.',
    businessBriefTr:
      'Ödeme Platformu, üretici telif önbelleğini artımlı güncellerken çakışan `creator_id` satırlarının `payout_usd` değerini yenilemek ve yenilerini eklemek istiyor.',
    prompt:
      'Create a temporary table `creator_payout_cache` with `creator_id` (integer primary key) and `payout_usd` (real >= 0). Seed (1, 420.50) and (2, 310.00), then apply an incoming batch with (1, 585.25) and (3, 740.00) so colliding IDs update payout_usd and new IDs insert. Output all rows ordered from highest payout_usd to lowest.',
    promptTr:
      '`creator_id` (tam sayı birincil anahtar) ve `payout_usd` (>= 0 gerçek sayı) sütunlarına sahip geçici `creator_payout_cache` tablosunu oluşturun. (1, 420.50) ve (2, 310.00) satırlarını ekleyin; ardından çakışan kimliklerin payout_usd değerini güncelleyip yenilerini ekleyecek biçimde (1, 585.25) ve (3, 740.00) toplu verisini işleyin. Tüm satırları payout_usd azalan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: creator_id, payout_usd',
      'Returns 3 rows: (3, 740.00), (1, 585.25), (2, 310.00)',
      'Colliding creator_id 1 updates smoothly without duplicate key error',
      'Sorted descending by payout_usd',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: creator_id, payout_usd',
      '3 satır dönmeli: (3, 740.00), (1, 585.25), (2, 310.00)',
      'Çakışan creator_id 1 hata vermeden güncellenmeli',
      'payout_usd azalan sırada olmalı',
    ],
    expectedColumns: ['creator_id', 'payout_usd'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'DROP TABLE IF EXISTS creator_payout_cache;\nCREATE TEMP TABLE creator_payout_cache (\n  creator_id INTEGER PRIMARY KEY,\n  payout_usd REAL NOT NULL CHECK (payout_usd >= 0)\n);\nINSERT INTO creator_payout_cache VALUES (1, 420.50), (2, 310.00);\nINSERT INTO creator_payout_cache VALUES (1, 585.25), (3, 740.00)\nON CONFLICT(creator_id) DO UPDATE SET payout_usd = excluded.payout_usd;\nSELECT creator_id, payout_usd\nFROM creator_payout_cache\nORDER BY payout_usd DESC;',
    tutorGuide: {
      conceptSummary:
        'Idempotent conflict-resolution upserts safely merge updated metrics without deleting non-colliding entries.',
      conceptSummaryTr:
        'Çakışma yönetimli upsert diğer satırları silmeden güncellenmiş telif değerlerini atomik olarak birleştirir.',
      whyItMatters:
        'Enables safe retries across payout micro-batches.',
      whyItMattersTr:
        'Ödeme mikro-partilerinin hata sonrası güvenle tekrar çalıştırılmasını sağlar.',
      clauseBreakdown: [
        { clause: 'ON CONFLICT(creator_id) DO UPDATE SET payout_usd = excluded.payout_usd', role: 'Updates colliding payouts cleanly.', example: 'ON CONFLICT(creator_id) DO UPDATE SET payout_usd = excluded.payout_usd' },
      ],
      clauseBreakdownTr: [
        { clause: 'ON CONFLICT(creator_id) DO UPDATE SET payout_usd = excluded.payout_usd', role: 'Çakışan ödemeleri günceller.', example: 'ON CONFLICT(creator_id) DO UPDATE SET payout_usd = excluded.payout_usd' },
      ],
      commonPitfalls: [
        'Missing `DROP TABLE IF EXISTS` fails when re-running inside the same SQLite session.',
      ],
      commonPitfallsTr: [
        'Tekrarlı çalıştırmalarda hata almamak için `DROP TABLE IF EXISTS` unutulmamalıdır.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  // ======================== EXPANSION TICKETS ========================
  {
    id: 'qc215',
    code: 'QC-215',
    number: 215,
    title: 'August–September Public Playlist Spotlight',
    titleTr: 'Ağustos–Eylül Herkese Açık Çalma Listesi Seçkisi',
    priority: 'P2',
    requesterTeam: 'Discovery Curation',
    requesterTeamTr: 'Keşif Kürasyonu',
    unitId: 'u02',
    lessonId: 'l07',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Boolean Flag & Inclusive Date Range Filtering',
    topicTr: 'Mantıksal Bayrak ve Kapsayıcı Tarih Aralığı',
    datasetId: 'media',
    xp: 75,
    estimatedMinutes: 4,
    businessBrief:
      'Discovery Curation features newly published public community playlists created during August and September 2025.',
    businessBriefTr:
      'Keşif Kürasyonu ekibi, Ağustos ve Eylül 2025 döneminde oluşturulmuş herkese açık topluluk çalma listelerini öne çıkarır.',
    prompt:
      'From playlists, return the 25 newest public playlists (is_public = 1) with created_date between `2025-08-01` and `2025-09-30` inclusive. Output playlist_id, listener_id, playlist_name, and created_date ordered descending by created_date, then ascending by playlist_id.',
    promptTr:
      'playlists tablosundan herkese açık (is_public = 1) ve created_date değeri `2025-08-01` ile `2025-09-30` arasında (sınırlar dahil) olan en yeni 25 çalma listesini; playlist_id, listener_id, playlist_name ve created_date sütunlarıyla created_date azalan, eşitlikte playlist_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: playlist_id, listener_id, playlist_name, created_date',
      'Only public playlists created within 2025-08-01..2025-09-30 inclusive',
      'First 25 rows ordered descending by created_date, ascending by playlist_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: playlist_id, listener_id, playlist_name, created_date',
      'Yalnızca 2025-08-01..2025-09-30 aralığındaki herkese açık listeler dönmeli',
      'created_date azalan, playlist_id artan ilk 25 satır dönmeli',
    ],
    expectedColumns: ['playlist_id', 'listener_id', 'playlist_name', 'created_date'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT playlist_id, listener_id, playlist_name, created_date\nFROM playlists\nWHERE is_public = 1\n  AND created_date BETWEEN '2025-08-01' AND '2025-09-30'\nORDER BY created_date DESC, playlist_id ASC\nLIMIT 25;",
    tutorGuide: {
      conceptSummary:
        'ISO calendar strings preserve lexicographical chronological order inside inclusive range checks.',
      conceptSummaryTr:
        'ISO tarih metinleri kapsayıcı aralık kontrollerinde alfabetik olarak doğru kronolojik sırayı korur.',
      whyItMatters:
        'Private playlists must remain hidden from public discovery feeds.',
      whyItMattersTr:
        'Özel (private) çalma listeleri herkese açık keşif akışlarına sızmamalıdır.',
      clauseBreakdown: [
        { clause: "WHERE is_public = 1 AND created_date BETWEEN '2025-08-01' AND '2025-09-30'", role: 'Enforces public visibility and inclusive date window.', example: "WHERE is_public = 1 AND created_date BETWEEN '2025-08-01' AND '2025-09-30'" },
      ],
      clauseBreakdownTr: [
        { clause: "WHERE is_public = 1 AND created_date BETWEEN '2025-08-01' AND '2025-09-30'", role: 'Açık görünürlük ve kapsayıcı tarih aralığını uygular.', example: "WHERE is_public = 1 AND created_date BETWEEN '2025-08-01' AND '2025-09-30'" },
      ],
      commonPitfalls: [
        'Forgetting `is_public = 1` exposes private listener collections.',
      ],
      commonPitfallsTr: [
        '`is_public = 1` koşulunu unutmak gizli kullanıcı listelerini açığa çıkarır.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc415',
    code: 'QC-415',
    number: 415,
    title: 'Monthly Creator Royalty Disbursement Reconciliation',
    titleTr: 'Aylık İçerik Üreticisi Telif Ödeme Mutabakatı',
    priority: 'P1',
    requesterTeam: 'Creator Finance',
    requesterTeamTr: 'İçerik Üreticisi Finansı',
    unitId: 'u04',
    lessonId: 'l15',
    tier: 2,
    rank: 'easy',
    tierLabel: 'Grouping & Logic',
    topic: 'Multi-Key Monthly Ledger Aggregation',
    topicTr: 'Çok Anahtarlı Aylık Defter Kümeleme',
    datasetId: 'media',
    xp: 100,
    estimatedMinutes: 5,
    businessBrief:
      'Creator Finance reconciles monthly royalty payouts split by settlement status (`paid`, `scheduled`, `held`) before releasing Treasury wire batches.',
    businessBriefTr:
      'İçerik Üreticisi Finansı ekibi, banka transferlerinden önce aylık telif ödemelerini ödeme durumuna (`paid`, `scheduled`, `held`) göre özetler.',
    prompt:
      'Group creator_payouts by period_month and payout_status to output period_month, payout_status, payout_count, total_royalty_usd (sum of gross_royalty_usd rounded to 2 decimals), and avg_royalty_usd (average gross_royalty_usd rounded to 2 decimals). Sort chronologically by period_month ascending, then descending by total_royalty_usd, then ascending by payout_status.',
    promptTr:
      'creator_payouts tablosunu period_month ve payout_status bazında gruplayarak period_month, payout_status, payout_count, total_royalty_usd (gross_royalty_usd toplamı 2 ondalığa yuvarlı) ve avg_royalty_usd (gross_royalty_usd ortalaması 2 ondalığa yuvarlı) sütunlarını period_month artan, total_royalty_usd azalan ve payout_status artan sırada döndürün.',
    acceptanceCriteria: [
      'Exact output columns: period_month, payout_status, payout_count, total_royalty_usd, avg_royalty_usd',
      'Groups strictly by (period_month, payout_status)',
      'Ordered ascending by period_month, descending by total_royalty_usd, ascending by payout_status',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: period_month, payout_status, payout_count, total_royalty_usd, avg_royalty_usd',
      'Gruplama tam olarak (period_month, payout_status) düzeyinde olmalı',
      'period_month artan, total_royalty_usd azalan, payout_status artan sırada dönmeli',
    ],
    expectedColumns: ['period_month', 'payout_status', 'payout_count', 'total_royalty_usd', 'avg_royalty_usd'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT period_month, payout_status,\n       COUNT(*) AS payout_count,\n       ROUND(SUM(gross_royalty_usd), 2) AS total_royalty_usd,\n       ROUND(AVG(gross_royalty_usd), 2) AS avg_royalty_usd\nFROM creator_payouts\nGROUP BY period_month, payout_status\nORDER BY period_month ASC, total_royalty_usd DESC, payout_status ASC;',
    tutorGuide: {
      conceptSummary:
        'Grouping by period and settlement status isolates cash-settled obligations from scheduled and held reserves in one summary.',
      conceptSummaryTr:
        'Dönem ve ödeme durumuna göre gruplama fiilen ödenen tutarları planlanmış ve bloke edilmiş kalemlerden ayırır.',
      whyItMatters:
        'Finance teams need exact dollar totals per status to balance monthly close ledgers.',
      whyItMattersTr:
        'Finans ekipleri aylık kapanış defterlerini denkleştirmek için durum bazında kesin tutarlara ihtiyaç duyar.',
      clauseBreakdown: [
        { clause: 'GROUP BY period_month, payout_status', role: 'Creates one cell per month and settlement state.', example: 'GROUP BY period_month, payout_status' },
      ],
      clauseBreakdownTr: [
        { clause: 'GROUP BY period_month, payout_status', role: 'Her ay ve ödeme durumu için tek hücre üretir.', example: 'GROUP BY period_month, payout_status' },
      ],
      commonPitfalls: [
        'Forgetting `payout_status` inside grouping mixes held payouts with paid disbursements.',
      ],
      commonPitfallsTr: [
        'Gruplamaya `payout_status` eklememek bloke edilmiş ödemeleri ödenenlerle toplar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc615',
    code: 'QC-615',
    number: 615,
    title: 'Above-Own-Average Paid Creator Royalties',
    titleTr: 'Kendi Ortalamasını Aşan Ödenmiş Telif Kayıtları',
    priority: 'P1',
    requesterTeam: 'Royalty Operations',
    requesterTeamTr: 'Telif Operasyonları',
    unitId: 'u06',
    lessonId: 'l26',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Correlated Creator Payout Spike Detection',
    topicTr: 'İlişkili İçerik Üreticisi Telif Sıçraması Tespiti',
    datasetId: 'media',
    xp: 145,
    estimatedMinutes: 7,
    businessBrief:
      'Royalty Operations flags creator payout months whose settled `paid` royalty surpasses that specific creator’s own average payout across all recorded periods.',
    businessBriefTr:
      'Telif Operasyonları, gerçekleşmiş (`paid`) aylık ödemesi ilgili içerik üreticisinin tüm dönemlerdeki kendi ortalama ödemesini aşan ayları tespit eder.',
    prompt:
      'Joining creator_payouts with creators, retrieve the top 25 settled `paid` payouts (payout_status = `paid`) whose gross_royalty_usd is strictly greater than that same creator_id’s overall average gross_royalty_usd across all rows in creator_payouts. Output payout_id, creator_id, creator_name, period_month, and gross_royalty_usd ordered descending by gross_royalty_usd, then ascending by payout_id.',
    promptTr:
      'creator_payouts ile creators tablolarını birleştirerek payout_status değeri `paid` olan VE gross_royalty_usd tutarı aynı creator_id için tüm creator_payouts satırlarındaki ortalama gross_royalty_usd değerinden kesinlikle büyük olan en yüksek 25 ödemeyi; payout_id, creator_id, creator_name, period_month ve gross_royalty_usd sütunlarıyla gross_royalty_usd azalan, payout_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: payout_id, creator_id, creator_name, period_month, gross_royalty_usd',
      'Retains only paid payouts strictly exceeding that creator’s overall average payout',
      'First 25 rows ordered descending by gross_royalty_usd, ascending by payout_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: payout_id, creator_id, creator_name, period_month, gross_royalty_usd',
      'Yalnızca kendi genel ortalamasını aşan paid ödemeler dönmeli',
      'gross_royalty_usd azalan, payout_id artan ilk 25 satır dönmeli',
    ],
    expectedColumns: ['payout_id', 'creator_id', 'creator_name', 'period_month', 'gross_royalty_usd'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT cp.payout_id, cp.creator_id, c.creator_name, cp.period_month, cp.gross_royalty_usd\nFROM creator_payouts cp\nINNER JOIN creators c ON c.creator_id = cp.creator_id\nWHERE cp.payout_status = 'paid'\n  AND cp.gross_royalty_usd > (\n    SELECT AVG(cp2.gross_royalty_usd)\n    FROM creator_payouts cp2\n    WHERE cp2.creator_id = cp.creator_id\n  )\nORDER BY cp.gross_royalty_usd DESC, cp.payout_id ASC\nLIMIT 25;",
    tutorGuide: {
      conceptSummary:
        'A correlated threshold benchmarks each payout row against that creator’s own baseline without collapsing payout grain.',
      conceptSummaryTr:
        'İlişkili eşik değeri her ödeme satırını daraltmadan üreticinin kendi geçmiş ortalamasıyla kıyaslar.',
      whyItMatters:
        'Spots viral catalog spikes for mid-tier artists without comparing them to mega-studios.',
      whyItMattersTr:
        'Orta ölçekli sanatçıların sıçramalarını büyük stüdyolarla kıyaslamadan yakalar.',
      clauseBreakdown: [
        { clause: 'WHERE cp2.creator_id = cp.creator_id', role: 'Binds inner average dynamically to outer creator.', example: 'AND cp.gross_royalty_usd > (SELECT AVG(cp2.gross_royalty_usd) FROM creator_payouts cp2 WHERE cp2.creator_id = cp.creator_id)' },
      ],
      clauseBreakdownTr: [
        { clause: 'WHERE cp2.creator_id = cp.creator_id', role: 'İç ortalamayı dış satırdaki üreticiye bağlar.', example: 'AND cp.gross_royalty_usd > (SELECT AVG(cp2.gross_royalty_usd) FROM creator_payouts cp2 WHERE cp2.creator_id = cp.creator_id)' },
      ],
      commonPitfalls: [
        'Forgetting `cp2.creator_id = cp.creator_id` turns the personal baseline into a global average.',
      ],
      commonPitfallsTr: [
        '`cp2.creator_id = cp.creator_id` bağlantısını unutmak kişisel eşiği küresel ortalamaya çevirir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc715',
    code: 'QC-715',
    number: 715,
    title: 'Creator Catalog Size & Paid Royalty Scorecard',
    titleTr: 'İçerik Üreticisi Parça Sayısı ve Ödenmiş Telif Karnesi',
    priority: 'P1',
    requesterTeam: 'Artist Relations',
    requesterTeamTr: 'Sanatçı İlişkileri',
    unitId: 'u07',
    lessonId: 'l28',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Fan-Out-Free Catalog & Royalty Reconciliation',
    topicTr: 'Çoğalmasız Katalog ve Telif Mutabakatı',
    datasetId: 'media',
    xp: 160,
    estimatedMinutes: 7,
    businessBrief:
      'Artist Relations pairs each creator’s total published track count with their cumulative settled (`paid`) royalty earnings without allowing multiple tracks to multiply payout totals.',
    businessBriefTr:
      'Sanatçı İlişkileri, her içerik üreticisinin parça sayısını gerçekleşmiş (`paid`) telif kazancıyla birleştirir; çok sayıda parça ödeme toplamlarını katlamamalıdır.',
    prompt:
      'For the first 25 creators sorted descending by paid_royalty_usd then ascending by creator_id, report creator_id, creator_name, primary_genre, track_count (0 if none), and paid_royalty_usd (sum of gross_royalty_usd where payout_status is `paid` rounded to 2 decimals, 0.0 if none).',
    promptTr:
      'paid_royalty_usd azalan ve eşitlikte creator_id artan sıradaki ilk 25 içerik üreticisi için creator_id, creator_name, primary_genre, track_count (yoksa 0) ve paid_royalty_usd (payout_status değeri `paid` olan ödemelerin 2 ondalığa yuvarlı toplamı, yoksa 0.0) sütunlarını döndürün.',
    acceptanceCriteria: [
      'Exact output columns: creator_id, creator_name, primary_genre, track_count, paid_royalty_usd',
      'Tracks and paid payouts do not multiply one another',
      'Missing counts or payouts default to 0 / 0.0',
      'First 25 rows ordered descending by paid_royalty_usd, ascending by creator_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: creator_id, creator_name, primary_genre, track_count, paid_royalty_usd',
      'Parçalar ve ödemeler birbirini çarparak sayıları şişirmemeli',
      'Eksik metrikler 0 / 0.0 dönmeli',
      'paid_royalty_usd azalan, creator_id artan ilk 25 satır dönmeli',
    ],
    expectedColumns: ['creator_id', 'creator_name', 'primary_genre', 'track_count', 'paid_royalty_usd'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "WITH track_stats AS (\n  SELECT creator_id, COUNT(*) AS track_count\n  FROM tracks\n  GROUP BY creator_id\n),\npayout_stats AS (\n  SELECT creator_id, ROUND(SUM(gross_royalty_usd), 2) AS paid_royalty_usd\n  FROM creator_payouts\n  WHERE payout_status = 'paid'\n  GROUP BY creator_id\n)\nSELECT c.creator_id, c.creator_name, c.primary_genre,\n       COALESCE(ts.track_count, 0) AS track_count,\n       COALESCE(ps.paid_royalty_usd, 0.0) AS paid_royalty_usd\nFROM creators c\nLEFT JOIN track_stats ts ON ts.creator_id = c.creator_id\nLEFT JOIN payout_stats ps ON ps.creator_id = c.creator_id\nORDER BY paid_royalty_usd DESC, c.creator_id ASC\nLIMIT 25;",
    tutorGuide: {
      conceptSummary:
        'Aggregating tracks and settled payouts to creator_id grain before left joining prevents M:N catalog-to-payout explosion.',
      conceptSummaryTr:
        'Parçaları ve ödenmiş telifleri birleştirmeden önce creator_id düzeyinde özetlemek M:N satır patlamasını önler.',
      whyItMatters:
        'A creator with 5 tracks and 4 payouts produces 20 joined rows if aggregated together directly.',
      whyItMattersTr:
        '5 parçası ve 4 ödemesi olan bir sanatçıyı doğrudan birleştirmek tüm toplamları 20 satır üzerinden çarpar.',
      clauseBreakdown: [
        { clause: 'WITH track_stats AS (...), payout_stats AS (...)', role: 'Isolates both 1:N creator branches cleanly.', example: 'WITH track_stats AS (...), payout_stats AS (...)' },
      ],
      clauseBreakdownTr: [
        { clause: 'WITH track_stats AS (...), payout_stats AS (...)', role: 'İki 1:N dalı temiz biçimde ayırır.', example: 'WITH track_stats AS (...), payout_stats AS (...)' },
      ],
      commonPitfalls: [
        'Forgetting `WHERE payout_status = \'paid\'` counts scheduled or held royalties as paid.',
      ],
      commonPitfallsTr: [
        '`payout_status = \'paid\'` koşulunu unutmak planlanmış/bloke ödemeleri de katar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc1015',
    code: 'QC-1015',
    number: 1015,
    title: 'Creator Payout Hold Composite Index Verification',
    titleTr: 'Bloke Telif Ödemeleri Bileşik İndeks Doğrulaması',
    priority: 'P1',
    requesterTeam: 'Payout Platform',
    requesterTeamTr: 'Ödeme Platformu',
    unitId: 'u10',
    lessonId: 'l33',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Equality-First Settlement Indexing',
    topicTr: 'Eşitlik-Öncelikli Ödeme İndeksleme',
    datasetId: 'media',
    xp: 190,
    estimatedMinutes: 7,
    businessBrief:
      'Payout compliance audits `creator_payouts` by exact `payout_status` combined with a recent `period_month` slice. Create the Equality-First composite index and verify physical index usage.',
    businessBriefTr:
      'Ödeme uyumluluğu ekranları `creator_payouts` tablosunda kesin `payout_status` eşitliği ve güncel `period_month` aralığıyla sorgu çalıştırır. Doğru indeks sırasını kurup yürütme planını doğrulayın.',
    prompt:
      'Create a composite index named `idx_payouts_status_month` on `creator_payouts(payout_status, period_month)`, then output the SQLite query execution plan diagnostics for retrieving payout_id, creator_id, and gross_royalty_usd where payout_status equals `held` and period_month is on or after `2025-07`.',
    promptTr:
      '`creator_payouts(payout_status, period_month)` üzerinde `idx_payouts_status_month` adlı bileşik indeksi oluşturun ve ardından payout_status = `held` ile period_month >= `2025-07` koşuluyla payout_id, creator_id ve gross_royalty_usd çeken sorgunun fiziksel yürütme planı satırlarını döndürün.',
    acceptanceCriteria: [
      'Creates composite index strictly named idx_payouts_status_month on creator_payouts(payout_status, period_month)',
      'Query plan output reports SEARCH creator_payouts USING INDEX idx_payouts_status_month',
    ],
    acceptanceCriteriaTr: [
      'creator_payouts(payout_status, period_month) üzerinde tam olarak idx_payouts_status_month bileşik indeksi kurulmalı',
      'Yürütme planı SEARCH creator_payouts USING INDEX idx_payouts_status_month göstermeli',
    ],
    expectedColumns: ['id', 'parent', 'notused', 'detail'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "CREATE INDEX idx_payouts_status_month ON creator_payouts(payout_status, period_month);\nEXPLAIN QUERY PLAN\nSELECT payout_id, creator_id, gross_royalty_usd\nFROM creator_payouts\nWHERE payout_status = 'held'\n  AND period_month >= '2025-07';",
    tutorGuide: {
      conceptSummary:
        'Ordering exact-match status keys ahead of month range filters yields a contiguous index range seek.',
      conceptSummaryTr:
        'Kesin durum anahtarını aylık tarih aralığının önüne koymak bitişik bir indeks araması sağlar.',
      whyItMatters:
        'Prevents scanning thousands of settled historical royalty rows during compliance triage.',
      whyItMattersTr:
        'Uyum incelemesi sırasında geçmiş ödenmiş binlerce satırın taranmasını engeller.',
      clauseBreakdown: [
        { clause: 'CREATE INDEX idx_payouts_status_month ON creator_payouts(payout_status, period_month)', role: 'Builds Equality-First index matching the compliance filter.', example: 'CREATE INDEX idx_payouts_status_month ON creator_payouts(payout_status, period_month);' },
      ],
      clauseBreakdownTr: [
        { clause: 'CREATE INDEX idx_payouts_status_month ON creator_payouts(payout_status, period_month)', role: 'Uyum filtresine uygun eşitlik-öncelikli indeksi kurar.', example: 'CREATE INDEX idx_payouts_status_month ON creator_payouts(payout_status, period_month);' },
      ],
      commonPitfalls: [
        'Reversing key order or altering the index name breaks plan verification.',
      ],
      commonPitfallsTr: [
        'Sütun sırasını ters kurmak veya indeks adını değiştirmek plan doğrulamasını bozar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
];
