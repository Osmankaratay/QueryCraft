import type { RankTier } from '../data/gamification';
import type { SnippetCategory, SqlSnippetTemplate } from '../data/sqlSnippets';
import type { SqlDataTypeRow, SqlDialectId, SqlDialectInfo, SqlStatementCategory } from '../data/sqlTypes';
import type { BadgeDefinition, CareerScenarioPack, DatasetDefinition, DatasetId, LearningGoal } from '../types';
import type { Locale } from './types';

export const TIER_META_TR: Record<number, { label: string; subtitle: string }> = {
  1: { label: 'Temeller', subtitle: 'Sıfırdan · Filtreleme, sıralama ve projeksiyon' },
  2: { label: 'Kümeleme & Mantık', subtitle: 'Metrikler, gruplama ve koşullu dallanma' },
  3: { label: 'Çoklu Tablo Birleştirme', subtitle: 'İlişkisel modelleme, anti-join ve hiyerarşiler' },
  4: { label: 'Alt Sorgular & CTE’ler', subtitle: 'Modüler veri hatları ve varlık kontrolleri' },
  5: { label: 'Pencere & Optimizasyon', subtitle: 'İleri analitik ve fiziksel sorgu planları' },
};

export function localizeTierMeta<T extends { tier: number; label: string; subtitle: string }>(
  item: T,
  locale: Locale
): T {
  if (locale !== 'tr') return item;
  const tr = TIER_META_TR[item.tier];
  return tr ? { ...item, ...tr } : item;
}

const CAREER_PACKS_TR: Record<string, { title: string; role: string; summary: string }> = {
  pack_revenue: {
    title: 'E-Ticaret Gelir ve Büyüme Analisti',
    role: 'Gelir Analitiği',
    summary: 'Brüt kâr marjlarını, tekrarlayan alıcı tutundurmasını, referans kazanımını ve aylık gelir trendlerini analiz edin.',
  },
  pack_clinical: {
    title: 'Klinik Operasyon ve Bakım Mühendisi',
    role: 'Sağlık Veri Operasyonları',
    summary: 'Klinik bekleme sürelerini, sigortasız hasta gruplarını, branş faturalandırmasını ve operasyonel istisnaları inceleyin.',
  },
  pack_saas: {
    title: 'B2B SaaS Tutundurma ve Ürün Lideri',
    role: 'Ürün Büyümesi',
    summary: 'Sıfır kullanımlı kayıp (churn) risklerini saptayın, EXISTS ile özellik benimsemeyi doğrulayın ve kümülatif MRR eğrilerini modelleyin.',
  },
  pack_logistics: {
    title: 'Tedarik Zinciri ve SLA Müfettişi',
    role: 'Lojistik Operasyonları',
    summary: 'CASE WHEN ile SLA ihlallerini sınıflandırın ve skaler alt sorgularla yüksek tonajlı merkez anomalilerini yakalayın.',
  },
  pack_fintech: {
    title: 'FinTech Risk ve Defter Mühendisi',
    role: 'Ödemeler ve Dolandırıcılık Ops',
    summary: 'Gerçekleşen hesap bakiyelerini mutabık kılın, yüksek riskli dolandırıcılık kuyruklarını inceleyin ve bölümlenmiş hareketli defterler hesaplayın.',
  },
  pack_media: {
    title: 'Yayın Büyüme ve İçerik Analisti',
    role: 'Medya Analitiği',
    summary: 'Ses ve podcast kataloglarında üretici atlama oranlarını ve dinleyici tamamlama metriklerini ölçün.',
  },
};

export function getLocalizedCareerPack(pack: CareerScenarioPack, locale: Locale): CareerScenarioPack {
  if (locale !== 'tr') return pack;
  const tr = CAREER_PACKS_TR[pack.id];
  return tr ? { ...pack, ...tr } : pack;
}

const DATASETS_TR: Record<
  DatasetId,
  {
    name: string;
    domain: string;
    summary: string;
    samplePrompts: string[];
    tables: Record<string, { description: string; columns: Record<string, string> }>;
  }
