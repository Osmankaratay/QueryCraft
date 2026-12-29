import type { Challenge } from '../types';

export interface ChallengeTrFields {
  title: string;
  tierLabel: string;
  topic: string;
  realWorldContext: string;
  prompt: string;
  tutorGuide: {
    conceptSummary: string;
    whyItMatters: string;
    clauseBreakdown: Array<{
      clause: string;
      role: string;
      example: string;
    }>;
    commonPitfalls: string[];
  };
  hints: string[];
}

export const CHALLENGES_TR_PART1: Record<string, ChallengeTrFields> = {
  c01: {
    title: 'Yüksek Değerli Ürün Kataloğu',
    tierLabel: 'Temeller',
    topic: 'SELECT, WHERE & ORDER BY',
    realWorldContext:
      'Northwind Ticaret’te Kıdemli Olmayan Veri Analisti (Junior Data Analyst) olarak işe başlıyorsunuz. Mağazacılık ekibi, sezon vitrininde öne çıkarmak için birim fiyatı 150 $ ve üzeri olan premium donanım ürünlerinin listesini istiyor.',
    prompt:
      'products tablosundan unit_price değeri 150 veya daha büyük olan kayıtlar için product_name, category ve unit_price sütunlarını en yüksek fiyattan en düşüğe doğru sıralayarak döndürün.',
    tutorGuide: {
      conceptSummary:
        'SQL sorguları görsel olarak yukarıdan aşağıya okunsa da motor mantıksal olarak önce FROM’u değerlendirir, WHERE ile satırları filtreler, SELECT ile sütunları seçer ve son olarak ORDER BY ile sıralar.',
      whyItMatters:
        'Her analitik rapor, kesin sütun seçimi (SELECT * yerine gerekli sütunlar) ve deterministik sıralama ile başlar.',
      clauseBreakdown: [
        { clause: 'FROM', role: 'İlk taranacak kaynak tabloyu belirler.', example: 'FROM <tablo_adi>' },
        { clause: 'WHERE', role: 'Yalnızca alt sınırı (dahil) karşılayan satırları tutar.', example: 'WHERE <sayisal_sutun> >= <esik>' },
        { clause: 'SELECT', role: 'Yalnızca istenen sütunları projekte eder (SELECT * kullanmayın).', example: 'SELECT <sutun_1>, <sutun_2>, <sutun_3>' },
        { clause: 'ORDER BY', role: 'Çıktıyı büyükten küçüğe (DESC) veya küçükten büyüğe (ASC) sıralar.', example: 'ORDER BY <siralama_sutunu> DESC' },
      ],
      commonPitfalls: [
        'ORDER BY içinde DESC yazmayı unutmak varsayılan artan (en düşük önce) sıralamaya neden olur.',
        '>= 150 yerine > 150 kullanmak tam 150 $ olan ürünleri yanlışlıkla dışlar.',
      ],
    },
    hints: [
      'Satırları WHERE unit_price >= 150 ile filtreleyin.',
      'En yüksekten en düşüğe sıralamak için ORDER BY unit_price DESC kullanın.',
      'Yapı kontrolü: products tablosundan istenen 3 sütunu seçin, WHERE içinde unit_price >= 150 filtresi uygulayın ve unit_price değerine göre azalan (DESC) sıralayın.',
    ],
  },
  c02: {
    title: 'E-postası Eksik Misafir Siparişleri',
    tierLabel: 'Temeller',
    topic: 'IS NULL & Desen Eşleme',
    realWorldContext:
      'CRM Büyüme ekibi bazı misafir ödeme müşterilerinin dosyada e-posta adresi olmadığını fark etti. Tutundurma kampanyası başlatmadan önce etkilenen müşteri hesaplarının tam listesine ihtiyaçları var.',
    prompt:
      'E-postası eksik (NULL) olan tüm müşteriler için customers tablosundan customer_id, full_name ve country sütunlarını customer_id artan (ASC) sırada getirin.',
    tutorGuide: {
      conceptSummary:
        'SQL’in üç değerli mantığında NULL, bilinmeyen/yok olan bir değeri temsil eder. Herhangi bir şeyi = veya != ile NULL’a kıyaslamak TRUE değil UNKNOWN üretir.',
      whyItMatters:
        'Üretim veri hatlarındaki veri hijyeni kontrolleri, eksik kayıtları ayıklamak için sürekli IS NULL ve IS NOT NULL kullanır.',
      clauseBreakdown: [
        { clause: 'IS NULL', role: 'Boş olabilir bir sütunun değer taşımadığını açıkça test eder.', example: 'WHERE <bos_olabilir_sutun> IS NULL' },
        { clause: 'ORDER BY', role: 'Birincil anahtara göre deterministik satır sırası sağlar.', example: 'ORDER BY <id_sutunu> ASC' },
      ],
      commonPitfalls: [
        'WHERE email = NULL yazmak hata fırlatmadan sıfır satır döndürür!',
        'email = "" kontrolü yalnızca boş metinleri yakalar, SQL NULL değerlerini yakalamaz.',
      ],
    },
    hints: [
      'SQL’de asla = NULL kullanmayın. Özel IS NULL operatörünü kullanın.',
      'WHERE email IS NULL ile ORDER BY customer_id ASC ifadesini birleştirin.',
      'Yapı kontrolü: 3 müşteri sütununu seçin, email alanını IS NULL ile filtreleyin (asla = NULL değil) ve customer_id artan sırada getirin.',
    ],
  },
  c03: {
    title: 'Farklı Uzmanlıklar ve En Yüksek Ücretler',
    tierLabel: 'Temeller',
    topic: 'DISTINCT & LIMIT',
    realWorldContext:
      'Meridian Sağlık operasyonları, sigorta geri ödeme kademelerini kıyaslamak için yerleşkelerindeki en yüksek muayene ücretli ilk 3 uzmanı denetlemek istiyor.',
    prompt:
      'En yüksek ücret alan ilk 3 doktor için doctor_name, specialty ve consult_fee sütunlarını consult_fee azalan (DESC) sırada döndürün.',
    tutorGuide: {
      conceptSummary:
        'LIMIT, sıralama gerçekleştiKTEN SONRA döndürülen nihai satır sayısını sınırlar. ORDER BY olmadan LIMIT rastgele bir alt küme döndürür.',
      whyItMatters:
        'İlk-N liderlik tabloları, sayfalama API’leri ve yönetici özetleri ORDER BY ile LIMIT eşleşmesine dayanır.',
      clauseBreakdown: [
        { clause: 'ORDER BY', role: 'Dilimlemeden önce en yüksek ücret değerlerini en üste getirir.', example: 'ORDER BY <metrik_sutunu> DESC' },
        { clause: 'LIMIT', role: 'Sıralanmış akışı istenen İlk-N satır sayısına keser.', example: 'LIMIT <N>' },
      ],
      commonPitfalls: [
        'ORDER BY olmadan LIMIT kullanmak veritabanı motorları arasında tutarsız satırlar üretebilir.',
      ],
    },
    hints: [
      'Doktorları önce consult_fee azalan sırada sıralayın.',
      'Sorgunun en sonuna LIMIT 3 ekleyin.',
      'Yapı kontrolü: doctors tablosundan doctor_name, specialty ve consult_fee sütunlarını seçin, consult_fee DESC ile sıralayın ve LIMIT 3 ile sınırlandırın.',
    ],
  },
  c04: {
    title: 'IN ve LIKE ile SaaS Alanlarını Filtreleme',
    tierLabel: 'Temeller',
    topic: 'IN, AND & LIKE',
    realWorldContext:
      'EMEA ve APAC bölge liderleriniz bir Yapay Zeka ve Geliştirici Araçları zirvesi düzenliyor ve o bölgelerdeki çalışma alanlarının hedef davet listesine ihtiyaç duyuyor.',
    prompt:
      'organizations tablosundan region değeri EMEA veya APAC olan ve industry değeri AI veya DevTools olan kayıtların org_id, org_name, industry ve region sütunlarını org_id ASC sırasıyla getirin.',
    tutorGuide: {
      conceptSummary:
        'IN operatörü zincirleme OR koşullarının yerini temiz biçimde alır ve AND ile OR karıştırılırken parantezler önceliği korur.',
      whyItMatters:
        'Operatör önceliği hataları (AND’in OR’dan daha sıkı bağlanması) analitikte yanlış sorgu sonuçlarının en yaygın nedenlerinden biridir.',
      clauseBreakdown: [
        { clause: 'IN (...)', role: 'Öncelik hatası olmadan ayrık bir listedeki değerlerden herhangi biriyle eşleşir.', example: "<sutun_a> IN ('<deger_1>', '<deger_2>')" },
        { clause: 'AND', role: 'Hem bölge hem de sektör koşullarının aynı anda sağlanmasını gerektirir.', example: "AND <sutun_b> IN ('<deger_3>', '<deger_4>')" },
      ],
      commonPitfalls: [
        "Parantez olmadan region = 'EMEA' OR region = 'APAC' AND industry = 'AI' yazmak, AND’i OR’dan önce değerlendirir!",
      ],
    },
    hints: [
      "region için IN ('EMEA', 'APAC') ve industry için IN ('AI', 'DevTools') kullanın.",
      'İki filtreyi AND ile birleştirip org_id ASC ile sıralayın.',
      'Yapı kontrolü: 4 organizasyon sütununu seçin, WHERE içinde HEM region IN (...) HEM DE industry IN (...) filtrelerini AND ile birleştirip org_id ASC ile sıralayın.',
    ],
  },
  c05: {
    title: 'Sipariş Durumuna Göre Tamamlanan Gelir',
    tierLabel: 'Kümeleme & Mantık',
    topic: 'GROUP BY, COUNT & SUM',
    realWorldContext:
      'Finans ekibi, her bir durumda (completed, pending, cancelled) kaç sipariş olduğunu ve toplam dolar hacmini gösteren temiz bir mutabakat tablosu istiyor.',
    prompt:
      'orders tablosunu status alanına göre gruplayın ve status, order_count ile total_revenue (2 ondalık basamağa yuvarlanmış) sütunlarını total_revenue azalan (DESC) sırasıyla getirin.',
    tutorGuide: {
      conceptSummary:
        'GROUP BY, aynı gruplama anahtarını paylaşan satırları özet sepetlerinde toplar ve kümeleme fonksiyonlarının (COUNT, SUM, AVG) sepet başına tek metrik üretmesini sağlar.',
      whyItMatters:
        'Her KPI panosu—bölgeye göre gelir, duruma göre sipariş, plana göre kullanıcı—GROUP BY kümelemeleriyle çalışır.',
      clauseBreakdown: [
        { clause: 'GROUP BY', role: 'Her farklı gruplama değeri için tek bir özet sepeti oluşturur.', example: 'GROUP BY <grup_sutunu>' },
        { clause: 'COUNT(*)', role: 'Her sepetteki toplam satır sayısını sayar.', example: 'COUNT(*) AS <sayim_adi>' },
        { clause: 'ROUND(SUM(...), 2)', role: 'Sayısal değerleri toplayıp 2 ondalık basamağa yuvarlar.', example: 'ROUND(SUM(<tutar_sutunu>), 2) AS <toplam_adi>' },
      ],
      commonPitfalls: [
        'GROUP BY içinde bulunmayan, kümelenmemiş bir sütunu SELECT etmek standart SQL kurallarına aykırıdır.',
      ],
    },
    hints: [
      'FROM orders sonrasında GROUP BY status ekleyin.',
      'total_revenue DESC ile sıralayabilmek için kümelenen sütunlara order_count ve total_revenue takma adlarını verin.',
      'Yapı kontrolü: status yanında COUNT(*) AS order_count ve 2 ondalığa yuvarlanmış SUM(total_amount) AS total_revenue seçin, status ile gruplayın ve total_revenue DESC ile sıralayın.',
    ],
  },
  c06: {
    title: 'HAVING ile Grupları Filtreleme',
    tierLabel: 'Kümeleme & Mantık',
    topic: 'WHERE vs HAVING',
    realWorldContext:
      'Sadakat Pazarlama ekibi, saymadan önce iptal edilen veya bekleyen siparişleri hariç tutarak 2 veya daha fazla tamamlanmış sipariş veren tekrarlı alıcıları ödüllendirmek istiyor.',
    prompt:
      "orders tablosundan yalnızca status = 'completed' olan satırları dikkate alın. customer_id’ye göre gruplayın ve en az 2 tamamlanmış siparişi olan müşteriler için customer_id ve completed_orders sütunlarını completed_orders DESC, customer_id ASC sırasıyla getirin.",
    tutorGuide: {
      conceptSummary:
        'WHERE tekil satırları gruplamadan ÖNCE filtreler. HAVING ise GROUP BY tamamlandıktan SONRA kümelenmiş sepetleri filtreler.',
      whyItMatters:
        'WHERE ve HAVING arasındaki zamanlama farkını anlamak klasik bir SQL mülakat sorusudur ve doğru kohort filtrelemesi için şarttır.',
      clauseBreakdown: [
        { clause: 'WHERE', role: 'Grupları saymadan ÖNCE uygun olmayan durumları eler.', example: "WHERE <durum_sutunu> = '<hedef_durum>'" },
        { clause: 'GROUP BY', role: 'Nitelikli satırları varlık anahtarına göre kümeler.', example: 'GROUP BY <varlik_id>' },
        { clause: 'HAVING', role: 'Yalnızca küme eşik değerini karşılayan grupları tutar.', example: 'HAVING COUNT(*) >= <min_adet>' },
      ],
      commonPitfalls: [
        'COUNT(*) >= 2 koşulunu WHERE içine yazmak, WHERE aşamasında küme değerleri henüz oluşmadığı için hata verir.',
      ],
    },
    hints: [
      'Durumu WHERE içinde filtreleyin, ardından customer_id ile gruplayın.',
      'GROUP BY customer_id sonrasında HAVING COUNT(*) >= 2 kullanın.',
      'Yapı kontrolü: WHERE içinde tamamlanan siparişleri filtreleyin, customer_id ile gruplayın, HAVING COUNT(*) >= 2 ekleyin ve completed_orders DESC, customer_id ASC ile sıralayın.',
    ],
  },
  c07: {
    title: 'CASE WHEN ile SLA İhlali Sınıflandırması',
    tierLabel: 'Kümeleme & Mantık',
    topic: 'CASE WHEN Koşullu Sepetler',
    realWorldContext:
      'Velocity Lojistik operasyonları, sevkiyat memurlarının darboğazları yönetebilmesi için her sevkiyatı On Time, Delayed veya In Transit olarak sınıflandırmak istiyor.',
    prompt:
      "shipment_id, sla_hours, actual_hours ve hesaplanan delivery_status sütununu döndürün: actual_hours IS NULL iken 'In Transit', actual_hours > sla_hours iken 'Delayed', aksi halde 'On Time'. shipment_id ASC ile sıralayın.",
    tutorGuide: {
      conceptSummary:
        'CASE WHEN dalları yukarıdan aşağıya sırayla değerlendirir ve ilk eşleşen koşulun sonucunu döndürür. Karşılaştırmalar söz konusu olduğunda her zaman önce NULL değerleri ele alın.',
      whyItMatters:
        'Koşullu gruplama; huni aşamalarını, risk puanlamasını ve pivot tarzı koşullu sayımları (SUM(CASE WHEN ... THEN 1 ELSE 0 END)) güçlendirir.',
      clauseBreakdown: [
        { clause: 'WHEN ... IS NULL', role: 'Sayısal karşılaştırmalar çalışmadan ÖNCE eksik değerleri yakalar.', example: "WHEN <bos_metrik> IS NULL THEN '<eksik_etiketi>'" },
        { clause: 'WHEN ... > ...', role: 'Gerçekleşen süre hedefi aştığında SLA ihlalini işaretler.', example: "WHEN <gercek_sutun> > <hedef_sutun> THEN '<ihlal_etiketi>'" },
        { clause: 'ELSE', role: 'Kalan uyumlu satırlar için varsayılan sepeti belirler.', example: "ELSE '<varsayilan_etiket>'" },
      ],
      commonPitfalls: [
        'NULL kontrolünü unutmak, NULL > sla_hours ifadesinin UNKNOWN üretip ELSE’e düşmesine (In Transit kayıtlarının yanlışlıkla On Time etiketlenmesine!) yol açar.',
      ],
    },
    hints: [
      'CASE içinde ilk olarak WHEN actual_hours IS NULL kontrolü yapın.',
      "WHEN actual_hours > sla_hours THEN 'Delayed' ve ELSE 'On Time' END AS delivery_status ekleyin.",
      'Yapı kontrolü: CASE WHEN içinde önce IS NULL -> In Transit, sonra > sla_hours -> Delayed, kalanlar için ELSE -> On Time yazıp delivery_status takma adını verin ve shipment_id ASC ile sıralayın.',
    ],
  },
  c08: {
    title: 'COALESCE ile Eksik Sigorta Bilgisi Yönetimi',
    tierLabel: 'Kümeleme & Mantık',
    topic: 'COALESCE & NULL Güvenli Gruplama',
    realWorldContext:
      'Faturalama analitiği ekibi, grafiklerde boş etiketler bırakmak yerine sigortasız hastaları (NULL) açıkça Self-Pay olarak adlandırarak sigorta planına göre hasta sayısı istiyor.',
    prompt:
      "patients tablosundan plan_label (COALESCE(insurance_plan, 'Self-Pay') kullanarak) ve patient_count sütunlarını plan_label’a göre gruplayıp patient_count DESC, plan_label ASC sırasıyla getirin.",
    tutorGuide: {
      conceptSummary:
        'COALESCE(a, b, ...) soldan sağa ilk NULL olmayan argümanı döndürür. NULL sepetlerin panolarda isimsiz görünmesini önler.',
      whyItMatters:
        'Temiz raporlama modelleri, sorgu anında COALESCE ile eksik öznitelikleri standartlaştırır.',
      clauseBreakdown: [
        { clause: 'COALESCE', role: 'Sütun NULL olduğunda yedek bir etiket ikame eder.', example: "COALESCE(<bos_sutun>, '<yedek_etiket>') AS <takma_ad>" },
        { clause: 'GROUP BY', role: 'Aynı COALESCE ifadesini kullanarak tutarlı biçimde gruplar.', example: "GROUP BY COALESCE(<bos_sutun>, '<yedek_etiket>')" },
      ],
      commonPitfalls: [
        'COALESCE ifadesine göre gruplamayı unutmak satırları ayırabilir veya katı SQL lehçelerinde hata verebilir.',
      ],
    },
    hints: [
      "COALESCE(insurance_plan, 'Self-Pay') AS plan_label ifadesini kullanın.",
      'plan_label (veya COALESCE ifadesi) ile gruplayıp patient_count DESC, plan_label ASC olarak sıralayın.',
      'Yapı kontrolü: insurance_plan değerini Self-Pay olarak COALESCE edip plan_label adını verin, patient_count sayın, bu ifadeyle gruplayıp patient_count DESC, plan_label ASC sırasıyla getirin.',
    ],
  },
  c09: {
    title: 'Bölüm Geliri ve Bekleme Süresi Raporu',
    tierLabel: 'Çoklu Tablo Birleştirme',
    topic: 'INNER JOIN & Çoklu Metrik Kümeleme',
    realWorldContext:
      'Klinik yönetimi, tıbbi uzmanlık alanları arasında tamamlanan randevu hacmini, ortalama bekleme süresini ve muayene gelirini karşılaştırmak istiyor.',
    prompt:
      "doctors ve appointments tablolarını doctor_id üzerinde birleştirin ve yalnızca status = 'completed' olan randevuları tutun. specialty, completed_visits, avg_wait_mins (1 ondalığa yuvarlı) ve total_fees (consult_fee toplamı) sütunlarını total_fees DESC sırasıyla döndürün.",
    tutorGuide: {
      conceptSummary:
        'INNER JOIN, birleştirme anahtarının her iki tabloda da eşleştiği satırları eşler. WHERE ve GROUP BY satırları daraltmadan önce JOIN’in satırları nasıl genişlettiğini Yürütme Görselleştiricisinde izleyin.',
      whyItMatters:
        'Normalize veritabanları boyutları (doctors) ve olguları (appointments) ayrı tutar; bunları doğru birleştirmek günlük temel SQL işidir.',
      clauseBreakdown: [
        { clause: 'INNER JOIN', role: 'Her olgu satırını yabancı anahtar aracılığıyla ana boyut satırına bağlar.', example: 'INNER JOIN <olgu_tablosu> <f> ON <d>.<pk> = <f>.<fk>' },
        { clause: 'WHERE', role: 'Ücretleri toplamadan ÖNCE tamamlanmamış ziyaretleri hariç tutar.', example: "WHERE <f>.<durum_sutunu> = '<hedef_durum>'" },
      ],
      commonPitfalls: [
        'WHERE a.status = "completed" koşulunu unutmak, gelmeyenleri ve iptalleri de sayarak geliri şişirir.',
      ],
    },
    hints: [
      "doctors ve appointments birleştirdikten sonra WHERE içinde a.status = 'completed' filtrelemesi yapın.",
      'd.specialty ile gruplayın ve total_fees DESC ile sıralayın.',
      'Yapı kontrolü: doctors ile appointments tablolarını doctor_id üzerinden birleştirin, WHERE ile tamamlanmış ziyaretleri tutun, uzmanlık başına sayım/ortalama/toplam hesaplayıp total_fees DESC ile sıralayın.',
    ],
  },
  c10: {
    title: 'Sessiz Kayıp: Sıfır Kullanımlı Çalışma Alanları',
    tierLabel: 'Çoklu Tablo Birleştirme',
    topic: 'LEFT JOIN Anti-Join Kalıbı',
    realWorldContext:
      'Müşteri Başarısı ekibi, müşteri temsilcilerinin proaktif iletişim kurabilmesi için usage_events tablosunda SIFIR telemetri olayı üretmiş ücretli veya deneme organizasyonlarını işaretlemek istiyor.',
    prompt:
      'usage_events tablosunda hiç eşleşen satırı olmayan organizasyonlar için org_id, org_name ve industry sütunlarını org_id ASC sırasıyla getirin.',
    tutorGuide: {
      conceptSummary:
        'LEFT JOIN sol tablodaki tüm satırları korur ve eşleşmeyen sağ tablo sütunlarını NULL ile doldurur. WHERE right.pk IS NULL kontrolü sıfır alt kayda sahip kayıtları ayırır (anti-join).',
      whyItMatters:
        'Siparişi olmayan müşterileri, giriş yapmayan kullanıcıları veya hiç satılmayan ürünleri bulmak iş analitiğindeki en değerli kalıplardan biridir.',
      clauseBreakdown: [
        { clause: 'LEFT JOIN', role: '0 alt satır eşleşse bile her sol üst satırı korur.', example: 'LEFT JOIN <alt_tablo> <c> ON <p>.<pk> = <c>.<fk>' },
        { clause: 'WHERE <sag_pk> IS NULL', role: 'Birleştirmesi NULL üreten üst satırları ayıran anti-join filtresi.', example: 'WHERE <c>.<alt_pk> IS NULL' },
      ],
      commonPitfalls: [
        'INNER JOIN kullanmak 0 olayı olan organizasyonları anında düşürür ve boş sonuç döndürür!',
      ],
    },
    hints: [
      'LEFT JOIN usage_events u ON o.org_id = u.org_id eşleşmeyen organizasyonları korur.',
      'Herhangi bir kullanım olayı olmayan organizasyonları ayırmak için WHERE u.event_id IS NULL ekleyin.',
      'Yapı kontrolü: organizations tablosunu temel alıp usage_events ile LEFT JOIN yapın, WHERE içinde sağ tablo birincil anahtarını IS NULL test ederek eşleşmeyenleri tutun ve org_id ASC ile sıralayın.',
    ],
  },
  c11: {
    title: 'Ürün Kategorisine Göre 3 Tablolu Brüt Kâr Marjı',
    tierLabel: 'Çoklu Tablo Birleştirme',
    topic: 'Çoklu Birleştirme & Marj Hesaplama',
    realWorldContext:
      'Üst yönetim, yalnızca tamamlanan siparişleri, satılan adetleri ve products tablosundaki birim maliyeti hesaba katarak ürün kategorisi bazında gerçekleşen brüt kârı görmek istiyor.',
    prompt:
      "orders, order_items ve products tablolarını birleştirip yalnızca status = 'completed' olan siparişleri tutun. category, units_sold, gross_revenue ve gross_profit (SUM(quantity * (oi.unit_price - p.unit_cost))) sütunlarını tamamı 2 ondalığa yuvarlı şekilde gross_profit DESC sırasıyla getirin.",
    tutorGuide: {
      conceptSummary:
        'İşlem başlıklarını (orders) → sepet satırlarına (order_items) → ürün boyutlarına (products) bağlamak, işlem durumunu ürün bazlı birim ekonomiye bağlar.',
      whyItMatters:
        'Hem order_items hem de products tablolarında unit_price sütunu bulunur; sütun adlarını tablo takma adlarıyla (oi.unit_price) nitelemek belirsizliği önler ve ödeme anındaki fiyatı korur.',
      clauseBreakdown: [
        { clause: 'JOIN <sepet_satirlari>', role: 'Her üst siparişi tekil ürün satırlarına genişletir.', example: 'JOIN <satir_tablosu> <oi> ON <o>.<id> = <oi>.<fk>' },
        { clause: 'JOIN <boyut_tablosu>', role: 'Kategori ve birim maliyet gibi boyut özniteliklerini getirir.', example: 'JOIN <boyut_tablosu> <p> ON <oi>.<fk> = <p>.<pk>' },
      ],
      commonPitfalls: [
        'Bir kalemin adedi > 1 olduğunda oi.quantity ile çarpmayı unutmak.',
        'oi. veya p. öneki olmadan unit_price yazıldığında belirsiz sütun hatası almak.',
      ],
    },
    hints: [
      'gross_profit değerini ROUND(SUM(oi.quantity * (oi.unit_price - p.unit_cost)), 2) olarak hesaplayın.',
      "WHERE o.status = 'completed' filtreleyin, GROUP BY p.category yapın ve ORDER BY gross_profit DESC ile sıralayın.",
      'Yapı kontrolü: orders -> order_items -> products birleştirin, WHERE ile tamamlanan siparişleri filtreleyin, kategori başına adet, brüt gelir ve yuvarlanmış brüt kârı toplayıp gross_profit DESC ile sıralayın.',
    ],
  },
  c12: {
    title: 'Müşteri Referans İlişkilendirmesi (Self-Join)',
    tierLabel: 'Çoklu Tablo Birleştirme',
    topic: 'Öz-Birleştirme (Self-Join) & Hiyerarşiler',
    realWorldContext:
      'Büyüme ekibi, referansla gelen her müşteriyi onu davet eden müşterinin adıyla eşleştirerek referans programındaki en başarılı elçileri ödüllendirmek istiyor.',
    prompt:
      'customers tablosunda öz-birleştirme (self-join) kullanarak bir referansçısı olan (referred_by IS NOT NULL) tüm müşteriler için customer_name (davet edilen müşteri) ve referrer_name (onu davet eden müşteri) sütunlarını customer_name ASC sırasıyla getirin.',
    tutorGuide: {
      conceptSummary:
        'Öz-birleştirme (self-join), aynı varlık içindeki üst-alt veya referans bağlantılarını gezmek için bir tabloyu iki farklı takma adla (ör. müşteri için c, davet eden için r) kendisine bağlar.',
      whyItMatters:
        'Organizasyon şemaları (çalışan → yönetici), referans grafikleri ve ürün ağaçları öz-birleştirmelere dayanır.',
      clauseBreakdown: [
        { clause: 'FROM <tablo> <alt_ad>', role: 'Alt / davet edilen müşteri satırını temsil eder.', example: 'FROM <tablo_adi> <c>' },
        { clause: 'JOIN <tablo> <ust_ad>', role: 'Kendi kendine referans veren FK ile üst / davet eden satırı arar.', example: 'INNER JOIN <tablo_adi> <r> ON <c>.<fk> = <r>.<pk>' },
      ],
      commonPitfalls: [
        'Birleştirme yönünü ters çevirmek veya ayrı takma adlar kullanmayı unutmak belirsiz sütun adlarına yol açar.',
      ],
    },
    hints: [
      'INNER JOIN customers r ON c.referred_by = r.customer_id ifadesi referred_by IS NULL olan satırları otomatik hariç tutar.',
      'İki full_name sütununa customer_name ve referrer_name takma adlarını verin.',
      'Yapı kontrolü: customers c ve customers r takma adlarıyla c.referred_by = r.customer_id üzerinden öz-birleştirme yapın, customer_name ve referrer_name olarak adlandırıp customer_name ASC ile sıralayın.',
    ],
  },
};
