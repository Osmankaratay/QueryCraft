import type { LessonTrFields } from './lessonsTrPart1';

export const LESSONS_TR_PART3: Record<string, LessonTrFields> = {
  l25: {
    constructTag: 'Skaler ve IN Alt Sorguları',
    title: 'Alt Sorgular: Skaler Kıyaslar ve IN Üyelik Listeleri',
    tierLabel: 'Alt Sorgular ve CTE',
    summary:
      'AVG(weight_kg) gibi dinamik kıyas eşiklerini hesaplamak veya türetilmiş ID listelerine göre filtrelemek için WHERE veya SELECT içine sorgu yerleştirin—ölümcül NOT IN (NULL) tuzağından kaçının.',
    instructorBrief: {
      openingPitch:
        'SQL, `WHERE weight_kg > AVG(weight_kg)` yazımını yasaklar çünkü WHERE kümelemeler oluşmadan önce çalışır. Skaler bir alt sorgu önce o tek küme değerini hesaplar ve sayıyı WHERE’e temizce teslim eder.',
      mentalModel:
        'Parantez içindeki bir alt sorgu iç yardımcı fonksiyon gibi çalışır: skaler alt sorgular 1x1 değer; sütun alt sorguları ise `IN (...)` için tek sütunluk liste döndürür.',
      checklist: [
        'Skaler alt sorgunun en fazla 1 satır ve 1 sütun döndürdüğünü doğrulayın (aksi halde SQL kardinalite hatası verir).',
        'IS NOT NULL filtresi eklemeden veya NOT EXISTS’e geçmeden asla `NOT IN (SELECT nullable_col ...)` kullanmayın.',
        'İç alt sorguyu gömmeden önce tek başına bağımsız çalıştırıp test edin.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'İç skaler kıyası kendi başına çalıştırın',
        instructorVoice: 'Tam eşik değerimizi bilmek için önce ağ genelindeki ortalama kargo ağırlığını hesaplayın.',
        whyThisOrder: 'İç sorguyu test etmek tam olarak 1 satır x 1 sütun döndürdüğünü doğrular.',
      },
      {
        title: 'Skaler alt sorguyu WHERE içine yerleştirin',
        instructorVoice: 'Her sevkiyat satırını bu hesaplanan skaler ortalamayla karşılaştırın.',
        whyThisOrder: 'İç skaler sorgu önce çözülür ve WHERE’in satır satır filtrelemesini sağlar.',
      },
      {
        title: 'Merkez kapasitesi üzerinde bir IN (SELECT ...) filtresi ekleyin',
        instructorVoice: 'Yüksek kapasiteli dağıtım merkezlerini (>= 5000 birim) hedefleyen bir liste alt sorgusuyla birleştirin.',
        whyThisOrder: 'IN, NULL olmayan ID’lerden oluşan çok satırlı tek sütunluk bir listeyi güvenle kabul eder.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'Skaler alt sorgu `(SELECT AVG(weight_kg) FROM shipments)`',
        mechanism: 'Satırlar filtrelenmeden önce tek bir sabit sayısal skalere değerlendirilir',
        output: '`weight_kg > 475.85` satır düzeyi karşılaştırması WHERE içinde çalışır',
      },
      {
        input: 'Liste alt sorgusu `IN (SELECT warehouse_id FROM warehouses WHERE ...)`',
        mechanism: 'Koşulu sağlayan depo ID’leri kümesine değerlendirilir',
        output: 'Yalnızca eşleşen merkezlerden çıkan sevkiyatlar',
      },
    ],
    deepDiveSections: [
      {
        heading: 'SELECT vs WHERE İçinde Skaler Alt Sorgular ve NOT IN Tuzağı',
        explanation:
          'Her satırın yanında küresel yüzdeler göstermek için skaler alt sorguyu doğrudan SELECT içine de koyabilirsiniz. Ancak `NOT IN`e dikkat edin: iç sorgu TEK BİR NULL değeri bile yayarsa `col NOT IN (1, 2, NULL)` her satır için UNKNOWN olur ve boş sonuç döner!',
        comparisonNote: 'transactions doğrudan mevduatlarda NULL merchant_id içerir—IS NOT NULL filtrelemek sorguyu kurtarır.',
      },
    ],
    syntaxReference: [
      {
        purpose: 'Her satırı gruplanmamış bir skaler kıyasla karşılaştırır',
        dialectNote: 'İç sorgu <= 1 satır ve 1 sütun döndürmelidir',
      },
      {
        purpose: 'Dinamik bir anahtar listesiyle eşleşen satırları filtreler',
        dialectNote: 'NOT IN kullanıyorsanız NULL’ları açıkça dışlayın',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Beklenmedik şekilde 2+ satır döndüren bir skaler alt sorgu yazmak',
        whyItFails: '> operatörü tek skaler beklediği için SQL hata ("subquery returned more than 1 row") fırlatır.',
        fix: 'Bir kümeleme (AVG/MAX/MIN) veya LIMIT 1 kullanın ya da IN / EXISTS’e geçin.',
      },
      {
        mistake: 'NULL olabilen alt sorgu sütununda NOT IN kullanmak',
        whyItFails: 'Tek bir NULL tüm NOT IN karşılaştırmasını her satır için UNKNOWN yapar (0 satır döner).',
        fix: 'Alt sorgunun içine `WHERE col IS NOT NULL` ekleyin veya `NOT EXISTS` kullanın.',
      },
    ],
    keyTakeaways: [
      'Skaler alt sorgular WHERE karşılaştırmaları veya SELECT oranları için tek 1x1 değer döndürür.',
      'IN ile liste alt sorguları çok satırlı tek sütunlu kümelerde temiz çalışır.',
      'NOT IN alt sorgularından daima NULL’ları eleyin—veya NOT EXISTS tercih edin.',
    ],
    examples: [
      {
        title: 'Ortalama Kargo Ağırlığını Aşan Sevkiyatlar',
        explanation: 'Ağır manifestoları yakalamak için WHERE içinde skaler AVG() alt sorgusu kullanır.',
      },
      {
        title: 'SELECT İçinde Skaler Gelir Payı Sütunu',
        explanation: 'Her tamamlanmış siparişi küresel tamamlanmış gelir skaler alt sorgusuna böler.',
      },
      {
        title: 'IN Alt Sorgusu ile Enterprise Alıcılara Bağlı Siparişler',
        explanation: 'Alıcı satırlarını çoğaltmadan siparişleri dinamik olarak filtreler.',
      },
      {
        title: 'Ortalama Üstü Muayene Ücretli Hekimler',
        explanation: 'Doktor ücretlerini skaler kıyas kullanarak klinik ortalamasıyla karşılaştırır.',
      },
    ],
    knowledgeCheck: [
      {
        question: '`WHERE merchant_id NOT IN (SELECT merchant_id FROM transactions)` neden 0 satır döndürdü?',
        options: [
          'transactions önce birleştirilmelidir',
          'En az bir işlemde merchant_id = NULL olduğundan NOT IN tüm satırlarda UNKNOWN döner',
          'SQLite NOT IN desteklemez',
        ],
        explanation: 'Üç değerli mantık NOT IN içindeki `x != NULL` ifadesini UNKNOWN olarak değerlendirip her satırı eler.',
      },
    ],
  },

  l26: {
    constructTag: 'İlişkili Alt Sorgular',
    title: 'İlişkili Alt Sorgular: Grup İçi Dinamik Eşikler',
    tierLabel: 'Alt Sorgular ve CTE',
    summary:
      'Kendi kategori ortalamasının üzerindeki ürünler veya müşteri başına en son sipariş gibi grup içi göreceli karşılaştırmalar hesaplamak için iç alt sorguda dış sorgu sütunlarına başvurun.',
    instructorBrief: {
      openingPitch:
        'Düz bir skaler alt sorgu tüm şirket için TEK küresel ortalama hesaplar. İlişkili (correlated) bir alt sorgu ise her ürünü KENDİ kategorisinin ortalamasıyla karşılaştırır—her dış satır için dinamik olarak değişir!',
      mentalModel:
        'Bir dış satır kategorisini (ör. `p.category = "Audio"`) iç sorguya parametre olarak iletir: `WHERE p2.category = p.category`.',
      checklist: [
        'Dış tabloya ve iç tabloya her zaman ayrı takma adlar atayın (ör. `p` vs `p2`).',
        'İlişki koşulunun (`WHERE p2.category = p.category`) içi dışa bağladığını doğrulayın.',
        'Veri kümesi büyüdüğünde tekrarlı iç taramalardan kaçınmak için CTE + JOIN veya pencere fonksiyonlarını değerlendirin.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'Dış satır aday sütunlarını gözlemleyin',
        instructorVoice: '`p` takma adlı products tablosundan SKU adı, kategori ve fiyatı seçerek başlayın.',
        whyThisOrder: '`p` takma adı, `p.category` değerini alt sorguya verecek dış satırı sabitler.',
      },
      {
        title: 'Kıyasları görmek için SELECT içine ilişkili AVG alt sorgusu ekleyin',
        instructorVoice: '`WHERE p2.category = p.category` ifadesinin kategori başına özel bir ortalamayı nasıl hesapladığına bakın.',
        whyThisOrder: 'Kategori ortalamasını her fiyatın hemen yanında görmek ilişkiyi şeffaf kılar.',
      },
      {
        title: 'Kendi kategori ortalamasının üzerinde kalan satırları filtreleyin',
        instructorVoice: 'Her kategorideki premium SKU’ları ayırmak için ilişkili alt sorguyu WHERE içine koyun.',
        whyThisOrder: 'Her satır çarpık bir küresel ortalama yerine kendi bölümündeki emsalleriyle adil test edilir.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'Dış satır `(Monitor, Electronics, $540)` + ilişkili alt sorgu `WHERE p2.category = p.category`',
        mechanism: 'Alt sorgu dış `p.category` değerini kullanarak Electronics ortalamasını ($380) hesaplar',
        output: 'TRUE ($540 >= $380) iken daha ucuz Electronics ürünleri FALSE döner',
      },
    ],
    deepDiveSections: [
      {
        heading: 'İlişkili Alt Sorgu vs Pencere Fonksiyonu / CTE',
        explanation:
          'İlişkili alt sorgular filtreleme veya varlık başına en son tarihi almada çok ifade gücü taşır, ancak indekssiz büyük tablolarda O(N²) iç içe döngü yapabilir. Çoğu zaman bir GROUP BY CTE veya AVG() OVER (PARTITION BY category) tabloyu yalnızca bir kez okur.',
        comparisonNote: 'Her kategorideki en pahalı SKU’yu (eşitlikler dahil) temizce getirir.',
      },
    ],
    syntaxReference: [
      {
        purpose: 'Satırları kendi grup kıyaslarına göre filtreler',
        dialectNote: 'Tüm 5 SQL lehçesinde desteklenir',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Alt sorgunun içinde ve dışında aynı tablo takma adını veya takma adsız isimleri kullanmak',
        whyItFails: 'Ayrık takma adlar (`p` ve `p2`) olmadan `WHERE category = category` iç sütunu kendisiyle karşılaştırır (daima doğru!).',
        fix: 'Dış ve iç kopyalara daima `p` ve `p2` gibi açıkça farklı takma adlar verin.',
      },
    ],
    keyTakeaways: [
      'İlişkili alt sorgular dış sorgudan en az bir sütuna başvurur.',
      'İlişki anahtarlarının belirsiz çözülmemesi için daima ayrı takma adlar (`outer_t` vs `inner_t`) kullanın.',
      '"Kendi grup ortalamasının üstünde" veya "müşteri başına en son kayıt" problemleri için idealdir.',
    ],
    examples: [
      {
        title: 'Kendi Kategori Ortalaması veya Üstünde Fiyatlı Ürünler',
        explanation: 'Bölüm başına `p2.category = p.category` korelasyonunu dinamik kurar.',
      },
      {
        title: 'Müşteri Başına En Son Tamamlanmış Sipariş',
        explanation: '`MAX(order_date)` ilişkisiyle her müşterinin en güncel tamamlanmış siparişini bulur.',
      },
      {
        title: 'Depo Merkezi Başına En Ağır Sevkiyat',
        explanation: 'Her dağıtım merkezi için tepe kargo ağırlığı manifestosunu belirler.',
      },
      {
        title: 'Parça Ortalamasının Üzerinde Dinleme Süresi',
        explanation: 'Her akışı o parça için tüm akışların ortalama dinlenme süresiyle karşılaştırır.',
      },
    ],
    knowledgeCheck: [
      {
        question: 'İlişkili bir alt sorgu içinde takma adları unutup `WHERE category = category` yazarsanız ne olur?',
        options: [
          'Dış satırı otomatik eşleştirir',
          'Her iki taraf iç tablo sütununa bağlanır ve NULL olmayan tüm satırlar için TRUE döner',
          'Kategoriye göre sıralar',
        ],
        explanation: 'İç kapsam, ayrı tablo takma adlarıyla (`p2.category = p.category`) nitelenmedikçe dış sütunları gölgeler.',
      },
    ],
  },

  l27: {
    constructTag: 'EXISTS ve NOT EXISTS Yarı-Birleştirmeleri',
    title: 'EXISTS / NOT EXISTS ile Yarı-Birleştirmeler ve Anti-Join’ler',
    tierLabel: 'Alt Sorgular ve CTE',
    summary:
      'Asla satır çoğalmasına yol açmayan hızlı kısa-devre yarı-birleştirmeler (semi-join) için EXISTS ve NOT IN yerine NULL güvenli yedek olarak NOT EXISTS kullanın.',
    instructorBrief: {
      openingPitch:
        'Bir organizasyonun hiç pipeline çalıştırıp çalıştırmadığını kontrol etmek için `organizations` tablosunu `usage_events` ile birleştirdiğinizi düşünün. Birden Vanguard Pay sonucunuzda iki kez görünür! EXISTS hem fan-out tekrarını hem de `NOT IN (NULL)` hatalarını tek bir kalıpta çözer.',
      mentalModel:
        'EXISTS her üst satır için saf Evet/Hayır sorusu sorar: "Eşleşen en az bir alt satır var mı?" 1. satırı gördüğü anda taramayı durdurur ve TRUE döndürür.',
      checklist: [
        'EXISTS içinde daima `SELECT 1` yazın—EXISTS içindeki özel sütun seçimleri motor tarafından yok sayılır.',
        'EXISTS alt sorgusunun içine ilişki koşulunu (`WHERE child.fk = parent.pk`) koymayı unutmayın.',
        'NULL sütunların mümkün olduğu her yerde `NOT IN` yerine `NOT EXISTS` seçin.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: '1-to-many olayları doğrudan birleştirirken oluşan fan-out sorununu görün',
        instructorVoice: 'organizations ile usage_events’i doğrudan INNER JOIN yaparsak aktif kullanıcılar üst org’ları çoğaltır.',
        whyThisOrder: 'Vanguard Pay’in 2 dağıtım olayı tetiklediği için iki kez göründüğüne dikkat edin.',
      },
      {
        title: 'Sıfır çoğalma için EXISTS yarı-birleştirmesine geçin',
        instructorVoice: 'Her organizasyonun en fazla bir kez görünmesi için usage_events kontrolünü `AND EXISTS (SELECT 1 ...)` içine taşıyın.',
        whyThisOrder: 'EXISTS, DISTINCT’e ihtiyaç duymadan organizasyon başına 1 satır tanecikliliğini korur.',
      },
      {
        title: 'NULL güvenli dışlama için NOT EXISTS’e çevirin',
        instructorVoice: 'Hiç `deploy_pipeline` çalıştırmamış aktif org’ları mı istiyorsunuz? Sadece `NOT EXISTS` yazın.',
        whyThisOrder: 'NOT EXISTS NULL değerleri güvenle işler ve ilk karşı örnekte kısa devre yapar.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'Dış org satırı + ilişkili `EXISTS (SELECT 1 FROM usage_events u WHERE u.org_id = o.org_id)`',
        mechanism: 'Motor o org için ilk eşleşen satırda `usage_events` taramasını durdurur',
        output: 'Üst tanecikliliği birebir koruyan temiz TRUE/FALSE (sıfır fan-out!)',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Yarı-Birleştirmeler Neden INNER JOIN + DISTINCT’ten Üstündür?',
        explanation:
          'INNER JOIN sonrasında `SELECT DISTINCT o.org_id` yazmak veritabanını tüm 500 alt olayı birleştirip ardından pahalı bir sıralama/hash tekilleştirmesi yapmaya zorlar. `EXISTS` her org için 1. satırda durur—çok daha hızlı ve kavramsal olarak temizdir.',
        comparisonNote: 'İkisi de aynı org’ları üretir ancak EXISTS üst satırları çarpıp tekrar tekilleştirmeyi atlar.',
      },
    ],
    syntaxReference: [
      {
        purpose: 'Yarı-birleştirme: üst satırları çoğaltmadan varlığı test eder',
        dialectNote: 'EXISTS içinde SELECT 1 veya SELECT * birebir aynı davranır',
      },
      {
        purpose: 'Anti-join: NULL güvenli dışlama testi',
        dialectNote: 'Tüm SQL lehçelerinde NULL’larla güvenlidir',
      },
    ],
    commonMistakes: [
      {
        mistake: 'EXISTS içinde ilişki koşulunu unutmak',
        whyItFails: '`WHERE u.org_id = o.org_id` olmazsa usage_events’te küresel olarak tek bir satır bile varsa EXISTS HER org için TRUE döner!',
        fix: 'EXISTS içinde daima alt yabancı anahtarı üst birincil anahtara bağlayın.',
      },
    ],
    keyTakeaways: [
      'EXISTS eşleşen 1 alt satır bulunduğu anda TRUE döner (kısa devre).',
      'EXISTS üst satır tanecikliliğini korur—kazara 1-to-many çoğalmayı önler.',
      'NOT EXISTS, NOT IN’den farklı olarak NULL zehirlenmesine karşı tamamen bağışıktır.',
    ],
    examples: [
      {
        title: 'Deploy Pipeline Çalıştıran Aktif Aboneler (EXISTS)',
        explanation: 'Çok olaylı organizasyonları çoğaltmadan pipeline kullanımını kontrol eder.',
      },
      {
        title: 'Reddedilmiş İşlemi Olan Üye İşyerleri (EXISTS)',
        explanation: 'NULL merchant_id’lere rağmen reddedilmiş işlem alan işyerlerini temizce bulur.',
      },
      {
        title: 'En Az Bir Gelmedi (No-Show) Randevusu Olan Hekimler',
        explanation: 'Hasta devamsızlığından etkilenen hekimleri belirleyen yarı-birleştirme.',
      },
      {
        title: 'Hiç İptal Edilmiş Siparişi Olmayan Müşteriler',
        explanation: 'Kusursuz alıcı geçmişini doğrulayan anti-join.',
      },
    ],
    knowledgeCheck: [
      {
        question: '`EXISTS (...)` içinde `SELECT *` vs `SELECT 1` yazmak sorgu doğruluğunu değiştirir mi?',
        options: [
          'Sütunlar tekrarlanırsa SELECT * hata verir',
          'Hayır—EXISTS yalnızca en az bir satır eşleşip eşleşmediğini kontrol eder ve seçilen değerleri yok sayar',
          'SELECT 1 genel olarak yalnızca 1 sütun döndürür',
        ],
        explanation: 'SQL motorları EXISTS içindeki projeksiyon listesini yok sayar ve yalnızca satır varlığını test eder.',
      },
    ],
  },

  l28: {
    constructTag: 'WITH CTE’ler ve Çok Aşamalı Hatlar',
    title: 'Ortak Tablo İfadeleri (WITH): Modüler Veri Hatları',
    tierLabel: 'Alt Sorgular ve CTE',
    summary:
      'İç içe okunaksız alt sorguları temiz, yukarıdan aşağıya doğrusal CTE aşamalarıyla değiştirin—erken filtreleyin, birleştirmeden önce güvenle ön-kümeleyin ve özet kümeleri birden çok kez yeniden kullanın.',
    instructorBrief: {
      openingPitch:
        'Kıdemli analitik mühendisleri nadiren 3 kat iç içe alt sorgu (`FROM (SELECT ... FROM (SELECT ...))`) yazar. Bunun yerine belgelenmiş paragraflar gibi okunan doğrusal `WITH adim1 AS (...), adim2 AS (...)` boru hatları kurarlar.',
      mentalModel:
        'Her CTE’yi tek bir sorgu için oluşturulmuş geçici etiketli bir beyaz tahta gibi düşünün: 1. Aşama ham satırları temizler, 2. Aşama müşteri tanecikliliğine kümler, son SELECT ise birleştirip karşılaştırır.',
      checklist: [
        'Birden fazla CTE’yi virgülle `,` ayırın—asla `WITH` anahtar kelimesini tekrarlamayın.',
        'Fan-out çarpmasını önlemek için 1-to-many alt tabloları birleştirmeden ÖNCE bir CTE içinde ön-kümeleyin.',
        'Her CTE bloğunu tek bir dış SELECT ifadesiyle sonlandırın.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'Müşteri yaşam boyu harcamasını kümeleyen 1. Aşama CTE’yi tanımlayın',
        instructorVoice: '`customer_spend` içinde customer_id başına tamamlanmış harcamayı bir kez hesaplayın.',
        whyThisOrder: 'Önce 1. Aşama çıktısını doğrulamak doğru tanecikliliği (müşteri başına 1 satır) garantiler.',
      },
      {
        title: '1. Aşamayı boyutlara bağlayın ve WHERE’de yeniden kullanın',
        instructorVoice: '`customer_spend` CTE’sine iki kez başvurduğumuza dikkat edin: bir kez `customers` ile birleşen ana tablo olarak, bir kez de `(SELECT AVG(total_spend) FROM customer_spend)` içinde.',
        whyThisOrder: 'CTE’ler aynı alt sorguyu hem FROM hem WHERE içine kopyalayıp yapıştırmayı ortadan kaldırır.',
      },
      {
        title: 'İki bağımsız CTE’yi virgülle temizce zincirleyin',
        instructorVoice: 'Önce `customer_spend` sonra `avg_benchmark` CTE’sini virgülle zincirleyip CROSS JOIN ile karşılaştırın.',
        whyThisOrder: 'CTE zincirleme sonraki aşamaların önceki CTE’leri okumasını sağlar ve her formülü modüler tutar.',
      },
    ],
    whatMakesWhat: [
      {
        input: '1. Aşama CTE `customer_spend` + 2. Aşama CTE `avg_benchmark`',
        mechanism: 'Yukarıdan aşağıya sıralı okunan virgülle ayrılmış doğrusal CTE’ler',
        output: 'Her müşteriyi tam kohort kıyasıyla karşılaştıran okunabilir yönetici tablosu',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Bağımsız CTE’ler İçinde Fan-Out Dallarını Ön-Kümeleme',
        explanation:
          'İki ilişkisiz 1-to-many alt tabloyu (`subscriptions` ve `usage_events` gibi) asla doğrudan birbirine bağlamayın—org başına Kartezyen çarpım yaratırsınız! Bunun yerine 1. CTE’de `users`’ı org başına, 2. CTE’de `usage_events`’i org başına özetleyin ve org başına 1 satırlık her iki CTE’yi `organizations`’a `LEFT JOIN` yapın.',
        comparisonNote: 'Her dal birleştirme öncesi `org_id` başına 1 satıra indirgendiği için sıfır satır çarpması olur.',
      },
    ],
    syntaxReference: [
      {
        purpose: 'Tek ifadeye kapsamlı adlandırılmış geçici sonuç kümeleri zincirler',
        dialectNote: 'PostgreSQL, MySQL 8+, SQL Server, Oracle ve SQLite’ta desteklenir',
      },
    ],
    commonMistakes: [
      {
        mistake: 'İkinci CTE’den önce WITH anahtar kelimesini tekrarlamak (`WITH a AS (...), WITH b AS (...)`)',
        whyItFails: 'Her SQL motorunda anında sözdizimi hatası verir.',
        fix: 'En üstte bir kez `WITH` yazın, ardından virgülle ayrılmış `ad AS (...)` bloklarıyla devam edin.',
      },
    ],
    keyTakeaways: [
      'CTE’ler iç içe ters SQL’i yukarıdan aşağıya kendi kendini belgeleyen doğrusal aşamalara dönüştürür.',
      'Fan-out’u önlemek için 1-to-many dalları birleştirmeden önce ayrı CTE’lerde ön-kümeleyin.',
      'Birden çok CTE virgülle ayrılmış tek bir baştaki `WITH` kelimesini paylaşır.',
    ],
    examples: [
      {
        title: 'CTE ile Kohort Ortalaması Üstündeki Müşteriler',
        explanation: '`customer_spend` CTE’sini hem JOIN hem skaler AVG filtresinde yeniden kullanır.',
      },
      {
        title: 'Fan-Out Olmayan SaaS Kiracı Özeti (Çoklu CTE Birleştirme)',
        explanation: '`users` ve `usage_events` tablolarını birleştirmeden önce org_id başına ayrı kümler.',
      },
      {
        title: 'Erken CTE Filtreli Yüksek Riskli Dolandırıcılık Kuyruğu',
        explanation: 'Önce `fraud_alerts` tablosunu risk_score >= 80’e daraltır, sonra hesap ve işyeri adlarıyla zenginleştirir.',
      },
      {
        title: 'CTE ile Taşıyıcı SLA İhlalleri ve Ortalama Gecikme',
        explanation: '1. Aşamada teslim edilen metrikleri hesaplar, 2. Aşamada taşıyıcıları sıralar.',
      },
    ],
    knowledgeCheck: [
      {
        question: '`WITH stage_1 AS (...)` sonrasında ikinci bir `stage_2` CTE’si nasıl tanımlanır?',
        options: [
          '`, WITH stage_2 AS (...)` yazılır',
          'WITH tekrarlanmadan `, stage_2 AS (...)` yazılır',
          'stage_2 SELECT içine gömülür',
        ],
        explanation: 'Yalnızca en baştaki ilk CTE `WITH` kullanır; sonraki CTE’ler virgülden sonra gelir.',
      },
    ],
  },

  l29: {
    constructTag: 'OVER() ve PARTITION BY Kümelemeleri',
    title: 'Pencere Fonksiyonları: Satırları Çökertmeyen OVER(PARTITION BY)',
    tierLabel: 'Pencere ve Optimizasyon',
    summary:
      'GROUP BY ile satır tanecikliliğini kaybetmeden her detay satırının yanında grup toplamlarını, ortalamalarını ve yüzdelerini hesaplayın.',
    instructorBrief: {
      openingPitch:
        'GROUP BY bireysel satır detayını yok eder—100 işlem 5 hesap satırına küçülür. `OVER (PARTITION BY ...)` eklemek ise bireysel işlemi VE hesabın toplamını aynı satırda yan yana göstermenizi sağlar!',
      mentalModel:
        'Her satırın üzerine bir büyüteç koyduğunuzu hayal edin: `SUM(amount) OVER (PARTITION BY account_id)` her satırı sağlam bırakırken o `account_id`yi paylaşan tüm kardeş satırlara bakar.',
      checklist: [
        'Boş `OVER ()` WHERE sonrası tüm sonuç kümesini kapsar.',
        '`OVER (PARTITION BY col)` her farklı grup anahtarı için bağımsız alt toplamlar hesaplar.',
        'Bir pencere fonksiyonunu asla doğrudan WHERE içinde filtrelemeye çalışmayın—önce CTE içine alın.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'Detay satırlarını bölümsüz bir OVER () penceresiyle karşılaştırın',
        instructorVoice: '`products` ile başlayın: her tekil SKU yanında küresel katalog fiyat ortalamasını hesaplayın.',
        whyThisOrder: 'Boş `OVER ()` satırların çökmeden kalıp kümelemelerin her satıra eklendiğini kanıtlar.',
      },
      {
        title: 'Bölüm düzeyinde pencereler için PARTITION BY category ekleyin',
        instructorVoice: 'Şimdi `PARTITION BY category` ekleyin ki her ürün kendi bölüm ortalamasıyla adil kıyaslansın.',
        whyThisOrder: 'Bölümleme her satıra iliştirilmiş tahribatsız bir GROUP BY gibi davranır.',
      },
      {
        title: 'Bölüm toplamındaki payı (`% of group`) hesaplayın',
        instructorVoice: '`100.0 * val / SUM(val) OVER (PARTITION BY ...)` ile her ürünün bölüm fiyat havuzundaki payını hesaplayın.',
        whyThisOrder: 'Grup payı hesaplamaları için öz-birleştirme veya alt sorgu gerekmez.',
      },
    ],
    whatMakesWhat: [
      {
        input: '8 SKU satırı + `AVG(unit_price) OVER (PARTITION BY category)`',
        mechanism: 'Pencere adımı GROUP BY/HAVING’den sonra ve SELECT/ORDER BY’dan önce değerlendirilir',
        output: '8 SKU satırının tamamı korunur ve her biri tam bölüm ortalamasıyla damgalanır',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Pencere Fonksiyonları Neden WHERE ve GROUP BY Sonrasında Değerlendirilir?',
        explanation:
          'Pencereler 5. adımda (WHERE ve GROUP BY SONRASINDA) çalıştığından yalnızca filtrelemeden sağ çıkan satırları görürler. Hatta GROUP BY ve OVER() birleştirilebilir: GROUP BY ürün gelirini kurar, `SUM(SUM(...)) OVER (PARTITION BY category)` kategori payını hesaplar!',
        comparisonNote: 'SELECT içinde iç `SUM(oi...)` GROUP BY’a, dış `SUM(...) OVER` ise gruplanmış kovalara aittir.',
      },
    ],
    syntaxReference: [
      {
        purpose: 'Filtrelenmiş tüm sorgu sonucu üzerinden genel toplam',
        dialectNote: 'Tüm modern lehçelerde standart SQL:2003',
      },
      {
        purpose: 'Çökertilmemiş her satıra eklenen grup düzeyi metrik',
        dialectNote: 'COUNT, SUM, AVG, MIN, MAX destekler',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Bir pencere hesaplamasını doğrudan WHERE içinde filtrelemeye çalışmak',
        whyItFails: 'WHERE 2. adımda, WINDOW fonksiyonları ise 5. adımda çalıştığından pencere henüz yoktur.',
        fix: 'Pencere hesaplamasını bir WITH CTE içine alın, sonra dış WHERE’de filtreleyin.',
      },
    ],
    keyTakeaways: [
      'OVER() kümeleme fonksiyonlarını satır çökertmeyen pencere metriklerine dönüştürür.',
      'PARTITION BY satırları birleştirmeden bağımsız hesaplama kovalarına böler.',
      'Üzerinde filtreleme yapmadan önce pencere çıktılarını daima bir CTE içine alın.',
    ],
    examples: [
      {
        title: 'Ürün Fiyatı vs Kategori Ortalaması (Satır Korumalı)',
        explanation: 'Her SKU’yu bölüm ortalaması ve farkıyla birlikte gösterir.',
      },
      {
        title: 'Tür Dinleme Saniyelerinde Üretici Payı',
        explanation: 'Üretici pazar payını hesaplamak için GROUP BY ile `SUM() OVER (PARTITION BY primary_genre)` birleştirir.',
      },
      {
        title: 'Sipariş Büyüklüğü vs Müşterinin Kişisel Ortalaması',
        explanation: 'Tamamlanan her siparişi o alıcının kendi geçmiş sipariş ortalamasıyla karşılaştırır.',
      },
      {
        title: 'Uzmanlık Hekim Ücret Kıyaslaması',
        explanation: 'Doktorları gizlemeden uzmanlık ortalama ücretini ve kampüsteki hekim sayısını ekler.',
      },
    ],
    knowledgeCheck: [
      {
        question: 'Bir tabloda 14 sipariş varsa `SELECT order_id, SUM(total_amount) OVER () FROM orders` kaç satır döndürür?',
        options: ['1 satır', 'Her biri aynı genel toplamı gösteren 14 satır', 'GROUP BY olmadan 0 satır'],
        explanation: 'Pencere fonksiyonları satırları asla çökertmez—her tekil satır sonuç kümesinde kalır.',
      },
    ],
  },

  l30: {
    constructTag: 'ROW_NUMBER, RANK ve DENSE_RANK',
    title: 'Pencere Sıralaması: ROW_NUMBER, RANK ve DENSE_RANK',
    tierLabel: 'Pencere ve Optimizasyon',
    summary:
      'ROW_NUMBER (1,2,3), RANK (1,1,3) ve DENSE_RANK (1,1,2) arasındaki eşitlik davranışını doğru seçerek grup başına İlk-N liderlik tablolarını ve tekilleştirmeyi temizce çözün.',
    instructorBrief: {
      openingPitch:
        'Grup başına İlk-N ("her kategoride #1 veya İlk 2 ürünü bul") en ünlü Kıdemli SQL mülakat kalıbıdır. Bunu `LIMIT 1` ile çözemezsiniz—bir CTE içinde `DENSE_RANK()` veya `ROW_NUMBER()` ile bölümleyerek çözersiniz.',
      mentalModel:
        'İki koşucunun 1.likte berabere kaldığını düşünün: ROW_NUMBER keyfi bir kazanan seçer (1, 2, 3); RANK boşluk bırakır (1, 1, 3); DENSE_RANK sıraları sıkı tutar (1, 1, 2).',
      checklist: [
        'Eşitlikler 2. sırayı atlamadan madalyayı paylaşmalıysa `DENSE_RANK()` kullanın.',
        'Bölüm başına kesinlikle 1 satıra tekilleştirirken deterministik birincil anahtar eşitlik bozuculu `ROW_NUMBER()` kullanın.',
        '`WHERE rnk <= N` yazmadan önce sıralama sorgusunu daima bir `WITH` CTE içine alın.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'Önce kategori + SKU tanecikliliğinde geliri kümeleyin',
        instructorVoice: 'Tamamlanmış siparişler içinde kategori ve ürün başına `product_revenue` hesaplayın.',
        whyThisOrder: 'Pencere fonksiyonları GROUP BY SONRASINDA çalışır, bu yüzden önce kümelemeler hazır olmalıdır.',
      },
      {
        title: 'DENSE_RANK() OVER (PARTITION BY category ...) ekleyin',
        instructorVoice: '#1’e filtrelemeden önce her SKU üzerindeki sıralamaları inceleyin.',
        whyThisOrder: 'Tam sıralanmış CTE’yi kontrol etmek eşitlikleri ve bölüm sıfırlamalarını doğrulamamızı sağlar.',
      },
      {
        title: 'Dış SELECT’te WHERE rnk = 1 ile filtreleyin',
        instructorVoice: 'Her bölüm içindeki yalnızca #1 şampiyon ürünü çıkarın.',
        whyThisOrder: 'Dış sorguda pencere sıralarını filtrelemek grup başına İlk-N problemini tek geçişte çözer.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'Bölüm içinde eşit değerler `[500, 500, 300]`',
        mechanism: 'ROW_NUMBER -> [1,2,3], RANK -> [1,1,3], DENSE_RANK -> [1,1,2]',
        output: 'İş kuralının gerektirdiği kesin eşitlik politikasını seçin',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Deterministik Tekilleştirme İçin ROW_NUMBER() Kullanımı',
        explanation:
          'Müşteri başına en son siparişi seçerken (bir müşterinin aynı günde 2 siparişi olabileceği durumda) `ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC)` en fazla TEK satırın `rn = 1` almasını garantiler.',
        comparisonNote: '`, order_id DESC` eklemek eşitlikleri %100 deterministik yapar.',
      },
    ],
    syntaxReference: [
      {
        purpose: 'Bölüm başına 1’den başlayan benzersiz ardışık tam sayılar',
        dialectNote: 'PostgreSQL/Snowflake ayrıca QUALIFY sunar; CTE + WHERE her yerde çalışır',
      },
      {
        purpose: 'Sayısal boşluk bırakmadan eşitliklere izin veren sıralama',
        dialectNote: '5 modern SQL lehçesinin tamamı',
      },
    ],
    commonMistakes: [
      {
        mistake: 'ROW_NUMBER() / DENSE_RANK() OVER () içinde ORDER BY’ı unutmak',
        whyItFails: 'Sıralama açık bir düzen kuralı gerektirir; ORDER BY olmadan çoğu motor hata verir.',
        fix: 'Sıralama fonksiyonları için `OVER (...)` içinde daima `ORDER BY ...` belirtin.',
      },
    ],
    keyTakeaways: [
      'ROW_NUMBER benzersiz 1,2,3 verir; RANK boşluk bırakır (1,1,3); DENSE_RANK boşluksuzdur (1,1,2).',
      '`WHERE rnk <= N` filtreleyebilmek için pencere sıralarını bir `WITH` CTE içine alın.',
      'Tekilleştirme için ROW_NUMBER() kullanırken daima birincil anahtar eşitlik bozucu ekleyin.',
    ],
    examples: [
      {
        title: 'Kategori Başına En Çok Satan Ürün (DENSE_RANK)',
        explanation: 'Her kategoride tamamlanmış gelire göre #1 SKU’yu belirler.',
      },
      {
        title: 'ROW_NUMBER vs RANK vs DENSE_RANK Yan Yana Karşılaştırması',
        explanation: 'Abonelik MRR değerleri üzerinde eşitlik davranışını gösterir.',
      },
      {
        title: 'Hasta Başına En Son Tamamlanmış Randevu',
        explanation: 'En güncel ziyarete tekilleştirmek için `ROW_NUMBER() ... WHERE rn = 1` kullanır.',
      },
      {
        title: 'Her Tür İçinde En Çok Dinlenen Parça',
        explanation: 'Toplam dinleme saniyesine göre `primary_genre` içindeki parçaları sıralar.',
      },
    ],
    knowledgeCheck: [
      {
        question: 'İki ürün 490 $ ile 1.likte berabere kalır ve üçüncüsü 99 $ ise `DENSE_RANK()` hangi sıraları atar?',
        options: ['1, 2, 3', '1, 1, 3', '1, 1, 2'],
        explanation: 'DENSE_RANK bir sonraki değer için boşluk bırakmadan eşitliklere aynı sırayı atar.',
      },
    ],
  },

  l31: {
    constructTag: 'LAG ve LEAD Ardışık Kaydırmalar',
    title: 'Zaman Serisi Pencereleri: LAG ve LEAD Dönem Karşılaştırmaları',
    tierLabel: 'Pencere ve Optimizasyon',
    summary:
      'Karmaşık takvim öz-birleştirmeleri olmadan sıralı satırlarda geriye (LAG) ve ileriye (LEAD) bakın—aylık gelir büyümesini, kontrol noktası sürelerini ve kayıp boşluk tespitini güçlendirin.',
    instructorBrief: {
      openingPitch:
        'Pencere fonksiyonlarından önce Haziran gelirini Temmuz geliriyle karşılaştırmak, aylık özet tablosunu tarih aritmetiğiyle kendi kendisine bağlamayı gerektiriyordu. `LAG(monthly_revenue, 1) OVER (ORDER BY month)` önceki dönemi tek bir temiz ifadeyle yakalar!',
      mentalModel:
        'Sıralı bir aylık rapor kuyruğunda durduğunuzu hayal edin: `LAG(col, 1)` arkanızdakinin omzuna dokunup sayısını sorar; `LEAD(col, 1)` önünüzdekinden ister.',
      checklist: [
        '"Önceki" ve "sonraki" kavramlarının belirsiz olmaması için `OVER (...)` içinde daima açık `ORDER BY` verin.',
        'İlk satırda `NULL` yerine `0` istediğinizde isteğe bağlı 3. argüman `LAG(val, 1, 0)` kullanın.',
        'Aylık/Günlük metrikler hesaplarken `LAG()` çalıştırmadan ÖNCE bir CTE içinde ilgili dönem tanecikliliğine kümeleyin.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'Tamamlanmış siparişleri temiz aylık gruplara kümeleyin',
        instructorVoice: 'Bir `monthly` CTE içinde ham siparişleri YYYY-AA başına 1 satıra indirin.',
        whyThisOrder: 'Aylık tanecikliliğe kümelemek LAG’in siparişten siparişe değil aydan aya atlamasını sağlar.',
      },
      {
        title: 'LAG() kullanarak bir önceki ayın gelirini çekin',
        instructorVoice: 'Temmuz yanında Haziran’ı görmek için `LAG(monthly_revenue) OVER (ORDER BY month)` ekleyin.',
        whyThisOrder: '1. satırın pencerede önceki ayı olmadığı için temizce NULL gösterdiğine dikkat edin.',
      },
      {
        title: 'Dolar farkını hesaplayın',
        instructorVoice: '`monthly_revenue` değerinden `LAG(...)` değerini çıkararak MoM değişimi hesaplayın.',
        whyThisOrder: 'Hem mutlak değer hem dönem farkı yan yana temizce durur.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'Sıralı aylık gelir akışı `(2025-06: 1775, 2025-07: 1230, ...)`',
        mechanism: '`LAG(monthly_revenue, 1) OVER (ORDER BY month)` 1 satır geriyi okur',
        output: '1. satır önceki = NULL; 2. satır önceki = 1775 -> fark = -545',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Varlık Düzeyi Zaman Çizelgeleri İçin PARTITION BY + LAG Kullanımı',
        explanation:
          'Varlık başına ardışık olayları izlerken (sevkiyat başına teslimat taramaları veya hesap başına işlemler gibi) `PARTITION BY shipment_id ORDER BY logged_hour` birleştirin ki 7002 numaralı sevkiyat asla 7001’e sızmasın!',
        comparisonNote: '`LAG(logged_hour, 1, 0)` ilk merkez taramasında varsayılan olarak `0` döner.',
      },
    ],
    syntaxReference: [
      {
        purpose: 'Bölümde `offset` satır önceki değeri okur',
        dialectNote: '5 lehçenin tamamı 1, 2 veya 3 argümanı destekler',
      },
      {
        purpose: 'Bölümde `offset` satır ileriye bakar',
        dialectNote: 'Sonraki olay saatleri ve oturum bitiş pencereleri için kullanışlıdır',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Birden çok kullanıcı veya sevkiyat arasında fark hesaplarken PARTITION BY’ı unutmak',
        whyItFails: 'B Kullanıcısının ilk olayı A Kullanıcısının son olayıyla karşılaştırılır!',
        fix: 'Her varlık zaman çizelgesini izole etmek için `OVER (...)` içine `PARTITION BY user_id` ekleyin.',
      },
    ],
    keyTakeaways: [
      'LAG sıralı bölümlerde geriye, LEAD ileriye bakar.',
      'Uygun durumlarda sınır satırlarında NULL’dan kaçınmak için 3. argümanı (`LAG(col, 1, 0)`) geçin.',
      'MoM/YoY LAG hesaplamalarından önce daima hedef dönem tanecikliliğine kümeleyin.',
    ],
    examples: [
      {
        title: 'LAG() ile Aydan Aya (MoM) Gelir Büyümesi',
        explanation: 'Aylık geliri, önceki ay gelirini ve MoM dolar farkını hesaplar.',
      },
      {
        title: 'Teslimat Kontrol Noktaları Arası Geçen Saat',
        explanation: 'Adım süresini temiz ölçmek için `shipment_id` ile bölümler.',
      },
      {
        title: 'LEAD() ile Hesap Başına Sonraki İşlem Önizlemesi',
        explanation: 'Her kesinleşmiş hareketin yanında bir sonraki işlem tarihini gösterir.',
      },
      {
        title: 'Müşteri Tekrarlı Satın Alma Sipariş Aralığı',
        explanation: 'Müşteri başına ardışık tamamlanmış siparişler arasında geçen günleri hesaplar.',
      },
    ],
    knowledgeCheck: [
      {
        question: '`LAG(rev, 1, 0) OVER (ORDER BY month)` ifadesindeki `0` neyi kontrol eder?',
        options: [
          'Minimum gelir filtresi',
          'Çok ilk satırda NULL yerine döndürülen yedek değer',
          'Ondalık yuvarlama hassasiyeti',
        ],
        explanation: 'İsteğe bağlı 3. parametre, kaydırma bölüm başlangıcından önceye düştüğünde kullanılacak varsayılan değeri belirtir.',
      },
    ],
  },

  l32: {
    constructTag: 'Kümülatif Toplamlar ve Pencere Çerçeveleri',
    title: 'Kümülatif Toplamlar ve Hareketli Pencereler: ROWS vs RANGE Çerçeveleri',
    tierLabel: 'Pencere ve Optimizasyon',
    summary:
      'Açık `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` çerçevelerini kavrayarak deterministik kümülatif defter bakiyeleri ve N-dönemlik kayan hareketli ortalamalar kurun.',
    instructorBrief: {
      openingPitch:
        'Deneyimli mühendisleri bile yakalayan ince bir hata vardır: `SUM(amt) OVER (ORDER BY tx_date)` varsayılan olarak `ROWS` yerine `RANGE` kullanır. Aynı tarihte iki işlem gerçekleştiğinde RANGE onları bir arada toplar! Açık `ROWS BETWEEN` her defter satırını birebir doğru tutar.',
      mentalModel:
        '`ROWS` fiziksel satır kaydırmalarını sayar (`1 PRECEDING`, `CURRENT ROW`). `RANGE` ise eşit ORDER BY değerine sahip eş satırları birlikte gruplar.',
      checklist: [
        '`ORDER BY` içinde daima benzersiz bir eşitlik bozucu ekleyin (ör. `tx_date ASC, tx_id ASC`).',
        'Kümülatif toplamlar için `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` ifadesini açıkça yazın.',
        '3 satırlık hareketli ortalamalar için `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` kullanın.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'Önce kesinleşmiş defter satırlarını filtreleyin',
        instructorVoice: 'Reddedilmiş ve bekleyen işlemler müşteri kümülatif banka bakiyelerine asla girmemelidir.',
        whyThisOrder: 'WHERE, pencere çerçevesi toplamaya başlamadan önce geçersiz kayıtları eler.',
      },
      {
        title: 'PARTITION BY account_id ve açık ROWS çerçevesini ekleyin',
        instructorVoice: 'Bakiyeleri `account_id` başına sıfırlayın ve UNBOUNDED PRECEDING’den CURRENT ROW’a kesinlikle satır satır toplayın.',
        whyThisOrder: 'Dış ORDER BY’ı pencere ORDER BY ile eşleştirmek ekstrelerin doğal okunmasını sağlar.',
      },
    ],
    whatMakesWhat: [
      {
        input: '1. Hesap kesinleşmiş hareketleri `[+15000, -1200, -3400, +420]`',
        mechanism: '`SUM(amount_usd) OVER (PARTITION BY account_id ORDER BY tx_date, tx_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)`',
        output: 'Kümülatif bakiye ilerleyişi: `[15000, 13800, 10400, 10820]`',
      },
    ],
    deepDiveSections: [
      {
        heading: 'N PRECEDING ile Kayan Hareketli Ortalamalar',
        explanation:
          'Zaman sıralı sevkiyat, satış veya günlük aktif kullanım genelinde 3 noktalı kayan hareketli ortalama hesaplamak için `UNBOUNDED PRECEDING` yerine `2 PRECEDING` koyun.',
        comparisonNote: '1. ve 2. satırların hata vermeden mevcut 1 veya 2 satırın ortalamasını aldığına dikkat edin.',
      },
    ],
    syntaxReference: [
      {
        purpose: '1. satırdan geçerli satıra kadar tam kümülatif toplam',
        dialectNote: '5 modern SQL motorunun tamamı',
      },
      {
        purpose: 'Kayan 3 satırlık hareketli pencere çerçevesi',
        dialectNote: 'İhtiyaca göre N PRECEDING / M FOLLOWING değerlerini ayarlayın',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Çok hesaplı kümülatif bakiyelerde PARTITION BY account_id’yi unutmak',
        whyItFails: '2. Hesap 0’dan sıfırlanmak yerine 1. Hesabın bitiş bakiyesinden devam eder!',
        fix: '`OVER (...)` içine daima `PARTITION BY account_id` ekleyin.',
      },
    ],
    keyTakeaways: [
      'Deterministik kümülatif toplamlar için `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` belirtin.',
      '`ORDER BY` içinde tarihlerin yanına benzersiz bir ID eşitlik bozucu ekleyin.',
      'Kayan hareketli ortalamalar için `ROWS BETWEEN N PRECEDING AND CURRENT ROW` kullanın.',
    ],
    examples: [
      {
        title: 'Bölümlenmiş Kümülatif Banka Hesap Bakiyesi',
        explanation: 'Her `account_id` için izole kronolojik kümülatif bakiye hesaplar.',
      },
      {
        title: 'Kümülatif Aktif SaaS MRR Büyüme Eğrisi',
        explanation: 'Abonelikler başladıkça biriken toplam aktif tekrarlayan geliri izler.',
      },
      {
        title: '3 Siparişlik Kayan Hareketli Ortalama',
        explanation: 'Sipariş dalgalanmasını yumuşatmak için `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` kullanır.',
      },
      {
        title: 'Dinleyici Başına Kümülatif Dinleme Saniyesi',
        explanation: 'Dinleyici başına kronolojik olarak toplam dinlenen saniyeleri biriktirir.',
      },
    ],
    knowledgeCheck: [
      {
        question: 'Varsayılan çerçeveye güvenmek yerine neden `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` belirtmelisiniz?',
        options: [
          'Varsayılan RANGE satır satır ilerlemek yerine eşit ORDER BY anahtarlarını birlikte toplar',
          'ROWS otomatik olarak azalan sıralar',
          'SQLite ROWS olmadan OVER(ORDER BY) kullanımını yasaklar',
        ],
        explanation: 'Varsayılan RANGE aynı ORDER BY zaman damgasını paylaşan eşleri gruplar; ROWS deterministik olarak birer satır ilerler.',
      },
    ],
  },

  l33: {
    constructTag: 'CREATE INDEX ve EXPLAIN QUERY PLAN',
    title: 'Fiziksel Optimizasyon: B-Tree İndeksleri ve EXPLAIN QUERY PLAN',
    tierLabel: 'Pencere ve Optimizasyon',
    summary:
      'Fiziksel yürütme ağaçlarını (SCAN vs SEARCH USING INDEX vs COVERING INDEX) okuyun, bileşik indekslerde Önce Eşitlik Sonra Aralık kuralını uygulayın ve maliyetli sıralamaları ortadan kaldırın.',
    instructorBrief: {
      openingPitch:
        'Sözdizimsel olarak doğru bir sorgu bile bir indeks 0.4 ms’de 12 satır bulabilecekken 50 milyon satırı tararsa üretim veritabanını çökertebilir. Hızlı yollarınızı daima doğrudan EXPLAIN QUERY PLAN içinde doğrulayın.',
      mentalModel:
        'Bir B-Tree indeksi `(Soyad, Ad)` sıralı telefon rehberi gibi çalışır: tam `Soyad = "Demir"` + aralık `Ad >= "M"` aramak anlıktır, oysa yalnızca `Ad = "Mehmet"` aramak yine her sayfayı çevirmeye zorlar.',
      checklist: [
        'Bileşik indekslerde **Önce Eşitlik, Sonra Aralık** sütun sırasını takip edin.',
        'Ana tablo yığınını okumayı atlayan **COVERING INDEX** oluşturmak için SELECT sütunlarını sona ekleyin.',
        'WHERE koşullarını SARGable tutun: indeksli sütunları asla `STRFTIME(...)` veya aritmetik içine sarmayın.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'İndekssiz temel sorgu planını inceleyin',
        instructorVoice: 'İndeks oluşturmadan önce EXPLAIN QUERY PLAN çalıştırın: `SCAN orders` ifadesinin tüm tabloyu okuduğunu görün.',
        whyThisOrder: 'Temel ölçüm oluşturmak indeksinizin fiziksel planı gerçekten değiştirdiğini kanıtlar.',
      },
      {
        title: 'Önce Eşitlik, Sonra Aralık bileşik indeksi oluşturun',
        instructorVoice: '`status` (=) sütununu önce, `order_date` (>= ve ORDER BY) sütununu ikinci sıraya koyun.',
        whyThisOrder: 'Artık `SCAN` geçici B-Tree sıralaması olmadan `SEARCH orders USING INDEX idx_orders_status_date` haline yükseltilir!',
      },
      {
        title: 'İndekslenmiş sorguyu çalıştırın ve Yürütme Planı sekmesini açın',
        instructorVoice: 'İndeksi oluşturduktan sonra gerçek SELECT’i çalıştırın ve hem sonuçları hem Yürütme Planı görselleştiricisini inceleyin.',
        whyThisOrder: 'Hem satır doğruluğunu hem fiziksel SEARCH işlemlerini doğrulamak optimizasyonu tamamlar.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'İndekssiz `WHERE status = ? AND order_date >= ?`',
        mechanism: 'Motor `SCAN orders` + `USE TEMP B-TREE FOR ORDER BY` yürütür',
        output: 'O(N) tam tarama artı ekstra sıralama bellek yükü',
      },
      {
        input: 'Bileşik indeks `ON orders(status, order_date)`',
        mechanism: 'Motor `SEARCH orders USING INDEX idx_orders_status_date` yürütür',
        output: 'order_date ile halihazırda sıralı O(log N) doğrudan arama',
      },
    ],
    deepDiveSections: [
      {
        heading: 'En Sol Önek Kuralı ve Kapsayıcı (Covering) İndeksler',
        explanation:
          '`(status, order_date, customer_id, total_amount)` üzerindeki bir indeks yalnızca `(status, order_date)` ikilisini hızlı aramakla kalmaz—`customer_id` ve `total_amount` sütunlarını da doğrudan indeks yaprağının içinde tutarak (`USING COVERING INDEX`) tablo okumalarını tamamen atlar!',
        comparisonNote: 'Sorgu planı çıktısında `USING COVERING INDEX` ibaresini arayın.',
      },
    ],
    syntaxReference: [
      {
        purpose: 'Önce Eşitlik sıralamasına saygılı kalıcı B-Tree indeksi oluşturur',
        dialectNote: 'PostgreSQL sıfır kilitli üretim kurulumu için CONCURRENTLY destekler',
      },
      {
        purpose: 'Tam çıktıyı yürütmeden SQLite fiziksel tarama/arama/sıralama planını gösterir',
        dialectNote: 'PostgreSQL EXPLAIN (ANALYZE, BUFFERS); MySQL EXPLAIN kullanır',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Bileşik bir indekste aralık sütununu eşitlik sütununun önüne koymak',
        whyItFails: '`ON orders(order_date, status)` sırası `order_date` birden çok güne yayıldığında eşitlik `status` için indeks düzenini bozar.',
        fix: 'Eşitlik `=` sütunlarını kesinlikle `>= / < / BETWEEN` aralık sütunlarından önce koyun.',
      },
      {
        mistake: 'Yazma yoğunluklu tablolara gereğinden fazla indeks eklemek',
        whyItFails: 'Her INSERT, UPDATE ve DELETE tablo üzerindeki her indeksi güncellemek zorundadır.',
        fix: 'Gereksiz indeksleri kaldırın ve birden çok sorgunun paylaşabileceği hedefli bileşik indeksler tasarlayın.',
      },
    ],
    keyTakeaways: [
      '`SCAN` ifadesinin `SEARCH USING INDEX` haline geçtiğini doğrulamak için EXPLAIN QUERY PLAN kullanın.',
      'Bileşik indeksler Önce Eşitlik, Sonra Aralık/Sıralama düzenini takip eder.',
      'Kapsayıcı indeksler tablo yığını okumalarını atlamak için seçilen sütunları uç tarafa ekler.',
    ],
    examples: [
      {
        title: 'İndeksleme Öncesi Tam SCAN Gözlemi',
        explanation: 'Temel tarama ve sıralama davranışını incelemek için `EXPLAIN QUERY PLAN` çalıştırır.',
      },
      {
        title: 'Bileşik İndeks Oluşturma ve SEARCH USING INDEX Doğrulama',
        explanation: '`(status, order_date)` indeksini kurar ve `EXPLAIN QUERY PLAN` içinde `SEARCH` adımını doğrular.',
      },
      {
        title: 'Tablo Yığını Okumalarını Ortadan Kaldıran Kapsayıcı İndeks',
        explanation: 'SQLite’ın `USING COVERING INDEX` raporlaması için seçilen sütunları `(customer_id, total_amount)` ekler.',
      },
      {
        title: 'FinTech Hesap Defterinde Bileşik İndeks',
        explanation: 'Anlık kesinleşmiş hesap ekstresi sorguları için `(status, account_id, tx_date)` alanlarını indeksler.',
      },
    ],
    knowledgeCheck: [
      {
        question: "`WHERE status = 'completed' AND order_date >= '2025-08-01'` için hangi bileşik indeks sırası en uygundur?",
        options: ['(order_date, status)', '(status, order_date)', '(total_amount, order_date)'],
        explanation: 'Önce Eşitlik, Sonra Aralık kuralı sıkı B-Tree aralık taraması için `status` (=) sütununu `order_date` (>=) önüne koyar.',
      },
    ],
  },

  l34: {
    constructTag: 'DDL, DML ve SQL Lehçeleri',
    title: 'Şema Tasarımı, Güvenli DML Değişiklikleri ve Çoklu Lehçe SQL',
    tierLabel: 'Pencere ve Optimizasyon',
    summary:
      'PRIMARY KEY, FOREIGN KEY, NOT NULL ve CHECK kısıtlamalarıyla normalize tablolar tasarlayın; korumalı INSERT/UPDATE/DELETE mutasyonları çalıştırın; ve kalıpları PostgreSQL, MySQL, SQL Server ile Oracle arasında çevirin.',
    instructorBrief: {
      openingPitch:
        'Bir veritabanı SELECT sorgularından ibaret değildir—temiz şemalar kısıtlamalarla değişmezleri otomatik korur, güvenli DML mutasyon öncesi WHERE + önizleme kontrolleri kullanır ve kıdemli mühendisler PostgreSQL, MySQL, T-SQL ve Oracle arasında rahatça geçiş yapar.',
      mentalModel:
        'Kısıtlamalar tablo kapısındaki güvenlik görevlileri gibidir (yazma anında geçersiz fiyatları veya yetim yabancı anahtarları reddeder); güvenli DML ise `UPDATE`/`DELETE` çalıştırmadan önce etkilenen satırları daima `SELECT` ile önizler.',
      checklist: [
        'Tablo oluşturma anında NOT NULL, UNIQUE, CHECK ve FOREIGN KEY kısıtlamalarını zorunlu kılın.',
        'UPDATE ve DELETE koşullarını DAİMA önce eşleşen bir SELECT ile önizleyin.',
        'En önemli 4 lehçe dönüşümünü öğrenin: metin birleştirme, LIMIT/TOP, tarih yuvarlama ve NULL yedekleri.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'Kısıtlamalı normalize bir sandbox tablosu oluşturun',
        instructorVoice: '`PRIMARY KEY`, `UNIQUE` ve `CHECK` kısıtlamaları uygulayan geçici bir `promo_campaigns` tablosu kurun.',
        whyThisOrder: 'TEMP kullanmak çekirdek eğitim veri setlerini korurken tam DDL/DML’i canlı test etmenizi sağlar.',
      },
      {
        title: 'Açık bir WHERE filtresiyle güvenle güncelleyin',
        instructorVoice: 'UPDATE ifadesini her zaman kesin bir birincil anahtar veya WHERE filtresiyle sınırlayıp önizleyin.',
        whyThisOrder: 'WHERE olmadan UPDATE tablodaki tüm kampanyaları sessizce üzerine yazar!',
      },
      {
        title: 'Koşullu silin ve kalan satırları doğrulayın',
        instructorVoice: 'WHERE kullanarak süresi dolmuş test satırlarını silin ve son durumu temizce doğrulayın.',
        whyThisOrder: 'DML sonrasında hemen doğrulamak amaçlanan tam değişikliği onaylar.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'CHECK (unit_price > 0) + FOREIGN KEY (customer_id) REFERENCES customers(customer_id)',
        mechanism: 'Motor her INSERT/UPDATE sırasında kısıtlamaları doğrular',
        output: 'Hatalı negatif fiyatlar veya yetim siparişler analitiği bozmadan engellenir',
      },
      {
        input: 'Taşınabilir ANSI SQL (`COALESCE`, `||`, `CAST`)',
        mechanism: 'PostgreSQL, MySQL 8+, T-SQL ve Oracle arasında temizce eşleşir',
        output: 'Çoklu bulut mühendislik ekiplerinde bakımı kolay sorgular',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Lehçeler Arası SQL Hızlı Başvuru',
        explanation:
          "Temel SELECT/JOIN/GROUP BY/CTE/Pencere sözdizimi modern veritabanlarında standarttır, 4 alan lehçeye göre değişir: (1) Sayfalama: `LIMIT n` vs T-SQL `TOP n` / `FETCH NEXT`; (2) Metinler: `||` vs MySQL `CONCAT()`; (3) Tarihler: `strftime` vs Postgres `DATE_TRUNC` vs MySQL `DATE_FORMAT`; (4) Harf duyarsız arama: Postgres `ILIKE` vs her yerde `LOWER()`.",
        comparisonNote: 'COALESCE() ve ISO SUBSTR(date, 1, 7) kullanmak motorlar genelinde okunabilir kalır.',
      },
    ],
    syntaxReference: [
      {
        purpose: 'Şema tiplerini ve yazma anı veri bütünlüğü kısıtlamalarını tanımlar',
        dialectNote: '5 lehçenin tamamı CHECK ve FOREIGN KEY destekler',
      },
      {
        purpose: 'Yeni satır ekler ve hedefli satırları güvenle değiştirir',
        dialectNote: 'Çok adımlı güncellemeleri BEGIN ... COMMIT işlemleri içine sarın',
      },
    ],
    commonMistakes: [
      {
        mistake: 'WHERE ifadesi olmadan UPDATE veya DELETE çalıştırmak',
        whyItFails: 'İkinci bir onay sormadan tablodaki HER satırı değiştirir veya siler.',
        fix: 'Önce `SELECT * FROM tbl WHERE ...` yazıp çalıştırın, ardından SELECT’i UPDATE/DELETE’e çevirin.',
      },
      {
        mistake: 'Kesin para birimi bakiyeleri için ondalıklı REAL/FLOAT saklamak',
        whyItFails: 'İkili kayan noktalar yuvarlama gürültüsü biriktirir (`0.1 + 0.2 = 0.30000000000000004`).',
        fix: 'PostgreSQL, MySQL, T-SQL ve Oracle’da `NUMERIC(12, 2)` veya `DECIMAL(12, 2)` kullanın.',
      },
    ],
    keyTakeaways: [
      'Veri kalitesini NOT NULL, UNIQUE, CHECK ve FOREIGN KEY ile yazma anında zorunlu kılın.',
      'WHERE koşulunu önce bir SELECT içinde test etmeden asla UPDATE veya DELETE çalıştırmayın.',
      'Üretim şemalarında finansal para sütunları için FLOAT yerine NUMERIC/DECIMAL tercih edin.',
      'Lehçeler arası taşınabilirlik için ANSI standardı COALESCE ve açık JOIN’ler kullanın.',
    ],
    examples: [
      {
        title: 'Kısıtlamalı Geçici Tablo Oluşturma ve Ekleme',
        explanation: 'Güvenli bir TEMP tablosunda PRIMARY KEY, UNIQUE, NOT NULL ve CHECK kullanımını gösterir.',
      },
      {
        title: 'Doğrulama SELECT’i ile Güvenli Kapsamlı UPDATE',
        explanation: 'Tam bir WHERE koşulu kullanarak tek bir geçici promosyon katmanını günceller.',
      },
      {
        title: 'INSERT ... SELECT Boru Hattı Özet Anlık Görüntüsü',
        explanation: 'Bir özet tablosunu doğrudan kümelenmiş `orders` verisinden doldurur.',
      },
      {
        title: 'Lehçeler Arası Güvenli Temizlik ve Taşınabilir Kohort Projeksiyonu',
        explanation: 'SaaS organizasyonları genelinde taşınabilir `COALESCE` ve `SUBSTR` biçimlendirmesini birleştirir.',
      },
    ],
    knowledgeCheck: [
      {
        question: '`DELETE FROM orders ...` çalıştırmadan önce üretim tablolarını en etkili şekilde hangi alışkanlık korur?',
        options: [
          'Onaylamak için DELETE’i iki kez çalıştırmak',
          'Etkilenen satırları doğrulamak için önce birebir aynı `SELECT * FROM orders WHERE ...` sorgusunu çalıştırmak',
          'Tablonun temiz kalması için WHERE’i atlamak',
        ],
        explanation: 'Değişiklik yapmadan önce eşleşen satırları SELECT ile önizlemek eksik veya fazla geniş WHERE koşullarını yakalar.',
      },
    ],
  },

  l35: {
    constructTag: 'Çoklu CTE ve WITH RECURSIVE',
    title: 'Satır Çoğalması Önleme ve Özyinelemeli Geçişler (WITH RECURSIVE)',
    tierLabel: 'Alt Sorgular ve CTE',
    summary:
      'İlişkisiz 1:N alt tablolardaki sessiz satır çarpımını bağımsız ön-kümelenmiş CTE’lerle önleyin ve WITH RECURSIVE ile referans ağaçları veya kesintisiz tarih/sayı serileri üretin.',
    instructorBrief: {
      openingPitch:
        'İki farklı 1:N alt tabloyu doğrudan birleştirmek toplamları sessizce N×M katına çıkarır. Bağımsız ön-kümelenmiş CTE’ler her dalı birleştirmeden önce 1:1 tanecikliliğe indirger; WITH RECURSIVE ise sınırsız derinlikteki hiyerarşi zincirlerini dolaşır.',
      mentalModel:
        'Özyinelemeli CTE’leri bir başlangıç tohumu (`SELECT ...`) ile `UNION ALL` üzerinden bağlanan ve derinlik sınırı bulunan bir adım sorgusu olarak düşünün.',
      checklist: [
        '1:N dalları ana boyut tablosuna bağlamadan önce her zaman ayrı CTE’lerde özetleyin.',
        'Her WITH RECURSIVE içinde başlangıç (anchor), UNION ALL, özyinelemeli adım ve durdurma koşulu bulundurun.',
        'Döngüleri önlemek için derinlik sayacı (`depth + 1`) izleyin ve deterministik sıralayın.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'Kök hesapları derinlik 0 ile başlatın',
        instructorVoice: 'Başlangıç dalı olarak `referred_by IS NULL` olan kök müşterilerle başlayın.',
        whyThisOrder: 'Önce başlangıç dalını test etmek temel tanecikliliği ve kök sayısını doğrular.',
      },
      {
        title: 'UNION ALL ile özyinelemeli çocuk birleştirmesini ekleyin',
        instructorVoice: 'Derinlik sınırı (`rt.depth < 5`) koyarak `customers` tablosunu `referral_tree` ile birleştirin.',
        whyThisOrder: 'Derinliğe göre kümeleme sonsuz döngü olmadan ağaç yayılımını doğrular.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'Başlangıç sorgusu + UNION ALL + kendine referans veren özyinelemeli adım',
        mechanism: 'Boş küme veya derinlik sınırına ulaşana dek eşleşen çocuk satırları iteratif genişletir',
        output: 'Tam hiyerarşi derinlikleri veya boşluksuz sayı/tarih serileri',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Sonlandırmayı Garantileme ve Kartezyen Çarpımı Önleme',
        explanation:
          'Her özyinelemeli CTE kesin bir durdurma koşulu (`WHERE n < 10` veya `depth < 5`) gerektirir. Çoklu CTE birleştirmeleri ise her dalı anahtar başına 1 satıra indirgeyerek metrik çarpımını engeller.',
        comparisonNote: 'Özyinelemeli adımları her zaman deterministik sonlandırın.',
      },
    ],
    syntaxReference: [
      {
        purpose: 'Sentetik seriler üretir veya ağaç yapılı yabancı anahtarları dolaşır',
        dialectNote: 'SQLite, PostgreSQL, MySQL 8+, T-SQL (RECURSIVE kelimesi olmadan WITH) destekler',
      },
    ],
    commonMistakes: [
      {
        mistake: 'WITH RECURSIVE içinde derinlik/üst sınır koşulunu unutmak',
        whyItFails: 'Döngüsel yabancı anahtarlar bellek veya iterasyon limiti sorguyu kesene kadar sonsuz döngü yaratır.',
        fix: 'Daima bir üst sınır koşulu (`WHERE depth < 10`) ekleyin.',
      },
    ],
    keyTakeaways: [
      'Birbirinden bağımsız 1:N tabloları birleştirmeden önce ayrı CTE’lerde ön-kümeleyin.',
      'WITH RECURSIVE, başlangıç SELECT’ini özyinelemeli UNION ALL adımı ve sonlandırma koşuluyla eşler.',
    ],
    examples: [
      {
        title: 'Özyinelemeli Müşteri Referans Derinliği Dağılımı',
        explanation: 'Kök hesaplardan başlayarak her referans kuşağında kaç alıcı bulunduğunu hesaplar.',
      },
      {
        title: 'Kesintisiz Ay Takvimi Üretip Siparişlerle Birleştirme',
        explanation: 'Sıfır hacimli ayların kaybolmaması için WITH RECURSIVE ile Haziran–Eylül 2025 serisi üretir.',
      },
      {
        title: 'Çarpılmasız Depo Hacmi ve Geciken Kontrol Noktası Denetimi',
        explanation: 'Sevkiyatları ve teslimat kayıtlarını birleştirmeden önce depo başına ayrı CTE’lerde kümeler.',
      },
      {
        title: 'İçerik Üreticisi Parça Sayısı ve Dinleme Hacmi Mutabakatı',
        explanation: 'Parça kataloğu ve dinleme adetlerini üretici başına çift CTE ile izole eder.',
      },
    ],
    knowledgeCheck: [
      {
        question: 'İki bağımsız 1:N alt tabloyu doğrudan ana tabloya bağlamak yerine neden ayrı CTE’lerde kümelemeliyiz?',
        options: [
          'SQLite üç tablo birleştirmeyi yasaklar',
          'İki bağımsız 1:N tabloyu doğrudan birleştirmek SUM ve COUNT’u şişiren N × M satır çarpımı üretir',
          'CTE’ler otomatik olarak kalıcı veritabanı indeksi oluşturur',
        ],
        explanation: 'Her alt tabloyu kendi CTE’sinde ana anahtar başına 1 satıra indirgemek Kartezyen çarpılmayı önler.',
      },
    ],
  },

  l36: {
    constructTag: 'Geçici Staging, DML & ON CONFLICT',
    title: 'İşlemsel Staging, Kapsamlı DML ve İdempotent Upsert’ler',
    tierLabel: 'Pencere ve Optimizasyon',
    summary:
      'Değişiklikleri geçici staging tablolarında izole edin, kapsamlı INSERT/UPDATE/DELETE ifadeleri çalıştırın, çok adımlı yazmaları işlem bloğuna alın ve ON CONFLICT upsert ile çakışan anahtarları güvenle yönetin.',
    instructorBrief: {
      openingPitch:
        'Üretim veri boru hatları asla canlı tablolar üzerinde kör güncelleme çalıştırmaz. Mühendisler hedef dilimleri korumalı TEMP tablolarında hazırlar, ON CONFLICT DO UPDATE ile idempotentlik sağlar ve kesin son durumu doğrular.',
      mentalModel:
        'UPSERT (`INSERT ... ON CONFLICT(pk) DO UPDATE`) boru hattı tekrarlarını güvenli kılar: yeni anahtarlar bir kez eklenir, mevcut anahtarlar deterministik güncellenir.',
      checklist: [
        'Betiklerin temiz yeniden çalışabilmesi için `CREATE TEMP TABLE` öncesinde `DROP TABLE IF EXISTS` kullanın.',
        'Etkilenen satırları staging boru hattı içinde her zaman `SELECT` ile doğrulayın.',
        'İdempotent artımlı yüklemeler için `ON CONFLICT(key) DO UPDATE SET ...` kullanın.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'Bekleyen satırları izole TEMP tablosuna alın',
        instructorVoice: 'Ana tabloların dokunulmadan kalması için yalnızca pending işlemleri `pending_stage` içine alın.',
        whyThisOrder: 'Staging dilimini incelemek güncelleme öncesi tam kapsamı doğrular.',
      },
      {
        title: 'Kapsamlı UPDATE uygulayın ve çıktı durumunu doğrulayın',
        instructorVoice: 'Eşleşen bekleyen satırları `settled` durumuna geçirip mutabakat tablosunu sorgulayın.',
        whyThisOrder: 'UPDATE içinde filtrelemek istenmeyen satırların değişmesini önler.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'INSERT ... ON CONFLICT(key) DO UPDATE SET val = excluded.val',
        mechanism: 'Motor ekleme sırasında benzersizlik indeksini kontrol eder ve çakışan satırı atomik günceller',
        output: 'Mükerrer anahtar hatası vermeyen idempotent tablo durumu',
      },
    ],
    deepDiveSections: [
      {
        heading: 'SQLite ve PostgreSQL’de `excluded` ile İdempotent Upsert’ler',
        explanation:
          'Günlük özet metrikler yeniden yüklenirken `ON CONFLICT(id) DO UPDATE SET metric = excluded.metric` mevcut anahtarları gelen satır değerleriyle hatasız günceller.',
        comparisonNote: 'Aynı upsert sorgusunu tekrar çalıştırmak kpi_cache tablosunu birebir aynı durumda bırakır.',
      },
    ],
    syntaxReference: [
      {
        purpose: 'Mükerrer anahtar hatası olmadan atomik ekle-veya-güncelle uygular',
        dialectNote: 'SQLite 3.24+ ve PostgreSQL 9.5+ sürümlerinde sözdizimi birebir aynıdır',
      },
      {
        purpose: 'Test edilmiş bir koşulla eşleşen hedefli satırları siler',
        dialectNote: 'Eşleşen satırları önce SELECT ile mutlaka önizleyin',
      },
    ],
    commonMistakes: [
      {
        mistake: 'ON CONFLICT hedef sütun listesini unutmak',
        whyItFails: 'SQLite/Postgres `DO UPDATE SET` için açık çakışma anahtarını `(pk_col)` ister.',
        fix: '`ON CONFLICT(primary_key_col) DO UPDATE SET ...` belirtin.',
      },
    ],
    keyTakeaways: [
      'Tekrarlanabilir doğrulama için değişiklikleri `DROP TABLE IF EXISTS` ile TEMP tablolarında hazırlayın.',
      'İdempotent artımlı yüklemeler için `ON CONFLICT(...) DO UPDATE SET` kullanın.',
    ],
    examples: [
      {
        title: 'Geçici Staging Tablosunda İdempotent ON CONFLICT Upsert',
        explanation: 'Temel segment hedeflerini ekler, ardından `excluded` kullanarak tek segmenti atomik yeniler.',
      },
      {
        title: 'FinTech Staging Tablosunda Kapsamlı Toplu Durum Yükseltme',
        explanation: 'Bekleyen işlemleri staging tablosuna alır ve takas eşiği içindeki kayıtları günceller.',
      },
      {
        title: 'Lojistik Staging Tablosunda Koşullu DELETE Temizliği',
        explanation: 'Sevkiyatları geçici tabloya kopyalar, NULL teslimatları siler ve kalan adedi denetler.',
      },
      {
        title: 'INSERT OR IGNORE ile Mükerrer Kayıt Koruması',
        explanation: 'Benzersiz staging tablosuna çakışan ülke listeleri yüklenirken kısıt hatalarını önler.',
      },
    ],
    knowledgeCheck: [
      {
        question: '`ON CONFLICT(id) DO UPDATE SET total = excluded.total` içinde `excluded` neyi temsil eder?',
        options: [
          'Tablodan silinen eski satırı',
          'Çakışmayı tetikleyen yeni gelen satırı',
          'PRIMARY KEY değeri eksik tüm satırları',
        ],
        explanation: '`excluded`, benzersizlik kontrolünü tetikleyen yeni gelen satırın sütun değerlerini tutar.',
      },
    ],
  },
};