> = {
  ecommerce: {
    name: 'Northwind Ticaret',
    domain: 'Perakende ve Gelir Analitiği',
    summary:
      'Müşteri segmentlerini, ürün marjlarını, sipariş yaşam döngüsü durumlarını, sepet satırlarını, doğrulanmış alıcı incelemelerini ve iade kayıtlarını izleyen çok bölgeli çevrimiçi mağaza.',
    samplePrompts: [
      'En yüksek tamamlanmış geliri hangi ürün kategorileri üretiyor?',
      'Birden fazla siparişi olan ve iptali bulunmayan VIP müşterileri bulun.',
      'Ürün kategorisine göre doğrulanmış puanları ve iade oranlarını karşılaştırın.',
    ],
    tables: {
      customers: {
        description: 'Kuzey Amerika, Avrupa ve APAC’taki kayıtlı alıcılar.',
        columns: {
          customer_id: 'Benzersiz müşteri ID',
          full_name: 'Müşteri tam adı',
          email: 'İletişim e-postası (misafir alışverişlerde NULL olabilir)',
          segment: 'Alıcı seviyesi: Consumer, Pro veya Enterprise',
          country: 'Ülke kodu (US, UK, DE, CA, FR, JP)',
          signup_date: 'Hesap oluşturma ISO tarihi',
          referred_by: 'Referans olan müşteri ID',
        },
      },
      products: {
        description: 'Birim maliyet ve liste fiyatıyla aktif perakende kataloğu.',
        columns: {
          product_id: 'Benzersiz SKU ID',
          product_name: 'Ürün görünen adı',
          category: 'Departman: Electronics, Workspace, Audio, Accessories',
          unit_price: 'USD cinsinden perakende satış fiyatı',
          unit_cost: 'USD cinsinden birim maliyet (COGS)',
          stock_qty: 'Mevcut depo stok adedi',
        },
      },
      orders: {
        description: 'Teslimat durumu içeren müşteri sipariş başlıkları.',
        columns: {
          order_id: 'Sipariş kimliği',
          customer_id: 'Alıcı ID',
          order_date: 'Sipariş tarihi (YYYY-AA-GG)',
          status: 'completed, pending veya cancelled',
          total_amount: 'USD cinsinden sipariş toplamı',
          discount_code: 'Uygulandıysa promosyon kodu',
        },
      },
      order_items: {
        description: 'Her siparişe ait tekil sepet satırları.',
        columns: {
          item_id: 'Sipariş kalemi ID',
          order_id: 'Bağlı sipariş ID',
          product_id: 'Satın alınan ürün ID',
          quantity: 'Sipariş edilen adet',
          unit_price: 'Ödeme anındaki birim fiyat',
        },
      },
      product_reviews: {
        description: 'Alıcı ürün puanları ve doğrulanmış satın alma bayrakları.',
        columns: {
          review_id: 'Benzersiz inceleme ID',
          product_id: 'İncelenen ürün ID',
          customer_id: 'Yazar müşteri ID',
          rating: '1 ile 5 arası yıldız puanı',
          verified_purchase: 'Doğrulanmış alıcıysa 1, değilse 0',
          review_date: 'İnceleme yayınlanma ISO tarihi',
        },
      },
      order_refunds: {
        description: 'Satın alma sonrası iade talepleri ve onay durumları.',
        columns: {
          refund_id: 'İade vaka ID',
          order_id: 'İlişkili sipariş ID',
          reason: 'defective, damaged_transit, wrong_item veya buyer_remorse',
          refund_amount: 'Talep edilen iade tutarı (USD)',
          refund_status: 'approved, pending veya rejected',
          refund_date: 'İade talep ISO tarihi',
        },
      },
    },
  },
  healthcare: {
    name: 'Meridian Sağlık Ağı',
    domain: 'Klinik Operasyonlar ve Randevu Yönetimi',
    summary:
      'Hekim uzmanlıklarını, hasta randevularını, gelmeme (no-show) oranlarını, ilaç reçetelerini, tanı laboratuvar panellerini ve sigorta taleplerini yöneten bölgesel ayakta tedavi ağı.',
    samplePrompts: [
      'Bölüm bazında randevu tamamlama ve gelmeme oranlarını hesaplayın.',
      'Hiç kaçırılmış randevusu olmayan hekimleri listeleyin.',
      'Tanı laboratuvar sonuç sürelerini ve sigorta ödeme oranlarını analiz edin.',
    ],
    tables: {
      patients: {
        description: 'Birincil sigorta planı bilgisiyle ayakta hasta kaydı.',
        columns: {
          patient_id: 'Hasta ID',
          full_name: 'Hasta adı',
          birth_year: 'Doğum yılı',
          insurance_plan: 'Sigorta planı veya kendi ödeyenler için NULL',
          city: 'İkamet şehri',
        },
      },
      doctors: {
        description: 'Görevli hekimler ve klinik bölümleri.',
        columns: {
          doctor_id: 'Doktor ID',
          doctor_name: 'Hekim tam adı',
          specialty: 'Cardiology, Orthopedics, Neurology, Primary Care',
          clinic_campus: 'North, Central veya West yerleşkesi',
          consult_fee: 'USD cinsinden standart muayene ücreti',
        },
      },
      appointments: {
        description: 'Planlanan hasta ziyaretleri ve klinik sonuçları.',
        columns: {
          appt_id: 'Randevu ID',
          patient_id: 'Hasta ID',
          doctor_id: 'Doktor ID',
          visit_date: 'Planlanan tarih (YYYY-AA-GG)',
          status: 'completed, no_show veya cancelled',
          wait_minutes: 'Bekleme salonu süresi (dakika)',
        },
      },
      prescriptions: {
        description: 'Tamamlanan randevularda yazılan ilaç reçeteleri.',
        columns: {
          rx_id: 'Reçete ID',
          appt_id: 'İlgili randevu ID',
          medication: 'İlaç adı',
          days_supply: 'Gün cinsinden kullanım süresi',
          copay_amount: 'Hasta katkı payı (USD)',
        },
      },
      lab_orders: {
        description: 'Klinik ziyaretlerde istenen tanı kan testi ve görüntüleme panelleri.',
        columns: {
          lab_id: 'Laboratuvar siparişi ID',
          appt_id: 'İlgili randevu ID',
          test_name: 'İstenen tanı testi',
          result_flag: 'normal, abnormal, critical veya pending',
          turnaround_hours: 'Sonuç yayınlama süresi (saat; bekliyorsa NULL)',
        },
      },
      insurance_claims: {
        description: 'Sigorta kurumlarına iletilen ayakta tedavi faturalandırma talepleri.',
        columns: {
          claim_id: 'Talep ID',
          appt_id: 'Faturalanan randevu ID',
          billed_amount: 'Brüt talep tutarı (USD)',
          covered_amount: 'Kurum tarafından ödenen tutar (USD)',
          claim_status: 'paid, denied veya submitted',
          submitted_date: 'Talep iletim ISO tarihi',
        },
      },
    },
  },
  saas: {
    name: 'Apex Cloud SaaS',
    domain: 'Ürün Büyümesi ve Tutundurma',
    summary:
      'Kiracı organizasyonları, kullanıcı koltuklarını, yinelenen MRR abonelik planlarını, ürün telemetri olaylarını, SLA destek taleplerini ve aylık faturaları modelleyen B2B geliştirici platformu.',
    samplePrompts: [
      'Plan kademesine göre aktif Aylık Yinelenen Geliri (MRR) hesaplayın.',
      'Hiç API olayı üretmemiş organizasyonları tespit edin.',
      'Scale müşterilerindeki açık destek taleplerini ve gecikmiş faturaları denetleyin.',
    ],
    tables: {
      organizations: {
        description: 'B2B müşteri çalışma alanları ve sektör segmentleri.',
        columns: {
          org_id: 'Organizasyon ID',
          org_name: 'Şirket adı',
          industry: 'Fintech, DevTools, AI, Media',
          region: 'NA, EMEA veya APAC',
          created_at: 'Çalışma alanı oluşturma tarihi',
        },
      },
      users: {
        description: 'Her organizasyondaki lisanslı kullanıcılar.',
        columns: {
          user_id: 'Kullanıcı ID',
          org_id: 'Bağlı organizasyon ID',
          role: 'admin, developer veya viewer',
          is_active: 'Aktif için 1, devre dışı için 0',
        },
      },
      subscriptions: {
        description: 'MRR ve kayıp (churn) takibi içeren faturalandırma sözleşmeleri.',
        columns: {
          sub_id: 'Abonelik ID',
          org_id: 'Organizasyon ID',
          plan_tier: 'Starter, Growth veya Scale',
          mrr_usd: 'USD cinsinden aylık yinelenen gelir',
          started_at: 'Sözleşme başlangıç tarihi',
          churned_at: 'İptal tarihi veya aktifse NULL',
        },
      },
      usage_events: {
        description: 'Kullanıcılar tarafından tetiklenen ürün özellik olayları.',
        columns: {
          event_id: 'Olay ID',
          org_id: 'Organizasyon ID',
          event_name: 'deploy_pipeline, api_call, invite_member, export_csv',
          event_date: 'Olay tarihi (YYYY-AA-GG)',
          duration_ms: 'Yürütme gecikmesi (ms)',
        },
      },
      support_tickets: {
        description: 'Müşteri yükseltme talepleri ve ilk yanıt SLA süreleri.',
        columns: {
          ticket_id: 'Destek talebi ID',
          org_id: 'Kiracı organizasyon ID',
          severity: 'low, medium, high veya critical',
          category: 'auth, billing, pipeline veya api_rate',
          first_response_mins: 'İlk mühendis yanıtına kadar geçen dakika',
          resolved_at: 'Çözüm ISO tarihi veya açıksa NULL',
        },
      },
      invoices: {
        description: 'Abonelikler için kesilen aylık fatura kayıtları.',
        columns: {
          invoice_id: 'Fatura ID',
          sub_id: 'Abonelik ID',
          org_id: 'Organizasyon ID',
          amount_usd: 'Faturalanan tutar (USD)',
          paid_status: 'paid, open veya past_due',
          issued_date: 'Fatura kesim ISO tarihi',
        },
      },
    },
  },
  logistics: {
    name: 'Velocity Lojistik',
    domain: 'Tedarik Zinciri ve SLA Performansı',
    summary:
      'Bölgesel depoları, taşıyıcı hizmet seviyesi anlaşmalarını (SLA), transit sürelerini, kontrol noktası gecikmelerini, gümrük işlemlerini ve sözleşmeli filo hatlarını izleyen kargo ağı.',
    samplePrompts: [
      'Sözleşmeli SLA transit saatini aşan taşıyıcıları belirleyin.',
      'Depo sevkiyat hacmini ve ortalama kargo ağırlığını karşılaştırın.',
      'Liman kodlarına göre gümrük bekletme oranlarını ve gümrük vergisi giderlerini ölçün.',
    ],
    tables: {
      warehouses: {
        description: 'Bölgesel dağıtım merkezleri.',
        columns: {
          warehouse_id: 'Depo ID',
          hub_code: '3 harfli merkez kodu (ORD, LAX, RTM, SIN)',
          city: 'Merkez şehri',
          capacity_units: 'Günlük palet kapasitesi',
        },
      },
      carriers: {
        description: 'Sözleşmeli yük ve kargo iş ortakları.',
        columns: {
          carrier_id: 'Taşıyıcı ID',
          carrier_name: 'Taşıyıcı marka adı',
          transport_mode: 'Air, Ground veya Ocean',
          cost_per_kg: 'Kg başına sözleşme ücreti (USD)',
        },
      },
      shipments: {
        description: 'Sözleşmeli SLA ve gerçekleşen saat bilgili yük manifestoları.',
        columns: {
          shipment_id: 'Sevkiyat ID',
          warehouse_id: 'Çıkış deposu ID',
          carrier_id: 'Atanan taşıyıcı ID',
          weight_kg: 'Kg cinsinden yük ağırlığı',
          sla_hours: 'Taahhüt edilen teslimat penceresi (saat)',
          actual_hours: 'Gerçekleşen transit saati (yoldaysa NULL)',
          shipped_date: 'Sevk tarihi (YYYY-AA-GG)',
        },
      },
      delivery_logs: {
        description: 'Sevkiyat takibi için kontrol noktası tarama zamanları.',
        columns: {
          log_id: 'Kayıt ID',
          shipment_id: 'Sevkiyat ID',
          checkpoint: 'Kontrol noktası adı',
          logged_hour: 'Sevkten itibaren geçen saat',
        },
      },
      customs_clearances: {
        description: 'Liman muayene durumları, gümrük vergileri ve çıkış saatleri.',
        columns: {
          clearance_id: 'Gümrük işlemi ID',
          shipment_id: 'İncelenen sevkiyat ID',
          port_code: 'Liman / havalimanı sınır kodu',
          inspection_status: 'cleared, held veya flagged',
          duty_usd: 'Tahakkuk eden gümrük vergisi (USD)',
          cleared_hours: 'Serbest bırakma süresi (saat; bekletiliyorsa NULL)',
        },
      },
      fleet_routes: {
        description: 'Merkezleri ve taşıyıcıları birbirine bağlayan onaylı çıkış koridorları.',
        columns: {
          route_id: 'Hat ID',
          origin_warehouse_id: 'Çıkış deposu ID',
          dest_city: 'Varış şehri',
          distance_km: 'Koridor mesafesi (km)',
          carrier_id: 'Ana taşıyıcı ID',
          active_flag: 'Aktif hat ise 1, askıdaysa 0',
        },
      },
    },
  },
  fintech: {
    name: 'FinTech Defter & Risk',
    domain: 'Bankacılık, Ödemeler ve Dolandırıcılık Ops',
    summary:
      'Müşteri hesaplarını, üye işyeri kategorilerini, kart işlemlerini, işaretlenen dolandırıcılık uyarılarını, tanımlı ödeme kartlarını ve ters ibrazları (chargeback) izleyen ödeme takas defteri.',
    samplePrompts: [
      'Pencere çerçeveleriyle kullanıcı başına net hareketli hesap bakiyesini hesaplayın.',
      'Reddedilen veya işaretlenen işlem oranları yüksek üye işyerlerini bulun.',
      'Ağlara göre dondurulmuş kartları ve ters ibraz kazanım oranlarını denetleyin.',
    ],
    tables: {
      accounts: {
        description: 'Doğrulanmış banka ve kart sahibi hesapları.',
        columns: {
          account_id: 'Hesap ID',
          holder_name: 'Hesap sahibi tam adı',
          account_type: 'Checking, Savings veya Treasury',
          kyc_tier: 'Standard veya Enhanced',
          opened_date: 'Hesap açılış tarihi',
        },
      },
      merchants: {
        description: 'Kayıtlı ödeme üye işyerleri.',
        columns: {
          merchant_id: 'Üye işyeri ID',
          merchant_name: 'İşletme adı',
          mcc_category: 'SaaS, Travel, Retail, Crypto, Dining',
          country: 'Üye işyeri ülkesi',
        },
      },
      transactions: {
        description: 'Kart ve ACH defter hareketleri (alacak pozitif, borç negatif).',
        columns: {
          tx_id: 'İşlem ID',
          account_id: 'Hesap ID',
          merchant_id: 'Üye işyeri ID (doğrudan yatırmalarda NULL)',
          tx_type: 'debit, credit veya refund',
          amount_usd: 'İşaretli işlem tutarı (USD)',
          status: 'settled, declined veya pending',
          tx_date: 'Kayıt tarihi (YYYY-AA-GG)',
        },
      },
      fraud_alerts: {
        description: 'İşlemlere bağlı otomatik risk motoru uyarıları.',
        columns: {
          alert_id: 'Uyarı ID',
          tx_id: 'İşaretlenen işlem ID',
          risk_score: '1–100 arası risk skoru',
          rule_name: 'Tetiklenen kural kimliği',
          resolution: 'confirmed_fraud, false_positive veya açıksa NULL',
        },
      },
      cards: {
        description: 'Hesaplara tanımlanmış sanal ve fiziksel ödeme kartları.',
        columns: {
          card_id: 'Tanımlı kart ID',
          account_id: 'Bağlı hesap ID',
          card_network: 'Visa, Mastercard veya Amex',
          card_tier: 'Virtual, Physical veya Corporate',
          monthly_limit_usd: 'Tanımlı aylık harcama limiti (USD)',
          is_frozen: 'Dondurulduysa 1, aktifse 0',
        },
      },
      chargebacks: {
        description: 'Tamamlanan işlemlere karşı açılan kart hamili itirazları.',
        columns: {
          chargeback_id: 'İtiraz ID',
          tx_id: 'İtiraz edilen işlem ID',
          reason_code: 'unauthorized, goods_not_received veya duplicate_charge',
          disputed_usd: 'İtiraz tutarı (USD)',
          outcome: 'won, lost, pending veya yeni açıldıysa NULL',
          opened_date: 'İtiraz açılış ISO tarihi',
        },
      },
    },
  },
  media: {
    name: 'StreamPulse Medya',
    domain: 'İçerik Üretici Ses ve Etkileşim',
    summary:
      'Bağımsız içerik üreticilerini, parça sürelerini, dinleyici abonelik kademelerini, oynatma tamamlama kayıtlarını, çalma listelerini ve aylık telif ödemelerini izleyen dijital ses ve podcast platformu.',
    samplePrompts: [
      'Her türdeki en iyi parçaları toplam dinleme dakikasına göre sıralayın.',
      'Free ve HiFi Plus dinleyicileri arasındaki atlama oranlarını karşılaştırın.',
      'İçerik üreticisi telif ödeme durumlarını ve herkese açık çalma listesi dağılımını denetleyin.',
    ],
    tables: {
      creators: {
        description: 'Müzik sanatçıları ve podcast stüdyoları.',
        columns: {
          creator_id: 'Üretici ID',
          creator_name: 'Sanatçı veya stüdyo adı',
          primary_genre: 'Electronic, Indie, Jazz, Tech Podcast',
          verified: 'Doğrulanmışsa 1, değilse 0',
        },
      },
      tracks: {
        description: 'Yayınlanmış ses parçaları ve bölümler.',
        columns: {
          track_id: 'Parça ID',
          creator_id: 'Üretici ID',
          title: 'Parça veya bölüm başlığı',
          duration_sec: 'Saniye cinsinden toplam süre',
          release_year: 'Yayın yılı',
        },
      },
      listeners: {
        description: 'Kayıtlı yayın aboneleri.',
        columns: {
          listener_id: 'Dinleyici ID',
          username: 'Dinleyici kullanıcı adı',
          plan: 'Free, Standard veya HiFi Plus',
          country: 'Ülke kodu',
        },
      },
      streams: {
        description: 'Dinlenen süre ve atlama durumu içeren oynatma olayları.',
        columns: {
          stream_id: 'Oynatma olayı ID',
          track_id: 'Parça ID',
          listener_id: 'Dinleyici ID',
          played_sec: 'Gerçekten dinlenen saniye',
          skipped: 'Erken atlandıysa 1, tamamlandıysa 0',
          stream_date: 'Yayın tarihi (YYYY-AA-GG)',
        },
      },
      playlists: {
        description: 'Dinleyici planları genelinde küratörlü kullanıcı çalma listeleri.',
        columns: {
          playlist_id: 'Çalma listesi ID',
          listener_id: 'Sahip dinleyici ID',
          playlist_name: 'Çalma listesi başlığı',
          is_public: 'Herkese açıksa 1, özelse 0',
          created_date: 'Oluşturulma ISO tarihi',
        },
      },
      creator_payouts: {
        description: 'Sanatçı ve stüdyolara yapılan aylık telif hakediş ödemeleri.',
        columns: {
          payout_id: 'Ödeme defteri ID',
          creator_id: 'Alıcı üretici ID',
          period_month: 'Mutabakat ayı (YYYY-AA)',
          gross_royalty_usd: 'Telif hakediş tutarı (USD)',
          payout_status: 'paid, scheduled veya held',
        },
      },
    },
  },
};

