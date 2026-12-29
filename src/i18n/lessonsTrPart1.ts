import type { LessonDefinition } from '../types';

export type LessonTrFields = Pick<
  LessonDefinition,
  | 'title'
  | 'tierLabel'
  | 'summary'
  | 'instructorBrief'
  | 'keyTakeaways'
> & {
  constructTag?: string;
  stepByStepWalkthrough: Array<{
    title: string;
    instructorVoice: string;
    whyThisOrder: string;
  }>;
  whatMakesWhat: Array<{
    input: string;
    mechanism: string;
    output: string;
  }>;
  deepDiveSections: Array<{
    heading: string;
    explanation: string;
    comparisonNote?: string;
  }>;
  syntaxReference: Array<{
    purpose: string;
    dialectNote: string;
  }>;
  commonMistakes: Array<{
    mistake: string;
    whyItFails: string;
    fix: string;
  }>;
  examples: Array<{
    title: string;
    explanation: string;
  }>;
  knowledgeCheck: Array<{
    question: string;
    options: string[];
    explanation: string;
  }>;
};

export const LESSONS_TR_PART1: Record<string, LessonTrFields> = {
  l01: {
    constructTag: 'FROM ve Yürütme Sırası',
    title: 'FROM İfadesi ve Mantıksal Sorgu Yürütme Sırası',
    tierLabel: 'Temeller',
    summary:
      'Veritabanı motorunun her SQL sorgusunu gerçekte hangi sırayla okuduğunu (FROM → WHERE → GROUP BY → HAVING → WINDOW → SELECT → DISTINCT → ORDER BY → LIMIT), SELECT takma adlarının neden WHERE içinde hata verdiğini ve satır tanecikliliğinin (grain) FROM ile nasıl başladığını öğrenin.',
    instructorBrief: {
      openingPitch:
        'Başlangıçtaki SQL kafa karışıklığının yüzde doksanı, insanların sorguyu SELECT ile başlayarak yukarıdan aşağıya okumasından, motorun ise FROM ile başlayarak yürütmesinden kaynaklanır. Her sorguyu motorun mantıksal sırasıyla okuduğunuzda takma ad hataları ve filtre sorunları anında ortadan kalkar.',
      mentalModel:
        'Bir fabrika üretim bandı düşünün: FROM ham kasaları banda getirir, WHERE kusurlu kasaları erken eler, SELECT kutuları etiketleyip paketler ve ORDER BY + LIMIT sıralı teslimat listesini gönderir.',
      checklist: [
        'Tablo adını ve tek bir satırın neyi temsil ettiğini (tablo tanecikliliği) doğrulamak için önce FROM kısmını okuyun veya yazın.',
        'FROM içinde kısa ve anlaşılır tablo takma adları (örneğin products için p) bağlayın.',
        'WHERE içinde SELECT takma adları kullanmayın—ham ifadeyi tekrarlayın veya adımı bir CTE içine alın.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'FROM products ile kaynak satır tanecikliliğini inceleyin',
        instructorVoice:
          'Önce kaynak tabloya odaklanın. products şemasını doğrulamak, bir satırın tek bir perakende SKU ürününü temsil ettiğini gösterir.',
        whyThisOrder: 'Satır tanecikliliğini baştan kontrol etmek ileride birleştirme ve matematik hatalarını önler.',
      },
      {
        title: 'SELECT takma adları oluşmadan önce WHERE içinde filtreleyin',
        instructorVoice:
          'WHERE henüz SELECT takma adı oluşturmadığı için unit_margin yerine doğrudan unit_price - unit_cost > 100 yazdığımıza dikkat edin.',
        whyThisOrder: 'WHERE, SELECT projeksiyonları var olmadan önce ham sütunları değerlendirir.',
      },
      {
        title: 'İfadeleri hesaplayın ve ORDER BY içinde SELECT takma adıyla sıralayın',
        instructorVoice:
          'Şimdi SELECT içinde unit_margin hesaplayın. ORDER BY, SELECT’ten sonra çalıştığı için unit_margin DESC ile sıralama sorunsuz çalışır.',
        whyThisOrder: 'ORDER BY tüm SELECT takma adlarını görür; product_id eşitlikleri deterministik çözer.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'Diskteki kayıtlı tablo',
        mechanism: 'FROM tablo çalışma satır akışını yükler ve tablo takma adlarını kaydeder',
        output: 'Tablo tanecikliliğinde filtrelenmemiş temel satır akışı',
      },
      {
        input: 'Temel satır akışı',
        mechanism: 'WHERE temel sütunları kullanarak her satırda mantıksal koşulları test eder',
        output: 'Gruplama veya SELECT projeksiyonu için daraltılmış satır akışı',
      },
      {
        input: 'Projeksiyonu yapılmış satırlar',
        mechanism: 'ORDER BY ham sütunlar veya SELECT takma adlarıyla sıralar; LIMIT ilk N satırı keser',
        output: 'Nihai sıralı sonuç kümesi',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Yazım Sözdizimi Sırası vs Motor Yürütme Sırası',
        explanation:
          'SQL ilk satıra SELECT yazmanızı ister, ancak SELECT değerlendirme sırasının 6. adımıdır. SELECT içinde tanımlanan herhangi bir takma ad standart SQL’de FROM, WHERE, GROUP BY ve HAVING aşamalarında görünmez.',
        comparisonNote: 'WHERE içinde ham ifadeleri kullanın; ORDER BY içinde SELECT takma adlarını serbestçe sıralayabilirsiniz.',
      },
    ],
    syntaxReference: [
      {
        purpose: 'Kaynak ilişkiyi tanımlar ve kısa bir niteleyici takma ad atar',
        dialectNote: 'Oracle tablo takma adlarından önce AS yazmaz (FROM products p)',
      },
      {
        purpose: 'Standart yazılı ifade iskeleti',
        dialectNote: 'Tüm SQL lehçeleri aynı mantıksal yürütme sırasını korur',
      },
    ],
    commonMistakes: [
      {
        mistake: 'WHERE içinde bir SELECT takma adına göre filtreleme yapmak',
        whyItFails: 'WHERE, SELECT çıktı sütunu takma adlarını oluşturmadan önce yürütülür.',
        fix: 'Formülü WHERE içinde tekrarlayın veya hesaplamayı bir CTE içine alın.',
      },
      {
        mistake: 'Daha sonra birleştirilen tablolarda tablo niteleyicilerini unutmak',
        whyItFails: 'İki tablo country gibi ortak bir sütun adına sahip olduğunda belirsiz sütun hatası çıkar.',
        fix: 'İlk taslaktan itibaren FROM içinde net ve kısa takma adlar belirleyin.',
      },
    ],
    keyTakeaways: [
      'Mantıksal yürütme sırası FROM/JOIN → WHERE → GROUP BY → HAVING → WINDOW → SELECT → DISTINCT → ORDER BY → LIMIT şeklindedir.',
      'FROM içinde tanımlanan tablo takma adları o sorgu bloğunun her yerinde geçerlidir.',
      'SELECT sütun takma adları yalnızca ORDER BY (ve dış sorgular) içinde vardır, WHERE içinde asla.',
    ],
    examples: [
      {
        title: 'Products Üzerinde Tablo Takma Adı ve Yürütme Sırası',
        explanation: 'FROM takma adı p kullanır, WHERE içinde ham kâr marjını filtreler ve SELECT takma adına göre sıralar.',
      },
      {
        title: 'FROM Hekim Kaydı İncelemesi',
        explanation: 'doctors tablosunu d ile bağlar ve sıralamadan önce yüksek muayene ücretlerini filtreler.',
      },
      {
        title: 'FROM Kargo Gönderileri Erken Filtresi',
        explanation: 'WHERE içinde geciken teslimatları filtrelerken SELECT içinde SLA farkını hesaplar.',
      },
      {
        title: 'FROM Abonelik MRR Projeksiyonu',
        explanation: 'Aktif sözleşmeleri filtreledikten sonra aylık MRR değerinden yıllık ARR hesaplar.',
      },
    ],
    knowledgeCheck: [
      {
        question: 'SQL motoru bir SELECT sorgusunu çalıştırırken mantıksal olarak İLK hangi ifade değerlendirilir?',
        options: ['SELECT', 'WHERE', 'FROM', 'ORDER BY'],
        explanation: 'FROM, WHERE/SELECT/ORDER BY çalışmadan önce kaynak tabloları yükler ve tablo takma adlarını bağlar.',
      },
    ],
  },

  l02: {
    constructTag: 'SELECT ve Takma Adlar',
    title: 'SELECT Projeksiyonları, Hesaplanan İfadeler ve AS Takma Adları',
    tierLabel: 'Temeller',
    summary:
      'Açık SELECT projeksiyonları, satır içi aritmetik, sabitler ve temiz AS takma adlarıyla veritabanından tam olarak hangi sütunların çıkacağını kontrol edin ve SELECT * kullanımının üretim sistemlerine neden zarar verdiğini anlayın.',
    instructorBrief: {
      openingPitch:
        'SELECT yalnızca sütun seçmek değildir—veritabanı ile downstream tüketiciler arasındaki veri sözleşmesini şekillendirmektir. Her türetilmiş sütunu temiz snake_case AS adlarıyla adlandırmak kırılgan raporları önler.',
      mentalModel:
        'SELECT özel bir sevkiyat manifestosu gibidir: yalnızca gereken tam alanları listeler, karmaşık kodları net iş terimlerine çevirir ve SELECT * ile tüm depoyu dökmezsiniz.',
      checklist: [
        'Üretim sorgularında SELECT * yerine gerekli sütunları açıkça listeleyin.',
        'Hesaplanan her ifadeye okunabilir bir AS takma adı verin.',
        'Metin sabitleri için tek tırnak kullanın; mümkünse boşluksuz snake_case takma adları seçin.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'Yalnızca açık sütunları seçin',
        instructorVoice: 'doctors tablosundan SELECT * yerine yalnızca gereken sütunları yazarak başlayın.',
        whyThisOrder: 'Dar projeksiyonlar kapsayıcı indekslere (covering index) izin verir ve şema kayması hatalarını önler.',
      },
      {
        title: 'Satır içi aritmetik ve açıklayıcı AS adları ekleyin',
        instructorVoice:
          'Mesai dışı %10 muayene ek ücreti hesaplayın ve hem temel hem ayarlı ücreti AS takma adlarıyla etiketleyin.',
        whyThisOrder: 'Net takma adlar çıktı sütunu sözleşmelerini belgeler.',
      },
    ],
    whatMakesWhat: [
      {
        input: '6+ kayıtlı sütuna sahip filtrelenmiş tablo satırları',
        mechanism: 'SELECT sutun1, ifade AS takma_ad satır başına yalnızca gereken sütunları seçip dönüştürür',
        output: 'Tam olarak istenen şemaya sahip kompakt sonuç satırları',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Açık Sütun Projeksiyonu Neden SELECT * Kullanımından Üstündür?',
        explanation:
          'SELECT * kapsayıcı indeks taramalarını engeller (istenmeyen sütunlar için tablo yığınından disk okuması zorlar), ağ/bellek transferini şişirir ve tabloya yeni sütun eklendiğinde boru hatlarını bozar.',
        comparisonNote: 'Sütunları açık listelemek şema kararlılığı ve daha hızlı yürütme planı sağlar.',
      },
    ],
    syntaxReference: [
      {
        purpose: 'Sütunları ve takma adlı hesaplanan ifadeleri seçer',
        dialectNote: '5 lehçenin tamamı',
      },
      {
        purpose: 'Her satıra sabit değer sütunları ekler',
        dialectNote: 'Metin sabitleri için daima tek tırnak kullanın',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Tek tırnak ile çift tırnağı karıştırmak',
        whyItFails: "ANSI SQL ve PostgreSQL’de çift tırnak sütun/tablo adıdır; tek tırnak metin sabitidir ('US').",
        fix: 'Metin değerleri etrafında her zaman tek tırnak ve tırnaksız snake_case AS takma adları kullanın.',
      },
    ],
    keyTakeaways: [
      'Açık sütun listeleri downstream uygulamaları tablo şeması değişikliklerinden korur.',
      'SELECT içindeki her formül net bir AS takma adı almalıdır.',
      'Kapsayıcı indeksler yalnızca SELECT sadece indekslenmiş sütunları istediğinde tam hız sağlar.',
    ],
    examples: [
      {
        title: 'Ürün Kâr Marjı Yüzdesi Projeksiyonu',
        explanation: 'Dolar kâr marjını ve yüzde marjını temiz AS takma adlarıyla hesaplar.',
      },
      {
        title: 'Kampüs Kodlu Hekim Ücret Projeksiyonu',
        explanation: 'Hekimleri türetilmiş mesai dışı ücretle birlikte listeler.',
      },
      {
        title: 'Dakika Cinsinden Parça Süresi',
        explanation: 'SELECT projeksiyonu içinde saniyeleri ondalık dakikaya dönüştürür.',
      },
      {
        title: 'Sabit Ortam Etiketli Hesap Projeksiyonu',
        explanation: 'Hesap niteliklerinin yanına sabit denetim kaynağı sütunu ekler.',
      },
    ],
    knowledgeCheck: [
      {
        question: 'Üretim analitik sorguları neden SELECT * kullanımından kaçınmalıdır?',
        options: [
          'SELECT * SQLite’ta çalışmaz',
          'Kapsayıcı indeks optimizasyonunu engeller ve sütunlar değiştiğinde şemaları bozar',
          'SELECT * WHERE ifadelerini atlar',
          'SELECT * ORDER BY’ı devre dışı bırakır',
        ],
        explanation: 'Gereksiz sütun çekmek G/Ç yükü ekler ve kapsayıcı indekslerin kullanılmasını engeller.',
      },
    ],
  },

  l03: {
    constructTag: 'DISTINCT',
    title: 'DISTINCT: Yinelenen Çıktı Satırlarını Eleme',
    tierLabel: 'Temeller',
    summary:
      'Benzersiz değerleri veya benzersiz çoklu sütun kombinasyonlarını çıkarmak için SELECT DISTINCT kullanın, DISTINCT’in tüm satıra uygulandığını kavrayın ve ne zaman GROUP BY veya ROW_NUMBER’ın daha doğru olduğunu görün.',
    instructorBrief: {
      openingPitch:
        'Yeni başlayanlar DISTINCT’i hatalı join’ler için sihirli bir silgi gibi görür. Gerçekte DISTINCT motorun seçilen tüm satırı sıralayıp veya hashleyip her benzersiz kombinasyondan bir kopya tutmasına neden olur—bunun gerçek bir işlem maliyeti vardır.',
      mentalModel:
        'Bir satırdaki tüm seçili sütunların tek bir bileşik yaka kartına zımbalandığını düşünün: DISTINCT her benzersiz tam kart için yalnızca bir kişi bırakır.',
      checklist: [
        'Dar boyut listelerinde (ülkeler, uzmanlıklar, durumlar) SELECT DISTINCT kullanın.',
        'DISTINCT’in yalnızca ilk sütuna değil, SELECT’te listelenen TÜM sütunlara uygulandığını unutmayın.',
        'Bozuk bir join’deki çoğalmış satırları gizlemek için DISTINCT eklemeyin—join kardinalitesini düzeltin.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'Tekrarlanan kategorik değerleri inceleyin',
        instructorVoice: 'usage_events tablosuna bakın—event_name neredeyse her satırda tekrarlanır.',
        whyThisOrder: 'Tekrarları görmek tekilleştirme ihtiyacını somutlaştırır.',
      },
      {
        title: 'Tekli ve çoklu sütun demetlerinde DISTINCT uygulayın',
        instructorVoice: 'Tekrarlanan (industry, region) çiftlerini temizce indirmek için DISTINCT ekleyin.',
        whyThisOrder: 'DISTINCT tam olarak SELECT sonrasında ve ORDER BY öncesinde çalışır.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'Tekrarlı projeksiyon çıktı satırları',
        mechanism: 'DISTINCT tüm seçilen sütun demetlerini hashler/sıralar ve birebir tekrarları düşürür',
        output: 'Yalnızca benzersiz kombinasyonlar',
      },
    ],
    deepDiveSections: [
      {
        heading: 'DISTINCT Kapsamı Seçilen Her Sütunu İçerir',
        explanation:
          'SELECT DISTINCT customer_id, status yazmak müşteri başına 1 satır vermez—her benzersiz (customer_id, status) çifti için 1 satır verir. Hem completed hem cancelled siparişi olan müşteri yine iki kez görünür.',
        comparisonNote: 'Yalnızca benzersizliği tanımlayan sütunları seçin.',
      },
    ],
    syntaxReference: [
      {
        purpose: 'Birleşik sütun kombinasyonlarını tekilleştirir',
        dialectNote: 'PostgreSQL grup başına ilk satır için DISTINCT ON (col1) de sunar',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Yanlış çoktan-çoğa join çoğalmasını örtmek için DISTINCT kullanmak',
        whyItFails: 'Veri modelleme hatalarını gizler ve şişmiş ara satırları sıralarken CPU yakar.',
        fix: 'Birleştirmeden önce alt tabloları tekilleştirin veya kümeleyin.',
      },
    ],
    keyTakeaways: [
      'DISTINCT, SELECT tarafından projekte edilen tam satır demetini tekilleştirir.',
      'DISTINCT NULL değerleri birbirine eşit kabul eder (en fazla bir NULL bırakır).',
      'COUNT(DISTINCT col) dış satırları bozmadan benzersiz NULL olmayan değerleri sayar.',
    ],
    examples: [
      {
        title: 'Benzersiz Sektör ve Bölge Matrisi',
        explanation: 'B2B organizasyonlarda her aktif pazar çiftini bulur.',
      },
      {
        title: 'Benzersiz Müşteri Ülke ve Segment Katmanları',
        explanation: 'Farklı coğrafya ve alıcı katmanı kombinasyonlarını listeler.',
      },
      {
        title: 'Benzersiz Klinik Uzmanlık ve Kampüs Haritası',
        explanation: 'Hangi tıbbi uzmanlıkların hangi hastane kampüslerinde hizmet verdiğini gösterir.',
      },
      {
        title: 'Benzersiz Dinleyici Planı ve Ülke Kohortları',
        explanation: 'Ülkeler genelindeki temsil edilen abonelik planlarını ortaya çıkarır.',
      },
    ],
    knowledgeCheck: [
      {
        question: '1 numaralı müşterinin hem completed hem pending siparişi varsa, `SELECT DISTINCT customer_id, status FROM orders WHERE customer_id = 1` kaç satır döndürür?',
        options: ['0 satır', '1 satır', '2 satır', 'Sözdizimi hatası'],
        explanation: 'DISTINCT birleşik (customer_id, status) çiftini kontrol eder ve iki farklı çift bulur.',
      },
    ],
  },

  l04: {
    constructTag: 'WHERE Karşılaştırmaları',
    title: 'WHERE İfadesi ve Karşılaştırma Operatörleri (=, <>, <, <=, >, >=)',
    tierLabel: 'Temeller',
    summary:
      'Kümeleme veya sıralamadan önce bireysel satırları tam eşitlik, eşitsizlik (<> / !=), sayısal eşikler ve ISO-8601 tarih metin karşılaştırmalarıyla filtreleyin.',
    instructorBrief: {
      openingPitch:
        'WHERE ile erken filtreleme sorgu hızı ve doğruluğu için en büyük kaldıraçtır. Gereksiz satırları 2. adımda eleyerek sonraki tüm hesaplamaların temiz veri üzerinde çalışmasını sağlarsınız.',
      mentalModel:
        'WHERE satır satır çalışan bir güvenlik kapısı gibidir: her satır değerlerini sunar ve yalnızca TRUE dönen satırlar içeri geçer.',
      checklist: [
        'Kronolojik < / >= karşılaştırmalarının metin sıralamasıyla eşleşmesi için ISO-8601 YYYY-AA-GG tarihleri kullanın.',
        'Hem <> hem != eşit değildir anlamındadır; <> tüm motorlarda ANSI standardıdır.',
        'NULL değerlerinin = ve <> testlerinden geçemediğini unutmayın—gerektiğinde açıkça IS NULL ekleyin.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'Tam durum eşitliğini test edin',
        instructorVoice: "Siparişleri status = 'completed' olacak şekilde filtreleyin.",
        whyThisOrder: 'Tek tırnak içindeki metin sabitleri SQLite/PostgreSQL’de birebir büyük/küçük harfle eşleşmelidir.',
      },
      {
        title: 'Sayısal ve ISO tarih karşılaştırmalarını birleştirin',
        instructorVoice: 'Temmuz 2025 ve sonrasında verilen yüksek tutarlı tamamlanmış siparişleri tutun.',
        whyThisOrder: 'ISO-8601 metin tarihleri takvim tarihleriyle birebir aynı sırada sıralanır.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'Tüm durumlardaki 15 sipariş',
        mechanism: "WHERE status <> 'cancelled' AND total_amount >= 300",
        output: 'Yalnızca iptal edilmemiş >= 300 $ siparişler hayatta kalır',
      },
    ],
    deepDiveSections: [
      {
        heading: 'ISO Tarihleri (YYYY-AA-GG) Neden Karşılaştırmalarla Sorunsuz Çalışır?',
        explanation:
          'Tarihler kesin YYYY-AA-GG formatında tutulduğunda alfabetik sıra kronolojik sırayla örtüşür; böylece tarih dönüştürme fonksiyonlarına gerek kalmadan indeks dostu >= ve < karşılaştırmaları çalışır.',
        comparisonNote: 'Karşılaştırma sorgularında asla GG/AA/YYYY formatı kullanmayın.',
      },
    ],
    syntaxReference: [
      {
        purpose: 'Eşitlik ve eşitsizlik satır koşulları',
        dialectNote: '<> operatörü SQLite, PostgreSQL, MySQL, T-SQL ve Oracle’da çalışır',
      },
      {
        purpose: 'Sayısal ve kronolojik aralık sınırları',
        dialectNote: '5 lehçenin tamamı',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Eşitlik için = yerine == yazmak',
        whyItFails: 'SQL Python/JavaScript’ten farklı olarak eşitlik testi için tek = kullanır.',
        fix: 'SQL koşullarında daima tek = yazın.',
      },
    ],
    keyTakeaways: [
      'WHERE satırları GROUP BY veya SELECT takma adları çalışmadan önce tek tek filtreler.',
      'Tek = eşitliği, <> veya != eşitsizliği test eder.',
      'Yalnızca WHERE ifadesi TRUE olan satırlar geçer (FALSE ve UNKNOWN atılır).',
    ],
    examples: [
      {
        title: 'Yüksek Tutarlı Tamamlanan Siparişler',
        explanation: 'total_amount >= 350 olan tamamlanmış siparişleri filtreler.',
      },
      {
        title: 'Kıdemli Ayaktan Hasta Kohortu',
        explanation: '< karşılaştırmasıyla 1980 öncesi doğan hastaları bulur.',
      },
      {
        title: 'Yüksek Maliyetli Hava/Kara Taşıyıcı Tarifeleri',
        explanation: '<> ile Deniz taşımacılığını hariç tutar ve tarife eşiğini filtreler.',
      },
      {
        title: 'Büyük Kesinleşmiş Borç İşlemleri Denetimi',
        explanation: 'İşaretli negatif tutarı <= -2000 olan settled debit satırlarını filtreler.',
      },
    ],
    knowledgeCheck: [
      {
        question: 'Her SQL lehçesinde ANSI standardı "eşit değildir" operatörü hangisidir?',
        options: ['!==', '<>', 'NOT =', '=/='],
        explanation: '<> SQLite, PostgreSQL, MySQL, T-SQL ve Oracle genelinde standart ANSI SQL’dir.',
      },
    ],
  },

  l05: {
    constructTag: 'ORDER BY, Eşitlik Bozma ve LIMIT',
    title: 'Deterministik ORDER BY, Eşitlik Bozucular ve LIMIT / OFFSET',
    tierLabel: 'Temeller',
    summary:
      'Çıktıları birden fazla sütuna göre kararlı sıralayın, benzersiz birincil anahtarlarla eşitlikleri çözün ve LIMIT ile OFFSET kullanarak güvenilir sayfalama yapın.',
    instructorBrief: {
      openingPitch:
        'ORDER BY içinde eşitlik bozucu (tie-breaker) olmayan bir İlk-5 liderlik tablosu gizli bir hatadır: 5. ve 6. öğeler aynı puana sahipse sayfa 1 ve sayfa 2 çalıştırmalar arasında rastgele aynı satırı tekrarlayabilir veya atlayabilir.',
      mentalModel:
        'ORDER BY’ı çok kademeli dosyalama kuralları gibi düşünün: birincil sıralama sırayı belirler, sondaki birincil anahtar ASC ise eşitlik anında son hakem olur.',
      checklist: [
        'Her ORDER BY sütunu için ASC veya DESC yönünü açıkça belirtin.',
        'Sayfalama ORDER BY ifadelerini benzersiz bir anahtarla (ör. order_id ASC) bitirin.',
        'Büyük tablolarda yüksek OFFSET değerleri yerine anahtar kümesi sayfalamanın (WHERE id > son_id LIMIT N) daha hızlı olduğunu bilin.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'İşlemleri tutar büyüklüğüne göre sıralayın',
        instructorVoice: 'İki işlem aynı tarihi paylaşabileceğinden eşitlik bozucu ekliyoruz.',
        whyThisOrder: 'tx_id ASC tarihler eşleştiğinde deterministik sıra garantiler.',
      },
      {
        title: 'LIMIT ve OFFSET ile deterministik sayfalar dilimleyin',
        instructorVoice: 'Sayfa 1 için LIMIT 5 OFFSET 0 (veya sayfa 2 için OFFSET 5) ekleyin.',
        whyThisOrder: 'LIMIT + OFFSET her zaman ORDER BY sıralamayı bitirdikten sonra dilimler.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'Sırasız sonuç satırları',
        mechanism: 'ORDER BY ana_metrik DESC, pk ASC + LIMIT 5 OFFSET 5',
        output: 'Tekrarlanabilir 5 satırlık 2. Sayfa dilimi',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Satır Sınırlama İçin Lehçeler Arası Sözdizimi Farkları',
        explanation:
          'SQLite, PostgreSQL ve MySQL LIMIT n OFFSET m kullanır. SQL Server TOP n veya OFFSET m ROWS FETCH NEXT n ROWS ONLY kullanır. Oracle FETCH FIRST n ROWS ONLY kullanır.',
        comparisonNote: 'ORDER BY ifadesini daima LIMIT/OFFSET’ten hemen önce koyun.',
      },
    ],
    syntaxReference: [
      {
        purpose: 'Çok sütunlu yönlü sıralama',
        dialectNote: 'SQLite ASC sırasında NULL değerleri başa, PostgreSQL sona koyar',
      },
      {
        purpose: 'İlk 5 satırı atlar ve sonraki 5 satırı döndürür',
        dialectNote: 'Çok büyük tablolarda WHERE id > last_id anahtar sayfalaması tercih edin',
      },
    ],
    commonMistakes: [
      {
        mistake: 'ORDER BY’dan önce LIMIT 5 yazmak',
        whyItFails: 'SQL’de sözdizimi hatasıdır; LIMIT en sonda ORDER BY’ı takip etmelidir.',
        fix: 'Önce ORDER BY, ardından LIMIT / OFFSET yazın.',
      },
    ],
    keyTakeaways: [
      'ORDER BY olmadan LIMIT kullanmak belirsiz örnekler üretir.',
      'ORDER BY sonuna her zaman benzersiz bir birincil anahtar ekleyin.',
      'OFFSET satırları doğrusal atlar; milyonlarca satırda keyset filtreleri daha iyi ölçeklenir.',
    ],
    examples: [
      {
        title: 'Birincil Anahtar Eşitlik Bozuculu İlk 5 Büyük İşlem',
        explanation: 'Finansal hareketleri tutar büyüklüğü ve ardından tx_id ile deterministik sıralar.',
      },
      {
        title: 'Fiyata Göre Ürün Kataloğu 2. Sayfa',
        explanation: 'product_id eşitlik bozucusu ile LIMIT 3 OFFSET 3 kullanımını gösterir.',
      },
      {
        title: 'En Uzun Bekleme Süreleri İlk 4',
        explanation: 'Dolu wait_minutes değerlerini filtreler ve deterministik ilk 4 beklemeyi döndürür.',
      },
      {
        title: 'En Yüksek Gecikmeli Telemetri Olayları Sayfası',
        explanation: 'usage_events tablosunu yürütme süresine göre azalan sırada sıralar.',
      },
    ],
    knowledgeCheck: [
      {
        question: 'Sayfalama sorguları ORDER BY sonuna neden benzersiz bir birincil anahtar eklemelidir?',
        options: [
          'Metin sütunlarını sıkıştırmak için',
          'Sıralama metrikleri eşitlendiğinde deterministik sayfa sınırları sağlamak için',
          'LIMIT’i devre dışı bırakmak için',
          'SQLite her SELECT içinde birincil anahtar zorunlu kılar',
        ],
        explanation: 'Benzersiz eşitlik bozucu olmadan eşit satırlar sayfa 1 ve sayfa 2 arasında yer değiştirebilir.',
      },
    ],
  },

  l06: {
    constructTag: 'AND / OR / NOT Önceliği',
    title: 'Mantıksal Öncelik: AND, OR, NOT ve Parantez Hakimiyeti',
    tierLabel: 'Temeller',
    summary:
      'SQL operatör önceliğinin (önce NOT, sonra AND, en son OR) yol açtığı sessiz mantık sızıntılarını OR dallarını açıkça paranteze alarak önleyin.',
    instructorBrief: {
      openingPitch:
        'WHERE içindeki parantezsiz OR, analitikteki en pahalı sessiz hatalardan biridir. Sorgu sıfır hatayla çalışır ancak AND ifadesi OR’dan daha sıkı bağlandığı için yanlış ülke veya yetkisiz satırları sızdırır.',
      mentalModel:
        'AND çarpma gibi, OR toplama gibi davranır: parantezlerle (A OR B) AND C zorlanmadıkça A OR B AND C ifadesi A OR (B AND C) olarak değerlendirilir.',
      checklist: [
        'Katı SQL öncelik sırası NOT → AND → OR şeklindedir.',
        'AND ile birleştirdiğiniz her OR grubunu daima parantez içine alın.',
        'OR dallarından birinin filtrelerden sızmadığını doğrulamak için sınır satırlarını test edin.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'Parantezsiz öncelik tuzağını görün',
        instructorVoice:
          'Parantez olmadan WHERE warehouse_id = 1 OR warehouse_id = 2 AND sla_hours <= 24 ifadesi SLA’dan bağımsız TÜM 1. depo satırlarını döndürür!',
        whyThisOrder: 'Parantezler depo filtresinin sla_hours öncesi her iki dal için de geçerli olmasını sağlar.',
      },
    ],
    whatMakesWhat: [
      {
        input: '10 kargo gönderisi',
        mechanism: 'WHERE (warehouse_id = 1 OR warehouse_id = 2) AND sla_hours <= 48',
        output: 'Yalnızca ORD veya LAX merkezlerinden çıkan hızlı SLA gönderileri',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Operatör Önceliği: NOT > AND > OR',
        explanation:
          'Aritmetikte * işaretinin + işaretini yenmesi gibi AND de OR’dan sıkı bağlanır. AND ve OR’u birleştirdiğinizde OR seçeneklerini paranteze alın.',
        comparisonNote: "Veya daha temiz: country IN ('US', 'CA') kullanın.",
      },
    ],
    syntaxReference: [
      {
        purpose: 'Mantıksal değerlendirme gruplamasını açıkça kontrol eder',
        dialectNote: 'Tüm SQL motorlarında birebir aynı öncelik',
      },
    ],
    commonMistakes: [
      {
        mistake: 'AND ile karıştırılan OR koşullarının etrafında parantez unutmak',
        whyItFails: 'AND operatörü OR’un bir yarısını sahiplenir ve diğer taraftan koşulsuz satırların geçmesine yol açar.',
        fix: 'Her OR bloğunu paranteze alın veya eşitlik OR zincirlerini IN (...) yapısına çevirin.',
      },
    ],
    keyTakeaways: [
      'Mantıksal öncelik sırası önce NOT, ikinci AND, üçüncü OR şeklindedir.',
      'Aynı WHERE içinde AND ve OR geçtiğinde OR grubunu paranteze alın.',
      'Aynı sütundaki OR zincirleri için netlik açısından IN (...) tercih edin.',
    ],
    examples: [
      {
        title: 'SLA Kısıtlı Parantezli Merkez Filtresi',
        explanation: 'ORD/LAX merkezlerini kesinlikle <= 48 saat SLA ile sınırlar.',
      },
      {
        title: 'Kuzey Amerikalı Bireysel Olmayan Müşteriler',
        explanation: 'Parantezleri NOT eşitlik filtresiyle birleştirir.',
      },
      {
        title: '270 $ Altı Kardiyoloji veya Nöroloji Hekimleri',
        explanation: 'Ücret tavanı uygulamadan önce iki uzmanlığı güvenle gruplar.',
      },
      {
        title: 'Kesinleşmiş Büyük Alacaklar veya İadeler',
        explanation: 'İade türü veya büyük tutar koşullarından birini sağlayan settled işlemleri filtreler.',
      },
    ],
    knowledgeCheck: [
      {
        question: '`WHERE a = 1 OR b = 2 AND c = 3` ifadesinde hangi operatör önce değerlendirilir?',
        options: ['OR', 'AND', 'Kesinlikle soldan sağa', 'Sözdizimi hatası verir'],
        explanation: 'AND operatörü OR’dan daha yüksek önceliğe sahiptir; SQL bunu `a = 1 OR (b = 2 AND c = 3)` olarak yorumlar.',
      },
    ],
  },

  l07: {
    constructTag: 'IN, NOT IN ve BETWEEN',
    title: 'IN, NOT IN ve Kapsayıcı BETWEEN Aralık Koşulları',
    tierLabel: 'Temeller',
    summary:
      'IN ile özlü küme üyeliği kontrolleri yazın, BETWEEN’in kapsayıcı sınırlarını anlayın ve kötü şöhretli NOT IN + NULL tuzağından kaçının.',
    instructorBrief: {
      openingPitch:
        'IN ve BETWEEN koşulları tekrarlayan OR ve >=/<= zincirlerinden daha okunaklı kılar—ancak ikisinin de keskin kenarları vardır: BETWEEN HER İKİ ucu dahil eder (saat damgalarında tehlikelidir!) ve NOT IN listesine tek bir NULL sızarsa sonuç sıfır satıra çöker.',
      mentalModel:
        'IN bir kümedeki üyeliği kontrol eder; BETWEEN alt AND üst kapalı aralığı [alt, üst] denetler. NOT IN listesinde tek bir öğe NULL ise tüm test UNKNOWN döner.',
      checklist: [
        'BETWEEN low AND high her iki uçta da kesinlikle kapsayıcıdır (>= low AND <= high).',
        'NULL içerebilen bir alt sorgu sütununu asla NOT IN içine vermeyin—bunun yerine NOT EXISTS kullanın.',
        'BETWEEN alt AND üst yazarken küçük değeri daima önce yazın.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'Tekrarlı OR’ları IN ile değiştirin',
        instructorVoice: 'IN ülke ve durum listelerini özlü ve hatasız yapar.',
        whyThisOrder: 'Hem 200 $ hem 550 $ BETWEEN tarafından dahil edilir.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'Tüm siparişler',
        mechanism: "WHERE status IN ('completed', 'pending') AND total_amount BETWEEN 200 AND 550",
        output: 'İptal edilmemiş orta-yüksek segment siparişler temizce filtrelenir',
      },
    ],
    deepDiveSections: [
      {
        heading: 'NOT IN (..., NULL) Sessiz Veri Kaybı',
        explanation:
          'x NOT IN (1, NULL) ifadesi x <> 1 AND x <> NULL olarak açılır. x <> NULL her zaman UNKNOWN olduğundan AND her satır için UNKNOWN üretir—ve 0 satır döner! NULL mümkün olduğunda NOT EXISTS tercih edin.',
        comparisonNote: 'Sabit NULL içermeyen listeler NOT IN ile güvenlidir; NULL içerebilen alt sorgular DEĞİLDİR.',
      },
    ],
    syntaxReference: [
      {
        purpose: 'Sonlu bir kümeye karşı temiz eşitlik kontrolü',
        dialectNote: '5 lehçenin tamamı',
      },
      {
        purpose: 'Kapsayıcı kapalı aralık kontrolü [low, high]',
        dialectNote: 'DATETIME/TIMESTAMP sütunları için >= AND < tercih edin',
      },
    ],
    commonMistakes: [
      {
        mistake: 'NOT IN (SELECT nullable_col ...) kullanmak',
        whyItFails: 'Alt sorgudaki tek bir NULL tüm satırlar için NOT IN sonucunu UNKNOWN yapar.',
        fix: 'Alt sorgu içinde IS NOT NULL filtreleyin veya NOT EXISTS’e geçin.',
      },
    ],
    keyTakeaways: [
      'IN güvenli OR eşitlik testlerinin kısa yazımıdır.',
      'BETWEEN her iki uçta kapsayıcıdır: x BETWEEN 10 AND 20, x >= 10 AND x <= 20 demektir.',
      'Karşılaştırma listesi veya alt sorgudaki herhangi bir öğe NULL ise NOT IN sessizce sıfır satır döndürür.',
    ],
    examples: [
      {
        title: 'Kapsayıcı Fiyat Bandında Seçili Ürün Kategorileri',
        explanation: '150 $ ile 300 $ arasında fiyatlandırılmış Workspace/Audio ürünlerini bulur.',
      },
      {
        title: 'Muayene Ücret Aralığına Göre Seçili Kampüsler',
        explanation: 'doctors tablosunda IN ve BETWEEN’i birlikte kullanır.',
      },
      {
        title: 'Kullanım Olayları Gecikme Bandı',
        explanation: 'Süresi 40ms ile 500ms arasında olan ürün olaylarını seçer.',
      },
      {
        title: 'Ücretsiz Katman Dışındaki Dinleyiciler',
        explanation: 'NULL olmayan plan sütununda NOT IN’i güvenle kullanır.',
      },
    ],
    knowledgeCheck: [
      {
        question: '`WHERE unit_price BETWEEN 100 AND 200` ifadesi neyi eşleştirir?',
        options: [
          'Yalnızca 100’den kesin büyük ve 200’den kesin küçük fiyatları',
          '100 ve dahil olmak üzere 200’e kadar tüm fiyatları (>= 100 AND <= 200)',
          '100 altı veya 200 üstü fiyatları',
          'Yalnızca 100 ile 200 arası tam sayıları',
        ],
        explanation: 'SQL BETWEEN her zaman hem alt hem üst sınırda kapsayıcıdır.',
      },
    ],
  },

  l08: {
    constructTag: 'LIKE Desenleri ve İndeks Dostluğu',
    title: 'LIKE Desen Eşleme (% ve _) ve İndeks SARGability',
    tierLabel: 'Temeller',
    summary:
      'LIKE joker karakterleriyle (% ve _) alt metinleri ve yapılandırılmış kodları eşleştirin, motorlar arasındaki büyük/küçük harf farklarını öğrenin ve baştaki jokerlerin B-Tree indekslerini neden devre dışı bıraktığını görün.',
    instructorBrief: {
      openingPitch:
        "LIKE doğrudan SQL içinde hafif desen eşleme sunar. Ancak önek deseni (LIKE 'Studio%') ile baştaki joker (LIKE '%Studio%') arasında devasa bir performans farkı vardır.",
      mentalModel:
        'Alfabetik sıralı bir telefon rehberi düşünün: "Cla%" ile başlayan isimleri bulmak doğrudan C harfine atlar; "%ara%" içeren isimleri bulmak ise rehberi baştan sona okumayı zorunlu kılar.',
      checklist: [
        '% sıfır veya daha fazla karakterle; _ tam olarak bir karakterle eşleşir.',
        "Mümkün oldukça baştaki jokerler ('%terim%') yerine önek LIKE '2025-08%' kullanın.",
        'Lehçe harf duyarlılığı kurallarını bilin: SQLite LIKE ASCII’de duyarsızdır, PostgreSQL LIKE duyarlıdır (ILIKE kullanın).',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: '% ile alt metin desenlerini eşleştirin',
        instructorVoice: 'Başlığının herhangi bir yerinde Studio veya Dock geçen ürünleri bulun.',
        whyThisOrder: 'Başa ve sona % koymak metnin her konumunda arama yapar.',
      },
      {
        title: 'Sabit uzunluklu kalıplar için tek karakter _ jokerini kullanın',
        instructorVoice: '_ ile 2 karakterli kodları veya belirli Ağustos 2025 tarih kalıplarını eşleştirin.',
        whyThisOrder: 'Her alt çizgi tam olarak bir karakterle eşleşir.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'Metin sütunu değerleri',
        mechanism: "LIKE 'PRO__' ifadesi PRO önekini + tam 2 ek karakteri kontrol eder",
        output: 'Yalnızca PRO20 kodu kalıpla eşleşir',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Önek LIKE vs Baştaki Joker LIKE',
        explanation:
          "'2025-08%' gibi bir desenin bilinen bir sol öneki vardır, bu yüzden B-Tree indeksi doğrudan aralığa atlayabilir. '%2025%' gibi bir desen ise tam tablo taramasını zorunlu kılar.",
        comparisonNote: 'Büyük ölçekte alt metin aramaları için tam metin indeksleri (FTS5 / GIN trigram) kullanın.',
      },
    ],
    syntaxReference: [
      {
        purpose: 'Sıfır veya daha fazla sonraki karakteri eşleştirir (indeks kullanabilir)',
        dialectNote: 'PostgreSQL ILIKE büyük/küçük harf duyarsızdır',
      },
      {
        purpose: 'Alt çizgi tam olarak 1 karakterle eşleşir',
        dialectNote: 'Gerçek % veya _ karakterlerini aramak için ESCAPE kullanın',
      },
    ],
    commonMistakes: [
      {
        mistake: '% joker karakterleriyle LIKE yerine = kullanmak',
        whyItFails: "col = 'Studio%' joker eşlemesi yerine kelimesi kelimesine yüzde işareti arar.",
        fix: '% veya _ jokerleri geçtiğinde daima LIKE kullanın.',
      },
    ],
    keyTakeaways: [
      '% sıfır veya daha fazla keyfi karakterle; _ tam 1 karakterle eşleşir.',
      'Önek desenleri (terim%) B-Tree indeks aramalarını korur; baştaki jokerler (%terim) tam taramaya zorlar.',
      'LIKE desenlerini asla = operatörüyle yazmayın.',
    ],
    examples: [
      {
        title: 'Ürün Adı Anahtar Kelime Araması',
        explanation: 'Baştaki ve sondaki % jokerleriyle Studio ekipmanlarını arar.',
      },
      {
        title: '_ Kullanarak Sabit Uzunluklu Promosyon Deseni',
        explanation: 'PRO ile başlayıp tam iki karakterle devam eden indirim kodlarını bulur.',
      },
      {
        title: 'İlaç Dozajı Kalıp Eşleştirme',
        explanation: 'A veya L harfiyle başlayıp mg dozu içeren reçeteleri eşleştirir.',
      },
      {
        title: 'Kural Tanımlayıcı Önek Araması',
        explanation: 'high_ veya cross_ ile başlayan dolandırıcılık alarm kurallarını eşleştirir.',
      },
    ],
    knowledgeCheck: [
      {
        question: 'SQL LIKE sözdiziminde tek bir alt çizgi `_` ne ile eşleşir?',
        options: ['Sıfır veya daha fazla karakter', 'Yalnızca rakamlar', 'Tam olarak tek bir karakter', 'Yalnızca boşluk karakteri'],
        explanation: '% sıfır veya daha fazla karakterle; _ tam olarak bir karakterle eşleşir.',
      },
    ],
  },

  l09: {
    constructTag: 'IS NULL ve Üç Değerli Mantık',
    title: 'IS NULL, IS NOT NULL ve SQL Üç Değerli Mantığı',
    tierLabel: 'Temeller',
    summary:
      'NULL değerinin neden sıfır veya boş metin değil "bilinmeyen" anlamına geldiğini, `= NULL` ve `<> NULL` ifadelerinin neden her zaman sessizce başarısız olduğunu ve SQL Üç Değerli Mantığının (TRUE / FALSE / UNKNOWN) filtreleri nasıl yönettiğini anlayın.',
    instructorBrief: {
      openingPitch:
        "SQL’de yalnızca TRUE ve FALSE yoktur—UNKNOWN da vardır. Bir müşteri e-posta girmeyi atladıysa `email <> 'spam@x.com'` kontrolü UNKNOWN döner ve o müşteriyi sessizce eler! NULL değerlerini daima bilinçli ele alın.",
      mentalModel:
        'NULL açılmamış mühürlü bir zarftır: "bu mühürlü zarf gmail.com’a eşit mi?" veya "gmail.com’dan farklı mı?" sorularının yanıtı TRUE olamaz—IS NULL ile "zarf boş mu?" diye sormalısınız.',
      checklist: [
        'IS NULL veya IS NOT NULL kullanın—asla = NULL veya != NULL yazmayın.',
        "col <> 'X' yazarken dikkat edin: OR col IS NULL eklemezseniz NULL satırlar sessizce düşer.",
        'WHERE yalnızca TRUE değerini tutar; hem FALSE hem UNKNOWN elenir.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'IS NULL kullanarak eksik e-postalı satırları bulun',
        instructorVoice: 'customers tablosundaki misafir ödemelerde email değeri NULL’dur.',
        whyThisOrder: 'İki misafirde e-posta eksik olsa bile = NULL ifadesi 0 satır döndürürdü.',
      },
      {
        title: 'Eşitsizlik filtrelerini sessiz NULL kayıplarına karşı koruyun',
        instructorVoice:
          "Promosyon kodu SUMMER10 olmayan siparişleri bulun—hiç promosyon kodu olmayan normal siparişler dahil! OR discount_code IS NULL olmadan vs varken karşılaştırın.",
        whyThisOrder: 'NULL satırlarını açıkça kurtarmak 10+ normal siparişin kaybolmasını önler.',
      },
    ],
    whatMakesWhat: [
      {
        input: '15 sipariş (10 tanesinde NULL discount_code)',
        mechanism: "discount_code <> 'SUMMER10' OR discount_code IS NULL",
        output: '13 sipariş (tam fiyatlı siparişler dahil SUMMER10 olmayan tüm siparişler)',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Üç Değerli Mantık Doğruluk Tablosu',
        explanation:
          'SQL’de TRUE AND UNKNOWN = UNKNOWN, TRUE OR UNKNOWN = TRUE ve NOT UNKNOWN yine UNKNOWN olur. Bu yüzden WHERE içindeki her NULL karşılaştırması açık IS NULL / IS NOT NULL koruması gerektirir.',
        comparisonNote: 'Hatalı sorgunun 10 tam fiyatlı siparişi sessizce gizlediğine dikkat edin!',
      },
    ],
    syntaxReference: [
      {
        purpose: 'Eksik/bilinmeyen değerlerin varlığını veya yokluğunu test eder',
        dialectNote: '5 lehçenin tamamı; PostgreSQL ayrıca IS DISTINCT FROM sunar',
      },
    ],
    commonMistakes: [
      {
        mistake: 'WHERE col = NULL veya WHERE col != NULL yazmak',
        whyItFails: 'Her satır için UNKNOWN döndürür ve hiçbir hata vermeden boş sonuç kümesi üretir.',
        fix: '= NULL yerine IS NULL, != NULL yerine IS NOT NULL kullanın.',
      },
    ],
    keyTakeaways: [
      'NULL eksik/bilinmeyen veriyi temsil eder; asla 0 veya boş metin değildir.',
      '= NULL ve <> NULL daima UNKNOWN üretir—asla TRUE üretmez.',
      'Eşitsizlik filtreleri (col <> val), OR col IS NULL eklenmedikçe NULL satırları dışlar.',
    ],
    examples: [
      {
        title: 'E-Posta Adresi Eksik Misafir Müşteriler',
        explanation: 'IS NULL kullanarak kayıtlı e-postası olmayan müşterileri güvenle belirler.',
      },
      {
        title: 'Aktif SaaS Abonelikleri (churned_at IS NULL)',
        explanation: 'İptal tarihi henüz NULL olan aktif sözleşmeleri ayırır.',
      },
      {
        title: 'Teslimat Saati Eksik Yoldaki Kargolar',
        explanation: 'Henüz teslim edilmemiş aktif sevkiyatları bulur.',
      },
      {
        title: 'Açık Çözümlenmemiş Dolandırıcılık Alarmları ve NULL Güvenli Eşitsizlik',
        explanation: 'Yanlış pozitiflerin yanında açık alarmları (resolution IS NULL) da korur.',
      },
    ],
    knowledgeCheck: [
      {
        question: "Bir siparişin discount_code değeri NULL ise `WHERE discount_code <> 'VIP'` o satır için ne döndürür?",
        options: ['TRUE (dahil edilir)', 'FALSE', 'UNKNOWN (elenir)', 'NULL hatası fırlatır'],
        explanation: 'NULL ile <> operatörünü kullanmak UNKNOWN üretir ve WHERE UNKNOWN satırları düşürür.',
      },
    ],
  },

  l10: {
    constructTag: 'COALESCE ve NULLIF',
    title: 'COALESCE ve NULLIF: Güvenli Yedekler ve Sıfıra Bölme Koruması',
    tierLabel: 'Temeller',
    summary:
      'COALESCE ile eksik değerlere temiz varsayılanlar atayın ve NULLIF(payda, 0) kullanarak sıfıra bölme çökmelerini tamamen ortadan kaldırın.',
    instructorBrief: {
      openingPitch:
        'Eksik veriler KPI matematiğini asla NULL’a çevirmemeli veya sorguyu ZeroDivisionError ile çökertmemelidir. COALESCE ve NULLIF SQL ifadelerindeki savunma kalkanı çiftinizdir.',
      mentalModel:
        'COALESCE soldan sağa yürüyerek ilk NULL olmayan yedeği alır; NULLIF(a, b) ise eşleşen tuzak değeri (ör. 0) NULL’a çevirerek bölmenin çökmeden güvenli NULL üretmesini sağlar.',
      checklist: [
        "COALESCE içinde yedek veri tiplerini tutarlı tutun (COALESCE(metin, 'Varsayılan') veya COALESCE(sayi, 0)).",
        'Riskli her paydayı NULLIF(payda, 0) içine alın.',
        'Sıfır paydalarda NULL yerine 0.0 dönmek için COALESCE(pay / NULLIF(payda, 0), 0) bileşimini kullanın.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'COALESCE ile eksik sigorta planlarını etiketleyin',
        instructorVoice: "NULL insurance_plan değerlerini 'Self-Pay' ile değiştirin.",
        whyThisOrder: 'COALESCE her motorda desteklenen standart ANSI SQL fonksiyonudur.',
      },
      {
        title: 'Oranlarda NULLIF ile paydaları koruyun',
        instructorVoice: 'Böleni NULLIF(..., 0) içine alarak sıfıra bölmeyi önleyin.',
        whyThisOrder: 'Payda 0 olduğunda NULLIF NULL döndürerek çalışma zamanı çökmesini engeller.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'insurance_plan = NULL ve payda = 0',
        mechanism: "COALESCE(insurance_plan, 'Self-Pay') + 100.0 / NULLIF(denom, 0)",
        output: 'Temiz okunabilir etiketler ve çökmez oranlar',
      },
    ],
    deepDiveSections: [
      {
        heading: 'COALESCE vs Lehçe Eşdeğerleri (ISNULL / IFNULL / NVL)',
        explanation:
          'MySQL’de IFNULL(a, b), T-SQL’de ISNULL(a, b), Oracle’da NVL(a, b) vardır. Tüm 5 lehçe ayrıca çoklu yedek argüman kabul eden standart ANSI COALESCE(a, b, c) fonksiyonunu destekler.',
        comparisonNote: 'Taşınabilir analitik SQL’de daima COALESCE tercih edin.',
      },
    ],
    syntaxReference: [
      {
        purpose: 'Listedeki ilk NULL olmayan ifadeyi döndürür',
        dialectNote: 'ANSI standardıdır; 5 lehçede de çalışır',
      },
      {
        purpose: 'Sıfıra bölme hatası vermek yerine NULL döndürür',
        dialectNote: '0 isteniyorsa dış oranı COALESCE(..., 0) ile sarın',
      },
    ],
    commonMistakes: [
      {
        mistake: "COALESCE(numeric_col, 'N/A') diyerek sayı ve metni karıştırmak",
        whyItFails: 'PostgreSQL gibi katı tipli motorlar tam sayı ile metin dallarını karıştırmayı reddeder.',
        fix: 'Tüm COALESCE argümanlarını aynı veri tipinde tutun.',
      },
    ],
    keyTakeaways: [
      'COALESCE soldan sağa ilk NULL olmayan argümanı döndürür.',
      'NULLIF(a, b) a = b olduğunda NULL, aksi halde a döndürür.',
      'Sıfır sayım olasılığı olan her yerde paydaları NULLIF(payda, 0) ile koruyun.',
    ],
    examples: [
      {
        title: 'Hasta Kaydında Self-Pay Yedek Etiketi',
        explanation: 'COALESCE kullanarak NULL sigorta planlarını temizce değiştirir.',
      },
      {
        title: 'Misafir Ödeme İletişimi ve Promosyon Etiketleme',
        explanation: 'Çok argümanlı COALESCE kullanır ve eksik promosyon kodlarını etiketler.',
      },
      {
        title: 'Sipariş Durumuna Göre Sıfır-Güvenli Tamamlama Oranı',
        explanation: 'COALESCE + NULLIF sıfıra bölme korumasını gösterir.',
      },
      {
        title: 'Kümelemede Bekleme Dakikaları Sayısal Yedeği',
        explanation: 'Tamamlanmayan ziyaretlerdeki NULL wait_minutes değerlerini COALESCE ile yönetir.',
      },
    ],
    knowledgeCheck: [
      {
        question: 'SQL’de `100.0 / NULLIF(0, 0)` ne döndürür?',
        options: ['DivisionByZeroError fırlatır', '0', 'NULL', 'Infinity'],
        explanation: 'NULLIF(0, 0) NULL döndürür ve NULL değerine bölme işlemi güvenle NULL verir.',
      },
    ],
  },

  l11: {
    constructTag: 'Metin Fonksiyonları',
    title: 'Metin Normalizasyonu: ||, UPPER, LOWER, TRIM, SUBSTR ve LENGTH',
    tierLabel: 'Temeller',
    summary:
      'UPPER/LOWER/TRIM ile dağınık metinleri standartlaştırın, SUBSTR ile sabit alt dizgeler çıkarın, LENGTH ölçün ve || ile okunabilir etiketler birleştirin.',
    instructorBrief: {
      openingPitch:
        'Gerçek dünya metinleri kirli gelir—karışık büyük/küçük harfler, fazladan boşluklar veya yönetici tabloları için biçimlendirilmesi gereken ham kodlar. Metin fonksiyonları değerleri sunum anında temizler.',
      mentalModel:
        'Görüntüleme için metinleri SELECT içinde normalleştirin; ancak uyumlu bir ifade indeksiniz yoksa WHERE içinde indeksli sütunları UPPER(col) içine sarmaktan kaçının.',
      checklist: [
        'Standart SQL ve SQLite || ile birleştirir (MySQL CONCAT() kullanır).',
        'SQL SUBSTR(metin, baslangic, uzunluk) 1 tabanlıdır (ilk karakter 0 değil, 1 konumundadır).',
        'İndeks varken WHERE içindeki tablo sütunlarına UPPER/TRIM uygulamaktan kaçının.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'SELECT içinde etiketleri birleştirin ve normalleştirin',
        instructorVoice: 'Standart bir segment rozeti biçimlendirin: COUNTRY · UPPER(SEGMENT).',
        whyThisOrder: '|| ifadeleri sabit ayırıcılarla birbirine bağlar.',
      },
      {
        title: '1 tabanlı SUBSTR ile alt dizgeleri temizce çıkarın',
        instructorVoice: 'SUBSTR(signup_date, 1, 7) kullanarak YYYY-AA ay önekini alın.',
        whyThisOrder: 'SQL metin indislerinin 1 konumundan başladığını unutmayın.',
      },
    ],
    whatMakesWhat: [
      {
        input: "country='US', segment='Enterprise', signup_date='2025-01-12'",
        mechanism: "UPPER(country) || ' · ' || segment ve SUBSTR(signup_date, 1, 7)",
        output: "'US · Enterprise' ve '2025-01'",
      },
    ],
    deepDiveSections: [
      {
        heading: 'SQLite / PostgreSQL || vs MySQL CONCAT()',
        explanation:
          'SQLite, PostgreSQL ve Oracle ANSI || birleştirme operatörünü kullanır. SQLite/PostgreSQL’de herhangi bir metni NULL ile birleştirmenin COALESCE kullanılmadıkça NULL döndürdüğüne dikkat edin.',
        comparisonNote: 'COALESCE, NULL e-postanın || birleştirmesinde full_name’i silmesini engeller.',
      },
    ],
    syntaxReference: [
      {
        purpose: 'Metin birleştirme',
        dialectNote: 'MySQL CONCAT(); T-SQL CONCAT() veya + kullanır',
      },
      {
        purpose: 'Sabit karakter dilimi çıkarır',
        dialectNote: 'PostgreSQL / T-SQL SUBSTRING() adını kullanır',
      },
    ],
    commonMistakes: [
      {
        mistake: 'SUBSTR(str, 0, 4) içinde başlangıç indeksi olarak 0 kullanmak',
        whyItFails: 'SQL metinleri 1 tabanlıdır; 0 başlangıç indeksi bir karakter eksik dilim üretir.',
        fix: 'İlk karakter için başlangıç indeksi olarak daima 1 verin.',
      },
    ],
    keyTakeaways: [
      'SQL metin indisleri 1’den başlar (SUBSTR(str, 1, 4)).',
      '|| ile NULL birleştirmek NULL üretir—NULL olabilecek parçaları COALESCE ile sarın.',
      'Kayıtlı veriyi bozmadan normalizasyon için UPPER/LOWER/TRIM kullanın.',
    ],
    examples: [
      {
        title: 'NULL Güvenli || ile Dizin Biçimlendirme',
        explanation: 'email NULL olduğunda bile müşteri dizin kartlarını güvenle biçimlendirir.',
      },
      {
        title: 'Merkez Öneki ve Şehir Başlık Etiketi Çıkarma',
        explanation: 'hub_code, büyük harf şehir ve uzunluk kontrolünü birleştirir.',
      },
      {
        title: 'Uzmanlık Kısa Kodlarını Normalleştirme',
        explanation: '4 harfli bölüm kodları üretmek için SUBSTR(UPPER(specialty), 1, 4) kullanır.',
      },
      {
        title: 'Yıl Çıkarma ve Temiz Kullanıcı Adı Biçimlendirme',
        explanation: 'Doğrulanmış üretici etiketlerini || ile temizce biçimlendirir.',
      },
    ],
    knowledgeCheck: [
      {
        question: "SQL’de `SUBSTR('2025-08-14', 1, 7)` ne döndürür?",
        options: ["'2025-0'", "'2025-08'", "'025-08-'", "'2025'"],
        explanation: '1 tabanlı 1. konumdan başlayarak 7 karakter almak YYYY-AA (2025-08) döndürür.',
      },
    ],
  },

  l12: {
    constructTag: 'CAST, Tam Sayı Bölmesi ve ROUND',
    title: 'CAST, Tam Sayı Bölmesi Tuzakları, ROUND ve ABS Matematiği',
    tierLabel: 'Temeller',
    summary:
      '1.0 çarpanları veya CAST(x AS REAL) kullanarak tam sayı bölmesi kesilmesini (3 / 4’ün sessizce 0 çıkmasını!) önleyin ve ROUND ile ABS kullanarak temiz hassasiyet elde edin.',
    instructorBrief: {
      openingPitch:
        'Hem pay hem payda INTEGER sütunu olduğu için her takıma %0 gösteren bir tamamlama oranı panosu yazdığınızı hayal edin! SQLite ve PostgreSQL, en az bir taraf ondalıklı olmadığı sürece tam sayı bölmesi yapar.',
      mentalModel:
        '`/` bölmesinde INTEGER ile INTEGER karşılaştığında SQL kalanı çöpe atar. Matematiği ondalıklıya yükseltmek için önce `1.0` veya `100.0` ile çarpın (ya da `CAST(... AS REAL)` kullanın).',
      checklist: [
        'İki INTEGER sütunu bölmeden önce 100.0 (.0 ile!) ile çarpın veya CAST(x AS REAL) kullanın.',
        'Tam sayıların işaretli olup olmadığını (fintech borçları gibi) kontrol edin ve brüt hacimde ABS() kullanın.',
        'ROUND(ifade, 2) fonksiyonunu yalnızca son gösterimde uygulayın—ara ortalamaları yuvarlamayın.',
      ],
    },
    stepByStepWalkthrough: [
      {
        title: 'Tam sayı bölmesini ondalıklı CAST ile karşılaştırın',
        instructorVoice: 'Media akışlarında played_sec / duration_sec ile 100.0 * played_sec / duration_sec farkını görün.',
        whyThisOrder: 'ABS, hacim sıralaması için işaretli negatif borçları pozitife çevirir.',
      },
      {
        title: 'Sütunlar tam sayı tipindeyken açık CAST kullanın',
        instructorVoice: 'CAST(... AS REAL) ile yüzde risk skorlarını temizce hesaplayın.',
        whyThisOrder: 'CAST veya 100.0 olmadan risk_score / 100 sonucu 0 çıkar!',
      },
    ],
    whatMakesWhat: [
      {
        input: '100’e bölünen INTEGER risk_score = 94',
        mechanism: 'CAST(risk_score AS REAL) / 100 vs tam sayı risk_score / 100',
        output: '0 (kesilmiş) yerine 0.94 (doğru oran)',
      },
    ],
    deepDiveSections: [
      {
        heading: 'SQLite ve PostgreSQL’de Sessiz Tam Sayı Bölmesi',
        explanation:
          'SQLite ve PostgreSQL’de 45 / 210 sonucu 0 iken, 100.0 * 45 / 210 sonucu 21.428... olur. ROUND(..., 1) çağırmadan önce en sona kadar bekleyin.',
        comparisonNote: 'CAST(... AS REAL) veya * 1.0 kesirli doğruluğu korur.',
      },
    ],
    syntaxReference: [
      {
        purpose: 'Açık veri tipi dönüşümü',
        dialectNote: 'PostgreSQL ayrıca col::NUMERIC veya col::FLOAT kabul eder',
      },
      {
        purpose: 'Ondalık yuvarlama ve mutlak değer büyüklüğü',
        dialectNote: 'Finansal gösterim biçimlendirmesi için ROUND(..., 2) kullanın',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Her iki sütun INTEGER iken ROUND(col1 / col2, 2) yazmak',
        whyItFails: 'ROUND daha çalışmadan önce bölme 0’a kesilir.',
        fix: 'ROUND(1.0 * col1 / NULLIF(col2, 0), 2) yazın.',
      },
    ],
    keyTakeaways: [
      'SQLite ve PostgreSQL’de Tam Sayı / Tam Sayı = Tam Sayı olur (kesir kısmı atılır).',
      'Önce * 1.0, * 100.0 veya CAST(col AS REAL) ile matematiği yükseltin.',
      'İşaretli borç/alacak defterlerinde işaretsiz hacmi ölçmek için ABS(col) kullanın.',
    ],
    examples: [
      {
        title: 'ABS ve Ondalık Ölçekle Brüt İşlem Büyüklüğü',
        explanation: '10.000 $ eşiğine göre işaretsiz USD hacmini ve yüzde payını hesaplar.',
      },
      {
        title: 'Tam Sayı Bölmesinden Kaçınan Ses Tamamlama Oranı',
        explanation: 'Gerçek parça tamamlama %’si için 100.0 * played_sec / duration_sec kullanır.',
      },
      {
        title: 'CAST AS REAL Kullanarak Ürün Kâr Marjı %',
        explanation: 'Yuvarlamadan önce birim kâr marjı oranını açıkça dönüştürür.',
      },
      {
        title: 'Reel Bölme İle SLA Oranı',
        explanation: 'Vaat edilen SLA saatlerine göre fiili transit verimliliğini hesaplar.',
      },
    ],
    knowledgeCheck: [
      {
        question: 'SQLite’ta `SELECT 3 / 4;` ve `SELECT 3.0 / 4;` sonuçları nedir?',
        options: ['0.75 ve 0.75', '0 ve 0.75', '1 ve 0.75', 'Hata ve 0.75'],
        explanation: 'Tam sayı bölmesi 3 / 4’ü 0’a keser; 3.0 kullanmak ondalıklı bölmeyi (0.75) tetikler.',
      },
    ],
  },
};
