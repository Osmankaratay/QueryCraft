import type { ChallengeTrFields } from './challengesTrPart1';

export const CHALLENGES_TR_PART2: Record<string, ChallengeTrFields> = {
  c13: {
    title: 'Merkez Ortalamasını Aşan Ağır Sevkiyatlar',
    tierLabel: 'Alt Sorgular & CTE’ler',
    topic: 'Skaler Alt Sorgular',
    realWorldContext:
      'Depo mühendisleri, vinç kapasitesini değerlendirmek için genel ağ ortalamasının üzerinde kargo ağırlığına sahip sevkiyatları incelemek istiyor.',
    prompt:
      'weight_kg değeri tüm sevkiyatların genel weight_kg ortalamasından kesinlikle büyük olan sevkiyatlar için shipment_id, weight_kg ve shipped_date sütunlarını weight_kg DESC sırasıyla getirin.',
    tutorGuide: {
      conceptSummary:
        'WHERE kümeleme değerleri oluşmadan ÖNCE çalıştığı için WHERE weight_kg > AVG(weight_kg) yazamazsınız. SELECT AVG(weight_kg) ifadesini parantez içine almak önce tek bir skaler değer hesaplar.',
      whyItMatters:
        'Tekil işlemleri küresel ortalamalar veya medyanlarla kıyaslamak anomali tespitinin temel taşlarından biridir.',
      clauseBreakdown: [
        { clause: '(SELECT AVG(...))', role: 'Tek bir skaler kıyaslama değeri üretmek için önce bağımsız çalışır.', example: '(SELECT AVG(<metrik_sutunu>) FROM <tablo_adi>)' },
        { clause: 'WHERE <sutun> > (...)', role: 'Her satırı hesaplanan bu kıyaslama değeriyle karşılaştırır.', example: 'WHERE <metrik_sutunu> > (SELECT AVG(<metrik_sutunu>) FROM <tablo_adi>)' },
      ],
      commonPitfalls: [
        'Doğrudan WHERE weight_kg > AVG(weight_kg) yazmak küme fonksiyonunun yanlış kullanımı hatasına yol açar.',
      ],
    },
    hints: [
      'WHERE koşulunda > işaretinin sağına (SELECT AVG(weight_kg) FROM shipments) yerleştirin.',
      'Çıktıyı ORDER BY weight_kg DESC ile sıralayın.',
      'Yapı kontrolü: shipments tablosundan 3 istenen sütunu seçin, WHERE içinde weight_kg değerini parantezli skaler AVG(weight_kg) alt sorgusundan büyük olarak filtreleyin ve weight_kg DESC ile sıralayın.',
    ],
  },
  c14: {
    title: 'Deploy Pipeline Kullanan Aktif Kurumsal Alanlar',
    tierLabel: 'Alt Sorgular & CTE’ler',
    topic: 'EXISTS Semi-Join',
    realWorldContext:
      'Ürün pazarlama ekibi vaka çalışması adayları arıyor: aktif (iptal edilmemiş) aboneliğe sahip ve usage_events içinde en az bir deploy_pipeline olayı tetiklemiş organizasyonlar.',
    prompt:
      "usage_events tablosunda en az bir 'deploy_pipeline' olayına sahip aktif abonelikler (churned_at IS NULL) için org_id, org_name ve plan_tier sütunlarını org_id ASC sırasıyla getirin.",
    tutorGuide: {
      conceptSummary:
        'EXISTS, ilişkili alt sorguda ilk eşleşen satırı bulduğu anda taramayı durdurur—ve usage_events ile doğrudan JOIN yapmanın aksine üst organizasyon satırlarını asla çoğaltmaz!',
      whyItMatters:
        'Yalnızca varlık kontrolü yapmak için 1’e-çok bir olay tablosunu birleştirmek yanlışlıkla satır çoğalmasına ve şişmiş toplamlara neden olur; EXISTS bu fan-out hatasını temizce önler.',
      clauseBreakdown: [
        { clause: 'EXISTS (SELECT 1 ...)', role: 'En az bir eşleşen alt olay varsa kısa devre yaparak TRUE döndürür.', example: "EXISTS (SELECT 1 FROM <olaylar> <e> WHERE <e>.<fk> = <p>.<pk> AND <e>.<tip> = '<deger>')" },
        { clause: 'IS NULL kontrolü', role: 'Yalnızca aktif (iptal edilmemiş) sözleşmelerin değerlendirilmesini sağlar.', example: 'WHERE <abone_adi>.<bitis_sutunu> IS NULL' },
      ],
      commonPitfalls: [
        'DISTINCT veya EXISTS olmadan usage_events birleştirmek, birden çok deploy_pipeline olayına sahip Vanguard Pay ve Forge Systems kayıtlarını tekrarlı getirir!',
      ],
    },
    hints: [
      "Alt sorguyu WHERE u.org_id = o.org_id AND u.event_name = 'deploy_pipeline' ile ilişkilendirin.",
      'Dış WHERE içinde s.churned_at IS NULL filtresini de eklediğinizden emin olun.',
      'Yapı kontrolü: aktif abonelikler (churned_at IS NULL) için organizations ve subscriptions birleştirin, WHERE içine org_id ve deploy_pipeline eşleyen AND EXISTS bloğu ekleyip org_id ASC ile sıralayın.',
    ],
  },
  c15: {
    title: 'CTE ile Çok Adımlı Müşteri Yaşam Boyu Değeri',
    tierLabel: 'Alt Sorgular & CTE’ler',
    topic: 'Ortak Tablo İfadeleri (WITH)',
    realWorldContext:
      'Gelir Operasyonları ekibi, yaşam boyu tamamlanmış harcaması aktif alıcı başına ortalama tamamlanmış harcamanın üzerinde olan üst düzey müşterileri ayırmak istiyor.',
    prompt:
      "Tamamlanmış siparişlerden customer_id ve total_spend hesaplayan customer_spend adlı bir WITH CTE kullanarak, total_spend değeri customer_spend içindeki ortalama total_spend değerinden büyük olan müşteriler için full_name, segment ve total_spend sütunlarını total_spend DESC sırasıyla getirin.",
    tutorGuide: {
      conceptSummary:
        'Ortak Tablo İfadesi (WITH cte_adi AS (...)), karmaşık çok aşamalı mantığı okunabilir ve yeniden kullanılabilir adlandırılmış yapı taşlarına böler—toplamların ortalamasını temizce hesaplamanızı sağlar.',
      whyItMatters:
        'Üretim analitik kod tabanları (dbt, Snowflake, BigQuery, Postgres) sürdürülebilirlik ve kod incelemesi için büyük ölçüde CTE hatlarına dayanır.',
      clauseBreakdown: [
        { clause: 'WITH <cte_adi> AS', role: 'Varlık başına harcamayı bir kez kümeleyip yeniden kullanılabilir sanal tabloya alır.', example: 'WITH <cte_adi> AS (SELECT <id>, ROUND(SUM(<tutar>), 2) AS <takma_ad> ...)' },
        { clause: 'AVG(<takma_ad>)', role: 'Önceden kümelenmiş müşteri toplamlarının ortalamasını WHERE içinde temizce alır.', example: 'WHERE <c>.<takma_ad> > (SELECT AVG(<takma_ad>) FROM <cte_adi>)' },
      ],
      commonPitfalls: [
        'CTE içinde WHERE status = "completed" koşulunu unutmak hem bireysel toplamları hem de kohort ortalamasını bozar.',
      ],
    },
    hints: [
      'customer_spend CTE’sine iki kez başvurabilirsiniz: biri FROM/JOIN içinde, diğeri AVG(total_spend) skaler alt sorgusunda.',
      'WHERE cs.total_spend > (SELECT AVG(total_spend) FROM customer_spend) ORDER BY cs.total_spend DESC ekleyin.',
      'Yapı kontrolü: customer_spend CTE’sinde tamamlanan siparişleri müşteri başına toplayın, dış sorguda customers ile birleştirip total_spend değerini aynı CTE üzerindeki ortalama skaler alt sorguyla kıyaslayın ve azalan sıralayın.',
    ],
  },
  c16: {
    title: 'Birleşik Operasyonel İstisna Akışı (UNION ALL)',
    tierLabel: 'Alt Sorgular & CTE’ler',
    topic: 'UNION ALL & Küme İşlemleri',
    realWorldContext:
      'Hastane yöneticileri, takip için hem kaçırılan randevuları (no_show) hem de sigortasız hasta kayıtlarını birleştiren tek bir kronolojik denetim akışı istiyor.',
    prompt:
      "UNION ALL kullanarak şunları birleştirin: (1) status = 'no_show' olan randevulardan record_type = 'Missed Visit', ref_id = appt_id ve detail = visit_date; (2) insurance_plan IS NULL olan hastalardan record_type = 'Self-Pay Patient', ref_id = patient_id ve detail = full_name. Birleşik sonucu record_type ASC, ref_id ASC sırasıyla getirin.",
    tutorGuide: {
      conceptSummary:
        'UNION ALL, UNION’un maliyetli tekilleştirme sıralamasına girmeden iki sonuç kümesini dikey olarak üst üste ekler. İki SELECT ifadesi sütun sayısı ve uyumlu tipler açısından hizalanmalıdır.',
      whyItMatters:
        'Birleşik etkinlik akışları oluşturmak, defter borç/alacaklarını mutabık kılmak ve bölümlenmiş logları birleştirmek UNION ALL kullanır.',
      clauseBreakdown: [
        { clause: 'UNION ALL', role: 'Aynı yapıdaki iki SELECT dalını dikey olarak birleştirir.', example: "SELECT '<etiket_1>' AS <tip_sutunu>, <id_sutunu>, <detay_sutunu> ... UNION ALL SELECT '<etiket_2>', ..." },
        { clause: 'ORDER BY', role: 'Birleşik kümeyi sıralamak için en sonda yalnızca bir kez yazılır.', example: 'ORDER BY <sutun_1> ASC, <sutun_2> ASC' },
      ],
      commonPitfalls: [
        'UNION ALL öncesindeki ilk SELECT içine ORDER BY yazmak SQL sözdizimi hatası verir.',
      ],
    },
    hints: [
      'Her iki SELECT’in de tam olarak 3 sütun döndürdüğünden emin olun: record_type, ref_id, detail.',
      'ORDER BY record_type ASC, ref_id ASC ifadesini yalnızca ikinci SELECT’ten sonra yazın.',
      'Yapı kontrolü: 1. dalda no_show randevularını filtreleyin, UNION ALL ile 2. dalda NULL sigortalı hastaları aynı 3 sütun takma adıyla birleştirin ve en sona tek ORDER BY koyun.',
    ],
  },
  c17: {
    title: 'Kategori Başına En Çok Satan Ürün (Pencere Sıralaması)',
    tierLabel: 'Pencere & Optimizasyon',
    topic: 'DENSE_RANK() OVER (PARTITION BY ...)',
    realWorldContext:
      'Kategori Yöneticileri, ürün detaylarını kaybetmeden tamamlanmış siparişlerde her ürün kategorisi içinde en yüksek gelir getiren 1 numaralı ürünü belirlemek istiyor.',
    prompt:
      "DENSE_RANK() OVER (PARTITION BY p.category ORDER BY SUM(oi.quantity * oi.unit_price) DESC) içeren bir CTE kullanarak tamamlanmış siparişler için her kategorideki #1 ürünü bulun. category, product_name ve product_revenue (2 ondalığa yuvarlı) sütunlarını product_revenue DESC sırasıyla getirin.",
    tutorGuide: {
      conceptSummary:
        'Pencere fonksiyonları, GROUP BY gibi satırları çökertmeden bir satır çerçevesi üzerinde sıralama, kümülatif toplam veya gecikme hesaplar. Pencere fonksiyonunu bir CTE içine almak dışarıda rnk = 1 ile filtreleme yapmanızı sağlar.',
      whyItMatters:
        'Grup-başına-İlk-N kalıbı, Kıdemli Veri Mühendisi SQL mülakatlarında en sık test edilen desendir.',
      clauseBreakdown: [
        { clause: 'PARTITION BY <grup>', role: 'Sıralama sayacını her grup için bağımsız olarak yeniden başlatır.', example: 'OVER (PARTITION BY <grup_sutunu> ORDER BY <metrik_ifadesi> DESC)' },
        { clause: 'CTE + Dış WHERE', role: 'WITH bloğunda sırayı hesaplar, ardından dışarıda rnk = 1 filtrelemesi yapar.', example: 'WITH <sirali_cte> AS (...) SELECT ... FROM <sirali_cte> WHERE <rnk_sutunu> = 1' },
      ],
      commonPitfalls: [
        'Aynı SELECT içinde WHERE DENSE_RANK() OVER (...) = 1 yazmaya çalışmak hata verir; çünkü WHERE pencere fonksiyonlarından önce çalışır!',
      ],
    },
    hints: [
      'Pencere fonksiyonları doğrudan WHERE içinde filtrelenemez; önce bir WITH CTE içine alın.',
      'ranked_products CTE’sinden category, product_name ve product_revenue sütunlarını seçen dış sorguda rnk = 1 filtreleyin ve product_revenue DESC ile sıralayın.',
      'Yapı kontrolü: ranked_products CTE’si içinde tamamlanan sipariş kalemlerini kategori ve ürüne göre gruplayın, DENSE_RANK() ile kategori içinde gelir azalan sıralayın, ardından dışarıda rnk = 1 tutun.',
    ],
  },
  c18: {
    title: 'LAG() ile Aydan Aya Gelir Büyümesi',
    tierLabel: 'Pencere & Optimizasyon',
    topic: 'LAG() Zaman Serisi Karşılaştırması',
    realWorldContext:
      'CFO, her ayı bir önceki ayın geliri ve dolar cinsinden değişimle birlikte gösteren aylık tamamlanmış gelir trendini görmek istiyor.',
    prompt:
      "Tamamlanmış siparişleri aya göre kümeleyin (SUBSTR(order_date, 1, 7) AS month). month, monthly_revenue, prev_month_revenue (LAG kullanarak) ve mom_delta (monthly_revenue - prev_month_revenue) sütunlarını month ASC sırasıyla döndürün.",
    tutorGuide: {
      conceptSummary:
        'LAG(ifade, 1), takvim kaymaları üzerinde zahmetli bir öz-birleştirme yapmadan sıralı pencere çerçevesinde 1 satır geriye bakar.',
      whyItMatters:
        'Aydan aya (MoM) büyüme, oturumdan oturuma değişim ve kayıp aralığı tespiti LAG() ve LEAD() fonksiyonlarına dayanır.',
      clauseBreakdown: [
        { clause: 'SUBSTR(<tarih_sutunu>, 1, 7)', role: 'ISO tarih metinlerinden YYYY-AA ay sepetlerini çıkarır.', example: 'SUBSTR(<tarih_sutunu>, 1, 7) AS <ay_takma_adi>' },
        { clause: 'LAG(...) OVER (ORDER BY ...)', role: 'Önceki dönem metriğini getirir (ilk dönem için NULL döndürür).', example: '<guncel_metrik> - LAG(<guncel_metrik>) OVER (ORDER BY <donem_sutunu>)' },
      ],
      commonPitfalls: [
        'OVER() içinde ORDER BY belirtmemek gecikme satır sırasını belirsiz bırakır.',
      ],
    },
    hints: [
      'Önce tamamlanmış siparişleri SUBSTR(order_date, 1, 7) ile gruplayan bir monthly CTE oluşturun.',
      'mom_delta için monthly_revenue değerinden LAG(monthly_revenue) OVER (ORDER BY month) çıkarın.',
      'Yapı kontrolü: monthly CTE’si içinde tamamlanan monthly_revenue toplamını hesaplayın, dış SELECT’te month, monthly_revenue, LAG(monthly_revenue) ve yuvarlanmış farkı month ASC sırasıyla döndürün.',
    ],
  },
  c19: {
    title: 'Kümülatif Aktif MRR Büyüme Eğrisi',
    tierLabel: 'Pencere & Optimizasyon',
    topic: 'Hareketli Toplamlar & Pencere Çerçeveleri',
    realWorldContext:
      'Apex Cloud SaaS yatırımcıları, her aktif sözleşme başladıkça aktif (iptal edilmemiş) Aylık Tekrarlayan Gelirin (MRR) kümülatif birikimini incelemek istiyor.',
    prompt:
      'Aktif abonelikler (churned_at IS NULL) için sub_id, started_at, mrr_usd ve SUM(mrr_usd) OVER (ORDER BY started_at ASC, sub_id ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) ile hesaplanan running_mrr sütunlarını started_at ASC, sub_id ASC sırasıyla getirin.',
    tutorGuide: {
      conceptSummary:
        'ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW belirtmek, iki satır aynı zaman damgasını paylaşsa bile (varsayılan RANGE çerçevesinin aksine) deterministik satır satır birikim sağlar.',
      whyItMatters:
        'Finansal defterler, envanter hareketli bakiyeleri ve kümülatif tutundurma eğrileri kesin pencere çerçeve sınırları gerektirir.',
      clauseBreakdown: [
        { clause: 'Açık ROWS Çerçevesi', role: 'Eşit değer çakışması olmadan kesinlikle 1. satırdan geçerli satıra kadar biriktirir.', example: 'SUM(<deger>) OVER (ORDER BY <tarih> ASC, <id> ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)' },
        { clause: 'IS NULL Filtresi', role: 'Kümülatif toplamı hesaplamadan ÖNCE sonlanmış/iptal edilmiş satırları hariç tutar.', example: 'WHERE <bitis_tarihi_sutunu> IS NULL' },
      ],
      commonPitfalls: [
        'ORDER BY içinde eşitlik bozucu olarak sub_id eklememek deterministik olmayan eşitlik sıralamasına yol açabilir.',
      ],
    },
    hints: [
      'İptal edilmiş sözleşmelerin hareketli MRR eğrisine girmemesi için WHERE churned_at IS NULL filtreleyin.',
      'Hem pencere OVER() hem de dış sorguyu started_at ASC, sub_id ASC olarak sıralayın.',
      'Yapı kontrolü: churned_at IS NULL aktif satırlarını filtreleyin, started_at ASC, sub_id ASC sıralı ve açık ROWS çerçeveli SUM(mrr_usd) OVER ile running_mrr hesaplayıp dış ORDER BY ile eşleyin.',
    ],
  },
  c20: {
    title: 'İndeks Optimizasyon Labı: Tam Taramaları Yok Etme',
    tierLabel: 'Pencere & Optimizasyon',
    topic: 'CREATE INDEX & EXPLAIN QUERY PLAN',
    realWorldContext:
      'Siparişler hızla büyüyor ve status ile order_date üzerinde filtreleme yapan aramalar tam tablo taramasına (SCAN orders) yol açıyor. Bileşik bir indeks oluşturun ve hedef analitik sorguyu çalıştırın!',
    prompt:
      "Önce orders(status, order_date) üzerinde idx_orders_status_date adlı bileşik indeksi oluşturun, ardından SELECT order_id, customer_id, total_amount FROM orders WHERE status = 'completed' AND order_date >= '2025-08-01' ORDER BY order_date ASC sorgusunu çalıştırın. SCAN’ın SEARCH USING INDEX’e dönüşmesini izlemek için Yürütme Görselleştirici sekmesine bakın!",
    tutorGuide: {
      conceptSummary:
        'B-Tree bileşik indeksleri Önce-Eşitlik, Sonra-Aralık (Equality-First, Range-Second) kuralını izler: (= ile test edilen) status sütununu (>= ile test edilen) order_date’ten önce koymak, SQLite’ın doğrudan tamamlanmış siparişlere atlayıp geçici sıralama yapmadan tarih sırasıyla taramasını sağlar!',
      whyItMatters:
        'EXPLAIN QUERY PLAN okumayı bilmek ve bileşik indeks tasarlamak, 12 saniyelik üretim zaman aşımlarını milisaniyenin altındaki aramalara dönüştürür.',
      clauseBreakdown: [
        { clause: 'CREATE INDEX', role: 'Önce-Eşitlik, Sonra-Aralık düzeninde sıralı bir B-Tree kurar.', example: 'CREATE INDEX IF NOT EXISTS <indeks_adi> ON <tablo>(<esitlik_sutunu>, <aralik_sutunu>)' },
        { clause: 'Yürütme Planı (D3)', role: 'SCAN’ın SEARCH USING INDEX’e dönüştüğünü doğrulamak için sorguyu çalıştırıp Yürütme Planı sekmesini kontrol edin.', example: 'WHERE <esitlik_sutunu> = ? AND <aralik_sutunu> >= ?' },
      ],
      commonPitfalls: [
        'Aralık sütununu (order_date) eşitlik sütunundan (status) önce koymak, indeksin her iki filtreyi birlikte verimli sıralamasını engeller.',
      ],
    },
    hints: [
      'SELECT ifadenizden önce CREATE INDEX IF NOT EXISTS idx_orders_status_date ON orders(status, order_date); kullanın.',
      'Çalıştırdıktan sonra SQLite’ın SCAN orders yerine SEARCH orders USING INDEX kullandığını doğrulamak için Yürütme Görselleştirici sekmesini açın.',
      'Yapı kontrolü: önce (status, order_date) üzerinde Önce-Eşitlik kuralıyla idx_orders_status_date indeksini oluşturun, ardından completed ve 2025-08-01 sonrası siparişleri order_date ASC sırasıyla sorgulayın.',
    ],
  },
  c21: {
    title: 'Banka Hesabına Göre Gerçekleşen Net Nakit Akışı',
    tierLabel: 'Kümeleme & Mantık',
    topic: 'İşaretli Defter Kümelemesi',
    realWorldContext:
      'FinTech Hazine Operasyonları, reddedilen ve bekleyen kart provizyonlarını hariç tutarak her aktif hesap sahibi için gün sonu gerçekleşmiş nakit bakiye özeti istiyor.',
    prompt:
      "accounts ve transactions tablolarını account_id üzerinde birleştirin ve yalnızca t.status = 'settled' olan satırları tutun. holder_name, settled_tx_count ve net_balance (2 ondalığa yuvarlı) sütunlarını net_balance DESC sırasıyla getirin.",
    tutorGuide: {
      conceptSummary:
        'Çift kayıtlı işlem tablolarında alacaklar pozitif, borçlar negatif saklanır; böylece önce bekleyen ve reddedilen satırlar filtrelenirse SUM(amount_usd) doğrudan net bakiyeyi verir.',
      whyItMatters:
        'Finansal defter mutabakatı, işaretli tutarları toplamadan önce katı durum filtrelemesi gerektirir.',
      clauseBreakdown: [
        { clause: 'Gerçekleşen Durum Filtresi', role: 'Toplamadan önce bekleyen provizyonları ve reddedilen denemeleri eler.', example: "WHERE <t>.<durum_sutunu> = '<hedef_durum>'" },
        { clause: 'SUM(<isaretli_tutar>)', role: 'Hesap anahtarı başına alacakları ve borçları temizce netleştirir.', example: 'ROUND(SUM(<t>.<tutar_sutunu>), 2) AS <bakiye_adi>' },
      ],
      commonPitfalls: [
        'WHERE t.status = "settled" yazmayı unutmak, reddedilen veya kesinleşmemiş işlemleri bakiyeden düşer.',
      ],
    },
    hints: [
      "Gruplamadan önce WHERE içinde t.status = 'settled' filtrelemesi yapın.",
      'a.account_id, a.holder_name ile gruplayın ve net_balance DESC ile sıralayın.',
      'Yapı kontrolü: accounts ve transactions tablolarını account_id üzerinde birleştirin, WHERE içinde settled satırları tutun, hesap/sahip başına sayım ve yuvarlanmış net toplam hesaplayıp net_balance DESC ile sıralayın.',
    ],
  },
  c22: {
    title: 'Üretici Dinleyici Tutundurma ve Atlama Denetimi',
    tierLabel: 'Çoklu Tablo Birleştirme',
    topic: 'Çoklu Tablo Birleştirme & Atlama Oranları',
    realWorldContext:
      'StreamPulse Editoryal ekibi, tüm oynatma olayları boyunca güçlü dinleyici etkileşimini koruyan kataloğa sahip üreticileri belirlemek istiyor.',
    prompt:
      'creators, tracks ve streams tablolarını birleştirin. creator_name, primary_genre, total_streams ve skip_rate_pct (skipped = 1 olan yayınların yüzdesi, 1 ondalığa yuvarlı) sütunlarını skip_rate_pct ASC, total_streams DESC sırasıyla getirin.',
    tutorGuide: {
      conceptSummary:
        'creators → tracks → streams birleştirmesi oynatma telemetrisini üretici düzeyine toplar. 100.0 ile çarpmak SQLite’ta tam sayı bölmesi kesilmesini önler.',
      whyItMatters:
        'Medya analitiği, hiyerarşik içerik kataloglarındaki tamamlama ve atlama oranlarına dayanır.',
      clauseBreakdown: [
        { clause: '100.0 * SUM(...)', role: 'Yüzde oranlarını hesaplarken kayan noktalı bölmeyi zorunlu kılar.', example: 'ROUND(100.0 * SUM(<bayrak_sutunu>) / COUNT(<id_sutunu>), 1)' },
        { clause: 'GROUP BY <uretici_sutunlari>', role: 'Parça düzeyindeki yayınları her üreticiye temizce yuvarlar.', example: 'GROUP BY <id_sutunu>, <ad_sutunu>, <tur_sutunu>' },
      ],
      commonPitfalls: [
        '100 * SUM(...) / COUNT(...) yazmak SQLite’ta tam sayı bölmesi yapar (33.3 yerine 0 verir)!',
      ],
    },
    hints: [
      'c.creator_id, c.creator_name, c.primary_genre ile gruplayın.',
      'skip_rate_pct ASC, total_streams DESC ile sıralayın.',
      'Yapı kontrolü: creators -> tracks -> streams birleştirin, üretici kimliği ve türe göre gruplayın, 100.0 * SUM(skipped) / COUNT(*) oranını 1 ondalığa yuvarlayın ve skip_rate_pct ASC, total_streams DESC ile sıralayın.',
    ],
  },
  c23: {
    title: 'Açık Yüksek Riskli Dolandırıcılık Kuyruğu İncelemesi',
    tierLabel: 'Alt Sorgular & CTE’ler',
    topic: 'Çoklu Tablo Zenginleştirme & NULL Filtreleme',
    realWorldContext:
      'Güven ve Emniyet analistleri, hesap sahibi ve üye işyeri detaylarıyla zenginleştirilmiş, risk_score >= 80 olan öncelikli bir dolandırıcılık uyarı kuyruğu istiyor.',
    prompt:
      'fraud_alerts, transactions, accounts ve merchants (merchants için LEFT JOIN kullanarak) arasında bir WITH CTE veya çoklu tablo birleştirmesi kullanarak risk_score >= 80 olan uyarılar için alert_id, holder_name, merchant_name (veya NULL), abs_amount (ABS(t.amount_usd)), risk_score ve resolution sütunlarını risk_score DESC sırasıyla getirin.',
    tutorGuide: {
      conceptSummary:
        'Bir WITH CTE içinde erken filtreleme yapmak, boyut tablolarını (accounts, merchants) birleştirmeden önce sürücü satır sayısını küçültür. İsteğe bağlı yabancı anahtarlar (merchant_id NULL olabilir) için LEFT JOIN kullanmak hiçbir uyarının sessizce düşmemesini garanti eder.',
      whyItMatters:
        'Boş olabilir yabancı anahtarlarda savunmacı LEFT JOIN kullanımı, uyumluluk ve dolandırıcılık raporlamasında sessiz veri kaybını önler.',
      clauseBreakdown: [
        { clause: 'WITH <cte_adi> AS', role: 'Boyutları birleştirmeden önce satırları küçültmek için yüksek riskli uyarıları ilk aşamada filtreler.', example: 'WITH <cte_adi> AS (SELECT ... FROM <uyarilar> WHERE <puan> >= <esik>)' },
        { clause: 'LEFT JOIN <istege_bagli_boyut>', role: 'Transferleri düşürmeden boş olabilir yabancı anahtarları güvenle zenginleştirir.', example: 'LEFT JOIN <boyut_tablosu> <d> ON <olgu>.<bos_fk> = <d>.<pk>' },
      ],
      commonPitfalls: [
        'INNER JOIN merchants kullanmak, merchant_id IS NULL olan doğrudan ACH transferlerini sessizce düşürür.',
      ],
    },
    hints: [
      'LEFT JOIN merchants m ON t.merchant_id = m.merchant_id ekleyerek CTE hattını tamamlayın.',
      'Zenginleştirilmiş kuyruğu ORDER BY hr.risk_score DESC ile sıralayın.',
      'Yapı kontrolü: CTE içinde risk_score >= 80 satırlarını ayırın, transactions ve accounts tablolarını INNER JOIN, boş olabilir merchants tablosunu LEFT JOIN ile ekleyin ve risk_score DESC ile sıralayın.',
    ],
  },
  c24: {
    title: 'Hareketli Hesap Defteri Bakiyesi (Bölümlenmiş Pencere)',
    tierLabel: 'Pencere & Optimizasyon',
    topic: 'SUM() OVER (PARTITION BY ... ORDER BY ...)',
    realWorldContext:
      'Banka ekstresi dışa aktarımları, her hesap sahibi için gerçekleşmiş her işlemin ardından kronolojik bir hareketli bakiye gerektirir.',
    prompt:
      "Gerçekleşmiş işlemler (status = 'settled') için account_id, tx_id, tx_date, amount_usd ve SUM(amount_usd) OVER (PARTITION BY account_id ORDER BY tx_date ASC, tx_id ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) ile hesaplanan running_balance sütunlarını account_id ASC, tx_date ASC, tx_id ASC sırasıyla getirin.",
    tutorGuide: {
      conceptSummary:
        'PARTITION BY account_id ile ORDER BY tx_date, tx_id birleşimi her müşteri hesabı içinde izole bir hareketli toplam oluşturur—1. hesaptan 2. hesaba geçerken temizce sıfırlanır.',
      whyItMatters:
        'Banka ekstreleri, cüzdan bakiyeleri ve envanter stok defterlerinin tamamı bölümlenmiş hareketli pencere toplamlarına dayanır.',
      clauseBreakdown: [
        { clause: 'PARTITION BY <varlik_id>', role: 'Hareketli bakiyeyi her hesap için bağımsız olarak sıfırlar.', example: 'OVER (PARTITION BY <grup_id> ORDER BY <tarih> ASC, <esitlik_id> ASC ...)' },
        { clause: 'ROWS BETWEEN ...', role: 'Geçerli işleme kadar kesinlikle satır satır biriktirir.', example: 'ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW' },
      ],
      commonPitfalls: [
        'PARTITION BY account_id yazmayı unutmak farklı müşterilerin bakiyelerini birbirine karıştırır!',
      ],
    },
    hints: [
      "Reddedilen veya bekleyen satırların bakiyeleri etkilememesi için WHERE status = 'settled' filtreleyin.",
      'Dış satırları account_id ASC, tx_date ASC, tx_id ASC ile sıralayın.',
      'Yapı kontrolü: WHERE ile yalnızca settled işlemleri tutun, account_id ile bölümlenip tx_date ASC, tx_id ASC ile sıralanan ROWS çerçeveli yuvarlanmış SUM(amount_usd) OVER hesaplayın ve dış sıralamayı eşleyin.',
    ],
  },
  c25: {
    title: 'Doğrulanmış Beş Yıldızlı Ürün İncelemeleri Denetimi',
    tierLabel: 'Temeller',
    topic: 'Çoklu Koşul Filtreleme',
    realWorldContext:
      'Northwind Ürün Yönetimi ekibi, mağaza ürün sayfalarında doğrulanmış alıcılar tarafından yazılan güncel 5 yıldızlı incelemeleri öne çıkarmak istiyor.',
    prompt:
      'product_reviews tablosundan rating = 5 AND verified_purchase = 1 koşulunu sağlayan kayıtlar için review_id, product_id, customer_id ve review_date sütunlarını review_date DESC, review_id ASC sırasıyla ilk 25 satır olarak getirin.',
    tutorGuide: {
      conceptSummary:
        'Kesin eşitlik koşullarını deterministik eşitlik bozucu sıralamayla birleştirmek vitrin akışlarının her zaman tutarlı olmasını sağlar.',
      whyItMatters:
        'Doğrulanmamış incelemeler müşteri güven puanlarını düşürür ve ürün vitrinlerini bozar.',
      clauseBreakdown: [
        { clause: 'WHERE ... AND ...', role: 'Doğrulanmış 5 yıldızlı incelemelerle sınırlar.', example: 'WHERE rating = 5 AND verified_purchase = 1' },
        { clause: 'ORDER BY ... LIMIT 25', role: 'Deterministik sayfalama garantiler.', example: 'ORDER BY review_date DESC, review_id ASC LIMIT 25' },
      ],
      commonPitfalls: [
        'Eşitlik bozucu olarak review_id ASC eklememek aynı tarihteki satırlarda kararsız sıralamaya yol açar.',
      ],
    },
    hints: [
      'WHERE içinde hem rating = 5 hem verified_purchase = 1 filtreleyin.',
      'review_date DESC, review_id ASC sırasıyla LIMIT 25 uygulayın.',
    ],
  },
  c26: {
    title: 'İade Nedenine Göre Onaylanmış İade Riski',
    tierLabel: 'Çoklu Tablo Birleştirme',
    topic: 'Kümelenmiş Finansal Denetimler',
    realWorldContext:
      'Teslimat Kalite Operasyonları ekibi, taşıyıcı ve paketleme iyileştirmelerine öncelik vermek için üst siparişlere bağlı onaylanmış iadelerin dağılımını görmek istiyor.',
    prompt:
      "order_refunds ve orders tablolarını yalnızca r.refund_status = 'approved' için order_id üzerinde birleştirin. r.reason ile gruplayarak reason, refund_count ve total_refunded (ROUND(SUM(r.refund_amount), 2)) sütunlarını total_refunded DESC sırasıyla getirin.",
    tutorGuide: {
      conceptSummary:
        'Gruplamadan önce onaylanmış iadeleri filtrelemek, kusur veya lojistik kategorisi başına gerçekleşmiş finansal kaybı izole eder.',
      whyItMatters:
        'Bekleyen veya reddedilen iade taleplerini ayırmak gerçekleşmiş iade kaybı metriklerinin şişmesini önler.',
      clauseBreakdown: [
        { clause: "WHERE r.refund_status = 'approved'", role: 'Bekleyen ve reddedilen vakaları hariç tutar.', example: "WHERE r.refund_status = 'approved'" },
        { clause: 'GROUP BY r.reason', role: 'Kök nedene göre adet ve USD kaybını kümelendirir.', example: 'GROUP BY r.reason' },
      ],
      commonPitfalls: [
        'Tüm refund_status değerlerini toplamak gerçekleşmiş iade tutarını gereksiz yükseltir.',
      ],
    },
    hints: [
      "GROUP BY r.reason öncesinde WHERE r.refund_status = 'approved' filtresi ekleyin.",
      'total_refunded DESC olarak sıralayın.',
    ],
  },
  c27: {
    title: 'Sonuç Bayrağına Göre Tanı Laboratuvarı Süresi',
    tierLabel: 'Kümeleme & Mantık',
    topic: 'Gruplanmış Ortalamalar & NULL Hariç Tutma',
    realWorldContext:
      'Klinik Laboratuvar Yöneticileri, henüz sonuçlanmamış bekleyen testleri dışlayarak normal, anormal ve kritik tanı panellerindeki işlem hızını izliyor.',
    prompt:
      "lab_orders tablosundan result_flag = 'pending' (veya turnaround_hours IS NULL) satırlarını hariç tutun. result_flag ile gruplayarak result_flag, panel_count ve avg_turnaround_hours (ROUND(AVG(turnaround_hours), 1)) sütunlarını avg_turnaround_hours ASC sırasıyla getirin.",
    tutorGuide: {
      conceptSummary:
        'Gruplamadan önce bekleyen satırları filtrelemek, raporlanan her SLA grubunun tamamlanmış laboratuvar sonuçlarını yansıtmasını sağlar.',
      whyItMatters:
        'Kritik troponin ve acil paneller, rutin kan testlerine göre daha sıkı sonuç SLA hedeflerine sahip olmalıdır.',
      clauseBreakdown: [
        { clause: 'IS NOT NULL', role: 'Tamamlanmamış bekleyen testleri ortalama hesabından çıkarır.', example: 'WHERE turnaround_hours IS NOT NULL' },
        { clause: 'ROUND(AVG(...), 1)', role: 'Bayrak başına temiz ortalama SLA saati üretir.', example: 'ROUND(AVG(turnaround_hours), 1) AS avg_turnaround_hours' },
      ],
      commonPitfalls: [
        'Bekleyen testleri GROUP BY içinde bırakmak NULL avg_turnaround_hours satırı üretir.',
      ],
    },
    hints: [
      "WHERE içinde turnaround_hours IS NOT NULL AND result_flag <> 'pending' kullanın.",
      'result_flag ile gruplayıp avg_turnaround_hours ASC sıralayın.',
    ],
  },
  c28: {
    title: 'Uzmanlık Dalına Göre Sigorta Ödeme Oranı',
    tierLabel: 'Alt Sorgular & CTE’ler',
    topic: 'Çok Adımlı Oranlar & Ondalıklı Bölme',
    realWorldContext:
      'Gelir Döngüsü Yönetimi ekibi, klinik branşlar genelinde faturalanan ayakta tedavi taleplerinin ne kadarının sigorta kurumlarınca ödendiğini ölçmek istiyor.',
    prompt:
      'doctors, appointments ve insurance_claims tablolarını birleştirin. d.specialty ile gruplayarak specialty, total_billed (ROUND(SUM(ic.billed_amount), 2)), total_covered (ROUND(SUM(ic.covered_amount), 2)) ve payout_pct (ROUND(100.0 * SUM(ic.covered_amount) / SUM(ic.billed_amount), 1)) sütunlarını payout_pct DESC, specialty ASC sırasıyla getirin.',
    tutorGuide: {
      conceptSummary:
        'SUM(covered) / SUM(billed) ile ağırlıklı geri ödeme oranı hesaplamak küçük ve büyük talepler arasındaki ağırlık bozulmasını önler.',
      whyItMatters:
        'Sağlık finans yöneticileri ret eğilimlerini erken fark etmek için branş bazında ödeme verimini izler.',
      clauseBreakdown: [
        { clause: 'Ağırlıklı Oran', role: 'Toplam ödenen tutarı toplam faturalanan tutara böler.', example: 'ROUND(100.0 * SUM(ic.covered_amount) / SUM(ic.billed_amount), 1)' },
        { clause: 'Çoklu Birleştirme', role: 'claims -> appointments -> doctors zincirini bağlar.', example: 'JOIN appointments a ... JOIN insurance_claims ic ...' },
      ],
      commonPitfalls: [
        'SUM(covered) / SUM(billed) yerine AVG(covered / billed) kullanmak küçük tutarlı taleplere aşırı ağırlık verir.',
      ],
    },
    hints: [
      '3 tablolu birleştirme üzerinde d.specialty ile gruplayın.',
      'payout_pct için 100.0 * SUM(ic.covered_amount) / SUM(ic.billed_amount) kullanın.',
    ],
  },
  c29: {
    title: 'Açık Yüksek Önemli Destek Yükseltmeleri',
    tierLabel: 'Kümeleme & Mantık',
    topic: 'Açık SLA Önceliklendirme',
    realWorldContext:
      'Destek Mühendisliği liderleri, ilk yanıt bekleme süresine göre sıralanmış çözülmemiş high ve critical müşteri taleplerinin canlı kuyruğunu görmek istiyor.',
    prompt:
      "support_tickets ve organizations tablolarını yalnızca st.resolved_at IS NULL AND st.severity IN ('high', 'critical') için org_id üzerinde birleştirin. ticket_id, org_name, severity, category ve first_response_mins sütunlarını first_response_mins DESC, ticket_id ASC sırasıyla ilk 20 satır olarak getirin.",
    tutorGuide: {
      conceptSummary:
        'IS NULL durum kontrollerini IN küme filtresiyle birleştirmek aktif yüksek aciliyetli talepleri temiz biçimde öne çıkarır.',
      whyItMatters:
        'Kurumsal SLA sözleşmeleri, kritik olaylar yanıt süresini aşarsa finansal iade cezaları içerir.',
      clauseBreakdown: [
        { clause: 'IS NULL', role: 'Çözülmemiş talepleri belirler.', example: 'WHERE st.resolved_at IS NULL' },
        { clause: 'IN (...)', role: 'high veya critical önem derecelerini eşler.', example: "st.severity IN ('high', 'critical')" },
      ],
      commonPitfalls: [
        'COALESCE veya deterministik ticket_id ASC eşitlik bozucu sırasını unutmak.',
      ],
    },
    hints: [
      "st.resolved_at IS NULL AND st.severity IN ('high', 'critical') filtreleyin.",
      'ticket_id ASC eşitlik bozucusu ile LIMIT 20 uygulayın.',
    ],
  },
  c30: {
    title: 'Sektöre Göre Vadesi Geçmiş Fatura Borç Sıralaması',
    tierLabel: 'Pencere & Optimizasyon',
    topic: 'CTE Kümeleme + DENSE_RANK()',
    realWorldContext:
      'SaaS Finans Operasyonları ekibi, tahsilat takibi için her müşteri sektöründe en yüksek vadesi geçmiş borca sahip 1 numaralı organizasyonu bulmak istiyor.',
    prompt:
      "i.paid_status = 'past_due' faturaları için organizations ve invoices tablolarını birleştiren bir CTE kullanarak sektör ve org_name başına past_due_usd (ROUND(SUM(i.amount_usd), 2)) değerini hesaplayın; DENSE_RANK() OVER (PARTITION BY o.industry ORDER BY SUM(i.amount_usd) DESC, o.org_id ASC) AS debt_rank ile sıralayıp debt_rank = 1 olan kayıtlar için industry, org_name ve past_due_usd sütunlarını past_due_usd DESC, industry ASC sırasıyla getirin.",
    tutorGuide: {
      conceptSummary:
        'DENSE_RANK() uygulamadan önce bir CTE içinde kümeleme yapmak her sektördeki en yüksek borçlu müşteriyi seçmeyi kolaylaştırır.',
      whyItMatters:
        'Bölümlenmiş İlk-N tahsilat önceliklendirmesi, GROUP BY özetleriyle pencere sıralamasını birleştirir.',
      clauseBreakdown: [
        { clause: 'PARTITION BY o.industry', role: 'Sıralamayı her sektör segmentinde sıfırlar.', example: 'OVER (PARTITION BY o.industry ORDER BY SUM(i.amount_usd) DESC, o.org_id ASC)' },
        { clause: 'WHERE debt_rank = 1', role: 'Her sektördeki en yüksek gecikmiş borçlu organizasyonu tutar.', example: 'WHERE debt_rank = 1' },
      ],
      commonPitfalls: [
        'Aynı SELECT içinde pencere fonksiyonunu WHERE ile filtrelemeye çalışmak SQL hatası verir.',
      ],
    },
    hints: [
      'org_debt CTE’sinden debt_rank = 1 koşuluyla industry, org_name, past_due_usd seçin.',
      'past_due_usd DESC, industry ASC ile sıralayın.',
    ],
  },
  c31: {
    title: 'Sınır Gümrüğünde Bekletilen ve İşaretlenen Sevkiyatlar',
    tierLabel: 'Temeller',
    topic: 'İstisna Kuyruğu Filtreleme',
    realWorldContext:
      'Uluslararası Ticaret Uyumluluğu ekibi, tahakkuk eden gümrük vergisi tutarına göre sıralanmış held veya flagged muayene durumundaki kayıtları izliyor.',
    prompt:
      "customs_clearances tablosundan inspection_status IN ('held', 'flagged') olan kayıtlar için clearance_id, shipment_id, port_code, inspection_status ve duty_usd sütunlarını duty_usd DESC, clearance_id ASC sırasıyla ilk 25 satır olarak getirin.",
    tutorGuide: {
      conceptSummary:
        'Kategorik sınır durumlarını IN ile filtrelemek ve yüksek vergili sevkiyatları en üste sıralamak gümrük istisna kuyruğunu yönetir.',
      whyItMatters:
        'Yüksek vergili bekleyen konteynerler serbest bırakılana kadar günlük liman ardiye ücreti biriktirir.',
      clauseBreakdown: [
        { clause: 'WHERE ... IN (...)', role: 'Temizlenmemiş sınır durumlarını seçer.', example: "WHERE inspection_status IN ('held', 'flagged')" },
        { clause: 'ORDER BY ... LIMIT 25', role: 'En yüksek vergi yükünü önceliklendirir.', example: 'ORDER BY duty_usd DESC, clearance_id ASC LIMIT 25' },
      ],
      commonPitfalls: [
        'IN yerine = kullanmak diğer istisna durumlarını kaçırır.',
      ],
    },
    hints: [
      "WHERE inspection_status IN ('held', 'flagged') kullanın.",
      'duty_usd DESC, clearance_id ASC sırasıyla LIMIT 25 ekleyin.',
    ],
  },
  c32: {
    title: 'Taşıyıcıya Göre Aktif Filo Koridor Kapsamı',
    tierLabel: 'Alt Sorgular & CTE’ler',
    topic: 'Ağ Hattı Kümelemeleri',
    realWorldContext:
      'Ağ Planlama ekibi, her taşıyıcının kaç adet aktif çıkış koridoru işlettiğini ve ortalama hat taşıma mesafesini değerlendiriyor.',
    prompt:
      'carriers ve fleet_routes tablolarını carrier_id üzerinde birleştirip fr.active_flag = 1 için filtreleyin. c.carrier_id, c.carrier_name, c.transport_mode ile gruplayarak carrier_name, transport_mode, active_routes (COUNT(fr.route_id)) ve avg_distance_km (ROUND(AVG(fr.distance_km), 1)) sütunlarını active_routes DESC, avg_distance_km DESC, carrier_name ASC sırasıyla getirin.',
    tutorGuide: {
      conceptSummary:
        'Gruplamadan önce active_flag = 1 filtrelemesi yapmak askıya alınmış hatların aktif taşıyıcı kapasite metriklerini bozmasını önler.',
      whyItMatters:
        'Rota optimizasyonu, güncel aktif taşıyıcı hat yoğunluğunu ve mesafe ortalamalarını bilmeye bağlıdır.',
      clauseBreakdown: [
        { clause: 'WHERE fr.active_flag = 1', role: 'Yalnızca aktif hatları tutar.', example: 'WHERE fr.active_flag = 1' },
        { clause: 'GROUP BY ...', role: 'Taşıyıcı başına hat sayısını ve ortalama mesafeyi toplar.', example: 'GROUP BY c.carrier_id, c.carrier_name, c.transport_mode' },
      ],
      commonPitfalls: [
        'active_flag = 1 filtresini unutmak askıdaki hatları aktif kapasiteye katar.',
      ],
    },
    hints: [
      'WHERE fr.active_flag = 1 ile filtreleyin.',
      'c.carrier_id, c.carrier_name, c.transport_mode ile gruplayın.',
    ],
  },
  c33: {
    title: 'Dondurulmuş Ödeme Kartı Limit Riski',
    tierLabel: 'Kümeleme & Mantık',
    topic: 'Çok Anahtarlı Risk Kümelemesi',
    realWorldContext:
      'Kart Operasyonları ekibi, kart ağı ve kart kademesi bazında dondurulmuş kartlarda kilitli kalan toplam aylık harcama limitini inceliyor.',
    prompt:
      'cards tablosundan is_frozen = 1 satırlarını filtreleyin. card_network ve card_tier ile gruplayarak card_network, card_tier, frozen_cards (COUNT(card_id)) ve total_limit_usd (ROUND(SUM(monthly_limit_usd), 2)) sütunlarını total_limit_usd DESC, card_network ASC sırasıyla getirin.',
    tutorGuide: {
      conceptSummary:
        'card_network ve card_tier üzerinde çok sütunlu GROUP BY yapmak Visa/Mastercard/Amex kademelerindeki dondurma yoğunluğunu görünür kılar.',
      whyItMatters:
        'Corporate kart dondurma sayılarındaki artış ya ele geçirilmiş kart bilgilerine ya da aşırı katı dolandırıcılık kurallarına işaret eder.',
      clauseBreakdown: [
        { clause: 'WHERE is_frozen = 1', role: 'Dondurulmuş kartları ayırır.', example: 'WHERE is_frozen = 1' },
        { clause: 'GROUP BY card_network, card_tier', role: 'Ağ × kademe risk hücreleri oluşturur.', example: 'GROUP BY card_network, card_tier' },
      ],
      commonPitfalls: [
        'Yalnızca card_network ile gruplamak Virtual ve Corporate dondurma farklarını gizler.',
      ],
    },
    hints: [
      'WHERE is_frozen = 1 filtreleyin.',
      'card_network, card_tier ile gruplayıp total_limit_usd DESC, card_network ASC sırasıyla getirin.',
    ],
  },
  c34: {
    title: 'İtiraz Nedenine Göre Ters İbraz Kazanım Oranı',
    tierLabel: 'Pencere & Optimizasyon',
    topic: 'Koşullu Oran Pivotu & Ters İbrazlar',
    realWorldContext:
      'İtiraz Operasyonları ekibi, sonuçlanmış (won veya lost) ters ibrazlarda neden kodlarına göre savunma kazanım oranlarını ölçüyor.',
    prompt:
      "chargebacks ve transactions tablolarını yalnızca cb.outcome IN ('won', 'lost') için tx_id üzerinde birleştirin. cb.reason_code ile gruplayarak reason_code, resolved_cases (COUNT(*)), disputed_volume (ROUND(SUM(cb.disputed_usd), 2)) ve win_rate_pct (ROUND(100.0 * SUM(CASE WHEN cb.outcome = 'won' THEN 1 ELSE 0 END) / COUNT(*), 1)) sütunlarını win_rate_pct DESC, reason_code ASC sırasıyla getirin.",
    tutorGuide: {
      conceptSummary:
        '100.0 ölçekli COUNT(*) ile bölünen SUM içinde CASE WHEN kullanmak, bekleyen/NULL itirazları dışlayarak tek geçişte kesin kazanım yüzdesi hesaplar.',
      whyItMatters:
        'Sonuçlanmamış itirazları paydaya katmak savunma kazanım oranını yapay olarak düşük gösterir.',
      clauseBreakdown: [
        { clause: 'WHERE cb.outcome IN (...)', role: 'Yalnızca sonuçlanmış itirazları değerlendirir.', example: "WHERE cb.outcome IN ('won', 'lost')" },
        { clause: 'SUM(CASE WHEN ...)', role: 'Kazanılan itirazları temizce sayar.', example: "100.0 * SUM(CASE WHEN cb.outcome = 'won' THEN 1 ELSE 0 END) / COUNT(*)" },
      ],
      commonPitfalls: [
        'pending veya NULL sonuçları COUNT(*) içine almak win_rate_pct oranını düşürür.',
      ],
    },
    hints: [
      "Gruplamadan önce WHERE cb.outcome IN ('won', 'lost') filtreleyin.",
      'cb.reason_code ile gruplayıp win_rate_pct DESC, cb.reason_code ASC ile sıralayın.',
    ],
  },
  c35: {
    title: 'Herkese Açık Dinleyici Çalma Listesi Dizini',
    tierLabel: 'Temeller',
    topic: 'Filtrelenmiş İlişkisel Arama',
    realWorldContext:
      'StreamPulse Keşif ekibi, topluluk önerileri için ücretli HiFi Plus aboneleri tarafından oluşturulan en yeni herkese açık çalma listelerini dizinliyor.',
    prompt:
      "playlists ve listeners tablolarını p.is_public = 1 AND l.plan = 'HiFi Plus' için listener_id üzerinde birleştirin. playlist_id, playlist_name, username ve created_date sütunlarını created_date DESC, playlist_id ASC sırasıyla ilk 25 satır olarak getirin.",
    tutorGuide: {
      conceptSummary:
        'playlists üzerine listeners boyut özniteliklerini birleştirmek kullanıcı gizlilik bayraklarına saygı göstererek abonelik kademelerini filtreler.',
      whyItMatters:
        'Özel çalma listelerini (is_public = 0) göstermek kullanıcı gizlilik kurallarını ihlal eder.',
      clauseBreakdown: [
        { clause: 'WHERE p.is_public = 1', role: 'Herkese açık görünürlüğü zorunlu kılar.', example: "WHERE p.is_public = 1 AND l.plan = 'HiFi Plus'" },
        { clause: 'ORDER BY ... LIMIT 25', role: 'En güncel listeleri deterministik getirir.', example: 'ORDER BY p.created_date DESC, p.playlist_id ASC LIMIT 25' },
      ],
      commonPitfalls: [
        'p.is_public = 1 koşulunu unutmak özel çalma listelerini keşif akışına sızdırır.',
      ],
    },
    hints: [
      "p.is_public = 1 AND l.plan = 'HiFi Plus' filtreleyin.",
      'p.created_date DESC, p.playlist_id ASC sırasıyla LIMIT 25 kullanın.',
    ],
  },
  c36: {
    title: 'Bölümlenmiş Birikimli İçerik Üreticisi Telif Defteri',
    tierLabel: 'Pencere & Optimizasyon',
    topic: 'Bölümlenmiş Hareketli Telif Toplamları',
    realWorldContext:
      'İçerik Üreticisi Finans ekibi, yılbaşından bugüne kazanç panoları için her üretici bazında aylık birikimli telif hakediş defteri dışa aktarıyor.',
    prompt:
      'creator_payouts ve creators tablolarını creator_id üzerinde birleştirin. creator_name, period_month, gross_royalty_usd, payout_status ve ROUND(SUM(cp.gross_royalty_usd) OVER (PARTITION BY cp.creator_id ORDER BY cp.period_month ASC, cp.payout_id ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW), 2) AS cumulative_royalty sütunlarını cp.creator_id ASC, cp.period_month ASC, cp.payout_id ASC sırasıyla ilk 40 satır olarak getirin.',
    tutorGuide: {
      conceptSummary:
        'Bölümlenmiş hareketli pencere toplamları, mutabakat ayları boyunca her içerik üreticisi için birikimli hakedişleri bağımsız olarak izler.',
      whyItMatters:
        'İçerik üreticisi portalları bireysel ödeme durumlarının yanında doğru birikimli YTD ekstrelerine güvenir.',
      clauseBreakdown: [
        { clause: 'PARTITION BY cp.creator_id', role: 'Hareketli telif toplamlarını her üretici için sıfırlar.', example: 'PARTITION BY cp.creator_id ORDER BY cp.period_month ASC' },
        { clause: 'ORDER BY ... LIMIT 40', role: 'Dış sıralamayı bölümlenmiş pencere sırasıyla hizalar.', example: 'ORDER BY cp.creator_id ASC, cp.period_month ASC, cp.payout_id ASC LIMIT 40' },
      ],
      commonPitfalls: [
        'Dış satırları yalnızca period_month ile sıralamak üreticileri birbirine karıştırır ve doğrulamayı bozar.',
      ],
    },
    hints: [
      'ORDER BY cp.creator_id ASC, cp.period_month ASC, cp.payout_id ASC LIMIT 40 ekleyin.',
    ],
  },
};