export function getLocalizedDataset(dataset: DatasetDefinition, locale: Locale): DatasetDefinition {
  if (locale !== 'tr') return dataset;
  const tr = DATASETS_TR[dataset.id];
  if (!tr) return dataset;
  return {
    ...dataset,
    name: tr.name,
    domain: tr.domain,
    summary: tr.summary,
    samplePrompts: tr.samplePrompts,
    tables: dataset.tables.map((tbl) => {
      const tblTr = tr.tables[tbl.name];
      if (!tblTr) return tbl;
      return {
        ...tbl,
        description: tblTr.description,
        columns: tbl.columns.map((col) => ({
          ...col,
          description: tblTr.columns[col.name] ?? col.description,
        })),
      };
    }),
  };
}

const RANK_TIERS_TR: Record<string, { name: string; summary: string }> = {
  'Data Apprentice': {
    name: 'Veri Çırağı',
    summary: 'Temel filtreleme, sıralama ve projeksiyonu öğreniyor',
  },
  'Query Analyst': {
    name: 'Sorgu Analisti',
    summary: 'Metrikleri topluyor ve ilişkisel tabloları birleştiriyor',
  },
  'Schema Architect': {
    name: 'Şema Mimarı',
    summary: 'Çok adımlı CTE’ler ve ilişkili alt sorgular kuruyor',
  },
  'Pipeline Engineer': {
    name: 'Veri Hattı Mühendisi',
    summary: 'Pencere çerçeveleri ve analitik sıralamada ustalaşıyor',
  },
  'Principal SQL Master': {
    name: 'Baş SQL Ustası',
    summary: 'Sıfırdan uzmanlığa fiziksel sorgu planlarını optimize ediyor',
  },
};

