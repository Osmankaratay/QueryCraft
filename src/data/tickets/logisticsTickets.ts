import type { SqlTicket } from '../../types';

export const LOGISTICS_TICKETS: SqlTicket[] = [
  // ======================== UNIT 1 ========================
  {
    id: 'qc107',
    code: 'QC-107',
    number: 107,
    title: 'Carrier Freight Rate Projection',
    titleTr: 'Taşıyıcı Navlun Ücret Projeksiyonu',
    priority: 'P3',
    requesterTeam: 'Procurement',
    requesterTeamTr: 'Satın Alma',
    unitId: 'u01',
    lessonId: 'l02',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Projection & Arithmetic Alias',
    topicTr: 'Sütun Seçimi ve Aritmetik Takma Ad',
    datasetId: 'logistics',
    xp: 60,
    estimatedMinutes: 3,
    businessBrief:
      'Logistics Procurement benchmarks contracted carrier pricing by projecting a standardized 100 kg shipment quote across every freight partner.',
    businessBriefTr:
      'Lojistik Satın Alma ekibi, tüm taşıyıcı iş ortaklarını kıyaslamak için standart 100 kg gönderi maliyetini hesaplamak istiyor.',
    prompt:
      'Using carriers, return carrier_id, carrier_name, transport_mode, cost_per_kg, and sample_100kg_cost (cost_per_kg multiplied by 100, rounded to 2 decimal places). Sort from lowest sample_100kg_cost to highest, breaking ties by lowest carrier_id first.',
    promptTr:
      'carriers tablosundan carrier_id, carrier_name, transport_mode, cost_per_kg ve sample_100kg_cost (cost_per_kg × 100, 2 ondalık basamağa yuvarlanmış) sütunlarını en düşük sample_100kg_cost değerinden en yükseğe, eşitlikte en küçük carrier_id önce gelecek şekilde döndürün.',
    acceptanceCriteria: [
      'Exact output columns: carrier_id, carrier_name, transport_mode, cost_per_kg, sample_100kg_cost',
      'sample_100kg_cost equals cost_per_kg * 100 rounded to 2 decimal places',
      'Sorted ascending by sample_100kg_cost, then ascending by carrier_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: carrier_id, carrier_name, transport_mode, cost_per_kg, sample_100kg_cost',
      'sample_100kg_cost değeri 2 ondalığa yuvarlanmış cost_per_kg * 100 olmalı',
      'sample_100kg_cost artan, carrier_id artan sırada olmalı',
    ],
    expectedColumns: ['carrier_id', 'carrier_name', 'transport_mode', 'cost_per_kg', 'sample_100kg_cost'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT carrier_id, carrier_name, transport_mode, cost_per_kg,\n       ROUND(cost_per_kg * 100, 2) AS sample_100kg_cost\nFROM carriers\nORDER BY sample_100kg_cost ASC, carrier_id ASC;',
    tutorGuide: {
      conceptSummary:
        'Inline projection expressions calculate standardized comparison columns cleanly on read.',
      conceptSummaryTr:
        'Satır içi hesaplamalar okuma sırasında standartlaştırılmış kıyas sütunları üretir.',
      whyItMatters:
        'Normalized 100 kg rate cards allow Procurement to compare Air, Ground, and Ocean bids side by side.',
      whyItMattersTr:
        '100 kg bazlı normalize fiyatlar farklı taşıma modlarını yan yana kıyaslamayı kolaylaştırır.',
      clauseBreakdown: [
        { clause: 'ROUND(cost_per_kg * 100, 2) AS sample_100kg_cost', role: 'Computes 100kg benchmark cost.', example: 'ROUND(cost_per_kg * 100, 2) AS sample_100kg_cost' },
      ],
      clauseBreakdownTr: [
        { clause: 'ROUND(cost_per_kg * 100, 2) AS sample_100kg_cost', role: '100 kg birim fiyatını hesaplar.', example: 'ROUND(cost_per_kg * 100, 2) AS sample_100kg_cost' },
      ],
      commonPitfalls: [
        'Sorting descending puts the priciest Air carriers at the top instead of cheapest Ocean lines.',
      ],
      commonPitfallsTr: [
        'Azalan sıralamak en ucuz denizyolu yerine en pahalı havayolunu başa getirir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc108',
    code: 'QC-108',
    number: 108,
    title: 'Paginated Second Tier Heavy Freight Slice',
    titleTr: 'Sayfalanmış İkinci Ağır Yük Dilimi',
    priority: 'P3',
    requesterTeam: 'Load Planning',
    requesterTeamTr: 'Yük Planlama',
    unitId: 'u01',
    lessonId: 'l05',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Deterministic Offset Pagination',
    topicTr: 'Deterministik Kaydırmalı Sayfalama',
    datasetId: 'logistics',
    xp: 65,
    estimatedMinutes: 3,
    businessBrief:
      'Load Planning dashboards render heavy shipments in pages of 10 manifests sorted heaviest-first. Engineers need exact Page 2 output (skipping the first 10 heaviest loads).',
    businessBriefTr:
      'Yük Planlama ekranları ağır gönderileri 10’arlık sayfalar halinde listeliyor. Mühendisler en ağır ilk 10 yükü atlayıp tam olarak 2. sayfayı (sonraki 10 gönderiyi) istiyor.',
    prompt:
      'Sort all shipments from heaviest weight_kg to lightest, breaking ties by lowest shipment_id first. Skip the first 10 rows and return strictly the next 10 rows with shipment_id, warehouse_id, carrier_id, weight_kg, and shipped_date.',
    promptTr:
      'shipments tablosundaki tüm gönderileri en ağır weight_kg değerinden en hafife, eşitlikte en küçük shipment_id önce gelecek şekilde sıralayın. İlk 10 satırı atlayıp sonraki tam 10 satırın shipment_id, warehouse_id, carrier_id, weight_kg ve shipped_date sütunlarını döndürün.',
    acceptanceCriteria: [
      'Exact output columns: shipment_id, warehouse_id, carrier_id, weight_kg, shipped_date',
      'Returns Page 2 (rows 11 through 20 when sorted heaviest-first)',
      'Ordered descending by weight_kg, ascending by shipment_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: shipment_id, warehouse_id, carrier_id, weight_kg, shipped_date',
      'En ağırdan sıralamada 11 ile 20. satırlar arası (2. sayfa) dönmeli',
      'weight_kg azalan, shipment_id artan sırada olmalı',
    ],
    expectedColumns: ['shipment_id', 'warehouse_id', 'carrier_id', 'weight_kg', 'shipped_date'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT shipment_id, warehouse_id, carrier_id, weight_kg, shipped_date\nFROM shipments\nORDER BY weight_kg DESC, shipment_id ASC\nLIMIT 10 OFFSET 10;',
    tutorGuide: {
      conceptSummary:
        'Deterministic tie-broken sorting combined with page size and skip offset guarantees zero duplicate or skipped rows across pages.',
      conceptSummaryTr:
        'Eşitlik kırıcılı deterministik sıralama ile sayfa sınırı ve kaydırma birleşimi sayfalar arası kaymaları önler.',
      whyItMatters:
        'Without a unique tie-breaker, Page 1 and Page 2 can overlap or omit equal-weight manifests.',
      whyItMattersTr:
        'Tekil eşitlik kırıcı olmadan 1. ve 2. sayfa arasında satır tekrarı veya atlama yaşanabilir.',
      clauseBreakdown: [
        { clause: 'ORDER BY weight_kg DESC, shipment_id ASC LIMIT 10 OFFSET 10', role: 'Slices rows 11–20 reliably.', example: 'ORDER BY weight_kg DESC, shipment_id ASC LIMIT 10 OFFSET 10' },
      ],
      clauseBreakdownTr: [
        { clause: 'ORDER BY weight_kg DESC, shipment_id ASC LIMIT 10 OFFSET 10', role: '11–20. satırları güvenle alır.', example: 'ORDER BY weight_kg DESC, shipment_id ASC LIMIT 10 OFFSET 10' },
      ],
      commonPitfalls: [
        'Using `OFFSET 11` accidentally skips the 11th manifest.',
      ],
      commonPitfallsTr: [
        '`OFFSET 11` yazmak 11. sıradaki yükü yanlışlıkla atlar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 2 ========================
  {
    id: 'qc207',
    code: 'QC-207',
    number: 207,
    title: 'Mid-Weight Regional Carrier Dispatch Band',
    titleTr: 'Orta Ağırlıklı Bölgesel Taşıyıcı Sevkiyat Bandı',
    priority: 'P2',
    requesterTeam: 'Freight Brokerage',
    requesterTeamTr: 'Yük Aracılığı',
    unitId: 'u02',
    lessonId: 'l07',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Inclusive Range & Set Membership',
    topicTr: 'Kapsayıcı Aralık ve Küme Üyeliği',
    datasetId: 'logistics',
    xp: 75,
    estimatedMinutes: 4,
    businessBrief:
      'Freight Brokerage audits medium-pallet dispatches weighing 300.0 kg through 600.0 kg inclusive that moved via contracted Ground/Air partners (carriers 10, 11, or 13).',
    businessBriefTr:
      'Yük Aracılığı ekibi, 10, 11 veya 13 numaralı taşıyıcılarla taşınan ve ağırlığı 300.0 kg ile 600.0 kg (sınırlar dahil) arasında olan sevkiyatları inceliyor.',
    prompt:
      'Using shipments, output shipment_id, warehouse_id, carrier_id, and weight_kg for manifests handled by carrier_id 10, 11, or 13 with weight_kg ranging from 300.0 through 600.0 inclusive. Return the first 25 rows ordered by weight_kg descending, breaking ties by shipment_id ascending.',
    promptTr:
      'shipments tablosundan carrier_id değeri 10, 11 veya 13 olan ve weight_kg değeri 300.0 ile 600.0 (dahil) aralığında bulunan ilk 25 sevkiyatın shipment_id, warehouse_id, carrier_id ve weight_kg sütunlarını weight_kg azalan, eşitlikte shipment_id artan sırayla getirin.',
    acceptanceCriteria: [
      'Exact output columns: shipment_id, warehouse_id, carrier_id, weight_kg',
      'Only carriers 10, 11, 13 within [300.0, 600.0] inclusive appear',
      'First 25 rows ordered descending by weight_kg, ascending by shipment_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: shipment_id, warehouse_id, carrier_id, weight_kg',
      'Yalnızca [300.0, 600.0] aralığındaki 10, 11, 13 taşıyıcıları dönmeli',
      'weight_kg azalan, shipment_id artan ilk 25 satır dönmeli',
    ],
    expectedColumns: ['shipment_id', 'warehouse_id', 'carrier_id', 'weight_kg'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT shipment_id, warehouse_id, carrier_id, weight_kg\nFROM shipments\nWHERE carrier_id IN (10, 11, 13)\n  AND weight_kg BETWEEN 300.0 AND 600.0\nORDER BY weight_kg DESC, shipment_id ASC\nLIMIT 25;',
    tutorGuide: {
      conceptSummary:
        'Combining discrete carrier sets with closed numeric intervals prevents edge boundary truncation.',
      conceptSummaryTr:
        'Ayrık taşıyıcı kümesini kapalı ağırlık aralığıyla birleştirmek sınır değer kaybını önler.',
      whyItMatters:
        'Rebate brackets depend on inclusive boundary checks.',
      whyItMattersTr:
        'Navlun indirim dilimleri sınır değerlerin kapsanmasına bağlıdır.',
      clauseBreakdown: [
        { clause: 'WHERE carrier_id IN (...) AND weight_kg BETWEEN ...', role: 'Filters partner IDs and closed weight band.', example: 'WHERE carrier_id IN (10, 11, 13) AND weight_kg BETWEEN 300.0 AND 600.0' },
      ],
      clauseBreakdownTr: [
        { clause: 'WHERE carrier_id IN (...) AND weight_kg BETWEEN ...', role: 'Taşıyıcı kümesiyle kapalı ağırlık bandını birleştirir.', example: 'WHERE carrier_id IN (10, 11, 13) AND weight_kg BETWEEN 300.0 AND 600.0' },
      ],
      commonPitfalls: [
        'Forgetting `.0` or inclusive endpoints drops 300.0 or 600.0 kg loads.',
      ],
      commonPitfallsTr: [
        'Kapsayıcı sınır kullanmamak tam 300.0 ve 600.0 yüklerini eler.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc208',
    code: 'QC-208',
    number: 208,
    title: 'Cargo & Express Carrier Pattern Filter',
    titleTr: 'Kargo ve Ekspres Taşıyıcı Desen Filtresi',
    priority: 'P3',
    requesterTeam: 'Network Sourcing',
    requesterTeamTr: 'Ağ Kaynak Yönetimi',
    unitId: 'u02',
    lessonId: 'l08',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Wildcard Substring Matching',
    topicTr: 'Alt Metin Desen Eşleştirme',
    datasetId: 'logistics',
    xp: 75,
    estimatedMinutes: 4,
    businessBrief:
      'Network Sourcing is consolidating brand nomenclature and needs every carrier whose name contains either `Cargo` or `Freight` (case-insensitive match) while excluding Ocean mode carriers.',
    businessBriefTr:
      'Ağ Kaynak Yönetimi, denizyolu (`Ocean`) modunu hariç tutarak adında `Cargo` veya `Freight` kelimesi geçen tüm taşıyıcıların listesini çıkarmak istiyor.',
    prompt:
      'From carriers, return carrier_id, carrier_name, transport_mode, and cost_per_kg for partners whose carrier_name contains `Cargo` or `Freight` and whose transport_mode is not `Ocean`. Sort by carrier_id ascending.',
    promptTr:
      'carriers tablosundan transport_mode değeri `Ocean` olmayan ve carrier_name alanında `Cargo` veya `Freight` geçen taşıyıcıların carrier_id, carrier_name, transport_mode ve cost_per_kg sütunlarını carrier_id artan sırayla getirin.',
    acceptanceCriteria: [
      'Exact output columns: carrier_id, carrier_name, transport_mode, cost_per_kg',
      'Matches Cargo or Freight substring while excluding Ocean transport_mode',
      'Sorted ascending by carrier_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: carrier_id, carrier_name, transport_mode, cost_per_kg',
      'Ocean hariç tutulup Cargo veya Freight içeren adlar eşleşmeli',
      'carrier_id artan sırayla listelenmeli',
    ],
    expectedColumns: ['carrier_id', 'carrier_name', 'transport_mode', 'cost_per_kg'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT carrier_id, carrier_name, transport_mode, cost_per_kg\nFROM carriers\nWHERE (carrier_name LIKE '%Cargo%' OR carrier_name LIKE '%Freight%')\n  AND transport_mode <> 'Ocean'\nORDER BY carrier_id ASC;",
    tutorGuide: {
      conceptSummary:
        'Wrapping wildcard disjunctions in parentheses keeps the mode exclusion strictly enforced on every pattern match.',
      conceptSummaryTr:
        'Joker desen OR koşullarını parantezlemek, mod dışlama kuralının her iki desene de uygulanmasını sağlar.',
      whyItMatters:
        'Unparenthesized mode filters can leak Ocean carriers matching one of the substrings.',
      whyItMattersTr:
        'Parantez olmadığında desenlerden biri Ocean taşıyıcısını sızdırabilir.',
      clauseBreakdown: [
        { clause: "(carrier_name LIKE '%Cargo%' OR ...) AND transport_mode <> 'Ocean'", role: 'Groups text matches before mode filter.', example: "WHERE (carrier_name LIKE '%Cargo%' OR carrier_name LIKE '%Freight%') AND transport_mode <> 'Ocean'" },
      ],
      clauseBreakdownTr: [
        { clause: "(carrier_name LIKE '%Cargo%' OR ...) AND transport_mode <> 'Ocean'", role: 'Metin eşleşmelerini gruplayıp modu dışlar.', example: "WHERE (carrier_name LIKE '%Cargo%' OR carrier_name LIKE '%Freight%') AND transport_mode <> 'Ocean'" },
      ],
      commonPitfalls: [
        'Dropping parentheses causes `Cargo` to bypass the Ocean exclusion.',
      ],
      commonPitfallsTr: [
        'Parantezleri unutmak `Cargo` eşleşmesinin `Ocean` dışlamasını atlamasına yol açar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 3 ========================
  {
    id: 'qc307',
    code: 'QC-307',
    number: 307,
    title: 'Active In-Transit Manifest Watchlist',
    titleTr: 'Yoldaki Aktif Sevkiyat İzleme Listesi',
    priority: 'P1',
    requesterTeam: 'Control Tower',
    requesterTeamTr: 'Kontrol Kulesi',
    unitId: 'u03',
    lessonId: 'l09',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Missing Arrival State Isolation',
    topicTr: 'Eksik Teslimat Durumu İzolasyonu',
    datasetId: 'logistics',
    xp: 80,
    estimatedMinutes: 4,
    businessBrief:
      'Control Tower dispatchers monitor open in-transit shipments that do not yet have a recorded `actual_hours` delivery time.',
    businessBriefTr:
      'Kontrol Kulesi operatörleri, henüz `actual_hours` teslimat süresi kaydedilmemiş açık (yoldaki) sevkiyatları anlık izliyor.',
    prompt:
      'From shipments, retrieve shipment_id, warehouse_id, carrier_id, weight_kg, and shipped_date exclusively for open manifests whose actual_hours is missing. Sort chronologically by shipped_date ascending, breaking ties by shipment_id ascending (first 25 rows).',
    promptTr:
      'shipments tablosundan yalnızca actual_hours değeri eksik/boş olan açık sevkiyatların shipment_id, warehouse_id, carrier_id, weight_kg ve shipped_date sütunlarını getirin. shipped_date artan, eşitlikte shipment_id artan sırayla ilk 25 satırı döndürün.',
    acceptanceCriteria: [
      'Exact output columns: shipment_id, warehouse_id, carrier_id, weight_kg, shipped_date',
      'Only manifests missing actual_hours are included',
      'First 25 rows ordered ascending by shipped_date, then shipment_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: shipment_id, warehouse_id, carrier_id, weight_kg, shipped_date',
      'Yalnızca actual_hours alanı eksik sevkiyatlar dahil edilmeli',
      'shipped_date ve shipment_id artan sırada ilk 25 satır dönmeli',
    ],
    expectedColumns: ['shipment_id', 'warehouse_id', 'carrier_id', 'weight_kg', 'shipped_date'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT shipment_id, warehouse_id, carrier_id, weight_kg, shipped_date\nFROM shipments\nWHERE actual_hours IS NULL\nORDER BY shipped_date ASC, shipment_id ASC\nLIMIT 25;',
    tutorGuide: {
      conceptSummary:
        'Explicitly checking for unknown/missing values cleanly isolates open in-flight manifests.',
      conceptSummaryTr:
        'Eksik değer kontrolü teslimatı henüz tamamlanmamış açık sevkiyatları hatasız yakalar.',
      whyItMatters:
        'Equality against NULL returns zero rows silently, hiding open shipments.',
      whyItMattersTr:
        '`= NULL` karşılaştırması sessizce sıfır satır döndürerek yoldaki yükleri gizler.',
      clauseBreakdown: [
        { clause: 'WHERE actual_hours IS NULL', role: 'Matches in-transit shipments cleanly.', example: 'WHERE actual_hours IS NULL' },
      ],
      clauseBreakdownTr: [
        { clause: 'WHERE actual_hours IS NULL', role: 'Yoldaki sevkiyatları doğrudan süzer.', example: 'WHERE actual_hours IS NULL' },
      ],
      commonPitfalls: [
        'Writing `actual_hours = NULL` yields an empty result.',
      ],
      commonPitfallsTr: [
        '`actual_hours = NULL` yazmak boş sonuç kümesi döndürür.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc308',
    code: 'QC-308',
    number: 308,
    title: 'Precise Transit Utilization Ratio',
    titleTr: 'Hassas Transit Süre Kullanım Oranı',
    priority: 'P2',
    requesterTeam: 'SLA Engineering',
    requesterTeamTr: 'SLA Mühendisliği',
    unitId: 'u03',
    lessonId: 'l12',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Floating-Point Division & Zero Guard',
    topicTr: 'Ondalıklı Bölme ve Sıfır Koruması',
    datasetId: 'logistics',
    xp: 85,
    estimatedMinutes: 4,
    businessBrief:
      'Both `actual_hours` and `sla_hours` are stored as integers in `shipments`. Dividing them naively triggers integer truncation, wiping out SLA utilization precision.',
    businessBriefTr:
      '`shipments` tablosunda `actual_hours` ve `sla_hours` tam sayı olarak tutulur. Doğrudan bölmek ondalık hassasiyeti yuttuğu için SLA kullanım yüzdesi doğru hesaplanmalıdır.',
    prompt:
      'For delivered shipments (where actual_hours is present), return shipment_id, sla_hours, actual_hours, and sla_pct (100.0 * actual_hours / sla_hours safely guarded against zero sla_hours and rounded to 1 decimal place). Output the 25 highest sla_pct manifests sorted descending by sla_pct and ascending by shipment_id.',
    promptTr:
      'Teslim edilmiş (actual_hours alanı dolu) sevkiyatlar için shipment_id, sla_hours, actual_hours ve sla_pct (100.0 * actual_hours / sla_hours değerinin sıfır bölen korumalı ve 1 ondalığa yuvarlanmış hali) sütunlarını üretin. En yüksek sla_pct değerinden en düşüğe, eşitlikte shipment_id artan ilk 25 satırı getirin.',
    acceptanceCriteria: [
      'Exact output columns: shipment_id, sla_hours, actual_hours, sla_pct',
      'Includes only delivered shipments with non-missing actual_hours',
      'Preserves floating-point precision rounded to 1 decimal place and guards zero divisor',
      'First 25 rows ordered descending by sla_pct, ascending by shipment_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: shipment_id, sla_hours, actual_hours, sla_pct',
      'Yalnızca actual_hours değeri dolu teslimatlar dahil edilmeli',
      'Ondalık hassasiyet 1 basamak yuvarlanmalı ve sıfır bölme koruması olmalı',
      'sla_pct azalan, shipment_id artan ilk 25 satır dönmeli',
    ],
    expectedColumns: ['shipment_id', 'sla_hours', 'actual_hours', 'sla_pct'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT shipment_id, sla_hours, actual_hours,\n       ROUND(100.0 * actual_hours / NULLIF(sla_hours, 0), 1) AS sla_pct\nFROM shipments\nWHERE actual_hours IS NOT NULL\nORDER BY sla_pct DESC, shipment_id ASC\nLIMIT 25;',
    tutorGuide: {
      conceptSummary:
        'Promoting integer dividends with float multipliers and guarding divisors with zero-to-null conversion eliminates truncation and zero-divide crashes.',
      conceptSummaryTr:
        'Tam sayı bölmeyi ondalığa yükseltmek ve böleni sıfır korumasına almak kesme ve çökme hatalarını önler.',
      whyItMatters:
        'SQLite integer division drops fractional hours silently when both operands are integers.',
      whyItMattersTr:
        'İki taraf da tam sayı olduğunda SQLite ondalık kısmı sessizce atar.',
      clauseBreakdown: [
        { clause: 'ROUND(100.0 * actual_hours / NULLIF(sla_hours, 0), 1)', role: 'Forces float math and converts 0 divisor to NULL.', example: 'ROUND(100.0 * actual_hours / NULLIF(sla_hours, 0), 1)' },
      ],
      clauseBreakdownTr: [
        { clause: 'ROUND(100.0 * actual_hours / NULLIF(sla_hours, 0), 1)', role: 'Ondalık bölme ve sıfır koruması sağlar.', example: 'ROUND(100.0 * actual_hours / NULLIF(sla_hours, 0), 1)' },
      ],
      commonPitfalls: [
        'Multiplying by `100` instead of `100.0` leaves integer division active in SQLite.',
      ],
      commonPitfallsTr: [
        '`100.0` yerine `100` yazmak SQLite’da hala tam sayı bölmesi uygular.',
      ],
    },
    hints: ['Guard divisor against zero.'],
    hintsTr: ['Böleni sıfıra karşı koru.'],
  },

  // ======================== UNIT 4 ========================
  {
    id: 'qc407',
    code: 'QC-407',
    number: 407,
    title: 'Warehouse Freight Tonnage & Weight Spread',
    titleTr: 'Depo Yük Tonajı ve Ağırlık Dağılımı',
    priority: 'P2',
    requesterTeam: 'Hub Capacity Planning',
    requesterTeamTr: 'Merkez Kapasite Planlama',
    unitId: 'u04',
    lessonId: 'l15',
    tier: 2,
    rank: 'easy',
    tierLabel: 'Aggregation & Logic',
    topic: 'Multi-Metric Summary KPIs',
    topicTr: 'Çoklu Özet İstatistikleri',
    datasetId: 'logistics',
    xp: 90,
    estimatedMinutes: 5,
    businessBrief:
      'Hub Capacity engineers monitor min, average, max, and total cargo weight dispatched out of each `warehouse_id` to size dock cranes properly.',
    businessBriefTr:
      'Merkez Kapasite mühendisleri, rampa ekipmanlarını boyutlandırmak için her `warehouse_id` çıkışındaki minimum, ortalama, maksimum ve toplam kargo ağırlığını görmek istiyor.',
    prompt:
      'From shipments, summarize per warehouse_id: shipment_count, total_kg (rounded to 1 decimal place), avg_kg (rounded to 1 decimal place), and max_kg (rounded to 1 decimal place). Sort from highest total_kg to lowest.',
    promptTr:
      'shipments tablosundan her warehouse_id için shipment_count, total_kg (1 ondalığa yuvarlanmış), avg_kg (1 ondalığa yuvarlanmış) ve max_kg (1 ondalığa yuvarlanmış) değerlerini total_kg azalan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: warehouse_id, shipment_count, total_kg, avg_kg, max_kg',
      'All weight metrics rounded to 1 decimal place',
      'Ordered descending by total_kg',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: warehouse_id, shipment_count, total_kg, avg_kg, max_kg',
      'Tüm ağırlık metrikleri 1 ondalığa yuvarlanmalı',
      'total_kg azalan sırada listelenmeli',
    ],
    expectedColumns: ['warehouse_id', 'shipment_count', 'total_kg', 'avg_kg', 'max_kg'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT warehouse_id,\n       COUNT(*) AS shipment_count,\n       ROUND(SUM(weight_kg), 1) AS total_kg,\n       ROUND(AVG(weight_kg), 1) AS avg_kg,\n       ROUND(MAX(weight_kg), 1) AS max_kg\nFROM shipments\nGROUP BY warehouse_id\nORDER BY total_kg DESC;',
    tutorGuide: {
      conceptSummary:
        'Combining multiple aggregate reducers in one grouping pass yields comprehensive facility workload profiles.',
      conceptSummaryTr:
        'Tek gruplama taramasında birden fazla kümeleme fonksiyonu kullanmak tesis yük profilini eksiksiz çıkarır.',
      whyItMatters:
        'Averages alone miss heavy single-pallet crane limits captured by MAX.',
      whyItMattersTr:
        'Yalnızca ortalama görmek tekil ağır yüklerin gerektirdiği maksimum kapasiteyi gizler.',
      clauseBreakdown: [
        { clause: 'SUM / AVG / MAX ... GROUP BY warehouse_id', role: 'Aggregates freight distribution per warehouse.', example: 'GROUP BY warehouse_id ORDER BY total_kg DESC' },
      ],
      clauseBreakdownTr: [
        { clause: 'SUM / AVG / MAX ... GROUP BY warehouse_id', role: 'Depo başına yük dağılımını hesaplar.', example: 'GROUP BY warehouse_id ORDER BY total_kg DESC' },
      ],
      commonPitfalls: [
        'Omitting `ROUND(..., 1)` introduces long floating decimals in `AVG` and `SUM`.',
      ],
      commonPitfallsTr: [
        'Yuvarlamayı unutmak ondalık basamaklarda uzun kaymalara neden olur.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc408',
    code: 'QC-408',
    number: 408,
    title: 'Carrier SLA Breach Rate Scorecard',
    titleTr: 'Taşıyıcı SLA İhlal Oranı Karnesi',
    priority: 'P1',
    requesterTeam: 'Carrier Management',
    requesterTeamTr: 'Taşıyıcı Yönetimi',
    unitId: 'u04',
    lessonId: 'l17',
    tier: 2,
    rank: 'easy',
    tierLabel: 'Aggregation & Logic',
    topic: 'Conditional SLA Breach Pivot',
    topicTr: 'Koşullu SLA İhlal Pivotu',
    datasetId: 'logistics',
    xp: 105,
    estimatedMinutes: 6,
    businessBrief:
      'Carrier Management measures SLA compliance strictly across completed deliveries (`actual_hours` recorded), flagging manifests where `actual_hours` exceeded promised `sla_hours`.',
    businessBriefTr:
      'Taşıyıcı Yönetimi, yalnızca teslim edilmiş (`actual_hours` dolu) gönderiler üzerinden `actual_hours` süresi söz verilen `sla_hours` süresini aşan sevkiyatların yüzdesini ölçüyor.',
    prompt:
      'Among delivered shipments (where actual_hours is present), calculate delivered_count, breach_count (deliveries where actual_hours > sla_hours), and breach_pct (percentage of delivered shipments breaching SLA, rounded to 2 decimal places) per carrier_id. Sort from highest breach_pct to lowest, breaking ties by carrier_id ascending.',
    promptTr:
      'Teslim edilmiş (actual_hours alanı dolu) shipments kayıtları üzerinden her carrier_id için delivered_count, breach_count (actual_hours > sla_hours olanlar) ve breach_pct (teslim edilenler içindeki ihlal yüzdesi, 2 ondalığa yuvarlanmış) değerlerini hesaplayın. En yüksek breach_pct değerinden en düşüğe, eşitlikte carrier_id artan sıralayın.',
    acceptanceCriteria: [
      'Exact output columns: carrier_id, delivered_count, breach_count, breach_pct',
      'In-transit rows missing actual_hours are excluded',
      'Sorted descending by breach_pct, then ascending by carrier_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: carrier_id, delivered_count, breach_count, breach_pct',
      'actual_hours alanı boş yoldaki gönderiler dışlanmalı',
      'breach_pct azalan, eşitlikte carrier_id artan sırada olmalı',
    ],
    expectedColumns: ['carrier_id', 'delivered_count', 'breach_count', 'breach_pct'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT carrier_id,\n       COUNT(*) AS delivered_count,\n       SUM(CASE WHEN actual_hours > sla_hours THEN 1 ELSE 0 END) AS breach_count,\n       ROUND(100.0 * SUM(CASE WHEN actual_hours > sla_hours THEN 1 ELSE 0 END) / COUNT(*), 2) AS breach_pct\nFROM shipments\nWHERE actual_hours IS NOT NULL\nGROUP BY carrier_id\nORDER BY breach_pct DESC, carrier_id ASC;',
    tutorGuide: {
      conceptSummary:
        'Filtering out open in-transit rows before conditionally summing SLA violations isolates true carrier performance.',
      conceptSummaryTr:
        'Yoldaki açık gönderileri baştan eleyip koşullu ihlal toplamı almak gerçek taşıyıcı performansını ölçer.',
      whyItMatters:
        'Including in-transit shipments in the denominator artificially lowers carrier breach rates.',
      whyItMattersTr:
        'Henüz varmamış gönderileri paydaya katmak ihlal oranını yapay olarak düşürür.',
      clauseBreakdown: [
        { clause: 'WHERE actual_hours IS NOT NULL', role: 'Restricts denominator to completed deliveries.', example: 'WHERE actual_hours IS NOT NULL' },
      ],
      clauseBreakdownTr: [
        { clause: 'WHERE actual_hours IS NOT NULL', role: 'Paydayı yalnızca tamamlanan teslimatlarla sınırlar.', example: 'WHERE actual_hours IS NOT NULL' },
      ],
      commonPitfalls: [
        'Using `>=` counts exact on-time deliveries at `actual_hours = sla_hours` as breaches.',
      ],
      commonPitfallsTr: [
        '`>` yerine `>=` kullanmak tam zamanında gelen gönderileri ihlal sayar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 5 ========================
  {
    id: 'qc507',
    code: 'QC-507',
    number: 507,
    title: 'Freight Spend Breakdown by Transport Mode',
    titleTr: 'Taşıma Moduna Göre Navlun Harcama Özeti',
    priority: 'P1',
    requesterTeam: 'Logistics Finance',
    requesterTeamTr: 'Lojistik Finansı',
    unitId: 'u05',
    lessonId: 'l19',
    tier: 3,
    rank: 'normal',
    tierLabel: 'Multi-Table Joins',
    topic: 'Rate-Card Join Multiplication',
    topicTr: 'Tarife Tablosu Birleştirme Çarpımı',
    datasetId: 'logistics',
    xp: 115,
    estimatedMinutes: 5,
    businessBrief:
      'Shipment manifests store cargo weight while contracted per-kg freight rates live in `carriers`. Finance wants total freight spend summed across Air, Ground, and Ocean transport modes.',
    businessBriefTr:
      'Sevkiyatlar kargo ağırlığını tutarken sözleşmeli kg ücretleri `carriers` tablosundadır. Finans ekibi Air, Ground ve Ocean modları bazında toplam navlun harcamasını istiyor.',
    prompt:
      'Join shipments to carriers to calculate shipment_count and total_freight_spend (sum of weight_kg * cost_per_kg, rounded to 2 decimal places) per transport_mode. Sort from highest total_freight_spend to lowest.',
    promptTr:
      'shipments ve carriers tablolarını bağlayarak her transport_mode için shipment_count ve total_freight_spend (weight_kg * cost_per_kg toplamı, 2 ondalığa yuvarlanmış) değerlerini total_freight_spend azalan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: transport_mode, shipment_count, total_freight_spend',
      'Joins strictly at shipment-to-carrier grain (no delivery_logs fan-out)',
      'Sorted descending by total_freight_spend',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: transport_mode, shipment_count, total_freight_spend',
      'Yalnızca sevkiyat-taşıyıcı düzeyinde birleştirme yapılmalı (delivery_logs eklenmemeli)',
      'total_freight_spend azalan sırada dönmeli',
    ],
    expectedColumns: ['transport_mode', 'shipment_count', 'total_freight_spend'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT c.transport_mode,\n       COUNT(s.shipment_id) AS shipment_count,\n       ROUND(SUM(s.weight_kg * c.cost_per_kg), 2) AS total_freight_spend\nFROM shipments s\nINNER JOIN carriers c ON c.carrier_id = s.carrier_id\nGROUP BY c.transport_mode\nORDER BY total_freight_spend DESC;',
    tutorGuide: {
      conceptSummary:
        'Joining shipment facts to carrier rate dimensions lets you multiply row-level weight by rate before rolling up by mode.',
      conceptSummaryTr:
        'Sevkiyatları taşıyıcı tarifesiyle birleştirmek satır düzeyinde ağırlık × birim ücreti mod bazında toplamanızı sağlar.',
      whyItMatters:
        'Multiplying SUM(weight) by AVG(rate) is mathematically invalid across mixed-rate carriers.',
      whyItMattersTr:
        'Toplam ağırlığı ortalama tarifeyle çarpmak farklı taşıyıcı oranlarında yanlış sonuç verir.',
      clauseBreakdown: [
        { clause: 'SUM(s.weight_kg * c.cost_per_kg)', role: 'Computes exact shipment cost per manifest.', example: 'ROUND(SUM(s.weight_kg * c.cost_per_kg), 2)' },
      ],
      clauseBreakdownTr: [
        { clause: 'SUM(s.weight_kg * c.cost_per_kg)', role: 'Her sevkiyatın gerçek maliyetini hesaplar.', example: 'ROUND(SUM(s.weight_kg * c.cost_per_kg), 2)' },
      ],
      commonPitfalls: [
        'Joining `delivery_logs` multiplies shipment cost by checkpoint scan count.',
      ],
      commonPitfallsTr: [
        '`delivery_logs` eklemek maliyeti tarama sayısıyla çarpar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc508',
    code: 'QC-508',
    number: 508,
    title: 'Unscanned Shipments Missing Checkpoints',
    titleTr: 'Kontrol Noktası Taraması Eksik Sevkiyatlar',
    priority: 'P2',
    requesterTeam: 'Tracking Telemetry',
    requesterTeamTr: 'Takip Telemetrisi',
    unitId: 'u05',
    lessonId: 'l21',
    tier: 3,
    rank: 'normal',
    tierLabel: 'Multi-Table Joins',
    topic: 'Left-Anti Join Audit',
    topicTr: 'Sol Dışlama (Anti-Join) Denetimi',
    datasetId: 'logistics',
    xp: 115,
    estimatedMinutes: 5,
    businessBrief:
      'Scanner blind spots leave some dispatched manifests without any tracking record in `delivery_logs`. Telemetry engineers need the first 25 unscanned shipments.',
    businessBriefTr:
      'Tarayıcı kör noktaları yüzünden bazı gönderilerin `delivery_logs` tablosunda hiç tarama kaydı bulunmuyor. Mühendisler tarama kaydı olmayan ilk 25 sevkiyatı görmek istiyor.',
    prompt:
      'Return shipment_id, warehouse_id, carrier_id, and shipped_date for rows in shipments that have zero matching rows in delivery_logs. Output the first 25 rows sorted by shipment_id ascending.',
    promptTr:
      'shipments tablosunda olup delivery_logs tablosunda hiçbir eşleşen tarama kaydı bulunmayan ilk 25 sevkiyatın shipment_id, warehouse_id, carrier_id ve shipped_date sütunlarını shipment_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: shipment_id, warehouse_id, carrier_id, shipped_date',
      'Only manifests with zero delivery_logs appear',
      'First 25 rows ordered ascending by shipment_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: shipment_id, warehouse_id, carrier_id, shipped_date',
      'Yalnızca 0 delivery_logs kaydı olan sevkiyatlar yer almalı',
      'shipment_id artan sırada ilk 25 satır dönmeli',
    ],
    expectedColumns: ['shipment_id', 'warehouse_id', 'carrier_id', 'shipped_date'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT s.shipment_id, s.warehouse_id, s.carrier_id, s.shipped_date\nFROM shipments s\nLEFT JOIN delivery_logs dl ON dl.shipment_id = s.shipment_id\nWHERE dl.log_id IS NULL\nORDER BY s.shipment_id ASC\nLIMIT 25;',
    tutorGuide: {
      conceptSummary:
        'Left-preserving outer joins paired with a null check on the right primary key catch missing telemetry streams cleanly.',
      conceptSummaryTr:
        'Sol koruyucu dış birleştirme sonrası sağ birincil anahtarın boşluğunu test etmek eksik taramaları yakalar.',
      whyItMatters:
        'Detects silent barcode-scanner outages across regional fulfillment gates.',
      whyItMattersTr:
        'Bölgesel kapılardaki sessiz barkod okuyucu kesintilerini saptar.',
      clauseBreakdown: [
        { clause: 'LEFT JOIN delivery_logs dl ... WHERE dl.log_id IS NULL', role: 'Retains unscanned manifests only.', example: 'LEFT JOIN delivery_logs dl ON dl.shipment_id = s.shipment_id WHERE dl.log_id IS NULL' },
      ],
      clauseBreakdownTr: [
        { clause: 'LEFT JOIN delivery_logs dl ... WHERE dl.log_id IS NULL', role: 'Yalnızca taramasız gönderileri bırakır.', example: 'LEFT JOIN delivery_logs dl ON dl.shipment_id = s.shipment_id WHERE dl.log_id IS NULL' },
      ],
      commonPitfalls: [
        'Using an inner join yields zero unscanned rows.',
      ],
      commonPitfallsTr: [
        'İç birleştirme kullanmak taramasız kayıtların tamamını düşürür.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 6 ========================
  {
    id: 'qc607',
    code: 'QC-607',
    number: 607,
    title: 'Multi-Modal Air & Ocean Dispatch Hubs',
    titleTr: 'Hem Havayolu Hem Denizyolu Çıkışlı Merkezler',
    priority: 'P2',
    requesterTeam: 'Intermodal Network',
    requesterTeamTr: 'İntermodal Ağ Planlama',
    unitId: 'u06',
    lessonId: 'l24',
    tier: 3,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Set Intersection',
    topicTr: 'Küme Kesişimi',
    datasetId: 'logistics',
    xp: 130,
    estimatedMinutes: 6,
    businessBrief:
      'Intermodal planners need the list of `warehouse_id` hubs that dispatched BOTH `Air` freight AND `Ocean` freight manifests.',
    businessBriefTr:
      'İntermodal planlama ekibi, hem `Air` (havayolu) hem de `Ocean` (denizyolu) sevkiyatı çıkışı yapmış olan ortak `warehouse_id` merkezlerini bulmak istiyor.',
    prompt:
      'Return warehouse_id values representing hubs that appear on shipments carried by an `Air` carrier AND also appear on shipments carried by an `Ocean` carrier. Sort ascending by warehouse_id.',
    promptTr:
      'Hem `Air` modundaki bir taşıyıcıyla sevkiyat yapmış hem de `Ocean` modundaki bir taşıyıcıyla sevkiyat yapmış ortak warehouse_id değerlerini artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output column: warehouse_id',
      'Includes strictly warehouses that dispatched both Air and Ocean shipments',
      'Ordered ascending by warehouse_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunu: warehouse_id',
      'Yalnızca hem Air hem Ocean sevkiyatı yapan depolar dönmeli',
      'warehouse_id artan sırayla listelenmeli',
    ],
    expectedColumns: ['warehouse_id'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT s.warehouse_id\nFROM shipments s\nINNER JOIN carriers c ON c.carrier_id = s.carrier_id\nWHERE c.transport_mode = 'Air'\nINTERSECT\nSELECT s.warehouse_id\nFROM shipments s\nINNER JOIN carriers c ON c.carrier_id = s.carrier_id\nWHERE c.transport_mode = 'Ocean'\nORDER BY warehouse_id ASC;",
    tutorGuide: {
      conceptSummary:
        'Intersecting two aligned ID streams isolates entities appearing simultaneously in both subsets.',
      conceptSummaryTr:
        'Hizalanmış iki kimlik akışının kesişimini almak her iki kümede de bulunan merkezleri doğrudan çıkarır.',
      whyItMatters:
        'A single-row filter (`Air AND Ocean`) is impossible on one shipment row because each carrier has only one mode.',
      whyItMattersTr:
        'Tek satırda hem Air hem Ocean olamayacağı için küme kesişimi doğal çözümdür.',
      clauseBreakdown: [
        { clause: 'INTERSECT', role: 'Keeps warehouse_ids present in both Air and Ocean streams.', example: "WHERE c.transport_mode = 'Air' INTERSECT ... WHERE c.transport_mode = 'Ocean'" },
      ],
      clauseBreakdownTr: [
        { clause: 'INTERSECT', role: 'İki mod kümesinde de ortak olan depoları tutar.', example: "WHERE c.transport_mode = 'Air' INTERSECT ... WHERE c.transport_mode = 'Ocean'" },
      ],
      commonPitfalls: [
        'Writing `WHERE transport_mode = \'Air\' AND transport_mode = \'Ocean\'` always evaluates false.',
      ],
      commonPitfallsTr: [
        'Tek WHERE içinde `Air AND Ocean` yazmak her zaman 0 satır döndürür.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc608',
    code: 'QC-608',
    number: 608,
    title: 'Above-Carrier-Average Heavy Cargo Shipments',
    titleTr: 'Taşıyıcı Ortalaması Üstü Ağır Yük Sevkiyatları',
    priority: 'P2',
    requesterTeam: 'Fleet Engineering',
    requesterTeamTr: 'Filo Mühendisliği',
    unitId: 'u06',
    lessonId: 'l26',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Correlated Group Benchmark',
    topicTr: 'İlişkili Grup Kıyaslaması',
    datasetId: 'logistics',
    xp: 135,
    estimatedMinutes: 6,
    businessBrief:
      'Ocean carriers carry 1,000+ kg loads while Air carriers carry ~100 kg parcels, so a global average hides heavy Air shipments. Fleet Engineering compares each manifest strictly against its own assigned carrier’s average cargo weight.',
    businessBriefTr:
      'Denizyolu 1000+ kg taşırken havayolu ~100 kg taşıdığı için küresel ortalama ağır havayolu yüklerini gizler. Filo Mühendisliği her gönderiyi kendi taşıyıcısının ortalama ağırlığıyla kıyaslamak istiyor.',
    prompt:
      'From shipments, identify rows whose weight_kg is strictly greater than the average weight_kg of shipments assigned to that same carrier_id. Return the first 25 rows outputting shipment_id, carrier_id, warehouse_id, and weight_kg sorted by weight_kg descending, breaking ties by shipment_id ascending.',
    promptTr:
      'shipments tablosundan weight_kg değeri aynı carrier_id’ye atanmış tüm gönderilerin ortalama weight_kg değerinden kesin olarak büyük olan ilk 25 sevkiyatın shipment_id, carrier_id, warehouse_id ve weight_kg sütunlarını weight_kg azalan, eşitlikte shipment_id artan sırayla getirin.',
    acceptanceCriteria: [
      'Exact output columns: shipment_id, carrier_id, warehouse_id, weight_kg',
      'Each shipment is benchmarked strictly against its own carrier_id average',
      'First 25 rows ordered descending by weight_kg, ascending by shipment_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: shipment_id, carrier_id, warehouse_id, weight_kg',
      'Her gönderi yalnızca kendi carrier_id ortalamasıyla kıyaslanmalı',
      'weight_kg azalan, shipment_id artan ilk 25 satır dönmeli',
    ],
    expectedColumns: ['shipment_id', 'carrier_id', 'warehouse_id', 'weight_kg'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT s.shipment_id, s.carrier_id, s.warehouse_id, s.weight_kg\nFROM shipments s\nWHERE s.weight_kg > (\n  SELECT AVG(s2.weight_kg)\n  FROM shipments s2\n  WHERE s2.carrier_id = s.carrier_id\n)\nORDER BY s.weight_kg DESC, s.shipment_id ASC\nLIMIT 25;',
    tutorGuide: {
      conceptSummary:
        'A correlated subquery scopes the aggregate benchmark dynamically to the outer row’s `carrier_id`.',
      conceptSummaryTr:
        'İlişkili alt sorgu ortalama kıyasını dış satırın kendi `carrier_id` grubuna sabitler.',
      whyItMatters:
        'Prevents Ocean freight tonnage from distorting Air cargo outlier detection.',
      whyItMattersTr:
        'Denizyolu tonajlarının havayolu ağır yük analizini maskelemesini önler.',
      clauseBreakdown: [
        { clause: 'WHERE s.weight_kg > (SELECT AVG(...) WHERE s2.carrier_id = s.carrier_id)', role: 'Benchmarks per carrier dynamically.', example: 'WHERE s2.carrier_id = s.carrier_id' },
      ],
      clauseBreakdownTr: [
        { clause: 'WHERE s.weight_kg > (SELECT AVG(...) WHERE s2.carrier_id = s.carrier_id)', role: 'Her satırı kendi taşıyıcı ortalamasıyla kıyaslar.', example: 'WHERE s2.carrier_id = s.carrier_id' },
      ],
      commonPitfalls: [
        'Forgetting `WHERE s2.carrier_id = s.carrier_id` falls back to the skewed global fleet mean.',
      ],
      commonPitfallsTr: [
        'İç sorgudaki `carrier_id` bağlantısını unutmak genel filo ortalamasına döner.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 7 ========================
  {
    id: 'qc707',
    code: 'QC-707',
    number: 707,
    title: 'Multi-Stage Warehouse Capacity Utilization',
    titleTr: 'Çok Aşamalı Depo Kapasite Kullanım Özeti',
    priority: 'P1',
    requesterTeam: 'Network Operations',
    requesterTeamTr: 'Ağ Operasyonları',
    unitId: 'u07',
    lessonId: 'l28',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Linear Multi-Stage Pipeline',
    topicTr: 'Doğrusal Çok Aşamalı Akış',
    datasetId: 'logistics',
    xp: 145,
    estimatedMinutes: 7,
    businessBrief:
      'Network Operations stages per-warehouse shipped tonnage and manifest volume before normalizing against daily pallet `capacity_units`.',
    businessBriefTr:
      'Ağ Operasyonları, önce depo bazında toplam yük tonajı ve sevkiyat sayısını özetleyip ardından günlük `capacity_units` kapasitesine oranlamak istiyor.',
    prompt:
      'Stage per-warehouse shipment aggregates (total_shipments and total_weight_kg), then join against warehouses to output warehouse_id, hub_code, total_shipments, total_weight_kg (rounded to 1 decimal place), and kg_per_capacity_unit (total_weight_kg divided by capacity_units, rounded to 2 decimal places). Order from highest kg_per_capacity_unit to lowest, breaking ties by warehouse_id ascending.',
    promptTr:
      'Önce depo bazında sevkiyat toplamlarını (total_shipments ve total_weight_kg) hesaplayın, ardından warehouses ile bağlayarak her depo için warehouse_id, hub_code, total_shipments, total_weight_kg (1 ondalığa yuvarlanmış) ve kg_per_capacity_unit (total_weight_kg / capacity_units, 2 ondalığa yuvarlanmış) sütunlarını en yüksek kg_per_capacity_unit’ten en düşüğe, eşitlikte warehouse_id artan sıralayın.',
    acceptanceCriteria: [
      'Exact output columns: warehouse_id, hub_code, total_shipments, total_weight_kg, kg_per_capacity_unit',
      'Rounds total_weight_kg to 1 decimal and kg_per_capacity_unit to 2 decimals',
      'Ordered descending by kg_per_capacity_unit, ascending by warehouse_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: warehouse_id, hub_code, total_shipments, total_weight_kg, kg_per_capacity_unit',
      'total_weight_kg 1 ondalığa, kg_per_capacity_unit 2 ondalığa yuvarlanmalı',
      'kg_per_capacity_unit azalan, warehouse_id artan sırada olmalı',
    ],
    expectedColumns: ['warehouse_id', 'hub_code', 'total_shipments', 'total_weight_kg', 'kg_per_capacity_unit'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'WITH hub_loads AS (\n  SELECT warehouse_id,\n         COUNT(*) AS total_shipments,\n         SUM(weight_kg) AS total_weight_kg\n  FROM shipments\n  GROUP BY warehouse_id\n)\nSELECT w.warehouse_id, w.hub_code,\n       hl.total_shipments,\n       ROUND(hl.total_weight_kg, 1) AS total_weight_kg,\n       ROUND(hl.total_weight_kg / w.capacity_units, 2) AS kg_per_capacity_unit\nFROM warehouses w\nINNER JOIN hub_loads hl ON hl.warehouse_id = w.warehouse_id\nORDER BY kg_per_capacity_unit DESC, w.warehouse_id ASC;',
    tutorGuide: {
      conceptSummary:
        'Aggregating shipments to `warehouse_id` first keeps the capacity division crisp and eliminates extra columns from the grouping key.',
      conceptSummaryTr:
        'Sevkiyatları önce `warehouse_id` düzeyinde özetlemek kapasite bölme işlemini sadeleştirir.',
      whyItMatters:
        'Separating grain stages keeps analytical pipelines modular and self-documenting.',
      whyItMattersTr:
        'Aşamaları ayırmak analitik sorguları okunaklı ve hatasız kılar.',
      clauseBreakdown: [
        { clause: 'WITH hub_loads AS (...)', role: 'Pre-aggregates tonnage per warehouse_id.', example: 'WITH hub_loads AS (SELECT warehouse_id, COUNT(*), SUM(weight_kg) ...)' },
      ],
      clauseBreakdownTr: [
        { clause: 'WITH hub_loads AS (...)', role: 'Depo bazında tonajı önceden toplar.', example: 'WITH hub_loads AS (SELECT warehouse_id, COUNT(*), SUM(weight_kg) ...)' },
      ],
      commonPitfalls: [
        'Dividing `total_weight_kg / capacity_units` when both are integers can truncate unless weight_kg is REAL.',
      ],
      commonPitfallsTr: [
        'Tam sayı bölme ihtimaline karşı ondalıklı bölme güvence altına alınmalıdır.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc708',
    code: 'QC-708',
    number: 708,
    title: 'Zero-Filled August Dispatch Calendar',
    titleTr: 'Sıfır Dolgulu Ağustos Sevkiyat Takvimi',
    priority: 'P2',
    requesterTeam: 'Dispatch Control',
    requesterTeamTr: 'Sevkiyat Kontrol',
    unitId: 'u07',
    lessonId: 'l35',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Recursive Date Backbone',
    topicTr: 'Özyinelemeli Tarih Omurgası',
    datasetId: 'logistics',
    xp: 155,
    estimatedMinutes: 8,
    businessBrief:
      'Dispatch Control audits daily dispatch throughput over `2025-08-01` through `2025-08-10`, ensuring idle dispatch days display `0` rather than disappearing.',
    businessBriefTr:
      'Sevkiyat Kontrol ekibi, `2025-08-01` ile `2025-08-10` tarihleri arasındaki günlük sevkiyat hacmini hiç çıkış olmayan günler `0` görünecek şekilde raporlamak istiyor.',
    prompt:
      'Build a contiguous daily date spine from `2025-08-01` through `2025-08-10` inclusive and match shipments on shipped_date to output dispatch_date and manifest_count (0 when no shipments occurred). Sort chronologically ascending by dispatch_date.',
    promptTr:
      '`2025-08-01` ile `2025-08-10` dahil olmak üzere kesintisiz bir günlük tarih omurgası oluşturun ve shipments kayıtlarını shipped_date üzerinden bağlayarak dispatch_date ile manifest_count (sevkiyat yoksa 0) sütunlarını dispatch_date artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: dispatch_date, manifest_count',
      'Returns strictly 10 continuous days from 2025-08-01 through 2025-08-10',
      'Idle days report manifest_count = 0',
      'Ordered ascending by dispatch_date',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: dispatch_date, manifest_count',
      '2025-08-01’den 2025-08-10’a kesintisiz tam 10 gün dönmeli',
      'Boş günlerde manifest_count = 0 görünmeli',
      'dispatch_date artan sırayla listelenmeli',
    ],
    expectedColumns: ['dispatch_date', 'manifest_count'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "WITH RECURSIVE aug_days AS (\n  SELECT DATE('2025-08-01') AS dispatch_date\n  UNION ALL\n  SELECT DATE(dispatch_date, '+1 day')\n  FROM aug_days\n  WHERE dispatch_date < '2025-08-10'\n)\nSELECT a.dispatch_date,\n       COUNT(s.shipment_id) AS manifest_count\nFROM aug_days a\nLEFT JOIN shipments s ON s.shipped_date = a.dispatch_date\nGROUP BY a.dispatch_date\nORDER BY a.dispatch_date ASC;",
    tutorGuide: {
      conceptSummary:
        'A recursive calendar CTE guarantees unbroken daily continuity when paired with a left outer join.',
      conceptSummaryTr:
        'Özyinelemeli takvim CTE’si, sol dış birleştirme ile birleştiğinde kesintisiz günlük zaman serisi sağlar.',
      whyItMatters:
        'Rolling SLA and throughput charts break when sparse dates vanish.',
      whyItMattersTr:
        'Boş günlerin kaybolması sevkiyat hız grafiklerinin zaman eksenini bozar.',
      clauseBreakdown: [
        { clause: 'COUNT(s.shipment_id)', role: 'Counts only matched shipments so empty days yield 0.', example: 'COUNT(s.shipment_id) AS manifest_count' },
      ],
      clauseBreakdownTr: [
        { clause: 'COUNT(s.shipment_id)', role: 'Yalnızca eşleşen sevkiyatları sayarak boş günlere 0 döner.', example: 'COUNT(s.shipment_id) AS manifest_count' },
      ],
      commonPitfalls: [
        'Using `COUNT(*)` turns empty dates into `1`.',
      ],
      commonPitfallsTr: [
        '`COUNT(*)` boş günleri yanlışlıkla `1` olarak sayar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 8 ========================
  {
    id: 'qc807',
    code: 'QC-807',
    number: 807,
    title: 'Carrier Share Within Each Transport Mode',
    titleTr: 'Taşıma Modu İçindeki Taşıyıcı Ağırlık Payı',
    priority: 'P1',
    requesterTeam: 'Procurement Strategy',
    requesterTeamTr: 'Satın Alma Stratejisi',
    unitId: 'u08',
    lessonId: 'l29',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Partitioned Share Window',
    topicTr: 'Bölümlenmiş Pay Penceresi',
    datasetId: 'logistics',
    xp: 165,
    estimatedMinutes: 7,
    businessBrief:
      'Procurement wants to measure vendor concentration per mode: each carrier’s total cargo weight alongside its percentage share of that specific `transport_mode` total.',
    businessBriefTr:
      'Satın Alma Stratejisi, taşıma modu içindeki tedarikçi yoğunlaşmasını ölçmek için her taşıyıcının toplam ağırlığını ve kendi modu içindeki yüzde payını görmek istiyor.',
    prompt:
      'Join carriers and shipments to calculate carrier_weight (rounded to 1 decimal place) per carrier, and pct_of_mode (carrier’s share of total weight within its transport_mode, rounded to 2 decimal places). Output transport_mode, carrier_name, carrier_weight, and pct_of_mode, ordered alphabetically by transport_mode ascending and pct_of_mode descending.',
    promptTr:
      'carriers ve shipments tablolarını bağlayarak her taşıyıcı için transport_mode, carrier_name, carrier_weight (1 ondalığa yuvarlanmış) ve pct_of_mode (kendi transport_mode toplamı içindeki ağırlık yüzdesi, 2 ondalığa yuvarlanmış) sütunlarını transport_mode artan, pct_of_mode azalan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: transport_mode, carrier_name, carrier_weight, pct_of_mode',
      'pct_of_mode within each transport_mode sums to ~100.00',
      'Ordered ascending by transport_mode, descending by pct_of_mode',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: transport_mode, carrier_name, carrier_weight, pct_of_mode',
      'Her transport_mode içindeki pct_of_mode toplamı ~100.00 olmalı',
      'transport_mode artan, pct_of_mode azalan sırada olmalı',
    ],
    expectedColumns: ['transport_mode', 'carrier_name', 'carrier_weight', 'pct_of_mode'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT c.transport_mode, c.carrier_name,\n       ROUND(SUM(s.weight_kg), 1) AS carrier_weight,\n       ROUND(100.0 * SUM(s.weight_kg) / SUM(SUM(s.weight_kg)) OVER (PARTITION BY c.transport_mode), 2) AS pct_of_mode\nFROM carriers c\nINNER JOIN shipments s ON s.carrier_id = c.carrier_id\nGROUP BY c.carrier_id, c.transport_mode, c.carrier_name\nORDER BY c.transport_mode ASC, pct_of_mode DESC;',
    tutorGuide: {
      conceptSummary:
        'Partitioning a nested aggregate window by `transport_mode` computes intra-mode vendor shares cleanly after grouping.',
      conceptSummaryTr:
        'Gruplama sonrası iç içe pencereyi `transport_mode` ile bölümlemek mod içi tedarikçi payını tek geçişte verir.',
      whyItMatters:
        'Highlights single-vendor dependency risk inside Air, Ground, and Ocean separately.',
      whyItMattersTr:
        'Her mod içindeki tek tedarikçi bağımlılığını ayrı ayrı görünür kılar.',
      clauseBreakdown: [
        { clause: 'SUM(SUM(s.weight_kg)) OVER (PARTITION BY c.transport_mode)', role: 'Computes denominator per mode.', example: 'SUM(SUM(s.weight_kg)) OVER (PARTITION BY c.transport_mode)' },
      ],
      clauseBreakdownTr: [
        { clause: 'SUM(SUM(s.weight_kg)) OVER (PARTITION BY c.transport_mode)', role: 'Her modun toplam ağırlığını payda yapar.', example: 'SUM(SUM(s.weight_kg)) OVER (PARTITION BY c.transport_mode)' },
      ],
      commonPitfalls: [
        'Leaving the window unpartitioned computes share of global network instead of intra-mode share.',
      ],
      commonPitfallsTr: [
        'Bölümleme yapmamak mod içi yerine tüm ağ içindeki payı hesaplar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc808',
    code: 'QC-808',
    number: 808,
    title: 'Dense Warehouse Freight Tonnage Ranking',
    titleTr: 'Yoğun Depo Yük Tonajı Sıralaması',
    priority: 'P2',
    requesterTeam: 'Network Performance',
    requesterTeamTr: 'Ağ Performansı',
    unitId: 'u08',
    lessonId: 'l30',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Gapless Dense Ranking',
    topicTr: 'Boşluksuz Yoğun Sıralama',
    datasetId: 'logistics',
    xp: 170,
    estimatedMinutes: 7,
    businessBrief:
      'Network Performance issues a ranked league table of all regional hubs by total shipped weight (`weight_kg`), ensuring tied values share the exact same rank without skipping subsequent rank integers.',
    businessBriefTr:
      'Ağ Performansı, tüm bölge depolarını toplam sevkiyat ağırlığına göre sıralarken eşitlik durumunda rank atlamadan ardışık sıra numaraları istiyor.',
    prompt:
      'Join warehouses and shipments to compute total_weight_kg (rounded to 1 decimal place) per hub, and assign tonnage_rank (dense gapless rank from highest total_weight_kg to lowest). Output warehouse_id, hub_code, city, total_weight_kg, and tonnage_rank sorted by tonnage_rank ascending and warehouse_id ascending.',
    promptTr:
      'warehouses ve shipments tablolarını birleştirerek her depo için total_weight_kg (1 ondalığa yuvarlanmış) hesaplayın ve en yüksek ağırlıktan en düşüğe boşluksuz yoğun sıra (tonnage_rank) atayın. warehouse_id, hub_code, city, total_weight_kg ve tonnage_rank sütunlarını tonnage_rank artan, warehouse_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: warehouse_id, hub_code, city, total_weight_kg, tonnage_rank',
      'Rank assigns gapless consecutive integers (1, 2, 3...) without skipping numbers on ties',
      'Ordered ascending by tonnage_rank, then warehouse_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: warehouse_id, hub_code, city, total_weight_kg, tonnage_rank',
      'Eşitlikte bile sıra numaralarında boşluk bırakılmamalı (1, 2, 3...)',
      'tonnage_rank artan, warehouse_id artan sırada olmalı',
    ],
    expectedColumns: ['warehouse_id', 'hub_code', 'city', 'total_weight_kg', 'tonnage_rank'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT w.warehouse_id, w.hub_code, w.city,\n       ROUND(SUM(s.weight_kg), 1) AS total_weight_kg,\n       DENSE_RANK() OVER (ORDER BY ROUND(SUM(s.weight_kg), 1) DESC) AS tonnage_rank\nFROM warehouses w\nINNER JOIN shipments s ON s.warehouse_id = w.warehouse_id\nGROUP BY w.warehouse_id, w.hub_code, w.city\nORDER BY tonnage_rank ASC, w.warehouse_id ASC;',
    tutorGuide: {
      conceptSummary:
        'Dense ranking assigns identical ranks to tied totals while advancing the next rank by exactly +1.',
      conceptSummaryTr:
        'Yoğun sıralama eşit değerlere aynı sırayı verirken bir sonraki sırayı boşluksuz 1 artırır.',
      whyItMatters:
        'Leaderboards stay clean (`1, 2, 3`) rather than jumping (`1, 1, 3`).',
      whyItMattersTr:
        'Liderlik tablolarında sıra atlamadan ardışık kademeler oluşturur.',
      clauseBreakdown: [
        { clause: 'DENSE_RANK() OVER (ORDER BY ... DESC)', role: 'Computes gapless rank over aggregated weights.', example: 'DENSE_RANK() OVER (ORDER BY ROUND(SUM(s.weight_kg), 1) DESC)' },
      ],
      clauseBreakdownTr: [
        { clause: 'DENSE_RANK() OVER (ORDER BY ... DESC)', role: 'Küme ağırlıkları üzerinden boşluksuz sıralar.', example: 'DENSE_RANK() OVER (ORDER BY ROUND(SUM(s.weight_kg), 1) DESC)' },
      ],
      commonPitfalls: [
        'Using `ROW_NUMBER()` breaks ties arbitrarily while `RANK()` skips numbers.',
      ],
      commonPitfallsTr: [
        '`ROW_NUMBER()` eşitlikleri ayırır, `RANK()` ise sıra numarası atlar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 9 ========================
  {
    id: 'qc907',
    code: 'QC-907',
    number: 907,
    title: 'Checkpoint-to-Checkpoint Transit Stage Duration',
    titleTr: 'Kontrol Noktaları Arası Geçiş Süresi',
    priority: 'P1',
    requesterTeam: 'Transit Visibility',
    requesterTeamTr: 'Transit Görünürlüğü',
    unitId: 'u09',
    lessonId: 'l31',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Sequential Stage Elapsed Time',
    topicTr: 'Ardışık Aşama Süresi Hesaplama',
    datasetId: 'logistics',
    xp: 175,
    estimatedMinutes: 8,
    businessBrief:
      'In `delivery_logs`, each scan records cumulative hours since dispatch (`logged_hour`). Visibility engineers want to measure the elapsed hours from each checkpoint to the immediate next checkpoint within the same shipment.',
    businessBriefTr:
      '`delivery_logs` tablosu çıkıştan itibaren geçen toplam saati (`logged_hour`) tutar. Görünürlük ekibi, aynı sevkiyat içinde her kontrol noktasından bir sonraki kontrol noktasına kadar geçen süreyi hesaplamak istiyor.',
    prompt:
      'For the first 30 rows of delivery_logs ordered by shipment_id ascending, logged_hour ascending, and log_id ascending, output shipment_id, checkpoint, logged_hour, next_hour (the subsequent checkpoint’s logged_hour for that shipment; missing on the final checkpoint), and stage_hours (next_hour minus logged_hour; missing on the final checkpoint).',
    promptTr:
      'delivery_logs tablosunda shipment_id artan, logged_hour artan ve log_id artan sırada ilk 30 satır için shipment_id, checkpoint, logged_hour, next_hour (aynı sevkiyat içindeki bir sonraki taramanın logged_hour değeri; son taramada boş) ve stage_hours (next_hour eksi logged_hour; son taramada boş) sütunlarını döndürün.',
    acceptanceCriteria: [
      'Exact output columns: shipment_id, checkpoint, logged_hour, next_hour, stage_hours',
      'Lookahead resets strictly at each shipment_id boundary',
      'Final checkpoint of each shipment leaves next_hour and stage_hours missing',
      'First 30 rows ordered ascending by shipment_id, logged_hour, log_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: shipment_id, checkpoint, logged_hour, next_hour, stage_hours',
      'Sonraki tarama bakışı her shipment_id sınırında sıfırlanmalı',
      'Her sevkiyatın son taramasında next_hour ve stage_hours boş olmalı',
      'shipment_id, logged_hour, log_id artan ilk 30 satır dönmeli',
    ],
    expectedColumns: ['shipment_id', 'checkpoint', 'logged_hour', 'next_hour', 'stage_hours'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT shipment_id, checkpoint, logged_hour,\n       LEAD(logged_hour) OVER (PARTITION BY shipment_id ORDER BY logged_hour ASC, log_id ASC) AS next_hour,\n       LEAD(logged_hour) OVER (PARTITION BY shipment_id ORDER BY logged_hour ASC, log_id ASC) - logged_hour AS stage_hours\nFROM delivery_logs\nORDER BY shipment_id ASC, logged_hour ASC, log_id ASC\nLIMIT 30;',
    tutorGuide: {
      conceptSummary:
        'Partitioned lookahead windows fetch the next sequential milestone inside each shipment trace without cross-shipment bleed.',
      conceptSummaryTr:
        'Sevkiyat bazında bölümlenmiş ileri bakış penceresi sonraki kontrol noktasını güvenli biçimde okur.',
      whyItMatters:
        'Highlights customs holds and sorting bottlenecks between consecutive hubs.',
      whyItMattersTr:
        'Gümrük beklemeleri ve aktarma darboğazlarını aşama aşama görünür kılar.',
      clauseBreakdown: [
        { clause: 'LEAD(logged_hour) OVER (PARTITION BY shipment_id ...)', role: 'Looks ahead 1 scan within the shipment.', example: 'LEAD(logged_hour) OVER (PARTITION BY shipment_id ORDER BY logged_hour ASC, log_id ASC)' },
      ],
      clauseBreakdownTr: [
        { clause: 'LEAD(logged_hour) OVER (PARTITION BY shipment_id ...)', role: 'Aynı sevkiyatta 1 sonraki taramayı getirir.', example: 'LEAD(logged_hour) OVER (PARTITION BY shipment_id ORDER BY logged_hour ASC, log_id ASC)' },
      ],
      commonPitfalls: [
        'Omitting `PARTITION BY shipment_id` subtracts hours across completely unrelated shipments!',
      ],
      commonPitfallsTr: [
        '`PARTITION BY shipment_id` unutulursa bir sevkiyatın son saati sonraki farklı sevkiyatın ilk saatiyle karşılaştırılır!',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc908',
    code: 'QC-908',
    number: 908,
    title: 'Cumulative Hub Tonnage Running Curve',
    titleTr: 'Depo Bazlı Kümülatif Yük Tonajı Eğrisi',
    priority: 'P2',
    requesterTeam: 'Hub Planning',
    requesterTeamTr: 'Depo Planlama',
    unitId: 'u09',
    lessonId: 'l32',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Partitioned Cumulative Running Frame',
    topicTr: 'Bölümlenmiş Kümülatif Çalışma Çerçevesi',
    datasetId: 'logistics',
    xp: 180,
    estimatedMinutes: 8,
    businessBrief:
      'Hub planners track cumulative tonnage dispatched from each warehouse across chronological dispatches without colliding same-day manifests.',
    businessBriefTr:
      'Depo planlama ekibi, her depodan çıkan yükün zaman içinde biriken kümülatif tonajını aynı günkü sevkiyatlarda karışıklık olmadan görmek istiyor.',
    prompt:
      'Using shipments, output warehouse_id, shipment_id, shipped_date, weight_kg, and hub_cumulative_kg (running sum of weight_kg per warehouse ordered chronologically by shipped_date ascending and shipment_id ascending up to the current row, rounded to 1 decimal place). Return the first 30 rows ordered by warehouse_id ascending, shipped_date ascending, and shipment_id ascending.',
    promptTr:
      'shipments tablosundan warehouse_id artan, shipped_date artan ve shipment_id artan sırayla ilk 30 satır için warehouse_id, shipment_id, shipped_date, weight_kg ve hub_cumulative_kg (her warehouse_id içinde baştan mevcut satıra kadar biriken ağırlık toplamı, 1 ondalığa yuvarlanmış) sütunlarını döndürün.',
    acceptanceCriteria: [
      'Exact output columns: warehouse_id, shipment_id, shipped_date, weight_kg, hub_cumulative_kg',
      'Running total resets cleanly per warehouse_id',
      'Advances row-by-row even when two shipments share the same shipped_date',
      'First 30 rows ordered ascending by warehouse_id, shipped_date, shipment_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: warehouse_id, shipment_id, shipped_date, weight_kg, hub_cumulative_kg',
      'Birikimli toplam her warehouse_id için sıfırdan başlamalı',
      'Aynı güne denk gelen sevkiyatlarda dahi satır satır artmalı',
      'warehouse_id, shipped_date, shipment_id artan ilk 30 satır dönmeli',
    ],
    expectedColumns: ['warehouse_id', 'shipment_id', 'shipped_date', 'weight_kg', 'hub_cumulative_kg'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT warehouse_id, shipment_id, shipped_date, weight_kg,\n       ROUND(SUM(weight_kg) OVER (\n         PARTITION BY warehouse_id\n         ORDER BY shipped_date ASC, shipment_id ASC\n         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n       ), 1) AS hub_cumulative_kg\nFROM shipments\nORDER BY warehouse_id ASC, shipped_date ASC, shipment_id ASC\nLIMIT 30;',
    tutorGuide: {
      conceptSummary:
        'Combining `PARTITION BY warehouse_id` with an explicit physical row frame creates deterministic step-by-step accumulation per facility.',
      conceptSummaryTr:
        'Depo bölümlemesini fiziksel satır çerçevesiyle birleştirmek her tesis için adım adım birikimli toplam üretir.',
      whyItMatters:
        'Prevents identical dispatch dates from grouping into flat cumulative plateaus.',
      whyItMattersTr:
        'Aynı güne denk gelen sevkiyatların toplamının sabit kalmasını önler.',
      clauseBreakdown: [
        { clause: 'PARTITION BY warehouse_id ORDER BY shipped_date, shipment_id ROWS ...', role: 'Resets per hub and steps row-by-row.', example: 'PARTITION BY warehouse_id ORDER BY shipped_date ASC, shipment_id ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW' },
      ],
      clauseBreakdownTr: [
        { clause: 'PARTITION BY warehouse_id ORDER BY shipped_date, shipment_id ROWS ...', role: 'Depoda sıfırlar ve satır satır biriktirir.', example: 'PARTITION BY warehouse_id ORDER BY shipped_date ASC, shipment_id ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW' },
      ],
      commonPitfalls: [
        'Leaving out `ROWS BETWEEN` groups equal `shipped_date` values via default RANGE framing.',
      ],
      commonPitfallsTr: [
        'Fiziksel satır çerçevesi belirtmemek aynı tarihli satırların tek toplamda birleşmesine neden olur.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 10 ========================
  {
    id: 'qc1007',
    code: 'QC-1007',
    number: 1007,
    title: 'Warehouse Dispatch Index & Plan Verification',
    titleTr: 'Depo Sevkiyat İndeksi ve Plan Doğrulaması',
    priority: 'P1',
    requesterTeam: 'Logistics DBA',
    requesterTeamTr: 'Lojistik Veritabanı',
    unitId: 'u10',
    lessonId: 'l33',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Composite Index Plan Verification',
    topicTr: 'Bileşik İndeks Plan Doğrulaması',
    datasetId: 'logistics',
    xp: 185,
    estimatedMinutes: 7,
    businessBrief:
      'Hub dispatch terminals pull open daily manifests by exact `warehouse_id` and recent `shipped_date`. Index the pair Equality-First and inspect the live query plan.',
    businessBriefTr:
      'Depo terminalleri günlük sevkiyatları kesin `warehouse_id` ve tarih aralığıyla sorguluyor. Eşitlik-öncelikli bileşik indeksi kurup sorgu planını doğrulayın.',
    prompt:
      'Create a composite index named `idx_shipments_wh_date` on `shipments(warehouse_id, shipped_date)`, then output the SQLite query execution plan diagnostics for retrieving shipment_id, carrier_id, and weight_kg where warehouse_id = 1 and shipped_date >= `2025-08-01`.',
    promptTr:
      '`shipments(warehouse_id, shipped_date)` üzerinde `idx_shipments_wh_date` adlı bileşik indeksi oluşturun ve warehouse_id = 1 ile shipped_date >= `2025-08-01` koşulunu sağlayan sevkiyatların shipment_id, carrier_id ve weight_kg sütunlarını çeken sorgunun fiziksel yürütme planını döndürün.',
    acceptanceCriteria: [
      'Creates composite index strictly named idx_shipments_wh_date on shipments(warehouse_id, shipped_date)',
      'Query plan confirms SEARCH shipments USING INDEX idx_shipments_wh_date',
    ],
    acceptanceCriteriaTr: [
      'shipments(warehouse_id, shipped_date) üzerinde tam olarak idx_shipments_wh_date indeksi kurulmalı',
      'Sorgu planında SEARCH shipments USING INDEX idx_shipments_wh_date görünmeli',
    ],
    expectedColumns: ['id', 'parent', 'notused', 'detail'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "CREATE INDEX idx_shipments_wh_date ON shipments(warehouse_id, shipped_date);\nEXPLAIN QUERY PLAN\nSELECT shipment_id, carrier_id, weight_kg\nFROM shipments\nWHERE warehouse_id = 1\n  AND shipped_date >= '2025-08-01';",
    tutorGuide: {
      conceptSummary:
        'Ordering index keys `(equality, range)` lets the optimizer seek straight to warehouse 1 and scan only the qualifying date tail.',
      conceptSummaryTr:
        '`(eşitlik, aralık)` indeks sırası optimizörün doğrudan ilgili depoya atlayıp yalnızca geçerli tarih dilimini okumasını sağlar.',
      whyItMatters:
        'Avoids full 1,060-row table scans across every terminal refresh.',
      whyItMattersTr:
        'Her terminal yenilemesinde tüm tabloyu baştan sona taramaktan kurtarır.',
      clauseBreakdown: [
        { clause: 'CREATE INDEX idx_shipments_wh_date ON shipments(warehouse_id, shipped_date)', role: 'Applies Equality-First composite rule.', example: 'CREATE INDEX idx_shipments_wh_date ON shipments(warehouse_id, shipped_date);' },
      ],
      clauseBreakdownTr: [
        { clause: 'CREATE INDEX idx_shipments_wh_date ON shipments(warehouse_id, shipped_date)', role: 'Eşitlik-öncelikli bileşik kuralı uygular.', example: 'CREATE INDEX idx_shipments_wh_date ON shipments(warehouse_id, shipped_date);' },
      ],
      commonPitfalls: [
        'Incorrect index naming causes the plan string comparison to fail.',
      ],
      commonPitfallsTr: [
        'İndeks adını farklı yazmak fiziksel plan çıktı metnini değiştirir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc1008',
    code: 'QC-1008',
    number: 1008,
    title: 'Idempotent Carrier Rate Card Upsert',
    titleTr: 'Tekrarlanabilir Taşıyıcı Tarife Upsert Akışı',
    priority: 'P1',
    requesterTeam: 'Freight Platform',
    requesterTeamTr: 'Navlun Platformu',
    unitId: 'u10',
    lessonId: 'l36',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Conflict-Safe Rate Upsert',
    topicTr: 'Çakışma Güvenli Tarife Güncelleme',
    datasetId: 'logistics',
    xp: 190,
    estimatedMinutes: 8,
    businessBrief:
      'Freight Platform ingests updated fuel-surcharge rate feeds into a staging rate table: colliding `carrier_id` entries overwrite `cost_per_kg`, while new carrier partners insert automatically.',
    businessBriefTr:
      'Navlun Platformu güncellenen yakıt ek ücreti tarifelerini geçici bir tabloya aktarır: çakışan `carrier_id` değerlerinin `cost_per_kg` alanı güncellenmeli, yeni taşıyıcılar ise eklenmelidir.',
    prompt:
      'Create a temporary table `carrier_rate_stage` with `carrier_id` (integer primary key) and `cost_per_kg` (positive real > 0). Seed (10, 4.80) and (11, 1.45), then merge an incoming feed containing (10, 5.15) and (14, 4.65) so colliding IDs update cost_per_kg and new IDs insert. Output all rows ordered by carrier_id ascending.',
    promptTr:
      '`carrier_id` (tam sayı birincil anahtar) ve `cost_per_kg` (> 0 gerçek sayı) sütunlarına sahip geçici `carrier_rate_stage` tablosu oluşturun. (10, 4.80) ve (11, 1.45) satırlarını ekleyin; ardından çakışan kimliklerde cost_per_kg alanını güncelleyip yenilerini ekleyecek şekilde (10, 5.15) ve (14, 4.65) verisini işleyin. Tüm satırları carrier_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: carrier_id, cost_per_kg',
      'Returns 3 rows: (10, 5.15), (11, 1.45), (14, 4.65)',
      'Colliding carrier_id 10 updates cleanly without error',
      'Sorted ascending by carrier_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: carrier_id, cost_per_kg',
      '3 satır dönmeli: (10, 5.15), (11, 1.45), (14, 4.65)',
      'Çakışan carrier_id 10 hatasız güncellenmeli',
      'carrier_id artan sırada olmalı',
    ],
    expectedColumns: ['carrier_id', 'cost_per_kg'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'DROP TABLE IF EXISTS carrier_rate_stage;\nCREATE TEMP TABLE carrier_rate_stage (\n  carrier_id INTEGER PRIMARY KEY,\n  cost_per_kg REAL NOT NULL CHECK (cost_per_kg > 0)\n);\nINSERT INTO carrier_rate_stage VALUES (10, 4.80), (11, 1.45);\nINSERT INTO carrier_rate_stage VALUES (10, 5.15), (14, 4.65)\nON CONFLICT(carrier_id) DO UPDATE SET cost_per_kg = excluded.cost_per_kg;\nSELECT carrier_id, cost_per_kg\nFROM carrier_rate_stage\nORDER BY carrier_id ASC;',
    tutorGuide: {
      conceptSummary:
        'Upserts merge partial rate-card delta batches atomically without failing on existing primary keys.',
      conceptSummaryTr:
        'Upsert yapısı mevcut birincil anahtarlarda hata vermeden kısmi tarife güncellemelerini birleştirir.',
      whyItMatters:
        'Safe to replay on network retries without deleting unrelated rates.',
      whyItMattersTr:
        'Ağ yeniden denemelerinde diğer tarifeleri silmeden güvenle tekrarlanabilir.',
      clauseBreakdown: [
        { clause: 'ON CONFLICT(carrier_id) DO UPDATE SET cost_per_kg = excluded.cost_per_kg', role: 'Applies incoming surcharge value on key match.', example: 'ON CONFLICT(carrier_id) DO UPDATE SET cost_per_kg = excluded.cost_per_kg' },
      ],
      clauseBreakdownTr: [
        { clause: 'ON CONFLICT(carrier_id) DO UPDATE SET cost_per_kg = excluded.cost_per_kg', role: 'Anahtar çakışmasında gelen yeni ücreti yazar.', example: 'ON CONFLICT(carrier_id) DO UPDATE SET cost_per_kg = excluded.cost_per_kg' },
      ],
      commonPitfalls: [
        'Forgetting `DROP TABLE IF EXISTS` fails on subsequent runs in the same SQLite session.',
      ],
      commonPitfallsTr: [
        'Aynı oturumda tekrar test etmek için `DROP TABLE IF EXISTS` eklenmelidir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  // ======================== EXPANSION TICKETS ========================
  {
    id: 'qc214',
    code: 'QC-214',
    number: 214,
    title: 'High-Duty Customs Holds & Flags at Priority Ports',
    titleTr: 'Öncelikli Limanlarda Yüksek Gümrüklü Bekletmeler',
    priority: 'P2',
    requesterTeam: 'Trade Compliance',
    requesterTeamTr: 'Dış Ticaret Uyumu',
    unitId: 'u02',
    lessonId: 'l08',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Parenthesized Boolean Logic & Prefix Matching',
    topicTr: 'Parantezli Mantık Önceliği ve Ön Ek Eşleştirme',
    datasetId: 'logistics',
    xp: 75,
    estimatedMinutes: 4,
    businessBrief:
      'Trade Compliance prioritizes stalled customs inspections exceeding $100 in assessed duties at any US gateway (`US*`) or Singapore (`SGSIN`).',
    businessBriefTr:
      'Dış Ticaret Uyumu ekibi, ABD limanları (`US*`) veya Singapur (`SGSIN`) sınırlarında gümrük vergisi $100 ve üzeri olup bekletilen veya işaretlenen sevkiyatları önceliklendirir.',
    prompt:
      'From customs_clearances, return the first 25 records where port_code starts with `US` OR equals `SGSIN`, AND inspection_status is either `held` or `flagged`, AND duty_usd >= 100. Output clearance_id, shipment_id, port_code, inspection_status, and duty_usd ordered descending by duty_usd, breaking ties by lowest clearance_id first.',
    promptTr:
      'customs_clearances tablosundan port_code alanı `US` ile başlayan VEYA `SGSIN` değerine eşit olan, AYRICA inspection_status değeri `held` veya `flagged` olup duty_usd >= 100 koşulunu sağlayan ilk 25 kaydı; clearance_id, shipment_id, port_code, inspection_status ve duty_usd sütunlarıyla duty_usd azalan, eşitlikte clearance_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: clearance_id, shipment_id, port_code, inspection_status, duty_usd',
      'Respects logical grouping on (US prefix OR SGSIN) combined with status and duty filters',
      'First 25 rows sorted descending by duty_usd, ascending by clearance_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: clearance_id, shipment_id, port_code, inspection_status, duty_usd',
      '(US ön eki VEYA SGSIN) grubuyla birlikte durum ve vergi filtresi uygulanmalı',
      'duty_usd azalan, clearance_id artan ilk 25 satır dönmeli',
    ],
    expectedColumns: ['clearance_id', 'shipment_id', 'port_code', 'inspection_status', 'duty_usd'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT clearance_id, shipment_id, port_code, inspection_status, duty_usd\nFROM customs_clearances\nWHERE (port_code LIKE 'US%' OR port_code = 'SGSIN')\n  AND inspection_status IN ('held', 'flagged')\n  AND duty_usd >= 100\nORDER BY duty_usd DESC, clearance_id ASC\nLIMIT 25;",
    tutorGuide: {
      conceptSummary:
        'Wrapping OR alternatives in parentheses preserves intended precedence alongside AND filters.',
      conceptSummaryTr:
        'OR seçeneklerini paranteze almak AND filtreleriyle birlikte doğru mantıksal önceliği korur.',
      whyItMatters:
        'Omitting parentheses leaks every `US*` record regardless of status or duty amount.',
      whyItMattersTr:
        'Parantez unutulursa tüm `US*` kayıtları durum ve vergi filtresini atlayarak rapora sızar.',
      clauseBreakdown: [
        { clause: "(port_code LIKE 'US%' OR port_code = 'SGSIN')", role: 'Groups regional border match ahead of AND predicates.', example: "WHERE (port_code LIKE 'US%' OR port_code = 'SGSIN') AND inspection_status IN ('held', 'flagged')" },
      ],
      clauseBreakdownTr: [
        { clause: "(port_code LIKE 'US%' OR port_code = 'SGSIN')", role: 'Bölgesel sınır eşleşmesini AND koşullarından önce gruplar.', example: "WHERE (port_code LIKE 'US%' OR port_code = 'SGSIN') AND inspection_status IN ('held', 'flagged')" },
      ],
      commonPitfalls: [
        'Forgetting parentheses around the OR condition changes boolean binding completely.',
      ],
      commonPitfallsTr: [
        'OR koşulunu paranteze almamak mantıksal bağlamayı tamamen bozar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc314',
    code: 'QC-314',
    number: 314,
    title: 'Normalized Border Clearance Tag & Hours Feed',
    titleTr: 'Standartlaştırılmış Sınır Etiketi ve Süre Akışı',
    priority: 'P2',
    requesterTeam: 'Customs Operations',
    requesterTeamTr: 'Gümrük Operasyonları',
    unitId: 'u03',
    lessonId: 'l11',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'String Concatenation & Null-Safe Numeric Defaults',
    topicTr: 'Metin Birleştirme ve Boş-Güvenli Varsayılanlar',
    datasetId: 'logistics',
    xp: 85,
    estimatedMinutes: 4,
    businessBrief:
      'Customs dashboards render a compact `PORT:STATUS` badge per inspection and substitute `0` hours whenever border holds lack a release timestamp.',
    businessBriefTr:
      'Gümrük panoları her denetim için `LİMAN:DURUM` etiketi gösterir ve henüz serbest bırakılmamış kayıtlarda eksik saat yerine `0` kullanır.',
    prompt:
      'From customs_clearances, return the top 25 inspections sorted descending by duty_usd and ascending by clearance_id, outputting clearance_id, border_tag (port_code joined by `:` with uppercase inspection_status), duty_usd (rounded to 2 decimals), and clearance_hours_fill (cleared_hours when present, or 0 when missing).',
    promptTr:
      'customs_clearances tablosundan duty_usd azalan ve clearance_id artan sıradaki ilk 25 denetim için clearance_id, border_tag (port_code ile `:` ve büyük harfli inspection_status birleşimi), duty_usd (2 ondalığa yuvarlı) ve clearance_hours_fill (cleared_hours doluysa kendisi, boşsa 0) sütunlarını döndürün.',
    acceptanceCriteria: [
      'Exact output columns: clearance_id, border_tag, duty_usd, clearance_hours_fill',
      'border_tag strictly follows PORT:UPPERCASE_STATUS format',
      'Missing cleared_hours evaluate to 0',
      'First 25 rows ordered descending by duty_usd, ascending by clearance_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: clearance_id, border_tag, duty_usd, clearance_hours_fill',
      'border_tag biçimi LİMAN:BÜYÜKHARF_DURUM olmalı',
      'Eksik cleared_hours değerleri 0 dönmeli',
      'duty_usd azalan, clearance_id artan ilk 25 satır dönmeli',
    ],
    expectedColumns: ['clearance_id', 'border_tag', 'duty_usd', 'clearance_hours_fill'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT clearance_id,\n       port_code || ':' || UPPER(inspection_status) AS border_tag,\n       ROUND(duty_usd, 2) AS duty_usd,\n       COALESCE(cleared_hours, 0) AS clearance_hours_fill\nFROM customs_clearances\nORDER BY duty_usd DESC, clearance_id ASC\nLIMIT 25;",
    tutorGuide: {
      conceptSummary:
        'Combining string concatenation with null-substitution functions shapes clean dashboard display columns.',
      conceptSummaryTr:
        'Metin birleştirme ile boş değer ikamesi pano gösterim sütunlarını tek adımda hazırlar.',
      whyItMatters:
        'Prevents null breaks in downstream border telemetry charts.',
      whyItMattersTr:
        'Alt akış gümrük grafiklerinde boş değer kaynaklı hataları önler.',
      clauseBreakdown: [
        { clause: "port_code || ':' || UPPER(inspection_status)", role: 'Builds standardized border label.', example: "port_code || ':' || UPPER(inspection_status) AS border_tag" },
      ],
      clauseBreakdownTr: [
        { clause: "port_code || ':' || UPPER(inspection_status)", role: 'Standart sınır etiketi üretir.', example: "port_code || ':' || UPPER(inspection_status) AS border_tag" },
      ],
      commonPitfalls: [
        'Leaving NULL cleared_hours unguarded skews downstream sums or charts.',
      ],
      commonPitfallsTr: [
        'Boş cleared_hours alanını doldurmamak alt akış grafiklerini kırar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc514',
    code: 'QC-514',
    number: 514,
    title: 'Active Contracted Fleet Lane Directory',
    titleTr: 'Aktif Sözleşmeli Filo Güzergah Rehberi',
    priority: 'P1',
    requesterTeam: 'Network Planning',
    requesterTeamTr: 'Ağ Planlama',
    unitId: 'u05',
    lessonId: 'l21',
    tier: 3,
    rank: 'normal',
    tierLabel: 'Multi-Table Joins',
    topic: 'Multi-Hop Relational Enrichment',
    topicTr: 'Çok Adımlı İlişkisel Zenginleştirme',
    datasetId: 'logistics',
    xp: 130,
    estimatedMinutes: 6,
    businessBrief:
      'Network Planning audits active outbound carrier lanes by joining origin warehouse codes with contracted carrier modes.',
    businessBriefTr:
      'Ağ Planlama ekibi, aktif giden taşıma hatlarını çıkış deposu kodları ve sözleşmeli taşıyıcı modlarıyla birlikte inceler.',
    prompt:
      'Connect fleet_routes to warehouses (via origin_warehouse_id) and carriers (via carrier_id), keeping only active lanes (active_flag = 1). Return the 25 longest routes sorted descending by distance_km, ties broken by lowest route_id first: route_id, hub_code, origin_city (warehouse city), dest_city, carrier_name, transport_mode, and distance_km.',
    promptTr:
      'fleet_routes tablosunu warehouses (origin_warehouse_id üzerinden) ve carriers (carrier_id üzerinden) tablolarıyla bağlayıp yalnızca aktif hatları (active_flag = 1) seçin. En uzun 25 hattı distance_km azalan, eşitlikte en küçük route_id önce olacak şekilde route_id, hub_code, origin_city (depo şehri), dest_city, carrier_name, transport_mode ve distance_km sütunlarıyla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: route_id, hub_code, origin_city, dest_city, carrier_name, transport_mode, distance_km',
      'Includes strictly active_flag = 1 lanes',
      'First 25 rows sorted descending by distance_km, ascending by route_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: route_id, hub_code, origin_city, dest_city, carrier_name, transport_mode, distance_km',
      'Yalnızca active_flag = 1 hatları dahil edilmeli',
      'distance_km azalan, route_id artan ilk 25 satır dönmeli',
    ],
    expectedColumns: ['route_id', 'hub_code', 'origin_city', 'dest_city', 'carrier_name', 'transport_mode', 'distance_km'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT fr.route_id, w.hub_code, w.city AS origin_city, fr.dest_city,\n       c.carrier_name, c.transport_mode, fr.distance_km\nFROM fleet_routes fr\nINNER JOIN warehouses w ON w.warehouse_id = fr.origin_warehouse_id\nINNER JOIN carriers c ON c.carrier_id = fr.carrier_id\nWHERE fr.active_flag = 1\nORDER BY fr.distance_km DESC, fr.route_id ASC\nLIMIT 25;',
    tutorGuide: {
      conceptSummary:
        'Resolving two normalized dimension keys in a bridge table yields a complete human-readable routing directory without row inflation.',
      conceptSummaryTr:
        'Köprü tablosundaki iki yabancı anahtarı boyut tablolarıyla çözmek satır şişmesi olmadan okunabilir hat rehberi üretir.',
      whyItMatters:
        'Each route maps strictly 1:1 to one origin warehouse and one primary carrier.',
      whyItMattersTr:
        'Her hat tam olarak bir çıkış deposuna ve bir ana taşıyıcıya bire-bir bağlanır.',
      clauseBreakdown: [
        { clause: 'INNER JOIN warehouses w ... INNER JOIN carriers c', role: 'Enriches origin hub and carrier attributes.', example: 'INNER JOIN warehouses w ON w.warehouse_id = fr.origin_warehouse_id' },
      ],
      clauseBreakdownTr: [
        { clause: 'INNER JOIN warehouses w ... INNER JOIN carriers c', role: 'Çıkış deposu ve taşıyıcı bilgilerini ekler.', example: 'INNER JOIN warehouses w ON w.warehouse_id = fr.origin_warehouse_id' },
      ],
      commonPitfalls: [
        'Forgetting to alias `w.city AS origin_city` causes mismatch against expected column naming.',
      ],
      commonPitfallsTr: [
        '`w.city AS origin_city` takma adını unutmak beklenen sütun adını bozar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc714',
    code: 'QC-714',
    number: 714,
    title: 'Warehouse Outbound Freight & Active Route Scorecard',
    titleTr: 'Depo Sevkiyat Hacmi ve Aktif Güzergah Karnesi',
    priority: 'P1',
    requesterTeam: 'Hub Capacity Planning',
    requesterTeamTr: 'Depo Kapasite Planlama',
    unitId: 'u07',
    lessonId: 'l28',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Fan-Out-Free Hub Cargo & Route Aggregation',
    topicTr: 'Çoğalmasız Depo Kargo ve Hat Özeti',
    datasetId: 'logistics',
    xp: 155,
    estimatedMinutes: 7,
    businessBrief:
      'Hub Capacity Planning compares each fulfillment warehouse’s total shipped cargo volume against its count of active fleet routes without cross-multiplying shipments against lanes.',
    businessBriefTr:
      'Depo Kapasite Planlama, her deponun giden sevkiyat ağırlığı ile aktif filo hattı sayısını satır çarpımı olmadan tek karneye döker.',
    prompt:
      'For every warehouse in warehouses, compute warehouse_id, hub_code, city, shipment_count (0 if none), total_weight_kg (rounded to 1 decimal place, 0.0 if none), and active_route_count (count of fleet_routes with active_flag = 1 originating at that warehouse, 0 if none). Sort descending by active_route_count, then descending by shipment_count, then ascending by warehouse_id.',
    promptTr:
      'warehouses tablosundaki her depo için warehouse_id, hub_code, city, shipment_count (yoksa 0), total_weight_kg (1 ondalığa yuvarlı, yoksa 0.0) ve active_route_count (o depodan çıkan active_flag = 1 hat sayısı, yoksa 0) sütunlarını active_route_count azalan, shipment_count azalan ve warehouse_id artan sırada döndürün.',
    acceptanceCriteria: [
      'Exact output columns: warehouse_id, hub_code, city, shipment_count, total_weight_kg, active_route_count',
      'No cross-multiplication between shipments and fleet_routes',
      'All warehouses remain present with 0/0.0 defaults where missing',
      'Sorted descending by active_route_count, descending by shipment_count, ascending by warehouse_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: warehouse_id, hub_code, city, shipment_count, total_weight_kg, active_route_count',
      'shipments ve fleet_routes arasında çapraz çarpım olmamalı',
      'Eksik metriklerde tüm depolar 0/0.0 değerleriyle korunmalı',
      'active_route_count azalan, shipment_count azalan, warehouse_id artan sırada dönmeli',
    ],
    expectedColumns: ['warehouse_id', 'hub_code', 'city', 'shipment_count', 'total_weight_kg', 'active_route_count'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'WITH ship_stats AS (\n  SELECT warehouse_id,\n         COUNT(*) AS shipment_count,\n         ROUND(SUM(weight_kg), 1) AS total_weight_kg\n  FROM shipments\n  GROUP BY warehouse_id\n),\nroute_stats AS (\n  SELECT origin_warehouse_id AS warehouse_id,\n         COUNT(*) AS active_route_count\n  FROM fleet_routes\n  WHERE active_flag = 1\n  GROUP BY origin_warehouse_id\n)\nSELECT w.warehouse_id, w.hub_code, w.city,\n       COALESCE(ss.shipment_count, 0) AS shipment_count,\n       COALESCE(ss.total_weight_kg, 0.0) AS total_weight_kg,\n       COALESCE(rs.active_route_count, 0) AS active_route_count\nFROM warehouses w\nLEFT JOIN ship_stats ss ON ss.warehouse_id = w.warehouse_id\nLEFT JOIN route_stats rs ON rs.warehouse_id = w.warehouse_id\nORDER BY active_route_count DESC, shipment_count DESC, w.warehouse_id ASC;',
    tutorGuide: {
      conceptSummary:
        'Reducing shipments and active routes to warehouse_id grain independently avoids 200x multiplicative distortion.',
      conceptSummaryTr:
        'Sevkiyatları ve aktif hatları bağımsız olarak depo düzeyine indirgemek yüzlerce kat şişmeyi kesin olarak engeller.',
      whyItMatters:
        'Mixing two 1:N child branches on the same hub destroys weight sums immediately.',
      whyItMattersTr:
        'Aynı depoya bağlı iki alt dalı doğrudan bağlamak ağırlık toplamlarını anında bozar.',
      clauseBreakdown: [
        { clause: 'WITH ship_stats AS (...), route_stats AS (...)', role: 'Pre-aggregates both child tables by warehouse_id.', example: 'WITH ship_stats AS (...), route_stats AS (...)' },
      ],
      clauseBreakdownTr: [
        { clause: 'WITH ship_stats AS (...), route_stats AS (...)', role: 'Her iki alt tabloyu warehouse_id bazında özetler.', example: 'WITH ship_stats AS (...), route_stats AS (...)' },
      ],
      commonPitfalls: [
        'Forgetting `WHERE active_flag = 1` inside `route_stats` includes suspended lanes.',
      ],
      commonPitfallsTr: [
        '`active_flag = 1` koşulunu unutmak askıya alınmış hatları da sayar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc914',
    code: 'QC-914',
    number: 914,
    title: 'Port-by-Port Customs Clearance Hour Drift',
    titleTr: 'Liman Bazlı Gümrük İşlem Süresi Değişimi',
    priority: 'P1',
    requesterTeam: 'Border Delay Engineering',
    requesterTeamTr: 'Sınır Gecikme Mühendisliği',
    unitId: 'u09',
    lessonId: 'l31',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Partitioned Sequential Lag Comparison',
    topicTr: 'Bölümlenmiş Ardışık Süre Kıyaslaması',
    datasetId: 'logistics',
    xp: 180,
    estimatedMinutes: 8,
    businessBrief:
      'Border Delay Engineering compares each released shipment’s customs clearance duration against the immediately preceding release at the same border port.',
    businessBriefTr:
      'Sınır Gecikme Mühendisliği, her serbest bırakılan sevkiyatın gümrük bekleme süresini aynı limandaki bir önceki serbest bırakma süresiyle karşılaştırır.',
    prompt:
      'Join customs_clearances and shipments keeping only rows with present cleared_hours, and return the first 30 rows ordered by port_code ascending, shipped_date ascending, and clearance_id ascending. Output port_code, clearance_id, shipped_date, cleared_hours, prev_cleared_hours (cleared_hours of the prior entry at the same port_code, missing on the first), and hours_delta (cleared_hours minus prev_cleared_hours, missing on the first).',
    promptTr:
      'customs_clearances ile shipments tablolarını yalnızca cleared_hours alanı dolu kayıtlar için birleştirin ve port_code artan, shipped_date artan, clearance_id artan sıradaki ilk 30 satırı döndürün. Çıktıda port_code, clearance_id, shipped_date, cleared_hours, prev_cleared_hours (aynı limandaki bir önceki kaydın süresi, ilk kayıtta boş) ve hours_delta (cleared_hours eksi prev_cleared_hours, ilk kayıtta boş) yer almalıdır.',
    acceptanceCriteria: [
      'Exact output columns: port_code, clearance_id, shipped_date, cleared_hours, prev_cleared_hours, hours_delta',
      'Sequential lookup resets per port_code and orders chronologically by shipped_date, then clearance_id',
      'First entry per port leaves prev_cleared_hours and hours_delta missing',
      'First 30 rows ordered by port_code ASC, shipped_date ASC, clearance_id ASC',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: port_code, clearance_id, shipped_date, cleared_hours, prev_cleared_hours, hours_delta',
      'Ardışık okuma her port_code için sıfırlanıp shipped_date, clearance_id sırasını izlemeli',
      'Her limanın ilk kaydında prev_cleared_hours ve hours_delta boş kalmalı',
      'port_code, shipped_date ve clearance_id artan sırada ilk 30 satır dönmeli',
    ],
    expectedColumns: ['port_code', 'clearance_id', 'shipped_date', 'cleared_hours', 'prev_cleared_hours', 'hours_delta'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT cc.port_code, cc.clearance_id, s.shipped_date, cc.cleared_hours,\n       LAG(cc.cleared_hours) OVER (PARTITION BY cc.port_code ORDER BY s.shipped_date ASC, cc.clearance_id ASC) AS prev_cleared_hours,\n       cc.cleared_hours - LAG(cc.cleared_hours) OVER (PARTITION BY cc.port_code ORDER BY s.shipped_date ASC, cc.clearance_id ASC) AS hours_delta\nFROM customs_clearances cc\nINNER JOIN shipments s ON s.shipment_id = cc.shipment_id\nWHERE cc.cleared_hours IS NOT NULL\nORDER BY cc.port_code ASC, s.shipped_date ASC, cc.clearance_id ASC\nLIMIT 30;',
    tutorGuide: {
      conceptSummary:
        'Partitioned prior-row offsets track port-specific clearance slowdowns across sequential dispatch dates.',
      conceptSummaryTr:
        'Bölümlenmiş önceki-satır kaydırması her liman içindeki işlem süresi artış veya düşüşlerini ardışık olarak ölçer.',
      whyItMatters:
        'Prevents Rotterdam clearance sequences from bleeding into Singapore port series.',
      whyItMattersTr:
        'Rotterdam kayıtlarının Singapur sınır serisiyle karışmasını önler.',
      clauseBreakdown: [
        { clause: 'LAG(cc.cleared_hours) OVER (PARTITION BY cc.port_code ORDER BY s.shipped_date ASC, cc.clearance_id ASC)', role: 'Fetches prior release duration within each port.', example: 'LAG(cc.cleared_hours) OVER (PARTITION BY cc.port_code ORDER BY s.shipped_date ASC, cc.clearance_id ASC)' },
      ],
      clauseBreakdownTr: [
        { clause: 'LAG(cc.cleared_hours) OVER (PARTITION BY cc.port_code ORDER BY s.shipped_date ASC, cc.clearance_id ASC)', role: 'Aynı limandaki önceki işlem süresini okur.', example: 'LAG(cc.cleared_hours) OVER (PARTITION BY cc.port_code ORDER BY s.shipped_date ASC, cc.clearance_id ASC)' },
      ],
      commonPitfalls: [
        'Forgetting `WHERE cc.cleared_hours IS NOT NULL` inserts active holds with NULL duration into delta gaps.',
      ],
      commonPitfallsTr: [
        'Boş `cleared_hours` satırlarını dışlamamak beklemedeki kayıtları fark serisine sokar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
];
