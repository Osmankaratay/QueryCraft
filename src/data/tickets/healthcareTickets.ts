import type { SqlTicket } from '../../types';

export const HEALTHCARE_TICKETS: SqlTicket[] = [
  // ======================== UNIT 1 ========================
  {
    id: 'qc103',
    code: 'QC-103',
    number: 103,
    title: 'Clinic No-Show Visit Roster',
    titleTr: 'Klinik Gelinmeyen Randevu Listesi',
    priority: 'P2',
    requesterTeam: 'Clinical Access',
    requesterTeamTr: 'Klinik Erişim',
    unitId: 'u01',
    lessonId: 'l04',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Exact Equality Filtering',
    topicTr: 'Eşitlik Filtrelemesi',
    datasetId: 'healthcare',
    xp: 60,
    estimatedMinutes: 3,
    businessBrief:
      'Meridian Health Access Coordinators call back missed outpatient bookings to reschedule follow-ups before care gaps widen.',
    businessBriefTr:
      'Meridian Health erişim koordinatörleri, kaçırılan poliklinik randevularını yeniden planlamak için yalnızca gelinmeyen ziyaretlerin listesini talep ediyor.',
    prompt:
      'From appointments, retrieve appt_id, patient_id, doctor_id, and visit_date exclusively for visits whose status is `no_show`. Sort chronologically by visit_date ascending, breaking ties by lowest appt_id first (first 25 rows).',
    promptTr:
      'appointments tablosundan yalnızca status değeri `no_show` olan kayıtların appt_id, patient_id, doctor_id ve visit_date sütunlarını getirin. Çıktıyı visit_date artan, eşitlikte appt_id artan sırayla ilk 25 satır olarak döndürün.',
    acceptanceCriteria: [
      'Exact output columns: appt_id, patient_id, doctor_id, visit_date',
      'Only rows with status = no_show are included',
      'First 25 rows ordered ascending by visit_date, then appt_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: appt_id, patient_id, doctor_id, visit_date',
      'Yalnızca status = no_show kayıtları dönmeli',
      'visit_date ve ardından appt_id artan sırada ilk 25 satır dönmeli',
    ],
    expectedColumns: ['appt_id', 'patient_id', 'doctor_id', 'visit_date'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT appt_id, patient_id, doctor_id, visit_date\nFROM appointments\nWHERE status = 'no_show'\nORDER BY visit_date ASC, appt_id ASC\nLIMIT 25;",
    tutorGuide: {
      conceptSummary:
        'Single-predicate row filtering isolates target status records before chronological sorting and pagination.',
      conceptSummaryTr:
        'Tek koşullu satır filtreleme, kronolojik sıralamadan önce yalnızca hedeflenen durumları ayırır.',
      whyItMatters:
        'Exact status filtering ensures outreach staff never dial completed or cancelled patients.',
      whyItMattersTr:
        'Kesin durum filtresi çağrı ekiplerinin tamamlanmış randevuları aramasını engeller.',
      clauseBreakdown: [
        { clause: 'WHERE status =', role: 'Filters strictly to no_show visits.', example: "WHERE status = 'no_show'" },
      ],
      clauseBreakdownTr: [
        { clause: 'WHERE status =', role: 'Yalnızca no_show ziyaretlerini tutar.', example: "WHERE status = 'no_show'" },
      ],
      commonPitfalls: [
        'Missing single quotes around string literals fails at parse time.',
      ],
      commonPitfallsTr: [
        'Metin sabitlerini tek tırnak içine almamak sözdizimi hatası verir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc104',
    code: 'QC-104',
    number: 104,
    title: 'Top 3 Highest-Fee Attending Physicians',
    titleTr: 'En Yüksek Muayene Ücretli İlk 3 Hekim',
    priority: 'P3',
    requesterTeam: 'Physician Compensation',
    requesterTeamTr: 'Hekim Ücretlendirme',
    unitId: 'u01',
    lessonId: 'l05',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Deterministic Top-N Slice',
    topicTr: 'Deterministik İlk-N Kesiti',
    datasetId: 'healthcare',
    xp: 65,
    estimatedMinutes: 3,
    businessBrief:
      'Compensation analysts are benchmarking top specialist consultation tiers across Meridian campuses for next quarter’s reimbursement review.',
    businessBriefTr:
      'Ücretlendirme analistleri, gelecek çeyrek geri ödeme incelemesi için yerleşkeler genelindeki en yüksek muayene ücretli ilk 3 hekimi kıyaslamak istiyor.',
    prompt:
      'From doctors, return doctor_id, doctor_name, specialty, and consult_fee for the 3 highest-charging physicians. Rank from highest consult_fee to lowest, breaking ties by lowest doctor_id first.',
    promptTr:
      'doctors tablosundan en yüksek muayene ücretine sahip ilk 3 hekimin doctor_id, doctor_name, specialty ve consult_fee bilgilerini getirin. Sıralama consult_fee azalan, eşitlikte doctor_id artan olmalıdır.',
    acceptanceCriteria: [
      'Exact output columns: doctor_id, doctor_name, specialty, consult_fee',
      'Returns strictly 3 rows',
      'Ordered descending by consult_fee, then ascending by doctor_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: doctor_id, doctor_name, specialty, consult_fee',
      'Tam olarak 3 satır döndürülmeli',
      'consult_fee azalan, eşitlikte doctor_id artan sırada olmalı',
    ],
    expectedColumns: ['doctor_id', 'doctor_name', 'specialty', 'consult_fee'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT doctor_id, doctor_name, specialty, consult_fee\nFROM doctors\nORDER BY consult_fee DESC, doctor_id ASC\nLIMIT 3;',
    tutorGuide: {
      conceptSummary:
        'Combining deterministic sorting with a strict row cap produces predictable Top-N snapshots.',
      conceptSummaryTr:
        'Deterministik sıralamayı sabit satır sınırıyla birleştirmek güvenilir İlk-N özetleri verir.',
      whyItMatters:
        'Row caps without sorting return arbitrary storage order.',
      whyItMattersTr:
        'Sıralama olmadan satır sınırı koymak öngörülemez rastgele satırlar döndürür.',
      clauseBreakdown: [
        { clause: 'ORDER BY ... LIMIT 3', role: 'Sorts descending then slices top 3 records.', example: 'ORDER BY consult_fee DESC, doctor_id ASC LIMIT 3' },
      ],
      clauseBreakdownTr: [
        { clause: 'ORDER BY ... LIMIT 3', role: 'Önce sıralar sonra ilk 3 kaydı alır.', example: 'ORDER BY consult_fee DESC, doctor_id ASC LIMIT 3' },
      ],
      commonPitfalls: [
        'Sorting ascending picks the cheapest consultations instead of the highest.',
      ],
      commonPitfallsTr: [
        'Artan sıralamak en pahalı yerine en düşük ücretli hekimleri getirir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 2 ========================
  {
    id: 'qc203',
    code: 'QC-203',
    number: 203,
    title: 'Mid-Life Preventive Screening Cohort',
    titleTr: 'Orta Yaş Önleyici Tarama Kohortu',
    priority: 'P2',
    requesterTeam: 'Preventive Care',
    requesterTeamTr: 'Koruyucu Sağlık',
    unitId: 'u02',
    lessonId: 'l07',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Inclusive Range Boundaries',
    topicTr: 'Kapsayıcı Aralık Sınırları',
    datasetId: 'healthcare',
    xp: 75,
    estimatedMinutes: 4,
    businessBrief:
      'Preventive Care is sending annual wellness reminders to insured patients born strictly between 1965 and 1985 (inclusive of both boundary years).',
    businessBriefTr:
      'Koruyucu Sağlık ekibi, her iki sınır yıl da dahil olmak üzere 1965 ile 1985 yılları arasında doğmuş hastalara yıllık kontrol hatırlatması göndermek istiyor.',
    prompt:
      'From patients, output patient_id, full_name, birth_year, and city for patients whose birth_year falls within 1965 through 1985 inclusive. Sort by birth_year ascending, breaking ties by patient_id ascending.',
    promptTr:
      'patients tablosundan doğum yılı 1965 ve 1985 dahil olmak üzere bu aralıkta yer alan hastaların patient_id, full_name, birth_year ve city sütunlarını birth_year artan, eşitlikte patient_id artan sırayla getirin.',
    acceptanceCriteria: [
      'Exact output columns: patient_id, full_name, birth_year, city',
      'Both 1965 and 1985 birth years are included',
      'Ordered ascending by birth_year, then patient_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: patient_id, full_name, birth_year, city',
      'Hem 1965 hem 1985 doğumlular kapsayıcı biçimde dahil edilmeli',
      'birth_year artan, eşitlikte patient_id artan sıralanmalı',
    ],
    expectedColumns: ['patient_id', 'full_name', 'birth_year', 'city'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT patient_id, full_name, birth_year, city\nFROM patients\nWHERE birth_year BETWEEN 1965 AND 1985\nORDER BY birth_year ASC, patient_id ASC;',
    tutorGuide: {
      conceptSummary:
        'Range predicates check closed inclusive endpoints when matching integer boundaries.',
      conceptSummaryTr:
        'Aralık karşılaştırmaları alt ve üst sınırları kapsayıcı biçimde sınar.',
      whyItMatters:
        'Inclusive cohort bounds keep age-band eligibility consistent with clinical guidelines.',
      whyItMattersTr:
        'Kapsayıcı yaş sınırları klinik uygunluk kurallarıyla birebir örtüşür.',
      clauseBreakdown: [
        { clause: 'BETWEEN 1965 AND 1985', role: 'Matches inclusive range endpoints cleanly.', example: 'WHERE birth_year BETWEEN 1965 AND 1985' },
      ],
      clauseBreakdownTr: [
        { clause: 'BETWEEN 1965 AND 1985', role: 'Alt ve üst sınırları dahil ederek filtreler.', example: 'WHERE birth_year BETWEEN 1965 AND 1985' },
      ],
      commonPitfalls: [
        'Reversing bounds (`1985 AND 1965`) always evaluates false.',
      ],
      commonPitfallsTr: [
        'Önce büyük sonra küçük sınırı yazmak her zaman boş sonuç döner.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc204',
    code: 'QC-204',
    number: 204,
    title: 'West & Central High-Acuity Specialist Panel',
    titleTr: 'Batı ve Merkez Yüksek Uzmanlık Hekim Paneli',
    priority: 'P3',
    requesterTeam: 'Network Scheduling',
    requesterTeamTr: 'Ağ Planlama',
    unitId: 'u02',
    lessonId: 'l06',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Compound Filter Grouping',
    topicTr: 'Bileşik Koşul Gruplama',
    datasetId: 'healthcare',
    xp: 75,
    estimatedMinutes: 4,
    businessBrief:
      'Scheduling directors need a shortlist of doctors practicing in Cardiology or Neurology who either serve at the `West` campus or charge a consult fee of $255 or more.',
    businessBriefTr:
      'Planlama direktörleri, Cardiology veya Neurology branşlarında görev yapan ve aynı zamanda `West` yerleşkesinde bulunan ya da muayene ücreti en az 255$ olan hekimlerin listesini istiyor.',
    prompt:
      'From doctors, return doctor_id, doctor_name, specialty, clinic_campus, and consult_fee for physicians in Cardiology or Neurology who also satisfy (clinic_campus is West OR consult_fee >= 255). Sort by doctor_id ascending.',
    promptTr:
      'doctors tablosundan branşı Cardiology veya Neurology olan VE (clinic_campus değeri West olan ya da consult_fee >= 255 olan) hekimlerin doctor_id, doctor_name, specialty, clinic_campus ve consult_fee sütunlarını doctor_id artan sırayla getirin.',
    acceptanceCriteria: [
      'Exact output columns: doctor_id, doctor_name, specialty, clinic_campus, consult_fee',
      'Excludes Orthopedics and Primary Care physicians unconditionally',
      'Requires West campus OR fee >= 255 in addition to specialty',
      'Sorted ascending by doctor_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: doctor_id, doctor_name, specialty, clinic_campus, consult_fee',
      'Orthopedics ve Primary Care hekimleri kesinlikle dışlanmalı',
      'Branşa ek olarak West yerleşkesi veya >= 255 ücret şartı aranmalı',
      'doctor_id artan sırayla dönmeli',
    ],
    expectedColumns: ['doctor_id', 'doctor_name', 'specialty', 'clinic_campus', 'consult_fee'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT doctor_id, doctor_name, specialty, clinic_campus, consult_fee\nFROM doctors\nWHERE specialty IN ('Cardiology', 'Neurology')\n  AND (clinic_campus = 'West' OR consult_fee >= 255)\nORDER BY doctor_id ASC;",
    tutorGuide: {
      conceptSummary:
        'Combining discrete membership checks with parenthesized compound branches isolates exact multi-axis subsets.',
      conceptSummaryTr:
        'Küme üyeliğini parantezli mantıksal dallarla birleştirmek çok boyutlu filtrelemeyi güvenli kılar.',
      whyItMatters:
        'Unscoped OR branches can pull unrelated departments into specialist panels.',
      whyItMattersTr:
        'Parantezsiz OR dalları ilgisiz branşların listeye sızmasına yol açar.',
      clauseBreakdown: [
        { clause: 'IN (...) AND (... OR ...)', role: 'Enforces department filter before evaluating campus/fee alternatives.', example: "WHERE specialty IN ('Cardiology', 'Neurology') AND (clinic_campus = 'West' OR consult_fee >= 255)" },
      ],
      clauseBreakdownTr: [
        { clause: 'IN (...) AND (... OR ...)', role: 'Branş filtresini diğer koşullara bağlar.', example: "WHERE specialty IN ('Cardiology', 'Neurology') AND (clinic_campus = 'West' OR consult_fee >= 255)" },
      ],
      commonPitfalls: [
        'Dropping parentheses around the campus/fee branch breaks precedence.',
      ],
      commonPitfallsTr: [
        'Yerleşke/ücret parantezini kaldırmak operatör önceliğini bozar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 3 ========================
  {
    id: 'qc303',
    code: 'QC-303',
    number: 303,
    title: 'Long Lobby Wait-Time Audit',
    titleTr: 'Uzun Bekleme Süresi Denetimi',
    priority: 'P2',
    requesterTeam: 'Patient Experience',
    requesterTeamTr: 'Hasta Deneyimi',
    unitId: 'u03',
    lessonId: 'l09',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Non-Missing Numeric Filtering',
    topicTr: 'Eksik Olmayan Değer Filtresi',
    datasetId: 'healthcare',
    xp: 80,
    estimatedMinutes: 4,
    businessBrief:
      'Cancelled and no-show visits store no lobby wait duration. Patient Experience wants strictly recorded appointments where a patient waited 25 minutes or longer.',
    businessBriefTr:
      'İptal veya gelinmeyen randevularda bekleme süresi kaydedilmez. Hasta Deneyimi ekibi, bekleme süresi gerçekten ölçülmüş ve 25 dakika veya üzerinde sürmüş randevuları görmek istiyor.',
    prompt:
      'From appointments, return appt_id, doctor_id, visit_date, and wait_minutes for rows that have a recorded wait_minutes of 25 or more. Order from longest wait_minutes to shortest, breaking ties by appt_id ascending (first 25 rows).',
    promptTr:
      'appointments tablosundan wait_minutes değeri kaydedilmiş (boş olmayan) ve en az 25 dakika olan ziyaretlerin appt_id, doctor_id, visit_date ve wait_minutes sütunlarını getirin. En uzun wait_minutes değerinden en kısaya, eşitlikte appt_id artan sırada ilk 25 satırı döndürün.',
    acceptanceCriteria: [
      'Exact output columns: appt_id, doctor_id, visit_date, wait_minutes',
      'Excludes any row with missing wait_minutes',
      'Only includes wait_minutes >= 25',
      'First 25 rows ordered descending by wait_minutes, ascending by appt_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: appt_id, doctor_id, visit_date, wait_minutes',
      'wait_minutes boş olan satırlar hariç tutulmalı',
      'Yalnızca wait_minutes >= 25 kayıtları dönmeli',
      'wait_minutes azalan, appt_id artan ilk 25 satır dönmeli',
    ],
    expectedColumns: ['appt_id', 'doctor_id', 'visit_date', 'wait_minutes'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT appt_id, doctor_id, visit_date, wait_minutes\nFROM appointments\nWHERE wait_minutes IS NOT NULL\n  AND wait_minutes >= 25\nORDER BY wait_minutes DESC, appt_id ASC\nLIMIT 25;',
    tutorGuide: {
      conceptSummary:
        'Explicit non-null guards clarify intent alongside numeric comparisons.',
      conceptSummaryTr:
        'Açık boş olmayan (IS NOT NULL) kontrolleri sayısal eşiklerle birlikte niyeti netleştirir.',
      whyItMatters:
        'Guards ensure downstream latency analytics never mistake missing measurements for zero waits.',
      whyItMattersTr:
        'Ölçülmeyen randevuların sıfır bekleme sanılmasını engeller.',
      clauseBreakdown: [
        { clause: 'WHERE wait_minutes IS NOT NULL AND wait_minutes >= 25', role: 'Ensures recorded measurement meets threshold.', example: 'WHERE wait_minutes IS NOT NULL AND wait_minutes >= 25' },
      ],
      clauseBreakdownTr: [
        { clause: 'WHERE wait_minutes IS NOT NULL AND wait_minutes >= 25', role: 'Kayıtlı ölçümün eşiği sağladığını doğrular.', example: 'WHERE wait_minutes IS NOT NULL AND wait_minutes >= 25' },
      ],
      commonPitfalls: [
        'Forgetting `>=` drops exact 25-minute boundary visits.',
      ],
      commonPitfallsTr: [
        '`>` yerine `>=` kullanmamak tam 25 dakikalık kayıtları eler.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc304',
    code: 'QC-304',
    number: 304,
    title: 'Uppercase City Tag & Self-Pay Patient Directory',
    titleTr: 'Büyük Harfli Şehir Etiketi ve Sigorta Dizini',
    priority: 'P3',
    requesterTeam: 'Billing Intake',
    requesterTeamTr: 'Faturalama Kabul',
    unitId: 'u03',
    lessonId: 'l11',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'String Case Normalization',
    topicTr: 'Metin Büyük/Küçük Harf Standardizasyonu',
    datasetId: 'healthcare',
    xp: 80,
    estimatedMinutes: 4,
    businessBrief:
      'Billing Intake’s clearinghouse requires city codes normalized to uppercase and uninsured patients labeled explicitly as `SELF_PAY`.',
    businessBriefTr:
      'Faturalama takas sistemi şehir adlarının tamamı büyük harfle yazılmasını ve sigortasız hastaların `SELF_PAY` olarak işaretlenmesini şart koşuyor.',
    prompt:
      'From patients, return patient_id, full_name, city_upper (city converted cleanly to uppercase), and plan_label (insurance_plan or `SELF_PAY` when missing) for the first 25 patients ordered by patient_id ascending.',
    promptTr:
      'patients tablosundan ilk 25 hasta için patient_id, full_name, city_upper (şehir adının tamamı büyük harfli hali) ve plan_label (eksik sigorta planları için `SELF_PAY`) sütunlarını patient_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: patient_id, full_name, city_upper, plan_label',
      'city_upper must be uppercase city text',
      'Missing insurance_plan must output exact string SELF_PAY',
      'Limited to 25 rows ordered ascending by patient_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: patient_id, full_name, city_upper, plan_label',
      'city_upper tamamen büyük harf olmalı',
      'Eksik insurance_plan alanları SELF_PAY olarak görünmeli',
      'patient_id artan sırada ilk 25 satır dönmeli',
    ],
    expectedColumns: ['patient_id', 'full_name', 'city_upper', 'plan_label'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT patient_id, full_name,\n       UPPER(city) AS city_upper,\n       COALESCE(insurance_plan, 'SELF_PAY') AS plan_label\nFROM patients\nORDER BY patient_id ASC\nLIMIT 25;",
    tutorGuide: {
      conceptSummary:
        'String case folding standardizes text labels while fallback substitution fills null categorical fields cleanly.',
      conceptSummaryTr:
        'Büyük harf dönüşümü metin etiketlerini standartlaştırır, varsayılan doldurma ise eksik alanları tamamlar.',
      whyItMatters:
        'EDI clearinghouse imports reject mixed-case city fields and bare nulls.',
      whyItMattersTr:
        'Dış sistem entegrasyonları karışık harfli şehirleri ve boş sigorta alanlarını reddeder.',
      clauseBreakdown: [
        { clause: 'UPPER(city)', role: 'Normalizes city string casing.', example: 'UPPER(city) AS city_upper' },
      ],
      clauseBreakdownTr: [
        { clause: 'UPPER(city)', role: 'Şehir metnini tamamen büyük harfe çevirir.', example: 'UPPER(city) AS city_upper' },
      ],
      commonPitfalls: [
        'Forgetting `COALESCE` leaves NULL in `plan_label` for self-pay patients.',
      ],
      commonPitfallsTr: [
        'Varsayılan atamayı unutmak sigortasız hastalarda NULL bırakır.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 4 ========================
  {
    id: 'qc403',
    code: 'QC-403',
    number: 403,
    title: 'Department & Campus Staffing Footprint',
    titleTr: 'Bölüm ve Yerleşke Hekim Dağılımı',
    priority: 'P3',
    requesterTeam: 'Medical Staffing',
    requesterTeamTr: 'Tıbbi Kadro Planlama',
    unitId: 'u04',
    lessonId: 'l15',
    tier: 2,
    rank: 'easy',
    tierLabel: 'Aggregation & Logic',
    topic: 'Multi-Column Grouping Grain',
    topicTr: 'Çok Sütunlu Gruplama Tanecikliliği',
    datasetId: 'healthcare',
    xp: 90,
    estimatedMinutes: 5,
    businessBrief:
      'Medical Staffing needs a campus-by-specialty coverage matrix showing how many attending doctors and what average consultation fee exist at each site.',
    businessBriefTr:
      'Tıbbi Kadro Planlama, her yerleşke ve uzmanlık dalı çiftinde kaç hekim çalıştığını ve ortalama muayene ücretini gösteren bir kapsam matrisi istiyor.',
    prompt:
      'Group doctors by specialty and clinic_campus to output specialty, clinic_campus, doctor_count, and avg_consult_fee (rounded to 2 decimal places). Sort alphabetically by specialty ascending, then clinic_campus ascending.',
    promptTr:
      'doctors tablosunu specialty ve clinic_campus ikilisine göre gruplayarak specialty, clinic_campus, doctor_count ve avg_consult_fee (2 ondalığa yuvarlanmış) sütunlarını specialty artan, ardından clinic_campus artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: specialty, clinic_campus, doctor_count, avg_consult_fee',
      'Every non-empty (specialty, clinic_campus) pair appears once',
      'Sorted ascending by specialty, then clinic_campus',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: specialty, clinic_campus, doctor_count, avg_consult_fee',
      'Her (specialty, clinic_campus) çifti tam olarak 1 satır üretmeli',
      'specialty artan, ardından clinic_campus artan sırada dönmeli',
    ],
    expectedColumns: ['specialty', 'clinic_campus', 'doctor_count', 'avg_consult_fee'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT specialty, clinic_campus,\n       COUNT(*) AS doctor_count,\n       ROUND(AVG(consult_fee), 2) AS avg_consult_fee\nFROM doctors\nGROUP BY specialty, clinic_campus\nORDER BY specialty ASC, clinic_campus ASC;',
    tutorGuide: {
      conceptSummary:
        'Multi-column grouping establishes one output row per distinct combination of non-aggregated dimension attributes.',
      conceptSummaryTr:
        'Çok sütunlu gruplama, seçilen boyut kombinasyonlarının her biri için tek özet satır üretir.',
      whyItMatters:
        'Leaving any non-aggregated projected column out of the grouping grain violates standard SQL semantics.',
      whyItMattersTr:
        'Kümeleme dışı bir sütunu gruplamaya eklememek standart SQL’de hata veya rastgele değer üretir.',
      clauseBreakdown: [
        { clause: 'GROUP BY specialty, clinic_campus', role: 'Fixes output grain at specialty-campus level.', example: 'GROUP BY specialty, clinic_campus' },
      ],
      clauseBreakdownTr: [
        { clause: 'GROUP BY specialty, clinic_campus', role: 'Çıktı tanecikliliğini branş-yerleşke düzeyine sabitler.', example: 'GROUP BY specialty, clinic_campus' },
      ],
      commonPitfalls: [
        'Grouping only by `specialty` collapses distinct campus locations together.',
      ],
      commonPitfallsTr: [
        'Yalnızca `specialty` ile gruplamak farklı yerleşkeleri birbirine karıştırır.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc404',
    code: 'QC-404',
    number: 404,
    title: 'Single-Pass Physician No-Show Rate Pivot',
    titleTr: 'Tek Taramalı Hekim Randevu Kaçırma Oranı',
    priority: 'P1',
    requesterTeam: 'Clinical Operations',
    requesterTeamTr: 'Klinik Operasyonları',
    unitId: 'u04',
    lessonId: 'l17',
    tier: 2,
    rank: 'easy',
    tierLabel: 'Aggregation & Logic',
    topic: 'Conditional Aggregation Pivot',
    topicTr: 'Koşullu Kümeleme Pivotu',
    datasetId: 'healthcare',
    xp: 105,
    estimatedMinutes: 6,
    businessBrief:
      'Clinic Ops monitors patient no-show rates per physician to optimize double-booking buffers without running separate queries per status.',
    businessBriefTr:
      'Klinik Operasyonları her hekimin randevu kaçırma oranını ayrı sorgular çalıştırmadan tek geçişte hesaplamak istiyor.',
    prompt:
      'For each doctor_id in appointments, calculate total_appts, completed_appts, no_show_appts, and no_show_pct (percentage of total appointments that were no_show, rounded to 2 decimal places). Sort from highest no_show_pct to lowest, breaking ties by doctor_id ascending.',
    promptTr:
      'appointments tablosunda her doctor_id için total_appts, completed_appts, no_show_appts ve no_show_pct (toplam randevular içindeki no_show yüzdesi, 2 ondalığa yuvarlanmış) metriklerini hesaplayın. En yüksek no_show_pct değerinden en düşüğe, eşitlikte doctor_id artan sıralayın.',
    acceptanceCriteria: [
      'Exact output columns: doctor_id, total_appts, completed_appts, no_show_appts, no_show_pct',
      'Uses conditional summation across status buckets in one grouping pass',
      'Percentage avoids integer division truncation',
      'Ordered descending by no_show_pct, ascending by doctor_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: doctor_id, total_appts, completed_appts, no_show_appts, no_show_pct',
      'Tek gruplamada koşullu sayım kullanılmalı',
      'Yüzde hesabında tam sayı bölme kaybı olmamalı',
      'no_show_pct azalan, doctor_id artan sırada dönmeli',
    ],
    expectedColumns: ['doctor_id', 'total_appts', 'completed_appts', 'no_show_appts', 'no_show_pct'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT doctor_id,\n       COUNT(*) AS total_appts,\n       SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed_appts,\n       SUM(CASE WHEN status = 'no_show' THEN 1 ELSE 0 END) AS no_show_appts,\n       ROUND(100.0 * SUM(CASE WHEN status = 'no_show' THEN 1 ELSE 0 END) / COUNT(*), 2) AS no_show_pct\nFROM appointments\nGROUP BY doctor_id\nORDER BY no_show_pct DESC, doctor_id ASC;",
    tutorGuide: {
      conceptSummary:
        'Conditional sums turn status flags into side-by-side numeric counters inside a single GROUP BY scan.',
      conceptSummaryTr:
        'Koşullu toplamlar tek bir GROUP BY taramasında durum bayraklarını yan yana sayılara dönüştürür.',
      whyItMatters:
        'Avoids multiple self-joins or separate filtered scans per KPI.',
      whyItMattersTr:
        'Her durum için ayrı sorgu veya birleştirme maliyetini ortadan kaldırır.',
      clauseBreakdown: [
        { clause: 'SUM(CASE WHEN ... THEN 1 ELSE 0 END)', role: 'Pivots status counts into separate columns.', example: "SUM(CASE WHEN status = 'no_show' THEN 1 ELSE 0 END)" },
      ],
      clauseBreakdownTr: [
        { clause: 'SUM(CASE WHEN ... THEN 1 ELSE 0 END)', role: 'Durum sayılarını ayrı sütunlara döker.', example: "SUM(CASE WHEN status = 'no_show' THEN 1 ELSE 0 END)" },
      ],
      commonPitfalls: [
        'Multiplying integer counts without `100.0` causes integer division to yield `0`!',
      ],
      commonPitfallsTr: [
        '`100.0` ile çarpmadan tam sayı bölmesi yapmak yüzdeyi `0` çıkarır!',
      ],
    },
    hints: ['Prevent integer division truncation.'],
    hintsTr: ['Tam sayı bölmesini önle.'],
  },

  // ======================== UNIT 5 ========================
  {
    id: 'qc503',
    code: 'QC-503',
    number: 503,
    title: 'All-Physician Completed Billing Reconciliation',
    titleTr: 'Tüm Hekimler İçin Tamamlanmış Fatura Mutabakatı',
    priority: 'P1',
    requesterTeam: 'Hospital Finance',
    requesterTeamTr: 'Hastane Finansı',
    unitId: 'u05',
    lessonId: 'l20',
    tier: 3,
    rank: 'normal',
    tierLabel: 'Multi-Table Joins',
    topic: 'Left-Preserving Join Filtering',
    topicTr: 'Sol Koruyucu Birleştirme Filtresi',
    datasetId: 'healthcare',
    xp: 120,
    estimatedMinutes: 6,
    businessBrief:
      'Hospital Finance audits completed appointment revenue across every physician on staff—including doctors with zero completed visits in the window—without dropping any doctor row.',
    businessBriefTr:
      'Hastane Finansı, hiç tamamlanmış randevusu olmayan hekimler dahil kadrodaki her hekim için tamamlanmış muayene gelirini tek bir tabloda görmek istiyor.',
    prompt:
      'Preserve every physician from doctors alongside their count of `completed` appointments (0 if none) and total_billed (completed count multiplied by consult_fee, rounded to 2 decimal places). Output doctor_id, doctor_name, completed_visits, and total_billed ordered by doctor_id ascending.',
    promptTr:
      'doctors tablosundaki her hekimi koruyarak yalnızca `completed` durumundaki randevularını sayın (completed_visits; yoksa 0) ve total_billed (tamamlanmış ziyaret sayısı × consult_fee, 2 ondalığa yuvarlanmış) değerini hesaplayın. doctor_id, doctor_name, completed_visits ve total_billed sütunlarını doctor_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: doctor_id, doctor_name, completed_visits, total_billed',
      'All physicians in doctors appear in the result even if completed_visits is 0',
      'Non-completed (cancelled/no_show) visits must NOT count toward completed_visits or total_billed',
      'Ordered ascending by doctor_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: doctor_id, doctor_name, completed_visits, total_billed',
      'Kadrodaki tüm hekimler completed_visits = 0 olsa bile sonuçta kalmalı',
      'cancelled veya no_show ziyaretler sayıma ve faturaya eklenmemeli',
      'doctor_id artan sırayla dönmeli',
    ],
    expectedColumns: ['doctor_id', 'doctor_name', 'completed_visits', 'total_billed'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT d.doctor_id, d.doctor_name,\n       COUNT(a.appt_id) AS completed_visits,\n       ROUND(COUNT(a.appt_id) * d.consult_fee, 2) AS total_billed\nFROM doctors d\nLEFT JOIN appointments a\n  ON a.doctor_id = d.doctor_id\n AND a.status = 'completed'\nGROUP BY d.doctor_id, d.doctor_name, d.consult_fee\nORDER BY d.doctor_id ASC;",
    tutorGuide: {
      conceptSummary:
        'Right-table status filters belong inside the join match predicate (`ON`) when preserving unmatched left rows; putting them in `WHERE` turns an outer join into an inner join.',
      conceptSummaryTr:
        'Sağ tablo durum filtrelerini `WHERE` yerine `ON` içine koymak sol tablodaki eşleşmeyen satırların silinmesini önler.',
      whyItMatters:
        'Accidental inner conversion silently hides zero-activity entities from management rosters.',
      whyItMattersTr:
        'Yanlış yere konan filtre sıfır aktiviteli hekimleri rapordan düşürür.',
      clauseBreakdown: [
        { clause: 'LEFT JOIN ... ON ... AND a.status =', role: 'Filters right matches without discarding zero-match physicians.', example: "LEFT JOIN appointments a ON a.doctor_id = d.doctor_id AND a.status = 'completed'" },
      ],
      clauseBreakdownTr: [
        { clause: 'LEFT JOIN ... ON ... AND a.status =', role: 'Sağ eşleşmeleri süzüp tüm hekimleri korur.', example: "LEFT JOIN appointments a ON a.doctor_id = d.doctor_id AND a.status = 'completed'" },
      ],
      commonPitfalls: [
        'Using `COUNT(*)` instead of `COUNT(a.appt_id)` turns 0 visits into 1!',
      ],
      commonPitfallsTr: [
        '`COUNT(*)` kullanmak randevusu olmayan hekimi 1 ziyaretli gösterir!',
      ],
    },
    hints: ['Scope right status in join.'],
    hintsTr: ['Sağ filtreyi katılım koşulunda tut.'],
  },
  {
    id: 'qc504',
    code: 'QC-504',
    number: 504,
    title: 'Patient Copay Totals Across Three Tables',
    titleTr: 'Üç Tablolu Hasta Katkı Payı Özeti',
    priority: 'P2',
    requesterTeam: 'Pharmacy Analytics',
    requesterTeamTr: 'Eczane Analitiği',
    unitId: 'u05',
    lessonId: 'l22',
    tier: 3,
    rank: 'normal',
    tierLabel: 'Multi-Table Joins',
    topic: 'Multi-Hop Schema Traversal',
    topicTr: 'Çok Adımlı Şema Geçişi',
    datasetId: 'healthcare',
    xp: 120,
    estimatedMinutes: 6,
    businessBrief:
      'Prescriptions tie back to appointments rather than directly to patients. Pharmacy Analytics needs total out-of-pocket prescription copays per patient.',
    businessBriefTr:
      'Reçeteler doğrudan hastalara değil randevulara bağlıdır. Eczane Analitiği, hasta başına toplam reçete katkı payını görmek için 3 tabloyu birbirine bağlamalıdır.',
    prompt:
      'Traverse patients through appointments into prescriptions to report patient_id, full_name, rx_count, and total_copay (rounded to 2 decimal places) for patients who have at least 1 prescription. Return the top 15 patients ordered from highest total_copay to lowest, breaking ties by patient_id ascending.',
    promptTr:
      'patients, appointments ve prescriptions tablolarını birbirine bağlayarak en az 1 reçetesi olan hastalar için patient_id, full_name, rx_count ve total_copay (2 ondalığa yuvarlanmış) sütunlarını üretin. En yüksek total_copay’dan en düşüğe, eşitlikte patient_id artan sırada ilk 15 hastayı döndürün.',
    acceptanceCriteria: [
      'Exact output columns: patient_id, full_name, rx_count, total_copay',
      'Excludes patients with zero prescriptions',
      'Returns top 15 ordered descending by total_copay, ascending by patient_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: patient_id, full_name, rx_count, total_copay',
      'Reçetesi olmayan hastalar hariç tutulmalı',
      'total_copay azalan, patient_id artan sırada ilk 15 satır dönmeli',
    ],
    expectedColumns: ['patient_id', 'full_name', 'rx_count', 'total_copay'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT p.patient_id, p.full_name,\n       COUNT(rx.rx_id) AS rx_count,\n       ROUND(SUM(rx.copay_amount), 2) AS total_copay\nFROM patients p\nINNER JOIN appointments a ON a.patient_id = p.patient_id\nINNER JOIN prescriptions rx ON rx.appt_id = a.appt_id\nGROUP BY p.patient_id, p.full_name\nORDER BY total_copay DESC, p.patient_id ASC\nLIMIT 15;',
    tutorGuide: {
      conceptSummary:
        'Chaining normalized foreign keys bridges indirect entities cleanly when grouping by primary key.',
      conceptSummaryTr:
        'Normalize yabancı anahtar zincirini takip etmek dolaylı varlıkları doğru biçimde toplar.',
      whyItMatters:
        'Bridging intermediate transaction tables avoids denormalized duplicate columns.',
      whyItMattersTr:
        'Ara köprü tablolarını bağlamak normalleştirilmiş şemalarda doğru toplamları sağlar.',
      clauseBreakdown: [
        { clause: 'INNER JOIN appointments ... INNER JOIN prescriptions', role: 'Connects patients to medications via visits.', example: 'INNER JOIN appointments a ON ... INNER JOIN prescriptions rx ON ...' },
      ],
      clauseBreakdownTr: [
        { clause: 'INNER JOIN appointments ... INNER JOIN prescriptions', role: 'Randevular üzerinden reçeteleri hastaya bağlar.', example: 'INNER JOIN appointments a ON ... INNER JOIN prescriptions rx ON ...' },
      ],
      commonPitfalls: [
        'Grouping only by `full_name` merges distinct patients who share identical names.',
      ],
      commonPitfallsTr: [
        'Yalnızca `full_name` ile gruplamak aynı adı taşıyan farklı hastaları birleştirir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 6 ========================
  {
    id: 'qc603',
    code: 'QC-603',
    number: 603,
    title: 'Zero-No-Show Reliable Physician Set',
    titleTr: 'Hiç Randevu Kaçırılmamış Güvenilir Hekim Kümesi',
    priority: 'P2',
    requesterTeam: 'Quality Assurance',
    requesterTeamTr: 'Kalite Güvence',
    unitId: 'u06',
    lessonId: 'l24',
    tier: 3,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Relational Set Difference',
    topicTr: 'İlişkisel Küme Farkı',
    datasetId: 'healthcare',
    xp: 130,
    estimatedMinutes: 6,
    businessBrief:
      'Meridian Quality Assurance awards annual reliability recognition exclusively to physicians who have completed appointments yet zero recorded `no_show` appointments.',
    businessBriefTr:
      'Kalite Güvence ekibi, tamamlanmış randevusu olup hiç `no_show` kaydı bulunmayan hekimlere yıllık güvenilirlik ödülü vermek istiyor.',
    prompt:
      'Output doctor_id values belonging to doctors who appear on `completed` appointments minus any doctor_id that has ever appeared on a `no_show` appointment. Sort ascending by doctor_id.',
    promptTr:
      '`completed` durumundaki randevularda bulunan doctor_id kümesinden, herhangi bir `no_show` randevusu olan doctor_id kümesini çıkararak kalan doctor_id değerlerini artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output column: doctor_id',
      'Includes doctors with completed visits and strictly 0 no_show visits',
      'Ordered ascending by doctor_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunu: doctor_id',
      'Tamamlanmış ziyareti olup hiç no_show kaydı olmayan hekimler dönmeli',
      'doctor_id artan sırayla listelenmeli',
    ],
    expectedColumns: ['doctor_id'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT doctor_id FROM appointments WHERE status = 'completed'\nEXCEPT\nSELECT doctor_id FROM appointments WHERE status = 'no_show'\nORDER BY doctor_id ASC;",
    tutorGuide: {
      conceptSummary:
        'Set difference subtracts all elements appearing in the second result stream from the unique elements of the first.',
      conceptSummaryTr:
        'Küme farkı birinci kümenin tekil elemanlarından ikinci kümede görülen tüm elemanları çıkarır.',
      whyItMatters:
        'Cleanly isolates entity IDs matching inclusion without exclusion attributes.',
      whyItMattersTr:
        'Dışlama koşullarını karmaşık alt sorgular olmadan doğrudan küme farkıyla çözer.',
      clauseBreakdown: [
        { clause: 'EXCEPT', role: 'Subtracts no-show doctor_ids from completed doctor_ids.', example: "SELECT doctor_id ... WHERE status = 'completed' EXCEPT SELECT doctor_id ... WHERE status = 'no_show'" },
      ],
      clauseBreakdownTr: [
        { clause: 'EXCEPT', role: 'no_show doktor kimliklerini tamamlanmışlardan çıkarır.', example: "SELECT doctor_id ... WHERE status = 'completed' EXCEPT SELECT doctor_id ... WHERE status = 'no_show'" },
      ],
      commonPitfalls: [
        'Returning extra attributes inside EXCEPT causes mismatches if the doctor has differing statuses.',
      ],
      commonPitfallsTr: [
        'EXCEPT dallarına ekstra sütun koymak eşleşmeyen ikililer yüzünden çıkarmayı bozabilir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc604',
    code: 'QC-604',
    number: 604,
    title: 'Medication-Free Patients Audit',
    titleTr: 'Reçetesiz Hasta Denetimi',
    priority: 'P3',
    requesterTeam: 'Clinical Informatics',
    requesterTeamTr: 'Klinik Bilişim',
    unitId: 'u06',
    lessonId: 'l27',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Anti-Semi-Join Existence',
    topicTr: 'Yokluk Denetimi (Anti-Semi-Join)',
    datasetId: 'healthcare',
    xp: 135,
    estimatedMinutes: 6,
    businessBrief:
      'Clinical Informatics wants to identify patients in the registry who have never been issued a single prescription across any of their appointments.',
    businessBriefTr:
      'Klinik Bilişim ekibi, kayıtlı hastalar arasında hiçbir randevusunda reçete yazılmamış kişileri güvenli bir varlık yokluğu testiyle tespit etmek istiyor.',
    prompt:
      'Return patient_id, full_name, and birth_year from patients for individuals who have zero linked records in prescriptions (via appointments). Sort by patient_id ascending.',
    promptTr:
      'patients tablosundan, appointments üzerinden prescriptions tablosunda hiçbir eşleşen reçete kaydı bulunmayan hastaların patient_id, full_name ve birth_year sütunlarını patient_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: patient_id, full_name, birth_year',
      'Only patients with zero prescriptions appear',
      'Ordered ascending by patient_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: patient_id, full_name, birth_year',
      'Hiç reçetesi bulunmayan hastalar yer almalı',
      'patient_id artan sırada döndürülmeli',
    ],
    expectedColumns: ['patient_id', 'full_name', 'birth_year'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'SELECT p.patient_id, p.full_name, p.birth_year\nFROM patients p\nWHERE NOT EXISTS (\n  SELECT 1\n  FROM appointments a\n  INNER JOIN prescriptions rx ON rx.appt_id = a.appt_id\n  WHERE a.patient_id = p.patient_id\n)\nORDER BY p.patient_id ASC;',
    tutorGuide: {
      conceptSummary:
        'Correlated anti-semi-joins short-circuit immediately upon finding any match and remain completely immune to NULL membership traps.',
      conceptSummaryTr:
        'İlişkili yokluk testi ilk eşleşmede kısa devre yapar ve NULL küme tuzaklarından etkilenmez.',
      whyItMatters:
        'Safer and faster than unguarded negative list subqueries on nullable foreign keys.',
      whyItMattersTr:
        'NULL içerebilen anahtarlarda negatif liste alt sorgularından daha güvenlidir.',
      clauseBreakdown: [
        { clause: 'WHERE NOT EXISTS (SELECT 1 ...)', role: 'Checks absence of any patient prescription.', example: 'WHERE NOT EXISTS (SELECT 1 FROM appointments a JOIN prescriptions rx ...)' },
      ],
      clauseBreakdownTr: [
        { clause: 'WHERE NOT EXISTS (SELECT 1 ...)', role: 'Hastaya ait reçete yokluğunu doğrular.', example: 'WHERE NOT EXISTS (SELECT 1 FROM appointments a JOIN prescriptions rx ...)' },
      ],
      commonPitfalls: [
        'Forgetting the correlation link `a.patient_id = p.patient_id` returns zero rows globally.',
      ],
      commonPitfallsTr: [
        '`a.patient_id = p.patient_id` ilişkilendirmesini unutmak herkese 0 satır döndürür.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 7 ========================
  {
    id: 'qc703',
    code: 'QC-703',
    number: 703,
    title: 'Fan-Out-Free Doctor Visits & Prescriptions',
    titleTr: 'Satır Çoğalmasız Hekim Ziyaret ve Reçete Özeti',
    priority: 'P1',
    requesterTeam: 'Clinical Analytics',
    requesterTeamTr: 'Klinik Analitik',
    unitId: 'u07',
    lessonId: 'l35',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Fan-Out-Free Multi-CTE',
    topicTr: 'Çoğalmasız Çoklu CTE',
    datasetId: 'healthcare',
    xp: 155,
    estimatedMinutes: 8,
    businessBrief:
      'Joining appointments and prescriptions alongside unaggregated doctor data risks inflating completed visit counts when multiple prescriptions exist. Isolate visit metrics and prescription metrics in independent per-doctor blocks first.',
    businessBriefTr:
      'Randevuları ve reçeteleri doğrudan birleştirmek çoklu reçetelerde muayene sayılarını şişirebilir. Ziyaret ve reçete toplamlarını önce hekim bazında bağımsız özetleyip ardından birleştirin.',
    prompt:
      'For every physician in doctors, compute completed_visits, rx_issued (total prescriptions issued across their visits), and total_copay (rounded to 2 decimal places; 0 if none) without fan-out inflation. Output doctor_id, doctor_name, completed_visits, rx_issued, and total_copay ordered by doctor_id ascending.',
    promptTr:
      'doctors tablosundaki her hekim için satır çoğalması olmadan completed_visits, rx_issued (ziyaretlerinden yazılan toplam reçete adedi) ve total_copay (2 ondalığa yuvarlanmış; yoksa 0) metriklerini hesaplayın. Çıktıyı doctor_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: doctor_id, doctor_name, completed_visits, rx_issued, total_copay',
      'All doctors appear with accurate completed_visits unaffected by prescription counts',
      'Zero-prescription doctors display 0 for rx_issued and total_copay',
      'Ordered ascending by doctor_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: doctor_id, doctor_name, completed_visits, rx_issued, total_copay',
      'Tüm hekimler reçete sayısından etkilenmeyen doğru completed_visits değeriyle dönmeli',
      'Reçetesiz hekimler için 0 gösterilmeli',
      'doctor_id artan sırada dönmeli',
    ],
    expectedColumns: ['doctor_id', 'doctor_name', 'completed_visits', 'rx_issued', 'total_copay'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "WITH visit_stats AS (\n  SELECT doctor_id, COUNT(*) AS completed_visits\n  FROM appointments\n  WHERE status = 'completed'\n  GROUP BY doctor_id\n),\nrx_stats AS (\n  SELECT a.doctor_id,\n         COUNT(rx.rx_id) AS rx_issued,\n         ROUND(SUM(rx.copay_amount), 2) AS total_copay\n  FROM appointments a\n  INNER JOIN prescriptions rx ON rx.appt_id = a.appt_id\n  GROUP BY a.doctor_id\n)\nSELECT d.doctor_id, d.doctor_name,\n       COALESCE(vs.completed_visits, 0) AS completed_visits,\n       COALESCE(rs.rx_issued, 0) AS rx_issued,\n       COALESCE(rs.total_copay, 0) AS total_copay\nFROM doctors d\nLEFT JOIN visit_stats vs ON vs.doctor_id = d.doctor_id\nLEFT JOIN rx_stats rs ON rs.doctor_id = d.doctor_id\nORDER BY d.doctor_id ASC;",
    tutorGuide: {
      conceptSummary:
        'Pre-aggregating independent child grains to 1 row per parent key before outer-joining guarantees zero Cartesian inflation.',
      conceptSummaryTr:
        'Her alt tabloyu ana varlık anahtarı başına 1 satıra ön kümelemek çarpraz şişmeyi sıfırlar.',
      whyItMatters:
        'Critical architecture pattern for reconciling clinical, financial, or SaaS multi-fact tables.',
      whyItMattersTr:
        'Çoklu olgu tablolarını birleştirirken doğruluğu koruyan temel mimaridir.',
      clauseBreakdown: [
        { clause: 'WITH visit_stats AS (...), rx_stats AS (...)', role: 'Reduces both branches to 1:1 per doctor_id.', example: 'LEFT JOIN visit_stats ... LEFT JOIN rx_stats ...' },
      ],
      clauseBreakdownTr: [
        { clause: 'WITH visit_stats AS (...), rx_stats AS (...)', role: 'Her iki dalı hekim başına 1 satıra indirger.', example: 'LEFT JOIN visit_stats ... LEFT JOIN rx_stats ...' },
      ],
      commonPitfalls: [
        'Joining raw appointments and prescriptions directly causes multi-rx appointments to inflate sums.',
      ],
      commonPitfallsTr: [
        'Ham tabloları doğrudan birleştirmek birden fazla reçeteli randevuları iki kez sayabilir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc704',
    code: 'QC-704',
    number: 704,
    title: 'Campus Share of Network Completed Billing',
    titleTr: 'Ağ Tamamlanmış Faturalamada Yerleşke Payı',
    priority: 'P2',
    requesterTeam: 'Executive Finance',
    requesterTeamTr: 'Üst Finans',
    unitId: 'u07',
    lessonId: 'l28',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Cohort Share Pipeline',
    topicTr: 'Kohort Pay Boru Hattı',
    datasetId: 'healthcare',
    xp: 150,
    estimatedMinutes: 7,
    businessBrief:
      'Meridian’s CFO tracks each clinic campus’s share of completed physician consultation billing relative to the network-wide total.',
    businessBriefTr:
      'CFO, her klinik yerleşkesinin tamamlanmış muayene faturalandırmasındaki dolar tutarını ve ağ toplamındaki yüzde payını görmek istiyor.',
    prompt:
      'Compute campus_billing (sum of consult_fee for completed appointments, rounded to 2 decimal places) per clinic_campus, alongside network_share_pct (percentage of total network completed billing, rounded to 2 decimal places). Order from highest campus_billing to lowest.',
    promptTr:
      'Tamamlanmış randevular üzerinden her clinic_campus için campus_billing (consult_fee toplamı, 2 ondalığa yuvarlanmış) ve network_share_pct (ağ genelindeki toplam tamamlanmış faturalama içindeki yüzde payı, 2 ondalığa yuvarlanmış) sütunlarını campus_billing azalan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: clinic_campus, campus_billing, network_share_pct',
      'Counts only completed appointments',
      'network_share_pct values sum to ~100.00',
      'Ordered descending by campus_billing',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: clinic_campus, campus_billing, network_share_pct',
      'Yalnızca completed randevular dahil edilmeli',
      'network_share_pct sütunu toplamı ~100.00 olmalı',
      'campus_billing azalan sırada dönmeli',
    ],
    expectedColumns: ['clinic_campus', 'campus_billing', 'network_share_pct'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "WITH campus_rev AS (\n  SELECT d.clinic_campus,\n         ROUND(SUM(d.consult_fee), 2) AS campus_billing\n  FROM appointments a\n  INNER JOIN doctors d ON d.doctor_id = a.doctor_id\n  WHERE a.status = 'completed'\n  GROUP BY d.clinic_campus\n),\nnetwork_tot AS (\n  SELECT SUM(campus_billing) AS grand_total FROM campus_rev\n)\nSELECT cr.clinic_campus,\n       cr.campus_billing,\n       ROUND(100.0 * cr.campus_billing / nt.grand_total, 2) AS network_share_pct\nFROM campus_rev cr\nCROSS JOIN network_tot nt\nORDER BY cr.campus_billing DESC;",
    tutorGuide: {
      conceptSummary:
        'A chained summary block exposes the network scalar denominator cleanly to every campus cohort row.',
      conceptSummaryTr:
        'Zincirlenmiş özet bloğu ağ genel toplamını her yerleşke satırına temiz biçimde sağlar.',
      whyItMatters:
        'Makes multi-stage cohort ratios readable and modular.',
      whyItMattersTr:
        'Çok aşamalı kohort oranlarını okunabilir ve modüler kılar.',
      clauseBreakdown: [
        { clause: 'WITH campus_rev AS (...), network_tot AS (...)', role: 'Computes campus grain then grand denominator.', example: 'CROSS JOIN network_tot nt' },
      ],
      clauseBreakdownTr: [
        { clause: 'WITH campus_rev AS (...), network_tot AS (...)', role: 'Yerleşke toplamından ağ toplamını türetir.', example: 'CROSS JOIN network_tot nt' },
      ],
      commonPitfalls: [
        'Forgetting `status = completed` includes unbilled cancelled visits.',
      ],
      commonPitfallsTr: [
        '`completed` filtresini unutmak iptal randevuları da faturaya katar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 8 ========================
  {
    id: 'qc803',
    code: 'QC-803',
    number: 803,
    title: 'Visit Wait Variance Against Specialty Mean',
    titleTr: 'Branş Ortalamasına Göre Ziyaret Bekleme Farkı',
    priority: 'P2',
    requesterTeam: 'Patient Flow Ops',
    requesterTeamTr: 'Hasta Akış Operasyonları',
    unitId: 'u08',
    lessonId: 'l29',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Partitioned Window Average',
    topicTr: 'Bölümlenmiş Pencere Ortalaması',
    datasetId: 'healthcare',
    xp: 165,
    estimatedMinutes: 7,
    businessBrief:
      'Operations compares each individual completed appointment’s lobby wait time directly against its own clinical specialty’s average wait duration without losing appointment-level detail.',
    businessBriefTr:
      'Operasyon ekibi, randevu düzeyindeki detayı kaybetmeden her tamamlanmış ziyaretin bekleme süresini kendi uzmanlık branşının ortalama bekleme süresiyle karşılaştırmak istiyor.',
    prompt:
      'For the first 30 completed visits ordered by appt_id ascending, return appt_id, specialty, wait_minutes, specialty_avg_wait (average wait_minutes within that specialty, rounded to 2 decimal places), and wait_diff (wait_minutes minus specialty_avg_wait, rounded to 2 decimal places).',
    promptTr:
      'completed durumundaki randevulardan appt_id artan sırada ilk 30 ziyaret için appt_id, specialty, wait_minutes, specialty_avg_wait (aynı branştaki ortalama bekleme, 2 ondalığa yuvarlanmış) ve wait_diff (wait_minutes eksi specialty_avg_wait, 2 ondalığa yuvarlanmış) sütunlarını üretin.',
    acceptanceCriteria: [
      'Exact output columns: appt_id, specialty, wait_minutes, specialty_avg_wait, wait_diff',
      'Only completed appointments with recorded wait_minutes are evaluated',
      'specialty_avg_wait reflects each visit’s own specialty average across all completed visits',
      'First 30 rows ordered ascending by appt_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: appt_id, specialty, wait_minutes, specialty_avg_wait, wait_diff',
      'Yalnızca bekleme süresi olan completed randevular değerlendirilmeli',
      'specialty_avg_wait her satırda kendi branş ortalamasını taşımalı',
      'appt_id artan sırada ilk 30 satır dönmeli',
    ],
    expectedColumns: ['appt_id', 'specialty', 'wait_minutes', 'specialty_avg_wait', 'wait_diff'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT a.appt_id, d.specialty, a.wait_minutes,\n       ROUND(AVG(a.wait_minutes) OVER (PARTITION BY d.specialty), 2) AS specialty_avg_wait,\n       ROUND(a.wait_minutes - AVG(a.wait_minutes) OVER (PARTITION BY d.specialty), 2) AS wait_diff\nFROM appointments a\nINNER JOIN doctors d ON d.doctor_id = a.doctor_id\nWHERE a.status = 'completed'\n  AND a.wait_minutes IS NOT NULL\nORDER BY a.appt_id ASC\nLIMIT 30;",
    tutorGuide: {
      conceptSummary:
        'Partitioned window averages compute peer-group benchmarks directly onto uncollapsed transaction rows.',
      conceptSummaryTr:
        'Bölümlenmiş pencere ortalamaları satırları daraltmadan grup kıyas değerini her satıra ekler.',
      whyItMatters:
        'Enables row-level outlier inspection relative to specialty norms.',
      whyItMattersTr:
        'Her ziyareti kendi branş normuna göre aykırı değer incelemesine açar.',
      clauseBreakdown: [
        { clause: 'AVG(a.wait_minutes) OVER (PARTITION BY d.specialty)', role: 'Computes department baseline without shrinking grain.', example: 'AVG(a.wait_minutes) OVER (PARTITION BY d.specialty)' },
      ],
      clauseBreakdownTr: [
        { clause: 'AVG(a.wait_minutes) OVER (PARTITION BY d.specialty)', role: 'Satır kaybetmeden branş ortalamasını verir.', example: 'AVG(a.wait_minutes) OVER (PARTITION BY d.specialty)' },
      ],
      commonPitfalls: [
        'Applying LIMIT inside a CTE before the window runs would compute averages only over 30 rows instead of the whole department.',
      ],
      commonPitfallsTr: [
        'Pencere öncesi LIMIT koymak branş ortalamasını tüm veri yerine sadece 30 satır üzerinden hesaplar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc804',
    code: 'QC-804',
    number: 804,
    title: 'Dense Top-2 Fee Tiers Per Specialty',
    titleTr: 'Branş Başına İlk 2 Yoğun Ücret Sıralaması',
    priority: 'P2',
    requesterTeam: 'Network Contracting',
    requesterTeamTr: 'Ağ Sözleşmeleri',
    unitId: 'u08',
    lessonId: 'l30',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Dense Partition Ranking',
    topicTr: 'Boşluksuz Grup Sıralama',
    datasetId: 'healthcare',
    xp: 170,
    estimatedMinutes: 7,
    businessBrief:
      'Network Contracting wants physicians ranked within each specialty by consultation fee descending without skipping rank numbers on equal fees, keeping ranks 1 and 2.',
    businessBriefTr:
      'Ağ Sözleşmeleri ekibi, her uzmanlık branşındaki hekimleri muayene ücretine göre eşitlikte sıra numarası atlamadan sıralayıp 1. ve 2. kademedeki hekimleri görmek istiyor.',
    prompt:
      'Within each specialty in doctors, assign dense fee ranks (`fee_rank`, highest consult_fee = 1, no skipped ranks on ties) and keep only doctors with `fee_rank <= 2`. Output specialty, doctor_id, doctor_name, consult_fee, and fee_rank ordered ascending by specialty, fee_rank, then doctor_id.',
    promptTr:
      'doctors tablosunda her specialty içinde hekimleri en yüksek consult_fee değerine göre eşitliklerde sıra numarası atlamadan (`fee_rank`, en yüksek = 1) derecelendirin ve `fee_rank <= 2` olanları tutun. Çıktıyı specialty artan, fee_rank artan, doctor_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: specialty, doctor_id, doctor_name, consult_fee, fee_rank',
      'Equal consult_fee values share identical rank without skipping the next rank integer',
      'Includes only fee_rank 1 and 2',
      'Ordered ascending by specialty, fee_rank, doctor_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: specialty, doctor_id, doctor_name, consult_fee, fee_rank',
      'Aynı ücretli hekimler aynı sırayı almalı ve sonraki sıra numarası atlanmamalı',
      'Yalnızca fee_rank 1 ve 2 yer almalı',
      'specialty, fee_rank, doctor_id artan sıralanmalı',
    ],
    expectedColumns: ['specialty', 'doctor_id', 'doctor_name', 'consult_fee', 'fee_rank'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'WITH ranked_docs AS (\n  SELECT specialty, doctor_id, doctor_name, consult_fee,\n         DENSE_RANK() OVER (PARTITION BY specialty ORDER BY consult_fee DESC) AS fee_rank\n  FROM doctors\n)\nSELECT specialty, doctor_id, doctor_name, consult_fee, fee_rank\nFROM ranked_docs\nWHERE fee_rank <= 2\nORDER BY specialty ASC, fee_rank ASC, doctor_id ASC;',
    tutorGuide: {
      conceptSummary:
        'Dense ranking assigns consecutive integers across ties so top-N price tiers never drop valid runners-up.',
      conceptSummaryTr:
        'Yoğun sıralama (DENSE_RANK) eşitliklerde sonraki numarayı atlamadığı için 2. kademedeki adaylar kaybolmaz.',
      whyItMatters:
        'Standard RANK skips numbers after ties, whereas DENSE_RANK reflects distinct price tiers cleanly.',
      whyItMattersTr:
        'RANK eşitlik sonrası sıra atlar; DENSE_RANK ise benzersiz ücret kademelerini korur.',
      clauseBreakdown: [
        { clause: 'DENSE_RANK() OVER (PARTITION BY specialty ORDER BY consult_fee DESC)', role: 'Computes gap-free fee tiers per specialty.', example: 'DENSE_RANK() OVER (PARTITION BY specialty ORDER BY consult_fee DESC)' },
      ],
      clauseBreakdownTr: [
        { clause: 'DENSE_RANK() OVER (PARTITION BY specialty ORDER BY consult_fee DESC)', role: 'Branş içinde boşluksuz ücret sırası üretir.', example: 'DENSE_RANK() OVER (PARTITION BY specialty ORDER BY consult_fee DESC)' },
      ],
      commonPitfalls: [
        'Filtering on window alias in the same query block fails because window calculation executes after WHERE.',
      ],
      commonPitfallsTr: [
        'Pencere takma adını aynı bloktaki WHERE içinde filtrelemek hata verir; önce CTE’ye sarın.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 9 ========================
  {
    id: 'qc903',
    code: 'QC-903',
    number: 903,
    title: 'Next Follow-Up Interval Per Patient',
    titleTr: 'Hasta Başına Sonraki Kontrol Randevusu Aralığı',
    priority: 'P1',
    requesterTeam: 'Care Coordination',
    requesterTeamTr: 'Bakım Koordinasyonu',
    unitId: 'u09',
    lessonId: 'l31',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Forward Sequential Offset',
    topicTr: 'İleri Yönlü Ardışık Kaydırma',
    datasetId: 'healthcare',
    xp: 175,
    estimatedMinutes: 8,
    businessBrief:
      'Care Coordination measures follow-up cadence by pairing each completed visit with the date of the patient’s immediately following completed visit and elapsed days between them.',
    businessBriefTr:
      'Bakım Koordinasyonu, her tamamlanmış ziyareti aynı hastanın bir sonraki tamamlanmış ziyaret tarihi ve aradaki gün farkıyla eşleştirerek takip sıklığını ölçüyor.',
    prompt:
      'Across completed visits ordered chronologically per patient_id (earliest visit_date first, lowest appt_id breaking ties), pair each visit with `next_visit_date` and `days_until_next` (integer/float days elapsed until next_visit_date). Keep only visits that have a subsequent completed visit, and output the first 25 rows ordered ascending by patient_id, visit_date, then appt_id.',
    promptTr:
      'completed durumundaki randevuları her patient_id içinde kronolojik sıralayarak (önce en eski visit_date, eşitlikte en küçük appt_id) her ziyarete `next_visit_date` ve `days_until_next` (sonraki ziyarete kadar geçen gün sayısı) alanlarını ekleyin. Yalnızca sonraki tamamlanmış ziyareti bulunan kayıtları tutun ve patient_id, visit_date, appt_id artan sırada ilk 25 satırı döndürün.',
    acceptanceCriteria: [
      'Exact output columns: patient_id, appt_id, visit_date, next_visit_date, days_until_next',
      'Only completed visits are chained per patient',
      'Terminal visits per patient (where next_visit_date is missing) are excluded',
      'First 25 rows ordered ascending by patient_id, visit_date, appt_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: patient_id, appt_id, visit_date, next_visit_date, days_until_next',
      'Yalnızca tamamlanmış randevular hasta bazında zincirlenmeli',
      'Hastanın son ziyaretleri (next_visit_date boş olanlar) elenmeli',
      'patient_id, visit_date, appt_id artan sırada ilk 25 satır dönmeli',
    ],
    expectedColumns: ['patient_id', 'appt_id', 'visit_date', 'next_visit_date', 'days_until_next'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "WITH sequenced AS (\n  SELECT patient_id, appt_id, visit_date,\n         LEAD(visit_date) OVER (PARTITION BY patient_id ORDER BY visit_date ASC, appt_id ASC) AS next_visit_date\n  FROM appointments\n  WHERE status = 'completed'\n)\nSELECT patient_id, appt_id, visit_date, next_visit_date,\n       CAST(JULIANDAY(next_visit_date) - JULIANDAY(visit_date) AS INTEGER) AS days_until_next\nFROM sequenced\nWHERE next_visit_date IS NOT NULL\nORDER BY patient_id ASC, visit_date ASC, appt_id ASC\nLIMIT 25;",
    tutorGuide: {
      conceptSummary:
        'Forward offset windows peek at the next ordered row within each patient partition without self-joins.',
      conceptSummaryTr:
        'İleri yönlü kaydırma pencereleri her hasta bölümündeki bir sonraki randevuyu öz-birleştirmesiz okur.',
      whyItMatters:
        'Simplifies readmission and follow-up cadence monitoring cleanly.',
      whyItMattersTr:
        'Tekrar başvuru ve kontrol aralığı analizlerini sadeleştirir.',
      clauseBreakdown: [
        { clause: 'LEAD(visit_date) OVER (PARTITION BY patient_id ORDER BY ...)', role: 'Retrieves patient next completed visit date.', example: 'LEAD(visit_date) OVER (PARTITION BY patient_id ORDER BY visit_date ASC, appt_id ASC)' },
      ],
      clauseBreakdownTr: [
        { clause: 'LEAD(visit_date) OVER (PARTITION BY patient_id ORDER BY ...)', role: 'Hastanın sonraki ziyaret tarihini getirir.', example: 'LEAD(visit_date) OVER (PARTITION BY patient_id ORDER BY visit_date ASC, appt_id ASC)' },
      ],
      commonPitfalls: [
        'Subtracting ISO date strings directly fails instead of converting to Julian day numbers.',
      ],
      commonPitfallsTr: [
        'ISO tarih metinlerini doğrudan çıkarmak yerine gün sayısına dönüştürmek gerekir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc904',
    code: 'QC-904',
    number: 904,
    title: '3-Visit Rolling Lobby Wait Moving Average',
    titleTr: '3 Ziyaretlik Kayan Bekleme Süresi Ortalaması',
    priority: 'P2',
    requesterTeam: 'Clinic Throughput',
    requesterTeamTr: 'Klinik Kapasite',
    unitId: 'u09',
    lessonId: 'l32',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Sliding Moving Window Frame',
    topicTr: 'Kayan Hareketli Pencere Çerçevesi',
    datasetId: 'healthcare',
    xp: 180,
    estimatedMinutes: 8,
    businessBrief:
      'Clinic Throughput smooths noisy single-appointment lobby wait spikes by computing each doctor’s rolling 3-visit average wait time across their completed visits.',
    businessBriefTr:
      'Klinik Kapasite ekibi, tekil randevu dalgalanmalarını yumuşatmak için her hekimin son 3 tamamlanmış randevusu üzerinden kayan bekleme süresi ortalamasını istiyor.',
    prompt:
      'For completed appointments with recorded wait_minutes, compute each physician’s `rolling_3_avg_wait` (mean wait_minutes across the current visit and up to 2 immediately preceding completed visits for the same doctor, rounded to 2 decimal places) ordered chronologically (earliest visit_date first, lowest appt_id breaking ties). Output the first 30 rows ordered ascending by doctor_id, visit_date, then appt_id.',
    promptTr:
      'wait_minutes kaydedilmiş completed randevular üzerinde her hekim için kronolojik sırada (önce en eski visit_date, eşitlikte en küçük appt_id) mevcut ziyaret ve önceki en fazla 2 ziyaret üzerinden `rolling_3_avg_wait` (2 ondalığa yuvarlanmış ortalama) hesaplayın. Çıktıyı doctor_id, visit_date, appt_id artan sırada ilk 30 satır olarak döndürün.',
    acceptanceCriteria: [
      'Exact output columns: doctor_id, appt_id, visit_date, wait_minutes, rolling_3_avg_wait',
      'Window resets per doctor_id and averages current + up to 2 prior rows',
      'Excludes appointments with missing wait_minutes',
      'First 30 rows ordered ascending by doctor_id, visit_date, appt_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: doctor_id, appt_id, visit_date, wait_minutes, rolling_3_avg_wait',
      'Çerçeve doctor_id başına sıfırlanmalı ve en fazla 3 ardışık ziyareti ortalamalı',
      'wait_minutes boş kayıtlar hariç tutulmalı',
      'doctor_id, visit_date, appt_id artan sırada ilk 30 satır dönmeli',
    ],
    expectedColumns: ['doctor_id', 'appt_id', 'visit_date', 'wait_minutes', 'rolling_3_avg_wait'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT doctor_id, appt_id, visit_date, wait_minutes,\n       ROUND(AVG(wait_minutes) OVER (\n         PARTITION BY doctor_id\n         ORDER BY visit_date ASC, appt_id ASC\n         ROWS BETWEEN 2 PRECEDING AND CURRENT ROW\n       ), 2) AS rolling_3_avg_wait\nFROM appointments\nWHERE status = 'completed'\n  AND wait_minutes IS NOT NULL\nORDER BY doctor_id ASC, visit_date ASC, appt_id ASC\nLIMIT 30;",
    tutorGuide: {
      conceptSummary:
        'A bounded sliding row frame (`2 PRECEDING AND CURRENT ROW`) maintains an exact trailing 3-observation moving average per partition.',
      conceptSummaryTr:
        'Sınırlı kayan çerçeve (`2 PRECEDING AND CURRENT ROW`) her bölüm içinde tam 3 gözlemlik hareketli ortalama hesaplar.',
      whyItMatters:
        'Reveals scheduling bottlenecks much more clearly than noisy raw visit points.',
      whyItMattersTr:
        'Gürültülü tekil ölçümlere kıyasla klinik darboğazları daha net ortaya çıkarır.',
      clauseBreakdown: [
        { clause: 'ROWS BETWEEN 2 PRECEDING AND CURRENT ROW', role: 'Caps window to current row plus 2 preceding rows.', example: 'AVG(wait_minutes) OVER (PARTITION BY doctor_id ORDER BY ... ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)' },
      ],
      clauseBreakdownTr: [
        { clause: 'ROWS BETWEEN 2 PRECEDING AND CURRENT ROW', role: 'Pencereyi mevcut ve önceki 2 satırla sınırlar.', example: 'AVG(wait_minutes) OVER (PARTITION BY doctor_id ORDER BY ... ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)' },
      ],
      commonPitfalls: [
        'Using UNBOUNDED PRECEDING produces cumulative average instead of a 3-visit rolling average.',
      ],
      commonPitfallsTr: [
        'UNBOUNDED PRECEDING kullanmak 3 ziyaretlik kayan değil baştan itibaren birikimli ortalama verir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },

  // ======================== UNIT 10 ========================
  {
    id: 'qc1003',
    code: 'QC-1003',
    number: 1003,
    title: 'Composite Equality-First Index On Visits',
    titleTr: 'Ziyaretlerde Önce-Eşitlik Bileşik İndeks',
    priority: 'P1',
    requesterTeam: 'Health IT Platform',
    requesterTeamTr: 'Sağlık BT Platformu',
    unitId: 'u10',
    lessonId: 'l33',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Composite Equality-First Index',
    topicTr: 'Bileşik Önce-Eşitlik İndeks',
    datasetId: 'healthcare',
    xp: 185,
    estimatedMinutes: 7,
    businessBrief:
      'Clinic scheduling queries filter appointments by equality on `doctor_id` combined with a date range on `visit_date`. Placing equality columns before range columns lets B-Tree indexes narrow both predicates cleanly.',
    businessBriefTr:
      'Klinik takvim sorguları `doctor_id` eşitliğini `visit_date` tarih aralığıyla birlikte filtreliyor. Eşitlik sütununu aralık sütunundan önce koyan bileşik indeks her iki koşulu tek aramada daraltır.',
    prompt:
      'Create a composite index named `idx_appts_doctor_date` on `appointments(doctor_id, visit_date)` (equality column first, range column second), then output the physical query plan rows for retrieving appt_id and visit_date where doctor_id = 11 and visit_date >= `2025-08-01` ordered by visit_date ascending.',
    promptTr:
      '`appointments(doctor_id, visit_date)` üzerinde (eşitlik sütunu önde, aralık sütunu sonra) `idx_appts_doctor_date` adlı bileşik indeksi oluşturun ve doctor_id = 11 ve visit_date >= `2025-08-01` filtreli sorgunun fiziksel yürütme planı satırlarını döndürün.',
    acceptanceCriteria: [
      'Creates composite index idx_appts_doctor_date on (doctor_id, visit_date)',
      'Query plan confirms SEARCH using idx_appts_doctor_date for both predicates',
    ],
    acceptanceCriteriaTr: [
      'idx_appts_doctor_date indeksi (doctor_id, visit_date) sırasıyla kurulmalı',
      'Fiziksel planda idx_appts_doctor_date üzerinden SEARCH adımı görünmeli',
    ],
    expectedColumns: ['id', 'parent', 'notused', 'detail'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "CREATE INDEX idx_appts_doctor_date ON appointments(doctor_id, visit_date);\nEXPLAIN QUERY PLAN\nSELECT appt_id, visit_date\nFROM appointments\nWHERE doctor_id = 11 AND visit_date >= '2025-08-01'\nORDER BY visit_date ASC;",
    tutorGuide: {
      conceptSummary:
        'In multi-column B-Tree indexes, equality columns must lead range columns so both predicates use the index prefix.',
      conceptSummaryTr:
        'Çok sütunlu B-Tree indekslerde eşitlik sütunlarının aralık sütunlarından önce gelmesi gerekir.',
      whyItMatters:
        'Putting range columns first halts index key narrowing on trailing equality checks.',
      whyItMattersTr:
        'Aralık sütununu başa koymak sonraki eşitlik sütununun indeks aramasını engeller.',
      clauseBreakdown: [
        { clause: 'CREATE INDEX idx_appts_doctor_date ON appointments(doctor_id, visit_date)', role: 'Enables simultaneous seek and ordered scan.', example: 'CREATE INDEX idx_appts_doctor_date ON appointments(doctor_id, visit_date);' },
      ],
      clauseBreakdownTr: [
        { clause: 'CREATE INDEX idx_appts_doctor_date ON appointments(doctor_id, visit_date)', role: 'Eşitlik araması ve sıralı taramayı birleştirir.', example: 'CREATE INDEX idx_appts_doctor_date ON appointments(doctor_id, visit_date);' },
      ],
      commonPitfalls: [
        'Reversing column order to `(visit_date, doctor_id)` degrades index selectivity.',
      ],
      commonPitfallsTr: [
        'Sütun sırasını `(visit_date, doctor_id)` yapmak aralık taramasında seçiciliği düşürür.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc1004',
    code: 'QC-1004',
    number: 1004,
    title: 'Constraint-Guarded Clinical Fee Staging Table',
    titleTr: 'Kısıt Korumalı Klinik Ücret Hazırlık Tablosu',
    priority: 'P2',
    requesterTeam: 'Clinical Governance',
    requesterTeamTr: 'Klinik Yönetişim',
    unitId: 'u10',
    lessonId: 'l34',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Schema Invariants & Constraints',
    topicTr: 'Şema Kısıtları ve Değişmezler',
    datasetId: 'healthcare',
    xp: 185,
    estimatedMinutes: 7,
    businessBrief:
      'Governance pipelines stage specialty fee schedules inside guarded tables enforcing non-null specialty codes, unique campus-specialty pairs, and strictly positive fee bounds before publishing.',
    businessBriefTr:
      'Yönetişim akışları, ücret tarifelerini yayımlamadan önce boş olmayan branş adları, tekil branş-yerleşke ikilileri ve kesin pozitif ücret sınırları uygulayan korumalı geçici tablolarda doğrular.',
    prompt:
      'Create a temporary table `fee_schedule_guard` with `schedule_id` (integer primary key), `specialty` (non-null text), `clinic_campus` (non-null text), and `approved_fee` (real > 0, non-null), enforcing uniqueness across (specialty, clinic_campus). Populate it with the minimum consult_fee per (specialty, clinic_campus) from doctors, then output all rows ordered by approved_fee highest to lowest, breaking ties by specialty ascending.',
    promptTr:
      '`schedule_id` (tam sayı birincil anahtar), `specialty` (boş olamaz), `clinic_campus` (boş olamaz) ve `approved_fee` (> 0 gerçek sayı, boş olamaz) sütunlarına ve `(specialty, clinic_campus)` tekillik kısıtına sahip geçici `fee_schedule_guard` tablosunu oluşturun. İçini doctors tablosundaki her (specialty, clinic_campus) çiftinin en düşük consult_fee değeriyle doldurup tüm satırları approved_fee azalan, eşitlikte specialty artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: schedule_id, specialty, clinic_campus, approved_fee',
      'Enforces positive check on approved_fee and uniqueness on (specialty, clinic_campus)',
      'Ordered descending by approved_fee, then ascending by specialty',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: schedule_id, specialty, clinic_campus, approved_fee',
      'approved_fee > 0 kontrolü ve (specialty, clinic_campus) tekillik kısıtı uygulanmalı',
      'approved_fee azalan, specialty artan sırada döndürülmeli',
    ],
    expectedColumns: ['schedule_id', 'specialty', 'clinic_campus', 'approved_fee'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'DROP TABLE IF EXISTS fee_schedule_guard;\nCREATE TEMP TABLE fee_schedule_guard (\n  schedule_id INTEGER PRIMARY KEY AUTOINCREMENT,\n  specialty TEXT NOT NULL,\n  clinic_campus TEXT NOT NULL,\n  approved_fee REAL NOT NULL CHECK (approved_fee > 0),\n  UNIQUE (specialty, clinic_campus)\n);\nINSERT INTO fee_schedule_guard (specialty, clinic_campus, approved_fee)\nSELECT specialty, clinic_campus, MIN(consult_fee)\nFROM doctors\nGROUP BY specialty, clinic_campus\nORDER BY specialty ASC, clinic_campus ASC;\nSELECT schedule_id, specialty, clinic_campus, approved_fee\nFROM fee_schedule_guard\nORDER BY approved_fee DESC, specialty ASC;',
    tutorGuide: {
      conceptSummary:
        'Combining primary keys, NOT NULL, CHECK invariants, and composite UNIQUE constraints protects pipeline outputs at schema level.',
      conceptSummaryTr:
        'Birincil anahtar, NOT NULL, CHECK ve bileşik UNIQUE kısıtları veri bütünlüğünü şema düzeyinde garanti altına alır.',
      whyItMatters:
        'Catching invalid zeros or duplicates during staging prevents corrupted production fee tables.',
      whyItMattersTr:
        'Hatalı sıfır veya çift kayıtları hazırlık aşamasında yakalamak üretim tablolarını korur.',
      clauseBreakdown: [
        { clause: 'CHECK (approved_fee > 0) / UNIQUE (...)', role: 'Rejects non-positive fees and duplicate pairs at write time.', example: 'approved_fee REAL NOT NULL CHECK (approved_fee > 0), UNIQUE (specialty, clinic_campus)' },
      ],
      clauseBreakdownTr: [
        { clause: 'CHECK (approved_fee > 0) / UNIQUE (...)', role: 'Pozitif olmayan ücretleri ve çift kayıtları yazım anında engeller.', example: 'approved_fee REAL NOT NULL CHECK (approved_fee > 0), UNIQUE (specialty, clinic_campus)' },
      ],
      commonPitfalls: [
        'Forgetting `ORDER BY specialty, clinic_campus` before auto-increment insert can shift schedule_id assignment.',
      ],
      commonPitfallsTr: [
        'Otomatik artan eklemeden önce deterministik sıralama yapmamak schedule_id değerlerini değiştirebilir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  // ======================== EXPANSION TICKETS ========================
  {
    id: 'qc213',
    code: 'QC-213',
    number: 213,
    title: 'Rapid-Turnaround Abnormal Lab Queue',
    titleTr: 'Hızlı Sonuçlanan Anormal Laboratuvar Kuyruğu',
    priority: 'P2',
    requesterTeam: 'Lab Operations',
    requesterTeamTr: 'Laboratuvar Operasyonları',
    unitId: 'u02',
    lessonId: 'l07',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Set Membership & Inclusive Numeric Bounds',
    topicTr: 'Küme Üyeliği ve Kapsayıcı Sayısal Aralıklar',
    datasetId: 'healthcare',
    xp: 75,
    estimatedMinutes: 4,
    businessBrief:
      'Lab Operations monitors clinical panels flagged abnormal or critical that completed processing inside a 24-hour SLA window.',
    businessBriefTr:
      'Laboratuvar Operasyonları, 24 saatlik SLA içinde sonuçlanan kritik veya anormal tanı testlerini takip eder.',
    prompt:
      'From lab_orders, return the first 25 records whose result_flag is `critical` or `abnormal` and whose turnaround_hours lies between 1 and 24 inclusive. Output lab_id, appt_id, test_name, result_flag, and turnaround_hours ordered by turnaround_hours ascending, then lab_id ascending.',
    promptTr:
      'lab_orders tablosundan result_flag değeri `critical` veya `abnormal` olan ve turnaround_hours süresi 1 ile 24 saat arasında (sınırlar dahil) bulunan ilk 25 kaydı; lab_id, appt_id, test_name, result_flag ve turnaround_hours sütunlarıyla turnaround_hours artan, eşitlikte lab_id artan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: lab_id, appt_id, test_name, result_flag, turnaround_hours',
      'Only critical or abnormal panels with 1 <= turnaround_hours <= 24 are included',
      'First 25 rows ordered ascending by turnaround_hours, then lab_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: lab_id, appt_id, test_name, result_flag, turnaround_hours',
      'Yalnızca 1 <= turnaround_hours <= 24 koşulunu sağlayan critical veya abnormal testler alınmalı',
      'turnaround_hours artan, lab_id artan sırada en fazla 25 satır dönmeli',
    ],
    expectedColumns: ['lab_id', 'appt_id', 'test_name', 'result_flag', 'turnaround_hours'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT lab_id, appt_id, test_name, result_flag, turnaround_hours\nFROM lab_orders\nWHERE result_flag IN ('critical', 'abnormal')\n  AND turnaround_hours BETWEEN 1 AND 24\nORDER BY turnaround_hours ASC, lab_id ASC\nLIMIT 25;",
    tutorGuide: {
      conceptSummary:
        'Combining discrete membership lists with inclusive bounds filters multi-criteria clinical telemetry cleanly.',
      conceptSummaryTr:
        'Ayrık değer listesini kapsayıcı aralık filtresiyle birleştirmek çok kriterli laboratuvar süzmeyi sadeleştirir.',
      whyItMatters:
        'Pending backlog panels naturally fail the positive numeric range check automatically.',
      whyItMattersTr:
        'Henüz sonuçlanmamış bekleyen testler sayısal aralık kontrolü sayesinde otomatik elenir.',
      clauseBreakdown: [
        { clause: "WHERE result_flag IN ('critical', 'abnormal') AND turnaround_hours BETWEEN 1 AND 24", role: 'Applies flag list and inclusive hour range.', example: "WHERE result_flag IN ('critical', 'abnormal') AND turnaround_hours BETWEEN 1 AND 24" },
      ],
      clauseBreakdownTr: [
        { clause: "WHERE result_flag IN ('critical', 'abnormal') AND turnaround_hours BETWEEN 1 AND 24", role: 'Bayrak listesi ve kapsayıcı saat aralığını uygular.', example: "WHERE result_flag IN ('critical', 'abnormal') AND turnaround_hours BETWEEN 1 AND 24" },
      ],
      commonPitfalls: [
        'Forgetting `BETWEEN` is inclusive on both endpoints.',
      ],
      commonPitfallsTr: [
        '`BETWEEN` operatörünün iki sınırı da dahil ettiğini unutmak.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc413',
    code: 'QC-413',
    number: 413,
    title: 'Insurance Claim Status & High-Value Denials',
    titleTr: 'Sigorta Talep Durumu ve Yüksek Tutarlı Redler',
    priority: 'P1',
    requesterTeam: 'Revenue Cycle',
    requesterTeamTr: 'Gelir Döngüsü Yönetimi',
    unitId: 'u04',
    lessonId: 'l17',
    tier: 2,
    rank: 'easy',
    tierLabel: 'Grouping & Logic',
    topic: 'Status Aggregation & Conditional Counting',
    topicTr: 'Durum Kümeleme ve Koşullu Sayım',
    datasetId: 'healthcare',
    xp: 100,
    estimatedMinutes: 5,
    businessBrief:
      'Revenue Cycle tracks payer reimbursement exposure per claim status and flags how many denials exceed a $300 billing threshold.',
    businessBriefTr:
      'Gelir Döngüsü ekibi, her talep durumuna göre fatura ve ödeme toplamlarını inceler; $300 ve üzeri reddedilen talepleri ayrıca sayar.',
    prompt:
      'Group insurance_claims by claim_status and compute claim_status, claim_count, total_billed_usd (sum of billed_amount rounded to 2 decimals), total_covered_usd (sum of covered_amount rounded to 2 decimals), and high_value_denied_count (count of rows where claim_status is `denied` and billed_amount >= 300). Sort descending by total_billed_usd.',
    promptTr:
      'insurance_claims tablosunu claim_status bazında gruplayarak claim_status, claim_count, total_billed_usd (billed_amount toplamı 2 ondalığa yuvarlı), total_covered_usd (covered_amount toplamı 2 ondalığa yuvarlı) ve high_value_denied_count (claim_status `denied` ve billed_amount >= 300 olanların sayısı) sütunlarını total_billed_usd azalan sırayla döndürün.',
    acceptanceCriteria: [
      'Exact output columns: claim_status, claim_count, total_billed_usd, total_covered_usd, high_value_denied_count',
      'One summary row per distinct claim_status',
      'Sorted descending by total_billed_usd',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: claim_status, claim_count, total_billed_usd, total_covered_usd, high_value_denied_count',
      'Her claim_status için tek özet satırı üretilmeli',
      'total_billed_usd azalan sırayla döndürülmeli',
    ],
    expectedColumns: ['claim_status', 'claim_count', 'total_billed_usd', 'total_covered_usd', 'high_value_denied_count'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT claim_status,\n       COUNT(*) AS claim_count,\n       ROUND(SUM(billed_amount), 2) AS total_billed_usd,\n       ROUND(SUM(covered_amount), 2) AS total_covered_usd,\n       SUM(CASE WHEN claim_status = 'denied' AND billed_amount >= 300 THEN 1 ELSE 0 END) AS high_value_denied_count\nFROM insurance_claims\nGROUP BY claim_status\nORDER BY total_billed_usd DESC;",
    tutorGuide: {
      conceptSummary:
        'Conditional indicator summation computes targeted high-severity counts inside broader status rollups in one table scan.',
      conceptSummaryTr:
        'Koşullu gösterge toplama tek tablo taramasında durum grupları içinde özel eşik sayımlarını üretir.',
      whyItMatters:
        'Finance teams immediately distinguish total claim dollar exposure from actionable appeal targets.',
      whyItMattersTr:
        'Finans ekipleri toplam fatura riski ile itiraz edilecek yüksek retleri aynı tabloda görür.',
      clauseBreakdown: [
        { clause: "SUM(CASE WHEN claim_status = 'denied' AND billed_amount >= 300 THEN 1 ELSE 0 END)", role: 'Counts high-dollar denials without filtering out paid/submitted groups.', example: "SUM(CASE WHEN claim_status = 'denied' AND billed_amount >= 300 THEN 1 ELSE 0 END)" },
      ],
      clauseBreakdownTr: [
        { clause: "SUM(CASE WHEN claim_status = 'denied' AND billed_amount >= 300 THEN 1 ELSE 0 END)", role: 'Diğer grupları elemeden yüksek tutarlı retleri sayar.', example: "SUM(CASE WHEN claim_status = 'denied' AND billed_amount >= 300 THEN 1 ELSE 0 END)" },
      ],
      commonPitfalls: [
        'Returning NULL instead of `0` inside the conditional sum leaves non-denied rows blank.',
      ],
      commonPitfallsTr: [
        'Koşullu toplamda `ELSE 0` yazmamak diğer satırlarda boş değer üretebilir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc613',
    code: 'QC-613',
    number: 613,
    title: 'Completed-Visit Patients With Zero Critical Labs',
    titleTr: 'Tamamlanmış Ziyaretli ve Kritik Testi Olmayan Hastalar',
    priority: 'P1',
    requesterTeam: 'Clinical Quality',
    requesterTeamTr: 'Klinik Kalite',
    unitId: 'u06',
    lessonId: 'l27',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Combined Positive and Negative Existence Checks',
    topicTr: 'Birleşik Pozitif ve Negatif Varlık Denetimi',
    datasetId: 'healthcare',
    xp: 145,
    estimatedMinutes: 7,
    businessBrief:
      'Clinical Quality identifies routine-care cohorts: patients who have completed at least one clinical visit while recording zero `critical` diagnostic lab results.',
    businessBriefTr:
      'Klinik Kalite ekibi, en az bir randevusunu tamamlamış olup hiçbir laboratuvar testinde `critical` sonucu almamış rutin takip hastalarını belirler.',
    prompt:
      'Return the first 30 patients ordered by patient_id ascending with patient_id, full_name, city, and insurance_plan who satisfy both conditions: they have at least one `completed` appointment in appointments, AND none of their appointments ever produced a `critical` record in lab_orders.',
    promptTr:
      'En az bir randevusu `completed` olan ANCAK hiçbir randevusunda `critical` sonucuna sahip lab_orders kaydı bulunmayan ilk 30 hastayı; patient_id, full_name, city ve insurance_plan sütunlarıyla patient_id artan sırada döndürün.',
    acceptanceCriteria: [
      'Exact output columns: patient_id, full_name, city, insurance_plan',
      'Every returned patient has >= 1 completed appointment',
      'Zero returned patients have any critical lab order across any visit',
      'First 30 rows ordered ascending by patient_id',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: patient_id, full_name, city, insurance_plan',
      'Her hastanın en az 1 tamamlanmış randevusu olmalı',
      'Hiçbir hastanın critical laboratuvar kaydı bulunmamalı',
      'patient_id artan sırada en fazla 30 satır dönmeli',
    ],
    expectedColumns: ['patient_id', 'full_name', 'city', 'insurance_plan'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "SELECT p.patient_id, p.full_name, p.city, p.insurance_plan\nFROM patients p\nWHERE EXISTS (\n  SELECT 1\n  FROM appointments a\n  WHERE a.patient_id = p.patient_id\n    AND a.status = 'completed'\n)\n  AND NOT EXISTS (\n    SELECT 1\n    FROM appointments a2\n    INNER JOIN lab_orders lo ON lo.appt_id = a2.appt_id\n    WHERE a2.patient_id = p.patient_id\n      AND lo.result_flag = 'critical'\n  )\nORDER BY p.patient_id ASC\nLIMIT 30;",
    tutorGuide: {
      conceptSummary:
        'Pairing correlated existence and non-existence checks keeps parent patient grain clean without duplicate rows.',
      conceptSummaryTr:
        'İlişkili varlık ve yokluk testlerini birlikte kullanmak hasta satırlarını çoğaltmadan kesin kohort filtresi uygular.',
      whyItMatters:
        'Joining across appointments and lab_orders directly risks multiplying rows or keeping patients with only another normal lab alongside a critical one.',
      whyItMattersTr:
        'Doğrudan birleştirme başka normal testi olan kritik hastaları yanlışlıkla sonuçta bırakabilir.',
      clauseBreakdown: [
        { clause: 'WHERE EXISTS (...) AND NOT EXISTS (...)', role: 'Verifies >= 1 completed visit and absence of critical labs.', example: "AND NOT EXISTS (SELECT 1 FROM appointments a2 INNER JOIN lab_orders lo ON lo.appt_id = a2.appt_id WHERE a2.patient_id = p.patient_id AND lo.result_flag = 'critical')" },
      ],
      clauseBreakdownTr: [
        { clause: 'WHERE EXISTS (...) AND NOT EXISTS (...)', role: 'En az 1 tamamlanmış ziyaret ve 0 kritik test koşulunu doğrular.', example: "AND NOT EXISTS (SELECT 1 FROM appointments a2 INNER JOIN lab_orders lo ON lo.appt_id = a2.appt_id WHERE a2.patient_id = p.patient_id AND lo.result_flag = 'critical')" },
      ],
      commonPitfalls: [
        'Filtering `lo.result_flag != \'critical\'` keeps patients who had both a normal and a critical lab!',
      ],
      commonPitfallsTr: [
        '`!= \'critical\'` yazmak hem normal hem kritik testi olan hastaları yanlışlıkla listeye alır!',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc813',
    code: 'QC-813',
    number: 813,
    title: 'Top 2 Highest-Billed Claims Per Specialty',
    titleTr: 'Uzmanlık Başına En Yüksek Faturalı İlk 2 Talep',
    priority: 'P1',
    requesterTeam: 'Payer Analytics',
    requesterTeamTr: 'Ödeyici Analitiği',
    unitId: 'u08',
    lessonId: 'l30',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Top-N Partitioned Claim Audit',
    topicTr: 'Bölüm Başına İlk-N Talep Denetimi',
    datasetId: 'healthcare',
    xp: 175,
    estimatedMinutes: 8,
    businessBrief:
      'Payer Analytics reviews the two costliest billed claims within each clinical department to spot high-dollar coding anomalies.',
    businessBriefTr:
      'Ödeyici Analitiği, yüksek maliyetli faturalama sapmalarını incelemek için her klinik uzmanlık dalındaki en yüksek tutarlı ilk 2 talebi çıkarır.',
    prompt:
      'Connect insurance_claims, appointments, and doctors, then extract strictly the top 2 claims with the highest billed_amount inside each specialty (breaking ties by lowest claim_id first). Output specialty, claim_id, doctor_name, billed_amount, claim_status, and specialty_rank (1 or 2), ordered alphabetically by specialty ascending, then specialty_rank ascending.',
    promptTr:
      'insurance_claims, appointments ve doctors tablolarını birleştirerek her specialty içinde en yüksek billed_amount değerine sahip ilk 2 talebi (eşitlikte en düşük claim_id önce) çıkarın. Çıktıda specialty, claim_id, doctor_name, billed_amount, claim_status ve specialty_rank (1 veya 2) sütunları specialty artan ve specialty_rank artan sırayla dönmelidir.',
    acceptanceCriteria: [
      'Exact output columns: specialty, claim_id, doctor_name, billed_amount, claim_status, specialty_rank',
      'At most 2 claims per specialty ranked strictly by billed_amount DESC, claim_id ASC',
      'Ordered ascending by specialty, then specialty_rank',
    ],
    acceptanceCriteriaTr: [
      'Birebir çıktı sütunları: specialty, claim_id, doctor_name, billed_amount, claim_status, specialty_rank',
      'Her specialty için billed_amount azalan, claim_id artan sırada en fazla 2 talep dönmeli',
      'specialty artan ve specialty_rank artan sırada olmalı',
    ],
    expectedColumns: ['specialty', 'claim_id', 'doctor_name', 'billed_amount', 'claim_status', 'specialty_rank'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      'WITH ranked_claims AS (\n  SELECT d.specialty,\n         ic.claim_id,\n         d.doctor_name,\n         ic.billed_amount,\n         ic.claim_status,\n         ROW_NUMBER() OVER (\n           PARTITION BY d.specialty\n           ORDER BY ic.billed_amount DESC, ic.claim_id ASC\n         ) AS specialty_rank\n  FROM insurance_claims ic\n  INNER JOIN appointments a ON a.appt_id = ic.appt_id\n  INNER JOIN doctors d ON d.doctor_id = a.doctor_id\n)\nSELECT specialty, claim_id, doctor_name, billed_amount, claim_status, specialty_rank\nFROM ranked_claims\nWHERE specialty_rank <= 2\nORDER BY specialty ASC, specialty_rank ASC;',
    tutorGuide: {
      conceptSummary:
        'Partitioned deterministic numbering selects an exact quota of top billing cases per specialty regardless of group size.',
      conceptSummaryTr:
        'Bölümlenmiş deterministik sıralama, grup büyüklüğünden bağımsız olarak her uzmanlık dalından tam kota seçer.',
      whyItMatters:
        'Prevents high-volume specialties like Cardiology from crowding out Neurology in executive reviews.',
      whyItMattersTr:
        'Yoğun bölümlerin diğer branşları rapordan dışlamasını önler.',
      clauseBreakdown: [
        { clause: 'ROW_NUMBER() OVER (PARTITION BY d.specialty ORDER BY ic.billed_amount DESC, ic.claim_id ASC)', role: 'Breaks billed_amount ties cleanly via claim_id.', example: 'ROW_NUMBER() OVER (PARTITION BY d.specialty ORDER BY ic.billed_amount DESC, ic.claim_id ASC)' },
      ],
      clauseBreakdownTr: [
        { clause: 'ROW_NUMBER() OVER (PARTITION BY d.specialty ORDER BY ic.billed_amount DESC, ic.claim_id ASC)', role: 'Fatura tutarı eşitliğini claim_id ile bozar.', example: 'ROW_NUMBER() OVER (PARTITION BY d.specialty ORDER BY ic.billed_amount DESC, ic.claim_id ASC)' },
      ],
      commonPitfalls: [
        'Filtering a rank expression without staging it in a subquery or CTE raises a syntax error.',
      ],
      commonPitfallsTr: [
        'Sıra numarasını alt sorgu/CTE olmadan WHERE içinde süzmek hata verir.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
  {
    id: 'qc1013',
    code: 'QC-1013',
    number: 1013,
    title: 'Claim Denial Index & Query Plan Audit',
    titleTr: 'Reddedilen Talepler İndeksi ve Plan Doğrulaması',
    priority: 'P1',
    requesterTeam: 'Billing Infrastructure',
    requesterTeamTr: 'Faturalama Altyapısı',
    unitId: 'u10',
    lessonId: 'l33',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Equality-First Composite B-Tree Indexing',
    topicTr: 'Eşitlik-Öncelikli Bileşik İndeks Tasarımı',
    datasetId: 'healthcare',
    xp: 190,
    estimatedMinutes: 7,
    businessBrief:
      'Denial appeal queues scan `insurance_claims` by exact `claim_status` paired with a recent `submitted_date` range. Eliminate full table scans with the proper composite index ordering.',
    businessBriefTr:
      'Ret itiraz kuyrukları `insurance_claims` tablosunu kesin `claim_status` eşitliği ve yakın tarihli `submitted_date` aralığıyla sorguluyor. Doğru sütun sırasıyla indeks kurup planı doğrulayın.',
    prompt:
      'Create a composite index named `idx_claims_status_date` on `insurance_claims(claim_status, submitted_date)`, then output the SQLite query execution plan diagnostics for retrieving claim_id, appt_id, and billed_amount where claim_status equals `denied` and submitted_date is on or after `2025-07-01`.',
    promptTr:
      '`insurance_claims(claim_status, submitted_date)` üzerinde `idx_claims_status_date` adlı bileşik indeksi oluşturun ve ardından claim_status = `denied` ile submitted_date >= `2025-07-01` koşuluyla claim_id, appt_id ve billed_amount çeken sorgunun fiziksel yürütme planı satırlarını döndürün.',
    acceptanceCriteria: [
      'Creates composite index strictly named idx_claims_status_date on insurance_claims(claim_status, submitted_date)',
      'Query plan output verifies SEARCH insurance_claims USING INDEX idx_claims_status_date',
    ],
    acceptanceCriteriaTr: [
      'insurance_claims(claim_status, submitted_date) üzerinde tam olarak idx_claims_status_date bileşik indeksi kurulmalı',
      'Yürütme planı SEARCH insurance_claims USING INDEX idx_claims_status_date göstermeli',
    ],
    expectedColumns: ['id', 'parent', 'notused', 'detail'],
    requiresOrder: true,
    starterSql: '',
    solutionSql:
      "CREATE INDEX idx_claims_status_date ON insurance_claims(claim_status, submitted_date);\nEXPLAIN QUERY PLAN\nSELECT claim_id, appt_id, billed_amount\nFROM insurance_claims\nWHERE claim_status = 'denied'\n  AND submitted_date >= '2025-07-01';",
    tutorGuide: {
      conceptSummary:
        'Ordering exact-match equality predicates before date inequalities lets B-Tree seeks jump directly into the `denied` range.',
      conceptSummaryTr:
        'Eşitlik sütununu tarih eşitsizliğinin önüne koymak B-Tree aramasını doğrudan `denied` dilimine odaklar.',
      whyItMatters:
        'Putting `submitted_date` first destroys prefix selectivity once the date range widens.',
      whyItMattersTr:
        'Tarihi başa koymak tarih aralığı genişlediğinde indeks seçiciliğini bozar.',
      clauseBreakdown: [
        { clause: 'CREATE INDEX idx_claims_status_date ON insurance_claims(claim_status, submitted_date)', role: 'Aligns B-Tree prefix with equality then range.', example: 'CREATE INDEX idx_claims_status_date ON insurance_claims(claim_status, submitted_date);' },
      ],
      clauseBreakdownTr: [
        { clause: 'CREATE INDEX idx_claims_status_date ON insurance_claims(claim_status, submitted_date)', role: 'Anahtarı eşitlik-sonra-aralık sırasıyla kurar.', example: 'CREATE INDEX idx_claims_status_date ON insurance_claims(claim_status, submitted_date);' },
      ],
      commonPitfalls: [
        'Using the wrong index name or column order fails plan verification.',
      ],
      commonPitfallsTr: [
        'İndeks adını veya sütun sırasını değiştirmek plan doğrulamasını geçersiz kılar.',
      ],
    },
    hints: [],
    hintsTr: [],
  },
];