export function getLocalizedRankTier(rank: RankTier, locale: Locale): RankTier {
  if (locale !== 'tr') return rank;
  const tr = RANK_TIERS_TR[rank.name];
  return tr ? { ...rank, name: tr.name, summary: tr.summary } : rank;
}

const BADGES_TR: Record<
  string,
  { name: string; description: string; category: BadgeDefinition['category']; criteriaText: string }
> = {
  first_query: {
    name: 'İlk Sorgu Ustası',
    description: 'Çalışma alanında ilk SQL görevinizi veya engineering ticket’ınızı gönderip doğruladınız.',
    category: 'Consistency',
    criteriaText: '1 görev veya ticket tamamla',
  },
  data_explorer: {
    name: 'Veri Kaşifi',
    description: '3 veya daha fazla farklı veri setinin şemalarını inceleyip sorgu çalıştırdınız.',
    category: 'Exploration',
    criteriaText: '3+ veri seti keşfet',
  },
  tier1_complete: {
    name: 'Temel Kurucu',
    description: 'SELECT, WHERE, desen eşleme, NULL kontrolleri ve DISTINCT konularında ustalaştınız.',
    category: 'Mastery',
    criteriaText: 'Tüm Seviye 1 görevlerini tamamla',
  },
  tier2_complete: {
    name: 'Kümeleme Stratejisti',
    description: 'GROUP BY, HAVING, CASE WHEN ve NULL güvenli COALESCE mantığını yönetiyorsunuz.',
    category: 'Mastery',
    criteriaText: 'Tüm Seviye 2 görevlerini tamamla',
  },
  tier3_complete: {
    name: 'Join Fısıldayıcısı',
    description: 'Çok tablolu şemaları, anti-joinleri ve öz-ilişkili hiyerarşileri bağladınız.',
    category: 'Mastery',
    criteriaText: 'Tüm Seviye 3 görevlerini tamamla',
  },
  tier4_complete: {
    name: 'CTE Mimarı',
    description: 'Alt sorgular, EXISTS ve WITH CTE bloklarıyla temiz analitik hatlar kurdunuz.',
    category: 'Mastery',
    criteriaText: 'Tüm Seviye 4 görevlerini tamamla',
  },
  tier5_complete: {
    name: 'Uzman Sorgu Mühendisi',
    description: 'Tüm pencere fonksiyonu ve fiziksel sorgu planı optimizasyon görevlerini çözdünüz.',
    category: 'Mastery',
    criteriaText: 'Tüm Seviye 5 görevlerini tamamla',
  },
  hint_purist: {
    name: 'İpucusuz Safist',
    description: 'Eğitmen ipucu açmadan bağımsız problem çözme becerisi gösterdiniz.',
    category: 'Precision',
    criteriaText: '0 ipucu kullanarak 5 görev çöz',
  },
  window_wizard: {
    name: 'Pencere Sihirbazı',
    description: 'OVER() ve LAG() ile analitik çerçeveleri bölümleyip sıraladınız.',
    category: 'Mastery',
    criteriaText: 'Herhangi bir Seviye 5 pencere fonksiyonu görevini çöz',
  },
  index_optimizer: {
    name: 'İndeks Optimize Edici',
    description: 'Hedefli bir SQLite indeksi tasarlayarak tam tablo taramasını ortadan kaldırdınız.',
    category: 'Precision',
    criteriaText: 'İndeks Optimizasyonu Laboratuvarını tamamla',
  },
  scenario_creator: {
    name: 'Senaryo Tasarımcısı',
    description: 'Çalışma alanı için özel bir SQL pratik senaryosu yazıp doğruladınız.',
    category: 'Exploration',
    criteriaText: '1 özel pratik senaryosu oluştur',
  },
  streak_7: {
    name: 'İvme Serisi',
    description: 'Birden fazla görev boyunca kesintisiz odaklanmış bir çözüm serisi sürdürdünüz.',
    category: 'Consistency',
    criteriaText: '5+ çözüm serisine ulaş',
  },
  lesson_scholar: {
    name: 'Ders Bilgini',
    description: 'Temelden uzmanlığa en az 8 etkileşimli SQL kavram dersini tamamladınız.',
    category: 'Mastery',
    criteriaText: '8+ etkileşimli dersi tamamla',
  },
  zero_to_expert: {
    name: 'Sıfırdan Uzmanlığa',
    description: '6 veri setindeki 36 görevlik tüm SQL müfredatını tamamladınız.',
    category: 'Mastery',
    criteriaText: '36 müfredat görevinin tamamını çöz',
  },
  ticket_triager: {
    name: 'Ticket Çözümleyicisi',
    description: 'Mühendislik ticket kuyruğundan 10 SQL talebini başarıyla doğrulayıp kapattınız.',
    category: 'Consistency',
    criteriaText: '10 engineering ticket çöz',
  },
  ticket_specialist: {
    name: 'Kıdemli Ticket Uzmanı',
    description: 'Mühendislik ticket kuyruğunda 50 SQL talebi için üretim düzeyinde sorgu teslim ettiniz.',
    category: 'Mastery',
    criteriaText: '50 engineering ticket çöz',
  },
};

export function getLocalizedBadge(badge: BadgeDefinition, locale: Locale): BadgeDefinition {
  if (locale !== 'tr') return badge;
  const tr = BADGES_TR[badge.id];
  return tr ? { ...badge, ...tr } : badge;
}

