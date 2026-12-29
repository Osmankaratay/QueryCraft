import type { LessonTrFields } from './lessonsTrPart1';

export const LESSONS_TR_PART2: Record<string, LessonTrFields> = {
  l13: {
    constructTag: 'COUNT(*), COUNT(col) ve COUNT(DISTINCT)',
    title: 'COUNT(*), COUNT(col) ve COUNT(DISTINCT col) Hassasiyeti',
    tierLabel: 'Kümeleme ve Mantık',
    summary:
      'LEFT JOIN’ler dahil olmak üzere tüm satırları sayma (COUNT(*)), NULL olmayan dolu değerleri sayma (COUNT(col)) ve benzersiz varlıkları sayma (COUNT(DISTINCT col)) arasındaki farkı kavrayın.',
    instructorBrief: {
      openingPitch:
        'Bir LEFT JOIN üzerinde COUNT(*) kullanmak, 0 eşleşmesi olan üst satırları sessizce 1 olarak sayar! COUNT(*), COUNT(alt.id) ve COUNT(DISTINCT col) arasındaki kesin farkı bilmek fazla sayma hatalarını önler.',
      mentalModel:
        'COUNT(*) NULL’lardan bağımsız tablo satırlarını sayar; COUNT(col) o sütundaki NULL hücreleri atlar; COUNT(DISTINCT col) NULL olmayan benzersiz değerleri sayar.',
      checklist: [
        'LEFT JOIN’de alt eşleşmeleri sayarken asla COUNT(*) değil, COUNT(alt.pk) kullanın.',
        'NULL olmayan kapsama oranını ölçmek için COUNT(col) kullanın (ör. discount_code içeren siparişler).',
        'Ham sipariş satırları yerine farklı müşteri/hastaları saymak için COUNT(DISTINCT col) kullanın.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'COUNT(*) vs COUNT(col) vs COUNT(DISTINCT) karşılaştırın',
        instructorVoice:
          'Tek bir taramada toplam siparişleri, promosyon kodlu siparişleri ve benzersiz alıcı müşterileri karşılaştırın.',
        whyThisOrder: 'COUNT(*) 15, promo_orders 5 ve unique_buyers 7 değerini verir.',
      },
      {
        title: 'LEFT JOIN üzerinde COUNT(alt.id) farkını görün',
        instructorVoice:
          'Freya (7) ve Owen (10) müşterilerinin 0 siparişi olduğuna dikkat edin—COUNT(o.order_id) 1 yerine 0 raporlar.',
        whyThisOrder: 'o.order_id saymak LEFT JOIN tarafından üretilen NULL satırı yok sayar.',
      },
    ],
    whatMakesWhat: [
      {
        input: '10 NULL discount_code değerine ve 7 benzersiz alıcıya sahip 15 sipariş',
        mechanism: 'COUNT(*), COUNT(discount_code), COUNT(DISTINCT customer_id)',
        output: '15 toplam, 5 indirimli, 7 benzersiz alıcı',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Dış Birleştirmelerde COUNT(*) vs COUNT(alt_pk)',
        explanation:
          'LEFT JOIN eşleşen bir alt satır bulamadığında SQL üst sütunlar + NULL alt sütunlardan oluşan 1 satır üretir. COUNT(*) bir satır görür ve 1 sayar; COUNT(alt.pk) ise NULL görür ve 0 döndürür.',
        comparisonNote: 'Freya Lindholm ve Owen Gallagher yalnızca COUNT(o.order_id) ile doğru biçimde 0 gösterir.',
      },
    ],
    syntaxReference: [
      {
        purpose: 'Satır sayısı, NULL olmayan sayım ve benzersiz NULL olmayan sayım',
        dialectNote: '5 lehçenin tamamı',
      },
    ],
    commonMistakes: [
      {
        mistake: 'LEFT JOIN sonrasında alt satırları saymak için COUNT(*) kullanmak',
        whyItFails: 'Eşleşmeyen üst satırlar için 0 yerine 1 döndürür.',
        fix: 'Sağ tablonun NULL olamayan birincil anahtarını sayın: COUNT(sag_tablo.id).',
      },
    ],
    keyTakeaways: [
      'COUNT(*) tamamı NULL olsa bile tüm satırları sayar.',
      'COUNT(col) NULL değerleri atlar ve LEFT JOIN alt birincil anahtarlarında vazgeçilmezdir.',
      'COUNT(DISTINCT col) join çoğalmasında varlıkların çift sayılmasını önler.',
    ],
    examples: [
      {
        title: 'Promosyon Kullanımı ve Benzersiz Alıcı Sayısı',
        explanation: 'COUNT(*), COUNT(discount_code) ve COUNT(DISTINCT customer_id) değerlerini karşılaştırır.',
      },
      {
        title: 'Hasta Sigorta Kapsamı Tamlık Analizi',
        explanation: 'COUNT(insurance_plan) kullanarak sigortalı ve toplam hasta sayılarını ölçer.',
      },
      {
        title: 'LEFT JOIN + COUNT(event_id) ile Sıfır Olaylı Organizasyonlar',
        explanation: 'Sessiz organizasyonların 0 olay göstermesi için COUNT(e.event_id) kullanır.',
      },
      {
        title: 'Plan Başına Benzersiz Dinleyici ve Çalınan Parça Sayısı',
        explanation: 'Abonelik planı başına toplam dinlemeyi benzersiz parça ve dinleyiciyle karşılaştırır.',
      },
    ],
    knowledgeCheck: [
      {
        question: 'customers tablosuna orders tablosunu LEFT JOIN yaparken siparişi olmayan müşteriler için doğru şekilde 0 döndüren ifade hangisidir?',
        options: ['COUNT(*)', 'COUNT(1)', 'COUNT(o.order_id)', 'COUNT(c.customer_id)'],
        explanation: 'Eşleşmeyen müşteriler için o.order_id NULL olur, bu nedenle COUNT(o.order_id) 0 döner.',
      },
    ],
  },

  l14: {
    constructTag: 'SUM, AVG, MIN ve MAX',
    title: 'SUM, AVG, MIN ve MAX: NULL Semantiği ve Hassas KPI’lar',
    tierLabel: 'Kümeleme ve Mantık',
    summary:
      'SUM, AVG, MIN ve MAX ile sayısal metrikleri doğru özetleyin ve AVG’nin NULL’ları atlamasının ne zaman yararlı, ne zaman ortalamaları saptırıcı olduğunu fark edin.',
    instructorBrief: {
      openingPitch:
        'Tüm standart kümeleme fonksiyonları (SUM, AVG, MIN, MAX) NULL değerlerini sessizce atlar. Bazen istediğiniz tam olarak budur (iptal edilen ziyaretlerde eksik bekleme sürelerini yok saymak); bazen ise NULL aslında 0 demekse ortalamayı yapay olarak şişirir.',
      mentalModel:
        'AVG(col), SUM(col) / COUNT(*) değil, SUM(col) / COUNT(col) değerine eşittir. Eksik değerlerin dışlanıp (AVG(col)) dışlanmayacağına veya sıfıra zorlanıp (AVG(COALESCE(col, 0))) zorlanmayacağına bilinçli karar verin.',
      checklist: [
        'Görüntüleme sütunlarında ROUND(AVG(col), 2) kullanın.',
        'AVG içinde COALESCE(col, 0) kullanarak NULL değerlerin 0 sayılıp sayılmayacağını kontrol edin.',
        'Boş veya tamamı NULL bir kümede SUM NULL döndürür—LEFT JOIN sonrası dış toplamı COALESCE(SUM(x), 0) içine alın.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'Net vs brüt defter hareketlerini kümeleyin',
        instructorVoice: 'İşlemlerde net toplamın yanında ortalama mutlak tutarı, min ve maks değerleri hesaplayın.',
        whyThisOrder: 'ABS, MIN/MAX/AVG büyüklüklerini karşılaştırmadan önce işaretli borçları pozitife çevirir.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'tx_type’a göre kesinleşmiş finansal işlemler',
        mechanism: 'ABS() ile SUM, AVG, MIN, MAX',
        output: 'Temiz 3 satırlık defter özeti (credit, debit, refund)',
      },
    ],
    deepDiveSections: [
      {
        heading: 'AVG(col) vs AVG(COALESCE(col, 0))',
        explanation:
          'Healthcare randevularında iptal/gelmedi ziyaretlerinin wait_minutes değeri NULL’dur. AVG(wait_minutes) yalnızca gerçekten bekleyen hastaların ortalamasını doğru alırken, AVG(COALESCE(wait_minutes, 0)) metriği sıfırlarla sulandırır.',
        comparisonNote: 'İş tanımıyla örtüşen formülü seçin.',
      },
    ],
    syntaxReference: [
      {
        purpose: 'NULL’ları atlayan standart özet kümeleme fonksiyonları',
        dialectNote: '5 lehçenin tamamı',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Hiç NULL olmayan satır eşleşmediğinde SUM() fonksiyonunun NULL döndürdüğünü unutmak',
        whyItFails: 'Sonraki matematikte NULL + 50 sonucu NULL çıkar.',
        fix: 'Dış toplamları COALESCE(SUM(amount), 0) ile sarın.',
      },
    ],
    keyTakeaways: [
      'SUM, AVG, MIN, MAX NULL değerleri otomatik olarak atlar.',
      'AVG(col) COUNT(*) yerine COUNT(col) değerine böler.',
      'Eşleşmeyen üst satırların NULL yerine 0 göstermesi için LEFT JOIN sonrası SUM(alt.deger) ifadesini COALESCE(..., 0) içine alın.',
    ],
    examples: [
      {
        title: 'Türe Göre Kesinleşmiş Finansal Hacim İstatistikleri',
        explanation: 'credit, debit ve refund satırları için SUM, AVG, MIN ve MAX hesaplar.',
      },
      {
        title: 'Gerçek Bekleme Ortalaması vs Sıfırla Sulandırılmış Ortalama',
        explanation: 'AVG(wait_minutes) içinde NULL atlamanın tam etkisini gösterir.',
      },
      {
        title: 'E-Ticarette Kategori Fiyat Dağılımı',
        explanation: 'SKU katalog envanter değerini, min, ortalama ve maks fiyatı özetler.',
      },
      {
        title: 'Sevkiyat Ağırlığı ve Transit Uç Değerleri',
        explanation: 'Depo başına kargo tonajını ve teslim edilen transit saatlerini kümler.',
      },
    ],
    knowledgeCheck: [
      {
        question: 'Bir sütunda (10, 20, NULL) değerleri varsa `AVG(col)` ne döndürür?',
        options: ['10 (3’e böler)', '15 (NULL’ı atlar, 2’ye böler)', 'NULL', 'Hata fırlatır'],
        explanation: 'SQL AVG NULL’ları atlar, bu yüzden SUM(10+20) / COUNT(2) = 15 olur.',
      },
    ],
  },

  l15: {
    constructTag: 'GROUP BY Taneciklilik Disiplini',
    title: 'GROUP BY Taneciklilik Disiplini ve Çok Sütunlu Gruplar',
    tierLabel: 'Kümeleme ve Mantık',
    summary:
      'Çıktı satır tanecikliliği (grain) açısından düşünün: SELECT içindeki her kümelemesiz sütun GROUP BY içinde yer almalıdır ve birincil anahtara göre gruplamak eşleşen isimlerin çarpışmasını önler.',
    instructorBrief: {
      openingPitch:
        'SQLite gruplanmamış sütunların hata vermeden geçmesine izin verir—sessizce rastgele bir satır seçer! PostgreSQL gibi katı SQL motorları bunu anında reddeder. SELECT ve GROUP BY’ı her zaman hizalamaya alışın.',
      mentalModel:
        'GROUP BY’ı özet klasörlerinin etiketini seçmek gibi düşünün: bir klasör (country, segment) diye etiketlendiyse kapakta yazdırılan her özet dışı sütun tam o etiketten gelmelidir.',
      checklist: [
        'SELECT içindeki kümelemesiz her ifade GROUP BY içinde yer almalıdır.',
        'İki adaş müşterinin asla birleşmemesi için varlık birincil anahtarını (ör. c.customer_id, c.full_name) GROUP BY’a ekleyin.',
        'Tek bir kümeleme yazmadan önce çıktı tanecikliliğinizi belirleyin ("___ başına 1 satır").',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'Çok sütunlu grup tanecikliliğini tanımlayın',
        instructorVoice: 'Tamamlanmış geliri (customer_id, full_name, country) tanecikliliğinde hesaplayın.',
        whyThisOrder: 'customer_id + full_name ile gruplamak sıfır tesadüfi isim birleşmesi garantiler.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'Alıcılar genelindeki 12 tamamlanmış sipariş',
        mechanism: 'GROUP BY c.customer_id, c.full_name, c.country',
        output: 'Aktif alışveriş yapan her müşteri için tam olarak 1 özet satırı',
      },
    ],
    deepDiveSections: [
      {
        heading: 'SQLite Hatalı GROUP BY Sorgularına Neden İzin Verir (Ve PostgreSQL Reddeder)?',
        explanation:
          'MySQL ONLY_FULL_GROUP_BY veya PostgreSQL’de yalnızca customer_id ile gruplarken order_date seçmek, müşteri başına birden çok tarih olduğu için anında hata verir. Kümelemesiz her SELECT sütununu mutlaka GROUP BY’a ekleyin.',
        comparisonNote: 'SQLite, PostgreSQL, MySQL 8+, T-SQL ve Oracle genelinde tamamen taşınabilir.',
      },
    ],
    syntaxReference: [
      {
        purpose: 'Gruplama anahtarları üzerinden çıktı tanecikliliğini tanımlar',
        dialectNote: 'Kümelemesiz tüm SELECT sütunları GROUP BY içinde görünmelidir',
      },
    ],
    commonMistakes: [
      {
        mistake: 'id olmadan yalnızca kişi full_name sütununa göre gruplamak',
        whyItFails: 'Aynı adı paylaşan iki farklı müşteri sessizce birleşip bozuk toplamlar üretir.',
        fix: 'GROUP BY içine her zaman benzersiz birincil anahtarı (customer_id) dahil edin.',
      },
    ],
    keyTakeaways: [
      'Çıktı tanecikliliğini her zaman açıkça ifade edin: "___ başına 1 satır".',
      'Kümelemesiz her SELECT sütunu GROUP BY içinde yer almalıdır.',
      'İsim çakışmalarını önlemek için varlık GROUP BY listelerine tablo birincil anahtarını ekleyin.',
    ],
    examples: [
      {
        title: 'Ülke ve Alıcı Segmentine Göre Gelir Tanecikliliği',
        explanation: 'Alıcı katmanları ve ülkeler genelinde çok sütunlu GROUP BY uygular.',
      },
      {
        title: 'Bölge ve Plan Katmanına Göre SaaS Aktif MRR',
        explanation: 'Aktif sözleşme sayısını ve MRR toplamını (region, plan_tier) tanecikliliğinde kümler.',
      },
      {
        title: 'Uzmanlık ve Duruma Göre Klinik Randevuları',
        explanation: 'Klinik uzmanlık başına ziyaret sonuçlarını sayar.',
      },
      {
        title: 'Tür ve Plana Göre Üretici Ses Dinlemeleri',
        explanation: 'Toplam akış saniyelerini (primary_genre, plan) tanecikliliğinde kümler.',
      },
    ],
    knowledgeCheck: [
      {
        question: 'Varlık özetleri neden yalnızca `full_name` yerine `(customer_id, full_name)` ile gruplanmalıdır?',
        options: [
          'SQLite GROUP BY içinde tam sayı gerektirir',
          'Aynı tam adı paylaşan iki farklı kişiyi birleştirmekten kaçınmak için',
          'full_name sıralanamadığı için',
          'WHERE değerlendirmesini atlamak için',
        ],
        explanation: 'Birincil anahtarla gruplamak isimler çakışsa bile farklı varlıkları ayrı tutar.',
      },
    ],
  },

  l16: {
    constructTag: 'HAVING vs WHERE',
    title: 'HAVING vs WHERE: Ham Satırları vs Özet Gruplarını Filtreleme',
    tierLabel: 'Kümeleme ve Mantık',
    summary:
      'Bir koşulu ne zaman WHERE içine (gruplama öncesi satır düzeyi) ve ne zaman HAVING içine (gruplama sonrası küme eşiği) koyacağınızı bilin—ve basit satır filtreleri için HAVING’i kötüye kullanmayın.',
    instructorBrief: {
      openingPitch:
        "WHERE, GROUP BY ÖNCESİNDE çalışır ve asla SUM/COUNT içeremez. HAVING, GROUP BY SONRASINDA özellikle özet gruplarını filtrelemek için çalışır. status = 'completed' gibi bir satır filtresini WHERE yerine HAVING’e koymak çöp satırları boşuna kümeleyip sonra atarak iş israfı yaratır.",
      mentalModel:
        'WHERE pişirmeden önce ham malzemeleri eler; HAVING ise pişen tencereleri tadar ve yalnızca COUNT(*) >= 2 olan tencereleri tutar.',
      checklist: [
        "Kümeleme dışı satır filtreleri (status = 'completed', tarihler) WHERE içinde yer alır.",
        'Kümeleme koşulları (COUNT(*) >= 2, SUM(total) > 500) kesinlikle HAVING içinde yer alır.',
        'Katı HAVING içinde SELECT takma adlarının geçersiz olduğunu unutmayın—kümeleme ifadesini tekrarlayın.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'Önce WHERE içinde tamamlanmış randevuları filtreleyin',
        instructorVoice: 'Doktora göre gruplamadan önce yalnızca tamamlanmış ziyaretleri tutun.',
        whyThisOrder: 'a.status bir satır sütunudur, bu yüzden WHERE iptalleri erken eler.',
      },
      {
        title: 'Yüksek hacimli hekimleri filtrelemek için HAVING ekleyin',
        instructorVoice: 'Çok ziyaretli doktorları tutmak için HAVING COUNT(a.appt_id) >= 2 ekleyin.',
        whyThisOrder: 'Küme eşikleri yalnızca GROUP BY grupları oluşturduktan sonra değerlendirilebilir.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'Hekim başına tamamlanmış randevular',
        mechanism: "WHERE a.status = 'completed' → GROUP BY doktor → HAVING COUNT(a.appt_id) >= 2",
        output: 'Yalnızca 2+ tamamlanmış randevusu olan hekimler kalır',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Satır Filtrelerini WHERE vs HAVING İçine Koymak',
        explanation:
          "Bir gruplama sütunu HAVING’e konsa bile (HAVING category = 'Audio') performansı düşer çünkü motor Audio dışındaki tüm kategorileri hashleyip sıraladıktan sonra atar. Satır filtrelerini daima WHERE’e koyun.",
        comparisonNote: 'Satır kategorilerini WHERE’de, grup sayılarını HAVING’de filtreleyin.',
      },
    ],
    syntaxReference: [
      {
        purpose: 'İki aşamalı önce satır sonra grup filtreleme',
        dialectNote: '5 lehçenin tamamı',
      },
    ],
    commonMistakes: [
      {
        mistake: 'WHERE COUNT(*) > 2 yazmak',
        whyItFails: 'WHERE değerlendirmesi sırasında kümeleme sonuçları henüz mevcut değildir.',
        fix: 'Kümeleme koşullarını GROUP BY sonrasında HAVING içine taşıyın.',
      },
    ],
    keyTakeaways: [
      'WHERE gruplama ÖNCESİ satırları; HAVING gruplama SONRASI grupları filtreler.',
      'Kümeleme fonksiyonları (COUNT, SUM, AVG, MAX, MIN) WHERE’de geçersiz, HAVING’de geçerlidir.',
      'İndekslerin ve erken budamanın çalışması için kümeleme dışı filtreleri WHERE’de tutun.',
    ],
    examples: [
      {
        title: 'Tekrarlı Yüksek Hacimli Hekimler (WHERE + HAVING)',
        explanation: 'WHERE’de tamamlanmış ziyaretleri, HAVING’de >= 2 ziyaret gruplarını filtreler.',
      },
      {
        title: '2+ Tamamlanmış Sipariş ve 1000 $+ Harcamalı VIP Alıcılar',
        explanation: 'HAVING içinde iki kümeleme koşulunu birleştirir.',
      },
      {
        title: 'Çoklu Sevkiyat ve Ağır Tonajlı Depolar',
        explanation: 'WHERE içinde teslim edilmiş sevkiyatları, HAVING içinde toplam ağırlığı filtreler.',
      },
      {
        title: 'Akış Başına > 200 Saniye Ortalamalı Üreticiler',
        explanation: 'WHERE içinde atlanmayan akışları, HAVING içinde ortalama süreyi filtreler.',
      },
    ],
    knowledgeCheck: [
      {
        question: "`o.status = 'completed'` ve `SUM(o.total_amount) > 1000` nereye yerleştirilmelidir?",
        options: [
          'İkisi de WHERE içinde',
          'İkisi de HAVING içinde',
          'status WHERE içinde, SUM(total_amount) HAVING içinde',
          'SUM WHERE içinde, status HAVING içinde',
        ],
        explanation: 'Satır filtreleri gruplamadan önce WHERE’e, kümeleme koşulları gruplamadan sonra HAVING’e aittir.',
      },
    ],
  },

  l17: {
    constructTag: 'CASE WHEN ve Koşullu Pivotlar',
    title: 'CASE WHEN Dallanması, Gruplama ve Koşullu SUM Pivotları',
    tierLabel: 'Kümeleme ve Mantık',
    summary:
      'Aramalı CASE WHEN ... END ile satır içi koşullu sınıflandırmalar kurun ve SUM(CASE WHEN ...) kullanarak tek bir tablo taramasında birden çok durum sayısını veya yüzdesini pivotlayın.',
    instructorBrief: {
      openingPitch:
        'Zamanında vs Gecikmeli vs Yolda sevkiyatlar için üç ayrı COUNT sorgusu çalıştırmak yerine, SQL analistleri tek taramada her oranı temizce hesaplamak için SUM(CASE WHEN ... THEN 1 ELSE 0 END) kullanır.',
      mentalModel:
        'CASE WHEN dalları if / else-if / else gibi kesinlikle yukarıdan aşağıya değerlendirir ve ilk TRUE eşleşmesinde çıkar.',
      checklist: [
        'İlk TRUE kazandığı için en spesifik koşulları CASE WHEN’in en üstüne koyun.',
        'Sayısal karşılaştırmalardan önce NULL’ı açıkça ele alın (WHEN actual_hours IS NULL THEN ...).',
        'Tam sayı kesilmesini önlemek için koşullu yüzde formüllerinde 100.0 ile çarpın.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'Aramalı CASE WHEN ile her satırı sınıflandırın',
        instructorVoice: 'Her sevkiyatı In Transit, SLA Breach veya On Time olarak etiketleyin.',
        whyThisOrder: 'Önce IS NULL kontrol etmek NULL > sla_hours durumunun yanlışlıkla ELSE’e düşmesini önler.',
      },
      {
        title: 'SUM(CASE WHEN) içinde çoklu durum sayılarını pivotlayın',
        instructorVoice: 'Tek taramada taşıyıcı başına toplam, zamanında, ihlal ve ihlal % değerlerini kümeleyin.',
        whyThisOrder: 'COUNT(s.actual_hours) yalnızca tamamlanmış teslimatlara böler.',
      },
    ],
    whatMakesWhat: [
      {
        input: '4 taşıyıcı genelindeki 10 kargo sevkiyatı',
        mechanism: 'SUM(CASE WHEN koşul THEN 1 ELSE 0 END)',
        output: '1 geçişte taşıyıcı başına çapraz tablolu SLA uyum karnesi',
      },
    ],
    deepDiveSections: [
      {
        heading: 'CASE WHEN Dallarını Güvenle Sıralama',
        explanation:
          'SQL ilk eşleşen WHEN’de durduğu için dar/NULL kontrollerini en başa, geniş yakalayıcıları sona koyun. Beklenmedik durumların sessiz NULL olmaması için her zaman açık ELSE dalı ekleyin.',
        comparisonNote: '>= 120 koşulunu >= 300 önüne koymak Flagship öğeleri yanlışlıkla Mid-Range etiketler!',
      },
    ],
    syntaxReference: [
      {
        purpose: 'Satır başına tek bir skaler değer döndüren koşullu ifade',
        dialectNote: 'ANSI standardı; PostgreSQL kümelemelerde FILTER (WHERE koşul) da destekler',
      },
    ],
    commonMistakes: [
      {
        mistake: 'END yazmayı veya yedek gerektiğinde ELSE’i unutmak',
        whyItFails: 'Eksik END sözdizimi hatasıdır; eksik ELSE eşleşmeyen satırlarda NULL üretir.',
        fix: 'Daima ELSE ... END ile sonlandırın.',
      },
    ],
    keyTakeaways: [
      'CASE WHEN yukarıdan aşağıya değerlendirir ve ilk TRUE dalını döndürür.',
      '< veya > testlerinden önce CASE WHEN’in en başında NULL’ları açıkça ele alın.',
      'SUM(CASE WHEN ... THEN 1 ELSE 0 END) tek taramada çok segmentli KPI pivotları hesaplar.',
    ],
    examples: [
      {
        title: 'Koşullu Pivotlu Taşıyıcı SLA Karnesi',
        explanation: 'Taşıyıcı başına Zamanında, İhlalli ve Yolda sevkiyatları sayar.',
      },
      {
        title: 'Sipariş Yaşam Döngüsü Dönüşüm Pivotu',
        explanation: 'Tek geçişte tamamlanan, bekleyen ve iptal edilen gelirleri ayırır.',
      },
      {
        title: 'Dinleyici Katmanı Atlama Oranı Karşılaştırması',
        explanation: 'Dinleyici abonelik katmanına göre atlama yüzdesini ölçer.',
      },
      {
        title: 'Dinamik Sipariş Katmanı Sınıflandırması',
        explanation: 'Her siparişi büyüklük dilimlerine etiketler ve dilim hacmini özetler.',
      },
    ],
    knowledgeCheck: [
      {
        question: 'SQL tek bir CASE ifadesi içindeki birden fazla WHEN dalını nasıl değerlendirir?',
        options: [
          'Tüm dalları değerlendirip ortalamasını alır',
          'Durur ve TRUE olan İLK WHEN dalını döndürür',
          'Aşağıdan yukarıya değerlendirir',
          'Yalnızca sayısal çıktılar gerektirir',
        ],
        explanation: 'CASE yukarıdan aşağıya ilk TRUE dalında kısa devre yapar.',
      },
    ],
  },

  l18: {
    constructTag: 'Tarihler, STRFTIME ve SARGable Aralıklar',
    title: 'Tarihler, STRFTIME Aylık Kohortları ve Yarı Açık SARGable Aralıklar',
    tierLabel: 'Kümeleme ve Mantık',
    summary:
      'strftime() ile ISO tarihlerini aylık/haftalık kohortlara yuvarlayın, julianday() ile gün farklarını hesaplayın ve >= baslangic AND < sonraki_baslangic kullanarak WHERE tarih filtrelerini indeks dostu (SARGable) tutun.',
    instructorBrief: {
      openingPitch:
        "WHERE içinde indeksli bir tarih sütununu strftime('%Y-%m', order_date) = '2025-07' şeklinde sarmak, motoru her satırda strftime() hesaplamaya zorlar ve indeks aramalarını öldürür! WHERE’de yarı açık aralıklar kullanın ve yalnızca SELECT/GROUP BY içinde yuvarlayın.",
      mentalModel:
        "WHERE içinde sol taraftaki sütunu çıplak tutun (`order_date >= '2025-07-01' AND order_date < '2025-08-01'`). Yalnızca SELECT/GROUP BY içinde gruplarken strftime ile yuvarlayın.",
      checklist: [
        'WHERE içinde >= baslangic AND < sonraki_donem_baslangici kullanın (HH:MM:SS saat damgalarında bile çalışır).',
        "strftime('%Y-%m', tarih_sutunu) kullanarak aylık zaman serilerini gruplayın.",
        'Tam geçen gün sayısını hesaplamak için SQLite’ta julianday(bitis) - julianday(baslangic) kullanın.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: '>= ve < ile tarih penceresini temizce filtreleyin',
        instructorVoice: 'order_date üzerindeki indeksin kullanılabilir kalması için order_date’i WHERE’de sarmadan bırakın.',
        whyThisOrder: 'Yarı açık aralıklar [baslangic, sonraki_ay) 23:59:59 saat damgalarını asla kaçırmaz.',
      },
      {
        title: 'strftime ile aylık gelir kohortlarına gruplayın',
        instructorVoice: "Aylık trend üretmek için strftime('%Y-%m', order_date) ile gruplayın.",
        whyThisOrder: 'YYYY-AA biçimi kronolojik sıralamayı garantiler.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'Haziran–Eylül 2025 arasındaki 12 tamamlanmış sipariş',
        mechanism: "strftime('%Y-%m', order_date) kohort gruplaması",
        output: '4 kronolojik aylık KPI satırı (2025-06 .. 2025-09)',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Lehçeler Arası Tarih Yuvarlama Eşdeğerleri',
        explanation:
          "SQLite strftime('%Y-%m', col); PostgreSQL DATE_TRUNC('month', col); MySQL DATE_FORMAT(col, '%Y-%m'); T-SQL DATETRUNC(month, col); Oracle TRUNC(col, 'MM') kullanır.",
        comparisonNote: 'Sol tarafta çıplak indeksli sütun = hızlı B-Tree aralık araması.',
      },
    ],
    syntaxReference: [
      {
        purpose: 'YYYY-AA ay kohort metni çıkarır',
        dialectNote: 'QueryCraft PostgreSQL DATE_TRUNC / MySQL DATE_FORMAT ifadelerini otomatik çevirir',
      },
      {
        purpose: 'İki ISO tarihi arasındaki geçen takvim günlerini hesaplar',
        dialectNote: 'Tüm 5 lehçe DATEDIFF / age eşdeğerleri sunar',
      },
    ],
    commonMistakes: [
      {
        mistake: "Saat damgası metinlerinde WHERE order_date BETWEEN '2025-07-01' AND '2025-07-31' kullanmak",
        whyItFails: "'2025-07-31 14:30:00' metni '2025-07-31'den büyük olduğu için ayın 31’indeki olaylar kaybolur!",
        fix: "Her zaman >= '2025-07-01' AND < '2025-08-01' yazın.",
      },
    ],
    keyTakeaways: [
      'WHERE içinde indeksli bir tarih sütununu asla bir fonksiyonla sarmayın.',
      'Yarı açık sınırlar (>= baslangic AND < ertesi_gun) hem tarih hem saat damgaları için evrensel olarak güvenlidir.',
      "strftime('%Y-%m', col) temiz kronolojik aylık kohortlar oluşturur.",
    ],
    examples: [
      {
        title: 'Aylık Tamamlanmış Gelir Kohort Serisi',
        explanation: 'Kronolojik aylık sipariş sayısı ve gelir raporu oluşturur.',
      },
      {
        title: 'Kayıttan İlk Tamamlanmış Siparişe Kadar Geçen Gün',
        explanation: 'julianday() kullanarak gün cinsinden dönüşüm hızını ölçer.',
      },
      {
        title: 'İndeks Dostu Yarı Açık Ağustos Randevu Penceresi',
        explanation: 'visit_date sütununu fonksiyonla sarmadan Ağustos 2025 klinik ziyaretlerini filtreler.',
      },
      {
        title: 'SaaS İptal Edilen Sözleşme Ömrü (Gün)',
        explanation: 'julianday() ile iptal öncesi abonelik süresini hesaplar.',
      },
    ],
    knowledgeCheck: [
      {
        question: "`created_at >= '2025-08-01' AND created_at < '2025-09-01'` neden `BETWEEN`den daha güvenlidir?",
        options: [
          'BETWEEN 1 Ağustos’u reddeder',
          "31 Ağustos 15:20 gibi saat damgaları '2025-08-31'i aşar ve BETWEEN tarafından düşürülür; < sonraki ay ise her saati kapsar",
          'SQLite metin sütunlarında BETWEEN’i yasaklar',
          'Yarı açık sınırlar saat dilimlerini atlar',
        ],
        explanation: 'Yarı açık [baslangic, sonraki_ay) son gündeki tüm saatleri yakalar ve sütunu indekslenebilir tutar.',
      },
    ],
  },

  l19: {
    constructTag: 'INNER JOIN ve Kardinalite',
    title: 'INNER JOIN Mekaniği, Yabancı Anahtarlar ve Join Çoğalması (Fan-Out)',
    tierLabel: 'Çoklu Tablo Birleştirme',
    summary:
      'Açık INNER JOIN ... ON koşullarıyla normalize edilmiş tabloları birleştirin, paylaşılan tüm sütun adlarını tablo takma adlarıyla niteleyin ve 1-to-Many zincirlerde sessiz satır çarpılmasından (fan-out) kaçının.',
    instructorBrief: {
      openingPitch:
        'orders tablosunu order_items ile birleştirmek her sipariş başlık satırını sepetteki ürün adedi kadar çarpar! Eğer order_items birleştirdikten sonra yanlışlıkla SUM(orders.total_amount) yazarsanız geliri iki veya üç katına şişirirsiniz. Kardinaliteyi (1:1 vs 1:N) her zaman takip edin.',
      mentalModel:
        'INNER JOIN soldaki yabancı anahtar dişleriyle sağdaki birincil anahtar dişlerini eşleştiren bir fermuar gibidir—yalnızca karşılığı olan dişler birleşir.',
      checklist: [
        'Daima açık `INNER JOIN tbl t ON ...` yazın (FROM içinde eski virgüllü birleştirmeleri kullanmayın).',
        'Ortak sütun adlarının çakışmaması için her sütunu takma adıyla (o.customer_id) niteleyin.',
        'Tanecikliliği kontrol edin: alt tabloya (order_items) çoğaldıktan sonra üst tablo metriğini (orders.total_amount) asla SUM yapmayın.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'orders ile customers’ı customer_id yabancı anahtarıyla birleştirin',
        instructorVoice: 'Tamamlanmış her siparişe müşteri adlarını ve segmentlerini bağlayın.',
        whyThisOrder: 'orders-to-customers ilişkisi N:1 olduğundan satır sayısı asla şişmez.',
      },
      {
        title: 'Başlık tekrarı olmadan satır öğesi gelirini temiz hesaplayın',
        instructorVoice:
          'order_items ile products birleştirilirken o.total_amount değil, öğe tanecikliliğinde (oi.quantity * oi.unit_price) toplayın!',
        whyThisOrder: 'Alt satır toplamlarını toplamak her kuruşu birebir doğru tutar.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'order_items (25) × products (8) × orders (15)',
        mechanism: 'PK/FK çiftleri üzerinden satır öğelerini toplayan INNER JOIN',
        output: 'Sıfır fan-out şişmesiyle ürün kategorisine göre tam gelir',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Sessiz Fan-Out Gelir Şişmesini Önleme',
        explanation:
          '1001 numaralı siparişin (725 $) 2 adet order_items satırı olduğundan orders → order_items birleştirmesi SUM(o.total_amount) yazarsanız 725 $ tutarını iki kez sayıp 1.450 $’a şişirir! Üst toplamları üst taneciklilikte hesaplayın veya alt quantity * unit_price değerlerini toplayın.',
        comparisonNote: 'Birleştirmenizin 1:1, N:1 (güvenli) yoksa 1:N (tanecikliliği genişleten) olduğunu daima izleyin.',
      },
    ],
    syntaxReference: [
      {
        purpose: 'Her iki tarafta eşleşen satırları birleştirir',
        dialectNote: '5 lehçenin tamamı',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Aynı üst anahtar üzerinde iki ilişkisiz çok-alt tabloyu aynı anda birleştirmek',
        whyItFails: 'Üst satır başına m × n Kartezyen çarpım yaratır, sayımları ve toplamları mahveder.',
        fix: 'Önce her alt tabloyu kendi CTE’si içinde kümeleyin, ardından 1-satır-başına özetleri birleştirin.',
      },
    ],
    keyTakeaways: [
      'INNER JOIN kesinlikle eşleşen çiftleri döndürür.',
      'Sütunları her zaman tablo takma adlarıyla niteleyin.',
      'Üst taneciklilik metriklerini 1:N alt birleştirme çoğalmasına karşı koruyun.',
    ],
    examples: [
      {
        title: 'Sipariş Satır Öğelerinden Ürün Kategorisi Geliri',
        explanation: 'Tamamlanmış kategori satışlarını toplamak için orders, order_items ve products’ı güvenle birleştirir.',
      },
      {
        title: 'Uzmanlığa Göre Doktor Muayene Geliri',
        explanation: 'Tamamlanmış randevuları ilgili doktorlarla birleştirir.',
      },
      {
        title: 'Taşıyıcı Başına Tahmini Navlun Maliyeti',
        explanation: 'Birleştirilmiş sevkiyat ve taşıyıcılarda ağırlık × sözleşmeli kg maliyetini hesaplar.',
      },
      {
        title: 'Üye İşyeri Bölgesi ve MCC’ye Göre Kesinleşmiş Harcama',
        explanation: 'Üye işyerlerini kesinleşmiş borç işlemleriyle bağlar.',
      },
    ],
    knowledgeCheck: [
      {
        question: '1001 numaralı siparişin (toplam 725 $) 2 order_items satırı varsa, orders ile order_items birleştirip SUM(o.total_amount) çalıştırırsanız ne olur?',
        options: [
          'SQLite o.total_amount değerini otomatik tekilleştirir',
          '1001 numaralı sipariş 1.450 $ olarak çift sayılır (join fan-out)',
          '1001 numaralı sipariş dışlanır',
          'Tip hatası verir',
        ],
        explanation: 'Bir üst satırı 2 alt satırla birleştirmek her üst sütunu iki kez tekrarlar—daima alt satırları veya ön-kümelemeleri toplayın.',
      },
    ],
  },

  l20: {
    constructTag: 'LEFT JOIN ve ON vs WHERE',
    title: 'LEFT JOIN Koruma Mekaniği ve Kritik ON vs WHERE Tuzağı',
    tierLabel: 'Çoklu Tablo Birleştirme',
    summary:
      'LEFT JOIN ile eşleşmeyen sol tablo satırlarını koruyun, NULL kümelemeleri COALESCE ile temizleyin ve WHERE içindeki sağ tablo filtrelerinin LEFT JOIN’i sessizce INNER JOIN’e dönüştürmesini önleyin.',
    instructorBrief: {
      openingPitch:
        "Bu 1 numaralı ilişkisel SQL mülakat tuzağıdır: TÜM müşterileri (0 tamamlanmış siparişi olanlar dahil) tutmak için LEFT JOIN yazarsınız ve ardından `WHERE o.status = 'completed'` eklersiniz. Eşleşmeyen müşterilerde `o.status = NULL` olduğundan WHERE onları anında siler! Sağ tablo filtreleri MUTLAKA `ON` içinde yer almalıdır.",
      mentalModel:
        '`ON` içindeki filtreler hangi sol satırların NULL ile doldurulacağına karar vermeden ÖNCE sağ tabloyu filtreler. `WHERE` içindeki filtreler birleştirmeden SONRA çalışır ve NULL doldurulmuş tüm satırları siler.',
      checklist: [
        "Sağ tabloya ait koşulları (o.status = 'completed') WHERE değil ON içine koyun.",
        'Eşleşmeyen alt kayıtları asla COUNT(*) ile değil, COUNT(sag.pk) ile sayın.',
        'NULL yerine 0 göstermek için sağ tablo toplamlarını COALESCE(SUM(sag.deger), 0) ile sarın.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'WHERE’in LEFT JOIN korumasını nasıl bozduğunu görün',
        instructorVoice:
          "`WHERE a.status = 'completed'` koymak randevuları iptal/gelmedi olan hastaları düşürür!",
        whyThisOrder: "a.status = 'completed' koşulunu ON içine koymak Hannah Abbott’ı 0 tamamlanmış ziyaretle korur!",
      },
    ],
    whatMakesWhat: [
      {
        input: 'Tüm 8 hasta (0 tamamlanmış ziyareti olan 7. hasta dahil)',
        mechanism: "LEFT JOIN appointments ON ... AND a.status = 'completed'",
        output: 'Tüm 8 hasta korunur; eşleşmeyen hasta 0 gösterir',
      },
    ],
    deepDiveSections: [
      {
        heading: 'LEFT JOIN’de ON İfadesi Filtresi vs WHERE İfadesi Filtresi',
        explanation:
          'WHERE içine bir sağ tablo sütunu filtresi koymak LEFT JOIN tarafından üretilen her NULL dolgulu satırı siler—sorguyu gizlice INNER JOIN’e indirger.',
        comparisonNote: '4, 6, 7, 8 ve 10 numaralı müşterilerin yalnızca durum filtresi ON içindeyken 0 ile göründüğüne dikkat edin.',
      },
    ],
    syntaxReference: [
      {
        purpose: 'Dış birleştirme dolgusu öncesinde sağ satırları filtreler',
        dialectNote: 'WHERE right.pk IS NULL ifadesini YALNIZCA bir anti-join kurarken kullanın',
      },
    ],
    commonMistakes: [
      {
        mistake: 'LEFT JOIN sonrasında WHERE içinde sağ tablo sütununu filtrelemek',
        whyItFails: 'Eşleşmeyen sol satırlarda tüm sağ sütunlar NULL olur ve WHERE koşulunu geçemez.',
        fix: 'Sağ tablo koşullarını ON ifadesinin içine taşıyın.',
      },
    ],
    keyTakeaways: [
      'LEFT JOIN sol tablodaki her satırı korur, eşleşmeyen sağ sütunları NULL ile doldurur.',
      '0 eşleşmeli sol satırları korumak için sağ tablo filtreleri ON içine yazılır.',
      'LEFT JOIN kümelemelerini daima COUNT(sag.pk) ve COALESCE(SUM(sag.deger), 0) ile eşleştirin.',
    ],
    examples: [
      {
        title: 'Sıfır Tamamlanmış Siparişliler Dahil Tüm Müşteriler',
        explanation: "o.status = 'completed' koşulunu doğru şekilde ON içine koyar ve COALESCE kullanır.",
      },
      {
        title: 'Sıfır Tamamlanmış Ziyaretliler Dahil Tüm Hastalar',
        explanation: '7. hastayı (yalnızca no_show vardı) completed_visits = 0 ile korur.',
      },
      {
        title: 'Sıfır Borçlu Tasarruf Hesabı Dahil Tüm Hesaplar',
        explanation: 'Grace Kim (Savings) sıfır kesinleşmiş borca sahiptir ve 0.00 $ ile görünür kalır.',
      },
      {
        title: 'Tüm Organizasyonlarda Aktif Geliştirici Sayısı',
        explanation: '0 aktif geliştirici koltuğuna sahip organizasyonları bile korur.',
      },
    ],
    knowledgeCheck: [
      {
        question: "TÜM müşterileri ve tamamlanmış sipariş sayılarını sorgularken `o.status = 'completed'` nereye yazılmalıdır?",
        options: [
          "WHERE o.status = 'completed' içine",
          'LEFT JOIN ... ON ifadesinin içine',
          "HAVING o.status = 'completed' içine",
          'ORDER BY içine',
        ],
        explanation: 'ON içine koymak dış birleştirmeden önce siparişleri filtreleyerek 0 siparişli müşterileri sağlam tutar.',
      },
    ],
  },

  l21: {
    constructTag: 'Anti-Join (LEFT JOIN ... IS NULL)',
    title: 'Anti-Join: LEFT JOIN ... IS NULL ile Eşleşmeyen Satırları Bulma',
    tierLabel: 'Çoklu Tablo Birleştirme',
    summary:
      'LEFT JOIN ... WHERE sag.pk IS NULL anti-join kalıbıyla yetim, sıfır aktiviteli veya satın alınmamış kayıtları temizce bulun—artı ON koşullarıyla belirli bir olay yokluğunu filtreleyin.',
    instructorBrief: {
      openingPitch:
        'Churn ekipleri sürekli "Hangi hesaplar X özelliğini HİÇ aktive etmedi?" veya "Hangi doktorların HİÇ gelmeyen hastası olmadı?" diye sorar. Yeni başlayanlar bozuk NOT IN alt sorgularıyla boğuşurken, kıdemli mühendisler anında LEFT JOIN ... WHERE sag.pk IS NULL kullanır.',
      mentalModel:
        'Anti-join’i yoklama elemesi gibi düşünün: tüm müşterileri sola dizin, eşleşen siparişleri sağa çağırın, sonra YALNIZCA yanında NULL eşle tek başına duran müşterileri tutun.',
      checklist: [
        'IS NULL testini özellikle sağ tablonun birincil anahtarında yapın (isteğe bağlı NULL olabilen bir sütunda değil!).',
        "Belirli bir statü yokluğunu bulmak için ON içinde özel dışlama koşulunu (ör. AND a.status = 'no_show') WHERE a.appt_id IS NULL ile birleştirin.",
        'Anti-join okunabilirliğini NOT EXISTS (Ünite 5) ile karşılaştırın.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'Sıfır telemetri olaylı organizasyonları bulun',
        instructorVoice: 'usage_events’i LEFT JOIN yapın ve yalnızca e.event_id IS NULL olan satırları tutun.',
        whyThisOrder: 'Nordic Stream (3) ve Pixelcraft Studio (7) hemen ortaya çıkar.',
      },
      {
        title: 'Belirli bir olay türünün yokluğunu temizce hedefleyin',
        instructorVoice:
          "API’yi hiç çağırmamış organizasyonları bulmak için ON içine `e.event_name = 'api_call'` + `WHERE e.event_id IS NULL` koyun!",
        whyThisOrder: 'ON içinde api_call filtrelemek özellikle API kullanmayanları ayırır.',
      },
    ],
    whatMakesWhat: [
      {
        input: '7 organizasyon vs usage_events',
        mechanism: 'LEFT JOIN usage_events ON ... WHERE e.event_id IS NULL',
        output: 'Yalnızca eşleşen telemetri satırı olmayan karanlık/aktive olmamış organizasyonlar',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Anti-Join’lerde Daima Birincil Anahtar IS NULL Test Edin',
        explanation:
          'WHERE o.discount_code IS NULL gibi NULL olabilen bir sütunu test etmek, tam fiyatlı sipariş veren müşterileri yanlışlıkla sıfır siparişli gibi gösterir! Daima NULL olamayan birincil anahtarı (WHERE o.order_id IS NULL) test edin.',
        comparisonNote: 'Gerçekten sıfır siparişi olanlar yalnızca 7 ve 10 numaralı müşterilerdir.',
      },
    ],
    syntaxReference: [
      {
        purpose: 'Eşleşen sıfır sağ satırı olan sol satırları döndürür',
        dialectNote: '5 lehçenin tamamı',
      },
    ],
    commonMistakes: [
      {
        mistake: 'WHERE ... IS NULL içinde PK olmayan NULL alabilen bir sütunu kontrol etmek',
        whyItFails: 'NULL niteliklere sahip eşleşmiş satırları eşleşmemiş satırlarla karıştırır.',
        fix: 'Daima sag_tablo.birincil_anahtar IS NULL test edin.',
      },
    ],
    keyTakeaways: [
      'Anti-join’ler LEFT JOIN + WHERE sag.pk IS NULL yoluyla eşleşmeyen üst varlıkları temizce ayırır.',
      'NULL değerler mümkün olduğunda asla NOT IN kullanmayın; anti-join veya NOT EXISTS daima güvenlidir.',
      'Belirli bir olay/durum yokluğunu kontrol etmek için özel ON filtrelerini WHERE sag.pk IS NULL ile birleştirin.',
    ],
    examples: [
      {
        title: 'Sıfır Telemetri Olaylı Sessiz SaaS Organizasyonları',
        explanation: 'Hiç usage_events kaydı olmayan karanlık organizasyonları ortaya çıkarır.',
      },
      {
        title: 'Sıfır İptal Edilmiş Siparişi Olan Müşteriler',
        explanation: 'İptal kaydı olmayan sadık müşterileri LEFT JOIN ON filtresi + IS NULL ile ayırır.',
      },
      {
        title: 'Sıfır Gelmedi (no_show) Randevulu Hekimler',
        explanation: 'ON koşulu + anti-join kullanarak sıfır no-show hekimlerini bulur.',
      },
      {
        title: 'Reçete Yazılmamış Tamamlanan Ziyaretler',
        explanation: 'İlaç yazılmamış tamamlanan klinik ziyaretleri bulur.',
      },
    ],
    knowledgeCheck: [
      {
        question: '`LEFT JOIN orders o ON ... WHERE o.___ IS NULL` anti-join kalıbında hangi sütun IS NULL test edilmelidir?',
        options: [
          'o.discount_code gibi NULL alabilen bir promosyon sütunu',
          'NULL olamayan birincil anahtar o.order_id',
          'c.customer_id',
          'Herhangi bir metin sütunu',
        ],
        explanation: 'Yalnızca sağ tablonun birincil anahtarını (o.order_id) test etmek join’in hiçbir satırla eşleşmediğini garantiler.',
      },
    ],
  },

  l22: {
    constructTag: 'Çoklu Adım ve Öz-Birleştirme',
    title: 'Çoklu Adım Şema Geçişi ve Hiyerarşik Öz-Birleştirmeler (Self-Join)',
    tierLabel: 'Çoklu Tablo Birleştirme',
    summary:
      'Normalize edilmiş şemalar boyunca 3–4 yabancı anahtarı temizce zincirleyin ve referans ağaçları ile ikili karşılaştırmalar için aynı tabloyu farklı takma adlarla (ör. c ve ref) kendi kendisiyle birleştirin.',
    instructorBrief: {
      openingPitch:
        'Normalize veritabanları gerçekleri bir kez saklar ve adımlar üzerinden bağlar (customer → order → order_item → product veya customer.referred_by → customer.customer_id). Self-join normal birleştirmelerle birebir aynıdır—yalnızca iki role ayrı takma adlar verirsiniz!',
      mentalModel:
        'Müşteri rehberinin fotokopisini çekip A kopyasına "Alıcı", B kopyasına "Öneren" yazdığınızı düşünün. Artık A.referred_by = B.customer_id birleştirmesi tamamen doğal gelir.',
      checklist: [
        'Kök düğümlerin NULL üst işaretçileri (referred_by IS NULL) olduğunda self-join için LEFT JOIN kullanın.',
        'Takma adları role göre adlandırın (ör. c1 vs c2 değil, buyer vs ref).',
        'Aynı tablo içinde sırasız çiftleri karşılaştırırken ters ayna tekrarlarını önlemek için `a.id < b.id` kullanın.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'Referans ağaçlarını izlemek için customers’ı kendisiyle birleştirin',
        instructorVoice: 'LEFT JOIN customers ref üzerinden her müşterinin öneren adını temizce bağlayın.',
        whyThisOrder: 'LEFT JOIN, referred_by değeri NULL olan organik kök kayıtları korur.',
      },
      {
        title: 'Üreticiden dinleyici akışlarına kadar 4 tabloyu gezin',
        instructorVoice: 'Alıcı favori kategorilerini özetlemek için customers → orders → order_items → products zincirleyin.',
        whyThisOrder: 'Her adım tanımlanmış bir PK/FK yolunu takip eder.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'customers(customer_id) sütununu işaret eden customers(referred_by)',
        mechanism: 'LEFT JOIN customers ref ON ref.customer_id = c.referred_by',
        output: 'Organik kullanıcıları kaybetmeden eksiksiz alıcı + öneren atıf haritası',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Ayrık Rol Takma Adları ve İkili Eşitsizlik (a.id < b.id)',
        explanation:
          'Aynı tablodaki iki satırı karşılaştırırken (ör. aynı kategorideki iki ürün) `ON a.category = b.category AND a.product_id < b.product_id` birleştirmesi hem öz-çiftleri (A-A) hem ayna tekrarlarını (A-B varken B-A) ortadan kaldırır.',
        comparisonNote: 'Kesin `<` işareti N*(N-1)/2 temiz benzersiz çift garantiler.',
      },
    ],
    syntaxReference: [
      {
        purpose: 'Üstü olmayan kök varlıkları koruyan öz-birleştirme',
        dialectNote: '5 lehçenin tamamı',
      },
    ],
    commonMistakes: [
      {
        mistake: 'İsteğe bağlı kendi kendine referans veren yabancı anahtarda INNER JOIN kullanmak',
        whyItFails: 'parent_id IS NULL olan kök düğümler tamamen kaybolur.',
        fix: 'Üst işaretçi NULL olabiliyorsa daima LEFT JOIN kullanın.',
      },
    ],
    keyTakeaways: [
      'Self-join aynı tablonun iki takma adını bağımsız ilişkiler gibi ele alır.',
      'Kök düğümlerin yaşaması için hiyerarşik öz-birleştirmelerde LEFT JOIN kullanın.',
      'Tekrarlamayan ikili aynı-tablo karşılaştırmaları için `a.id < b.id` kullanın.',
    ],
    examples: [
      {
        title: 'Müşteri Referans Ağacı Atfı',
        explanation: 'Organik kayıtları koruyarak referred_by üzerinden customers’ı kendisiyle birleştirir.',
      },
      {
        title: 'Referans Programı Gelir Liderlik Tablosu',
        explanation: 'Her öneren tarafından üretilen tamamlanmış siparişleri çoklu adımla toplar.',
      },
      {
        title: '4 Tablolu Klinik İlaç Yolculuğu',
        explanation: 'patients → appointments → prescriptions → doctors tablolarını zincirler.',
      },
      {
        title: 'Aynı Kategori Ürün Paket Çiftleri (a.id < b.id)',
        explanation: 'Benzersiz kategori içi paketler kurmak için products tablosunu temizce kendisiyle birleştirir.',
      },
    ],
    knowledgeCheck: [
      {
        question: '`FROM customers c INNER JOIN customers ref ON c.referred_by = ref.customer_id` sorgusu neden Clara, Amara ve Nadia’yı kaybeder?',
        options: [
          'Siparişleri iptal edildiği için',
          'referred_by sütunları NULL olduğu için INNER JOIN onları düşürür—LEFT JOIN korur',
          'SQLite INNER öz-birleştirmeleri yasaklar',
          'İsimleri boşluk içerdiği için',
        ],
        explanation: 'referred_by IS NULL olan kök müşteriler INNER JOIN eşitliğinden geçemez ve LEFT JOIN gerektirir.',
      },
    ],
  },

  l23: {
    constructTag: 'UNION vs UNION ALL',
    title: 'UNION vs UNION ALL: Uyumlu Sonuç Kümelerini Üst Üste Ekleme',
    tierLabel: 'Çoklu Tablo Birleştirme',
    summary:
      'Aynı sütun sayısı ve uyumlu tiplere sahip tablo veya olay akışlarını dikey olarak üst üste ekleyin ve gerçekten yinelenenleri silmek gerekmedikçe UNION yerine UNION ALL seçin.',
    instructorBrief: {
      openingPitch:
        "JOIN’ler sütunları yatay olarak yan yana yapıştırır; UNION ise satırları dikey olarak üst üste dizer. Klasik bir performans kazanımı: iki dalınız zaten 'VIP_Order' vs 'Fraud_Alert' gibi ayrık etiketler taşıyorsa UNION’u UNION ALL’a çevirmek gereksiz bir sıralama/hash geçişini yok eder.",
      mentalModel:
        'Aynı sütun başlıklarına sahip iki Excel sekmesini tek bir birleşik olay akışında alt alta yapıştırmayı düşünün.',
      checklist: [
        'Her iki SELECT tam olarak aynı sütun sayısını ve uyumlu sütun tiplerini döndürmelidir.',
        'Nihai çıktının sütun adları yalnızca İLK SELECT’ten gelir.',
        'Dallar arası tekilleştirme gerekmedikçe daima UNION ALL kullanın; ORDER BY’ı en alta bir kez koyun.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'Sütun sayılarını, tiplerini ve kaynak etiketlerini hizalayın',
        instructorVoice:
          'Kesinleşmiş büyük alacakları ve açık/onaylı dolandırıcılık alarmlarını tek bir risk ve hazine akışında birleştirin.',
        whyThisOrder: 'En alttaki tek ORDER BY birleşmiş akışın tamamını sıralar.',
      },
    ],
    whatMakesWhat: [
      {
        input: '(event_type, ref_id, event_date, value_usd) şemasına hizalanmış 2 farklı olay akışı',
        mechanism: 'UNION ALL + tek sondaki ORDER BY',
        output: 'Gereksiz tekilleştirme sıralaması olmayan birleşik kronolojik denetim günlüğü',
      },
    ],
    deepDiveSections: [
      {
        heading: 'UNION Performans Maliyeti vs UNION ALL',
        explanation:
          'Sade UNION, SQLite/PostgreSQL’i yalnızca tekrar kontrolü yapmak için her iki sorgudaki tüm satırları sıralamaya veya hashlemeye zorlar. İki dalın ayrık source_tag sabitleri varsa tekrar imkânsızdır—UNION ALL daha hızlı ve temizdir.',
        comparisonNote: 'Ayrı varlık tablolarını birleştirirken satırları her zaman temizce etiketleyin.',
      },
    ],
    syntaxReference: [
      {
        purpose: 'Uyumlu sorgular arasında satırları dikey olarak üst üste ekler',
        dialectNote: '5 lehçenin tamamı; ORDER BY birleşik nihai kümeye uygulanır',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Alt sorgu olmadan tekil UNION dallarının içine ORDER BY koymak',
        whyItFails: 'Çoğu motorda sözdizimi hatasıdır—ORDER BY son SELECT’ten sonra bir kez konur.',
        fix: 'ORDER BY ifadesini yalnızca UNION zincirinin en sonuna koyun.',
      },
    ],
    keyTakeaways: [
      'UNION tekrarları kaldırır (ekstra sıralama/hash); UNION ALL tüm satırları hızlıca korur.',
      'Tüm UNION dalları uyumlu tiplerle aynı sayıda sütun döndürmelidir.',
      'Nihai sütun adları ilk SELECT’ten gelir; nihai ORDER BY en altta bir kez yazılır.',
    ],
    examples: [
      {
        title: 'Birleşik Büyük Alacak ve Dolandırıcılık Denetim Akışı',
        explanation: 'Etiket sütunu ve en altta ortak sıralama ile UNION ALL kullanır.',
      },
      {
        title: 'Birleşik Envanter ve Flagship SKU Uyarı Akışı',
        explanation: 'Düşük stoklu SKU’ları pahalı flagship SKU’larla temizce alt alta ekler.',
      },
      {
        title: 'UNION Tekilleştirme vs UNION ALL Karşılaştırması',
        explanation: 'İki ölçütte kesişen org_id değerlerinin UNION ile daraltılmasını gösterir.',
      },
      {
        title: 'Hasta ve Hekimleri Birleştiren Hastane Dizini',
        explanation: 'İki farklı sağlık tablosundaki şehir/kampüs bilgilerini birleştirir.',
      },
    ],
    knowledgeCheck: [
      {
        question: 'Bir UNION sorgusunun çıktı sütun adları nereden gelir?',
        options: [
          'UNION’daki son SELECT’ten',
          'Her ikisinden otomatik birleştirilir',
          'UNION’daki İLK SELECT’ten',
          'Her iki SELECT aynı kaynak tablo adına sahip olmalıdır',
        ],
        explanation: 'İlk SELECT, birleştirilen küme için çıktı sütun başlıklarını belirler.',
      },
    ],
  },

  l24: {
    constructTag: 'INTERSECT ve EXCEPT',
    title: 'Küme Cebiri: INTERSECT Kesişim ve EXCEPT Fark',
    tierLabel: 'Çoklu Tablo Birleştirme',
    summary:
      'İç içe birleştirmeler yazmadan INTERSECT ile küme kesişimlerini (A ∩ B) ve EXCEPT ile küme çıkarmalarını (A − B) hesaplayın.',
    instructorBrief: {
      openingPitch:
        'Bir ürün yöneticisi "Hangi aktif ücretli organizasyonlar HİÇ pipeline dağıtmadı?" diye sorduğunda, bir anti-join yazabilir VEYA doğrudan 4 satırlık küme matematiğiyle ifade edebilirsiniz: Aktif Org’lar EXCEPT Pipeline Dağıtan Org’lar.',
      mentalModel:
        'INTERSECT yalnızca HEM A sorgusunda HEM B sorgusunda bulunan satırları tutar. EXCEPT ise A sorgusunda olup B sorgusunda OLMAYAN satırları döndürür (not: Oracle EXCEPT yerine `MINUS` yazar).',
      checklist: [
        'Hem INTERSECT hem EXCEPT aynı sütun sayısını ve uyumlu tipleri gerektirir.',
        'EXCEPT içinde sıra önemlidir: `A EXCEPT B` sonucu `B EXCEPT A`’dan tamamen farklıdır.',
        'Hem INTERSECT hem EXCEPT çıktı satırlarını otomatik olarak tekilleştirir.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'INTERSECT ile kesişimi bulun',
        instructorVoice: 'Hem aktif aboneliği olan HEM api_call üreten org_id’leri bulun.',
        whyThisOrder: 'INTERSECT yinelenen fan-out olmadan temizce ortak ID’leri verir.',
      },
      {
        title: 'EXCEPT ile dağıtım yapmayan aktif org’ları çıkarın',
        instructorVoice: 'Aktif abonelikler EKSİ deploy_pipeline olaylı org’lar, onboarding boşluklarını ortaya çıkarır.',
        whyThisOrder: 'İkinci kümede görünen her satır birinci kümeden çıkarılır.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'A Kümesi (Aktif abonelikler: 1,2,4,5,7) ve B Kümesi (Dağıtanlar: 1,4,5)',
        mechanism: 'A EXCEPT B',
        output: 'Müşteri Başarısı ekibi için aktif ancak dağıtım yapmamış org’lar (2, 7)',
      },
    ],
    deepDiveSections: [
      {
        heading: 'INTERSECT vs INNER JOIN ve EXCEPT vs Anti-Join',
        explanation:
          'INNER JOIN’den farklı olarak INTERSECT otomatik benzersiz satırlar döndürür (org 1’in 5 olayı varsa çoğalma olmaz) ve NULL eşleşmesini sorunsuz yönetir (küme operatörlerinde NULL NULL ile eşleşir!).',
        comparisonNote: 'Oracle’ın EXCEPT yerine MINUS yazdığını unutmayın.',
      },
    ],
    syntaxReference: [
      {
        purpose: 'Her iki kümede de bulunan satırlar (tekilleştirilmiş)',
        dialectNote: '5 lehçenin tamamı',
      },
      {
        purpose: 'A’da olup B’de eksik satırlar',
        dialectNote: 'Oracle EXCEPT yerine MINUS kullanır',
      },
    ],
    commonMistakes: [
      {
        mistake: 'EXCEPT içinde A ve B arasında farklılaşan ekstra açıklayıcı sütunlar seçmek',
        whyItFails: 'EXCEPT seçilen TÜM sütunları karşılaştırır; farklı saat damgaları satırların birbirini götürmesini engeller.',
        fix: 'INTERSECT / EXCEPT içinde yalnızca ortak anahtar(lar)ı tutun, etiket gerekiyorsa sonrasında birleştirin.',
      },
    ],
    keyTakeaways: [
      'INTERSECT her iki sorguda ortak olan satırları döndürür.',
      'EXCEPT üst sorguda olup alt sorguda bulunmayan satırları döndürür.',
      'Ekstra sütunların eşleşmeleri bozmaması için küme sorgularında yalnızca karşılaştırma anahtarlarını tutun.',
    ],
    examples: [
      {
        title: 'Hiç Pipeline Dağıtmamış Ödeme Yapan Org’lar (EXCEPT)',
        explanation: 'deploy_pipeline telemetrisi eksik aktif SaaS abonelerini belirler.',
      },
      {
        title: 'Tamamlanmış Siparişi Olup Sıfır İptali Olan Müşteriler',
        explanation: 'Hiç sipariş iptal etmiş her müşteri ID’sini temizce çıkarır.',
      },
      {
        title: 'Electronics ve Audio Çapraz Alıcıları (INTERSECT)',
        explanation: 'İki ürün kategorisinde kesişen müşterileri bulur.',
      },
      {
        title: 'Sıfır İade İşlemli Kayıtlı Hesaplar (EXCEPT)',
        explanation: 'Hiç iade (refund) işlemi girmemiş defter hesaplarını bulur.',
      },
    ],
    knowledgeCheck: [
      {
        question: 'A Sorgusu {1, 2, 3} ve B Sorgusu {3, 4} döndürüyorsa `A EXCEPT B` ne döndürür?',
        options: ['{3}', '{1, 2}', '{1, 2, 4}', '{4}'],
        explanation: 'EXCEPT, B Sorgusu öğelerini A Sorgusundan çıkararak {1, 2} bırakır.',
      },
    ],
  },
};