export function localizeBadgeCategory(category: BadgeDefinition['category'], locale: Locale): string {
  if (locale !== 'tr') return category;
  switch (category) {
    case 'Mastery':
      return 'Ustalık';
    case 'Exploration':
      return 'Keşif';
    case 'Precision':
      return 'Hassasiyet';
    case 'Consistency':
      return 'İstikrar';
  }
}

const DIALECTS_TR: Record<SqlDialectId, { engineLabel: string; summary: string }> = {
  sqlite: {
    engineLabel: 'Yerleşik Çalışma Alanı Motoru',
    summary: 'Tarayıcı içi çekirdek veritabanını güçlendiren gömülü, dinamik tipli SQL motoru.',
  },
  postgresql: {
    engineLabel: 'Canlı Çoklu Lehçe Modu',
    summary: 'DATE_TRUNC, ILIKE, :: tip dönüşümü, EXTRACT ve STRING_AGG destekleyen kurumsal RDBMS.',
  },
  mysql: {
    engineLabel: 'Canlı Çoklu Lehçe Modu',
    summary: 'DATE_FORMAT, CONCAT, YEAR/MONTH, DATEDIFF ve SHOW TABLES destekleyen web RDBMS.',
  },
  tsql: {
    engineLabel: 'Canlı Çoklu Lehçe Modu',
    summary: 'TOP N, DATETRUNC, ISNULL, LEN, LEFT/RIGHT ve [köşeli parantez] destekleyen Microsoft T-SQL.',
  },
  oracle: {
    engineLabel: 'Canlı Çoklu Lehçe Modu',
    summary: 'NVL/NVL2, TO_CHAR, TRUNC, SYSDATE, DUAL ve FETCH FIRST destekleyen Oracle veritabanı SQL’i.',
  },
};

export function getLocalizedDialectInfo(info: SqlDialectInfo, locale: Locale): SqlDialectInfo {
  if (locale !== 'tr') return info;
  const tr = DIALECTS_TR[info.id];
  return tr ? { ...info, ...tr } : info;
}

const STATEMENT_CATS_TR: Record<
  SqlStatementCategory['code'],
  { name: string; purpose: string; sandboxSupport: string }
> = {
  DQL: {
    name: 'Veri Sorgulama Dili (DQL)',
    purpose: 'Depolanan veriyi değiştirmeden satırları okuyun, filtreleyin, birleştirin, kümeleyin ve sıralayın.',
    sandboxSupport: '5 SQL lehçesinin tamamında tam canlı yürütme',
  },
  DDL: {
    name: 'Veri Tanımlama Dili (DDL)',
    purpose: 'Veritabanı yapısını, kısıtlamaları, tabloları ve B-Tree indekslerini tanımlayın veya değiştirin.',
    sandboxSupport: 'Çalışma Alanında canlı yürütme (VT Sıfırla temiz veriyi geri yükler)',
  },
  DML: {
    name: 'Veri İşleme Dili (DML)',
    purpose: 'Yeni satırlar ekleyin, mevcut değerleri güncelleyin veya eski kayıtları silin.',
    sandboxSupport: 'Çalışma Alanında canlı yürütme (VT Sıfırla temiz veriyi geri yükler)',
  },
  TCL: {
    name: 'İşlem Kontrol Dili (TCL)',
    purpose: 'Birden çok DML yazma işlemini ya hep ya hiç (atomik) iş birimleri halinde gruplayın.',
    sandboxSupport: 'Canlı çalışma alanı transaction’larında desteklenir',
  },
  DCL: {
    name: 'Veri Kontrol Dili (DCL)',
    purpose: 'Şemalar, tablolar ve görünümler üzerinde kullanıcı/rol erişim yetkilerini yönetin.',
    sandboxSupport: 'PostgreSQL / MySQL / SQL Server / Oracle yetki modeli',
  },
};

export function getLocalizedStatementCategory(
  cat: SqlStatementCategory,
  locale: Locale
): SqlStatementCategory {
  if (locale !== 'tr') return cat;
  const tr = STATEMENT_CATS_TR[cat.code];
  return tr ? { ...cat, ...tr } : cat;
}

const DATA_TYPE_ROWS_TR: Record<string, { concept: string; guidance: string }> = {
  'Whole Numbers / IDs': {
    concept: 'Tam Sayılar / Kimlikler (ID)',
    guidance: 'Satır ID’leri veya sayaçlar 2,14 milyarı aşabilecekse BIGINT / NUMBER(19) kullanın.',
  },
  'Monetary / Exact Decimal': {
    concept: 'Parasal / Kesin Ondalık',
    guidance: 'Üretimde para tutarları için kayan noktalı FLOAT/REAL yerine DECIMAL/NUMERIC tercih edin.',
  },
  'Text / Strings': {
    concept: 'Metin / Karakter Dizileri',
    guidance: 'Unicode güvenliği için T-SQL’de NVARCHAR ve Oracle’da AL32UTF8 VARCHAR2 kullanın.',
  },
  'Boolean Flags': {
    concept: 'Mantıksal (Boolean) Bayraklar',
    guidance: 'Mantıksal sütunları is_ veya has_ önekiyle adlandırın (ör. is_active, is_delayed).',
  },
  'Dates & Timestamps': {
    concept: 'Tarihler ve Zaman Damgaları',
    guidance: 'Zaman damgalarını her zaman UTC olarak ve kronolojik sıralama için ISO-8601 (YYYY-AA-GG) formatında saklayın.',
  },
  'Semi-Structured JSON': {
    concept: 'Yarı Yapılandırılmış JSON',
    guidance: 'PostgreSQL JSONB, hızlı anahtar aramaları için GIN indekslemeyi destekler.',
  },
};

export function getLocalizedDataTypeRow(row: SqlDataTypeRow, locale: Locale): SqlDataTypeRow {
  if (locale !== 'tr') return row;
  const tr = DATA_TYPE_ROWS_TR[row.concept];
  return tr ? { ...row, ...tr } : row;
}

const SNIPPETS_TR: Record<string, { title: string; summary: string; gotcha?: string }> = {
  date_monthly_truncation: {
    title: 'Aylık Kohort Gruplama',
    summary: 'Aktif SQL lehçe fonksiyonunu kullanarak ISO tarih/zaman damgalarını aylık sepetlere yuvarlayın.',
    gotcha: 'İndekslerin çalışmaya devam etmesi için WHERE filtrelerini ham >= ve < sınırlarıyla yazın; tarih kesmeyi yalnızca SELECT/GROUP BY içinde kullanın.',
  },
  date_sargable_range: {
    title: 'SARGable Yarı Açık Tarih Aralığı Filtresi',
    summary: 'Sütunu fonksiyon içine almadan >= başlangıç AND < sonraki_başlangıç ile tam bir ayı veya çeyreği filtreleyin.',
    gotcha: 'Saat bileşeni içeren zaman damgalarında BETWEEN kullanmaktan kaçının (23:59:59 sınır vakalarını kaçırabilir).',
  },
  date_day_of_week_cohort: {
    title: 'Haftanın Günü Aktivite Dağılımı',
    summary: 'SQLite hafta günü tam sayılarını (0 = Pazar .. 6 = Cumartesi) okunabilir gün adlarına eşleyin.',
  },
  date_lag_days_between: {
    title: 'Ardışık Olaylar Arasında Geçen Gün',
    summary: 'Sıralı zaman damgaları arasındaki gün farkını ölçmek için julianday() ve LAG() fonksiyonlarını birleştirin.',
  },
  cte_multi_stage_pipeline: {
    title: 'Çok Aşamalı Metrik Kümeleme CTE’si',
    summary: 'Karmaşık iş mantığını okunabilir adımlara bölün: önce varlıkları kümeleyin, ardından kıyaslayın.',
  },
  cte_dedup_latest: {
    title: 'Varlık Başına En Güncel Kaydı Tekilleştirme',
    summary: 'CTE içinde ROW_NUMBER() kullanıp rn = 1 ile her üst kayıt için yalnızca en yeni satırı alın.',
  },
  cte_recursive_sequence: {
    title: 'Özyinelemeli (Recursive) CTE Tarih / Sayı Omurgası',
    summary: 'Boşluksuz raporlama için WITH RECURSIVE ile kesintisiz takvim veya sayı serisi üretin.',
    gotcha: 'Sonsuz döngüleri önlemek için özyinelemeli üyede mutlaka kesin bir durdurma koşulu bulundurun.',
  },
  join_left_anti_unmatched: {
    title: 'LEFT JOIN Anti-Join (Eşleşmeyen Üst Kayıtlar)',
    summary: 'WHERE child.pk IS NULL kontrolüyle hiç eşleşen alt satırı olmayan üst kayıtları bulun.',
    gotcha: 'IS NULL kontrolü yapmıyorsanız sağ tablo filtrelerini asla WHERE içine koymayın; ON içine yazın.',
  },
  join_not_exists_safe: {
    title: 'NOT EXISTS ile NULL Güvenli Hariç Tutma',
    summary: 'NOT IN (SELECT ...) NULL tuzağına düşmeden eşleşen kayıtları güvenli biçimde dışlayın.',
  },
  join_multi_table_summary: {
    title: 'Pay Yüzdeli Çoklu Tablo Birleştirme',
    summary: 'Üst kayıt başına alt satırları kümeleyin ve genel toplam içindeki yüzde payını hesaplayın.',
  },
  join_self_comparison: {
    title: 'Öz-Birleştirme (Self-Join) İkili Karşılaştırma',
    summary: 'Tekrarlı veya ayna satırlar olmadan benzersiz çiftleri karşılaştırmak için tabloyu a.id < b.id ile kendisine bağlayın.',
  },
  win_running_total: {
    title: 'Açık Çerçeveli Hareketli Kümülatif Toplam',
    summary: 'Deterministik satır satır kümülatif toplamlar için ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW kullanın.',
    gotcha: 'ROWS BETWEEN belirtilmezse varsayılan olarak RANGE BETWEEN kullanılır ve eşit anahtarlı satırları birlikte toplar.',
  },
  win_top_n_per_group: {
    title: 'DENSE_RANK() ile Kategori Başına İlk N',
    summary: 'Üst/kategori bazında bölümleyin ve dış sorguda yalnızca rnk <= 3 olanları tutun.',
  },
  agg_conditional_pivot: {
    title: 'Koşullu Oran Pivotu (SUM içinde CASE)',
    summary: 'Alt sorgu olmadan tek taramada birden çok segment sayımı ve ondalıklı yüzde hesaplayın.',
    gotcha: 'SQLite’ta tam sayı bölmesinin yüzdeleri 0’a yuvarlamaması için payı 100.0 (ondalıklı) ile çarpın.',
  },
};

export function getLocalizedSnippetTemplate(
  item: SqlSnippetTemplate,
  locale: Locale
): SqlSnippetTemplate {
  if (locale !== 'tr') return item;
  const tr = SNIPPETS_TR[item.id];
  return tr ? { ...item, ...tr } : item;
}

export function localizeSnippetCategory(cat: 'All' | SnippetCategory, locale: Locale): string {
  if (locale !== 'tr') return cat;
  switch (cat) {
    case 'All':
      return 'Tümü';
    case 'Date Handling':
      return 'Tarih İşleme';
    case 'Common Table Expressions':
      return 'Ortak Tablo İfadeleri (CTE)';
    case 'Complex Joins':
      return 'Karmaşık Birleştirmeler';
    case 'Window Functions':
      return 'Pencere Fonksiyonları';
    case 'Aggregations & Nulls':
      return 'Kümeleme & NULL Yönetimi';
  }
}

export function localizeLearningGoal(goal: LearningGoal, locale: Locale): string {
  if (locale !== 'tr') return goal;
  switch (goal) {
    case 'Filtering & Null Hygiene':
      return 'Filtreleme ve NULL Hijyeni';
    case 'Aggregations & KPIs':
      return 'Kümelemeler ve KPI’lar';
    case 'Multi-Table Joins':
      return 'Çoklu Tablo Birleştirmeleri';
    case 'Subqueries & CTEs':
      return 'Alt Sorgular ve CTE’ler';
    case 'Window Functions & Ranking':
      return 'Pencere Fonksiyonları ve Sıralama';
    case 'Query Optimization & Indexing':
      return 'Sorgu Optimizasyonu ve İndeksleme';
  }
}

export function localizeDifficulty(diff: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert', locale: Locale): string {
  if (locale !== 'tr') return diff;
  switch (diff) {
    case 'Beginner':
      return 'Başlangıç';
    case 'Intermediate':
      return 'Orta';
    case 'Advanced':
      return 'İleri';
    case 'Expert':
      return 'Uzman';
  }
}

const TAILORED_DRILLS_TR: Record<string, { title: string; prompt: string; hint: string }> = {
  // Ecommerce
  'Promo Code & Discount Order Audit': {
    title: 'Promosyon Kodu ve İndirimli Sipariş Denetimi',
    prompt: 'discount_code alanı dolu (IS NOT NULL) olan tüm tamamlanmış (completed) siparişler için order_id, customer_id, order_date ve discount_code sütunlarını order_date ASC sırasıyla getirin.',
    hint: "status = 'completed' koşulunun yanında discount_code IS NOT NULL kullanın.",
  },
  'Inventory Valuation by Product Category': {
    title: 'Ürün Kategorisine Göre Stok Değerlemesi',
    prompt: 'products tablosundan kategori bazında sku_count ve total_inventory_cost (ROUND(SUM(stock_qty * unit_cost), 2)) değerlerini hesaplayıp total_inventory_cost DESC olarak sıralayın.',
    hint: 'category ile gruplayın ve total_inventory_cost DESC ile sıralayın.',
  },
  'Revenue by Customer Segment & Country': {
    title: 'Müşteri Segmenti ve Ülkeye Göre Gelir',
    prompt: "Yalnızca tamamlanmış (completed) siparişler için customers ve orders tablolarını birleştirin. segment, country, order_count ve total_revenue (2 ondalığa yuvarlı) sütunlarını total_revenue DESC sırasıyla döndürün.",
    hint: 'c.segment ve c.country ile gruplamadan önce o.status = \'completed\' filtresini uygulayın.',
  },
  'Zero-Cancellation Customers Check (CTE)': {
    title: 'İptalsiz Müşteri Kontrolü (CTE + LEFT JOIN)',
    prompt: "cancelled_orders adlı bir WITH CTE ile müşteri başına status = 'cancelled' sipariş sayılarını hesaplayın; 0 iptal siparişi olan müşteriler için customer_id, full_name ve COALESCE(co.cancelled_count, 0) AS cancelled_count değerlerini customer_id ASC sırasıyla döndürün.",
    hint: 'CTE ile LEFT JOIN yapın ve = 0 filtrelemeden önce co.cancelled_count değerini COALESCE(..., 0) içine alın.',
  },
  'Customer Order Sequence & Spend Rank': {
    title: 'Müşteri Sipariş Sırası ve Harcama Sıralaması',
    prompt: "Tamamlanmış siparişler için order_id, customer_id, order_date, total_amount ve ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date ASC) AS order_seq sütunlarını customer_id ASC, order_seq ASC sırasıyla getirin.",
    hint: 'OVER() içinde PARTITION BY customer_id ORDER BY order_date ASC kullanın.',
  },
  'Covering Index on Order Items by Product': {
    title: 'Ürün Bazlı Sipariş Kalemleri İçin Kapsayıcı İndeks',
    prompt: 'order_items(product_id, quantity, unit_price) üzerinde idx_order_items_product indeksini oluşturun, ardından product_id = 102 için product_id ve SUM(quantity) AS total_units değerlerini getirin.',
    hint: 'Kapsayıcı indekste ilk sütuna product_id koyun ve Fiziksel Plan sekmesinde USING COVERING INDEX ifadesini doğrulayın.',
  },
  // Healthcare
  'Long Lobby Wait-Time Audit': {
    title: 'Uzun Bekleme Süresi Denetimi',
    prompt: 'appointments tablosundan wait_minutes IS NOT NULL AND wait_minutes >= 15 koşulunu sağlayan satırlar için appt_id, patient_id, visit_date ve wait_minutes sütunlarını wait_minutes DESC sırasıyla getirin.',
    hint: 'wait_minutes IS NOT NULL ile wait_minutes >= 15 koşullarını birleştirin.',
  },
  'Medication Copay & Supply Summary': {
    title: 'İlaç Katkı Payı ve Süre Özeti',
    prompt: 'prescriptions tablosundan medication bazında gruplayarak medication, rx_count ve avg_days_supply (ROUND(AVG(days_supply), 1)) değerlerini rx_count DESC, medication ASC sırasıyla getirin.',
    hint: 'medication ile gruplayın ve ORDER BY rx_count DESC, medication ASC ekleyin.',
  },
  'Patient Prescription Copay Totals': {
    title: 'Hasta Reçete Katkı Payı Toplamları',
    prompt: 'patients, appointments ve prescriptions tablolarını birleştirin. full_name, COUNT(rx.rx_id) AS rx_count ve ROUND(SUM(rx.copay_amount), 2) AS total_copay değerlerini total_copay DESC, full_name ASC sırasıyla getirin.',
    hint: 'Üç tabloyu birleştirdikten sonra p.patient_id, p.full_name ile gruplayın.',
  },
  'Patients With Zero Missed Appointments': {
    title: 'Hiç Randevu Kaçırmamış Hastalar',
    prompt: "NOT EXISTS kullanarak status = 'no_show' randevusu hiç olmamış hastaların patient_id ve full_name sütunlarını patient_id ASC sırasıyla getirin.",
    hint: 'NOT EXISTS içinde a.patient_id = p.patient_id ilişkisini kurun.',
  },
  'Ranking Physicians Within Each Campus': {
    title: 'Her Yerleşkedeki Hekimlerin Sıralaması',
    prompt: 'doctors tablosundan clinic_campus, doctor_name, consult_fee ve DENSE_RANK() OVER (PARTITION BY clinic_campus ORDER BY consult_fee DESC) AS fee_rank sütunlarını clinic_campus ASC, fee_rank ASC, doctor_name ASC sırasıyla döndürün.',
    hint: 'OVER() içinde clinic_campus ile bölümleyip consult_fee DESC ile sıralayın.',
  },
  'Doctor Schedule Lookup Index': {
    title: 'Doktor Randevu Takvimi Arama İndeksi',
    prompt: "appointments(doctor_id, status) üzerinde idx_appt_doctor_status indeksini oluşturun, ardından doctor_id = 11 AND status = 'completed' için appt_id, patient_id, visit_date sütunlarını visit_date ASC sırasıyla getirin.",
    hint: 'Fiziksel Plan sekmesinde SEARCH appointments USING INDEX idx_appt_doctor_status adımını doğrulayın.',
  },
  // SaaS
  'Churned Subscription Audit': {
    title: 'İptal Edilen (Churn) Abonelik Denetimi',
    prompt: 'subscriptions tablosundan churned_at IS NOT NULL olan kayıtlar için sub_id, org_id, plan_tier, mrr_usd ve churned_at sütunlarını churned_at ASC sırasıyla getirin.',
    hint: 'İptal edilmiş sözleşmeleri ayırmak için churned_at IS NOT NULL kullanın.',
  },
  'Active MRR by Subscription Tier': {
    title: 'Abonelik Kademesine Göre Aktif MRR',
    prompt: 'Aktif abonelikler (churned_at IS NULL) için plan_tier, active_orgs (COUNT(*)) ve total_mrr (ROUND(SUM(mrr_usd), 2)) değerlerini total_mrr DESC sırasıyla getirin.',
    hint: 'WHERE churned_at IS NULL filtresinden sonra plan_tier ile gruplayın.',
  },
  'Active Seat Count per Organization': {
    title: 'Organizasyon Başına Aktif Kullanıcı Sayısı',
    prompt: 'organizations ve users tablolarını yalnızca u.is_active = 1 için birleştirin. org_name, region ve active_seats (COUNT(u.user_id)) sütunlarını active_seats DESC, org_name ASC sırasıyla döndürün.',
    hint: 'o.org_id, o.org_name, o.region ile gruplayıp active_seats DESC, o.org_name ASC ile sıralayın.',
  },
  'Slow API / Export Events Above Average Latency': {
    title: 'Ortalamanın Üzerinde Gecikmeli API / Dışa Aktarım Olayları',
    prompt: 'Skaler alt sorgu kullanarak usage_events tablosundan duration_ms > (SELECT AVG(duration_ms) FROM usage_events) olan kayıtların event_id, org_id, event_name ve duration_ms değerlerini duration_ms DESC sırasıyla getirin.',
    hint: 'duration_ms değerini skaler AVG(duration_ms) alt sorgusuyla karşılaştırın.',
  },
  'Latency Rank by Event Type': {
    title: 'Olay Türüne Göre Gecikme Sıralaması',
    prompt: 'usage_events tablosundan event_name, event_id, duration_ms ve RANK() OVER (PARTITION BY event_name ORDER BY duration_ms DESC) AS latency_rank sütunlarını event_name ASC, latency_rank ASC sırasıyla getirin.',
    hint: 'event_name ile bölümleyip duration_ms DESC olarak sıralayın.',
  },
  'Telemetry Event Lookup Index': {
    title: 'Telemetri Olayı Arama İndeksi',
    prompt: "usage_events(org_id, event_name) üzerinde idx_usage_org_event indeksini oluşturun, ardından org_id = 4 AND event_name = 'api_call' için event_id, event_date, duration_ms sütunlarını getirin.",
    hint: 'Fiziksel Plan sekmesinde SEARCH usage_events USING INDEX idx_usage_org_event sonucunu doğrulayın.',
  },
  // Logistics
  'Active In-Transit Shipments': {
    title: 'Aktif Yoldaki Sevkiyatlar',
    prompt: 'shipments tablosundan actual_hours IS NULL olan sevkiyatlar için shipment_id, warehouse_id, carrier_id ve shipped_date sütunlarını shipment_id ASC sırasıyla getirin.',
    hint: 'Henüz teslim edilmemiş sevkiyatları yakalamak için IS NULL kullanın.',
  },
  'Warehouse Dispatch Weight Summary': {
    title: 'Depo Çıkış Ağırlığı Özeti',
    prompt: 'warehouses ve shipments tablolarını birleştirin. hub_code, city, shipment_count ve ROUND(SUM(weight_kg), 1) AS total_weight_kg değerlerini total_weight_kg DESC sırasıyla döndürün.',
    hint: 'Depo sütunlarına göre gruplayıp total_weight_kg DESC ile sıralayın.',
  },
  'Estimated Freight Cost per Shipment': {
    title: 'Sevkiyat Başına Tahmini Navlun Maliyeti',
    prompt: 'shipments ve carriers tablolarını birleştirin. shipment_id, carrier_name, weight_kg ve ROUND(s.weight_kg * c.cost_per_kg, 2) AS freight_cost sütunlarını freight_cost DESC sırasıyla getirin.',
    hint: 'carrier_id üzerinde birleştirdikten sonra s.weight_kg ile c.cost_per_kg değerini çarpın.',
  },
  'Carriers With At Least One SLA Breach': {
    title: 'En Az Bir SLA İhlali Olan Taşıyıcılar',
    prompt: 'EXISTS kullanarak actual_hours > sla_hours olan en az bir sevkiyatı bulunan taşıyıcıların carrier_id, carrier_name ve transport_mode sütunlarını carrier_id ASC sırasıyla getirin.',
    hint: 'EXISTS içinde s.carrier_id = c.carrier_id ilişkisini kurun.',
  },
  'Checkpoint Duration Delta with LAG()': {
    title: 'LAG() ile Kontrol Noktası Süre Farkı',
    prompt: 'delivery_logs tablosundan shipment_id, checkpoint, logged_hour ve logged_hour - LAG(logged_hour, 1, 0) OVER (PARTITION BY shipment_id ORDER BY logged_hour ASC) AS hours_since_prev_step sütunlarını shipment_id ASC, logged_hour ASC sırasıyla getirin.',
    hint: 'LAG(logged_hour, 1, 0) ilk kontrol noktası için varsayılan olarak 0 döndürür.',
  },
  'Checkpoint Timeline Composite Index': {
    title: 'Kontrol Noktası Zaman Çizelgesi Bileşik İndeksi',
    prompt: 'delivery_logs(shipment_id, logged_hour) üzerinde idx_logs_ship_hour indeksini oluşturun, ardından shipment_id = 7001 için log_id, checkpoint, logged_hour sütunlarını logged_hour ASC sırasıyla getirin.',
    hint: 'İndekse (shipment_id, logged_hour) koymak ORDER BY logged_hour için geçici B-Tree sıralamasını ortadan kaldırır.',
  },
  // Fintech
  'Unassigned Direct Credits & Open Alerts': {
    title: 'Doğrudan Alacak Kayıtları Denetimi',
    prompt: "transactions tablosundan merchant_id IS NULL AND status = 'settled' olan işlemlerin tx_id, account_id, tx_type, amount_usd ve tx_date sütunlarını tx_date ASC sırasıyla getirin.",
    hint: 'Doğrudan ACH yatırmalarında merchant_id IS NULL olur.',
  },
  'Transaction Volume by Status': {
    title: 'Duruma Göre İşlem Hacmi',
    prompt: 'transactions tablosundan status ile gruplayarak status, tx_count ve ROUND(SUM(ABS(amount_usd)), 2) AS gross_volume değerlerini gross_volume DESC sırasıyla getirin.',
    hint: 'Borç ve alacakların brüt hacme eklenmesi için ABS(amount_usd) kullanın.',
  },
  'Merchant Spend Breakdown by Category': {
    title: 'Kategoriye Göre Üye İşyeri Harcama Dağılımı',
    prompt: "merchants ve transactions tablolarını yalnızca t.status = 'settled' AND t.tx_type = 'debit' için birleştirin. mcc_category, tx_count ve ROUND(SUM(ABS(t.amount_usd)), 2) AS total_spend değerlerini total_spend DESC sırasıyla getirin.",
    hint: 'Önce gerçekleşen borç işlemlerini filtreleyin, ardından m.mcc_category ile gruplayın.',
  },
  'Accounts With Zero Fraud Alerts': {
    title: 'Hiç Dolandırıcılık Uyarısı Almayan Hesaplar',
    prompt: 'NOT EXISTS kullanarak fraud_alerts tablosunda hiç işaretlenmemiş hesapların account_id, holder_name ve account_type sütunlarını account_id ASC sırasıyla getirin.',
    hint: 'NOT EXISTS içinde t.account_id = a.account_id koşuluyla transactions ve fraud_alerts tablolarını birleştirin.',
  },
  'Largest Debit Rank per Account': {
    title: 'Hesap Başına En Büyük Borç Sıralaması',
    prompt: "Borç işlemleri (tx_type = 'debit') için account_id, tx_id, ABS(amount_usd) AS debit_amt ve DENSE_RANK() OVER (PARTITION BY account_id ORDER BY ABS(amount_usd) DESC) AS amt_rank sütunlarını account_id ASC, amt_rank ASC sırasıyla getirin.",
    hint: 'Pencere ORDER BY içinde ABS(amount_usd) DESC kullanın.',
  },
  'Account Statement Ledger Index': {
    title: 'Hesap Ekstresi Defter İndeksi',
    prompt: "transactions(account_id, status, tx_date) üzerinde idx_tx_acct_status_date indeksini oluşturun, ardından account_id = 1 AND status = 'settled' için tx_id, tx_date, amount_usd sütunlarını tx_date ASC sırasıyla getirin.",
    hint: 'Fiziksel Plan sekmesinde SEARCH transactions USING INDEX idx_tx_acct_status_date adımını kontrol edin.',
  },
  // Media
  'Early Skip Events on Long Tracks': {
    title: 'Erken Atlama (Skip) Olayları',
    prompt: 'streams tablosundan skipped = 1 AND played_sec < 60 olan kayıtlar için stream_id, track_id, played_sec ve stream_date sütunlarını stream_date ASC sırasıyla getirin.',
    hint: 'skipped = 1 ve played_sec < 60 koşullarını birlikte uygulayın.',
  },
  'Listener Plan Engagement Metrics': {
    title: 'Dinleyici Planı Etkileşim Metrikleri',
    prompt: 'listeners ve streams tablolarını birleştirin. l.plan ile gruplayıp plan, total_streams ve ROUND(SUM(s.played_sec) / 60.0, 1) AS total_minutes değerlerini total_minutes DESC sırasıyla getirin.',
    hint: 'Ondalıklı dakikaları korumak için 60 yerine 60.0 ile bölün.',
  },
  'Track Completion Percentage Report': {
    title: 'Parça Tamamlama Yüzdesi Raporu',
    prompt: 'tracks ve streams tablolarını birleştirin. t.title, COUNT(s.stream_id) AS plays ve ROUND(100.0 * AVG(s.played_sec * 1.0 / t.duration_sec), 1) AS avg_completion_pct değerlerini avg_completion_pct DESC sırasıyla getirin.',
    hint: 't.duration_sec ile bölmeden önce s.played_sec değerini 1.0 ile çarpın.',
  },
  'Above-Average Stream Duration Events': {
    title: 'Ortalama Üzeri Dinleme Süresi Olayları',
    prompt: 'WITH CTE veya alt sorgu kullanarak played_sec değeri genel ortalama played_sec değerini aşan yayınlar için stream_id, track_id ve played_sec sütunlarını played_sec DESC sırasıyla getirin.',
    hint: 'played_sec > (SELECT AVG(played_sec) FROM streams) karşılaştırmasını yapın.',
  },
  'Top Played Track per Release Year': {
    title: 'Yayın Yılına Göre En Çok Dinlenen Parça',
    prompt: 'DENSE_RANK() OVER (PARTITION BY t.release_year ORDER BY SUM(s.played_sec) DESC) içeren bir CTE kullanarak her yılın 1 numaralı parçası için release_year, title ve total_played_sec sütunlarını release_year DESC sırasıyla getirin.',
    hint: 'CTE dışında rnk = 1 filtresi uygulayın.',
  },
  'Stream Listener History Index': {
    title: 'Dinleyici Yayın Geçmişi İndeksi',
    prompt: 'streams(listener_id, stream_date) üzerinde idx_streams_listener_date indeksini oluşturun, ardından listener_id = 11 için stream_id, track_id, stream_date sütunlarını stream_date ASC sırasıyla getirin.',
    hint: 'Fiziksel Plan sekmesinde SEARCH streams USING INDEX idx_streams_listener_date adımını inceleyin.',
  },
};

export function getLocalizedTailoredScenario<
  T extends { title: string; prompt: string; hint?: string }
>(scenario: T, locale: Locale): T {
  if (locale !== 'tr') return scenario;
  const tr = TAILORED_DRILLS_TR[scenario.title];
  if (!tr) return scenario;
  return {
    ...scenario,
    title: tr.title,
    prompt: tr.prompt,
    hint: tr.hint,
  };
}
