import type { DatasetId } from '../types';

// Deterministic PRNG so dataset contents and challenge verification are 100% reproducible.
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function next(): number {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function batchInserts(table: string, rows: string[], chunkSize = 200): string {
  const parts: string[] = [];
  for (let i = 0; i < rows.length; i += chunkSize) {
    const slice = rows.slice(i, i + chunkSize);
    parts.push(`INSERT INTO ${table} VALUES\n${slice.join(',\n')};`);
  }
  return parts.join('\n');
}

function isoDate(year: number, dayOffset: number): string {
  const d = new Date(Date.UTC(year, 0, 1 + dayOffset));
  return d.toISOString().slice(0, 10);
}

function buildEcommerceScaleSql(): string {
  const rand = mulberry32(101);
  const firstNames = ['Elena', 'Marcus', 'Priya', 'Tomas', 'Sofia', 'Devon', 'Caleb', 'Yuki', 'Zara', 'Lucas', 'Mina', 'Victor', 'Nora', 'Soren', 'Aria', 'Samir'];
  const lastNames = ['Vance', 'Keller', 'Patel', 'Lindqvist', 'Alvarez', 'Brooks', 'Morita', 'Hassan', 'Novak', 'Mercer', 'Sato', 'Kowalski', 'Reyes', 'Bauer', 'Ibrahim', 'Cho'];
  const segments = ['Consumer', 'Consumer', 'Pro', 'Enterprise'];
  const countries = ['US', 'US', 'UK', 'DE', 'CA', 'FR', 'JP'];
  const statuses = ['completed', 'completed', 'completed', 'completed', 'pending', 'cancelled'];
  const promos = ['NULL', 'NULL', 'NULL', "'SUMMER10'", "'PRO20'", "'CORP15'"];
  const productPrices = [185.0, 540.0, 290.0, 220.0, 85.0, 95.0, 165.0, 45.0];
  const refundReasons = ['defective', 'damaged_transit', 'wrong_item', 'buyer_remorse'];
  const refundStatuses = ['approved', 'approved', 'pending', 'rejected'];

  const custRows: string[] = [];
  for (let id = 11; id <= 260; id++) {
    const fn = firstNames[(id * 3 + Math.floor(rand() * 16)) % firstNames.length];
    const ln = lastNames[(id * 5 + Math.floor(rand() * 16)) % lastNames.length];
    const fullName = `${fn} ${ln}`;
    const hasEmail = rand() > 0.14;
    const email = hasEmail
      ? `'${fn.toLowerCase()}.${ln.toLowerCase()}.${id}@northmail.io'`
      : 'NULL';
    const seg = segments[Math.floor(rand() * segments.length)];
    const country = countries[Math.floor(rand() * countries.length)];
    const signup = isoDate(2025, Math.floor(rand() * 150));
    const referredBy = rand() > 0.45 ? String(1 + Math.floor(rand() * (id - 1))) : 'NULL';
    custRows.push(`(${id}, '${fullName}', ${email}, '${seg}', '${country}', '${signup}', ${referredBy})`);
  }

  const orderRows: string[] = [];
  const itemRows: string[] = [];
  const refundRows: string[] = [];
  let itemId = 26;
  let refundId = 4;

  for (let oid = 1016; oid <= 3215; oid++) {
    const cid = 1 + Math.floor(rand() * 260);
    const odate = isoDate(2025, 150 + Math.floor(rand() * 120));
    const status = statuses[Math.floor(rand() * statuses.length)];
    const promo = promos[Math.floor(rand() * promos.length)];

    const lineCount = rand() > 0.68 ? 2 : 1;
    let total = 0;
    for (let k = 0; k < lineCount; k++) {
      const pIdx = Math.floor(rand() * 8);
      const pid = 101 + pIdx;
      const qty = rand() > 0.85 ? 2 : 1;
      const uPrice = productPrices[pIdx];
      total += qty * uPrice;
      itemRows.push(`(${itemId++}, ${oid}, ${pid}, ${qty}, ${uPrice.toFixed(2)})`);
    }

    orderRows.push(`(${oid}, ${cid}, '${odate}', '${status}', ${total.toFixed(2)}, ${promo})`);

    if ((status === 'cancelled' || (status === 'completed' && rand() > 0.91)) && refundRows.length < 340) {
      const reason = refundReasons[Math.floor(rand() * refundReasons.length)];
      const rstatus = refundStatuses[Math.floor(rand() * refundStatuses.length)];
      const ramount = Math.max(15, Number((total * (0.4 + rand() * 0.6)).toFixed(2)));
      const rdate = isoDate(2025, 155 + Math.floor(rand() * 130));
      refundRows.push(`(${refundId++}, ${oid}, '${reason}', ${ramount.toFixed(2)}, '${rstatus}', '${rdate}')`);
    }
  }

  const reviewRows: string[] = [];
  for (let rid = 7; rid <= 920; rid++) {
    const pid = 101 + Math.floor(rand() * 8);
    const cid = 1 + Math.floor(rand() * 260);
    const rRoll = rand();
    const rating = rRoll > 0.62 ? 5 : rRoll > 0.30 ? 4 : rRoll > 0.14 ? 3 : rRoll > 0.05 ? 2 : 1;
    const verified = rand() > 0.18 ? 1 : 0;
    const revDate = isoDate(2025, 160 + Math.floor(rand() * 130));
    reviewRows.push(`(${rid}, ${pid}, ${cid}, ${rating}, ${verified}, '${revDate}')`);
  }

  return [
    'BEGIN TRANSACTION;',
    batchInserts('customers', custRows),
    batchInserts('orders', orderRows),
    batchInserts('order_items', itemRows),
    batchInserts('product_reviews', reviewRows),
    batchInserts('order_refunds', refundRows),
    'COMMIT;',
  ].join('\n');
}

function buildHealthcareScaleSql(): string {
  const rand = mulberry32(202);
  const firstNames = ['Arthur', 'Maya', 'Carlos', 'Sonia', 'Evelyn', 'Darius', 'Hannah', 'Kenji', 'Clara', 'Oscar', 'Nadia', 'Ethan', 'Fatima', 'Leo', 'Rosa', 'Miles'];
  const lastNames = ['Pendelton', 'Lin', 'Mendez', 'Patel', 'Wright', 'Cole', 'Abbott', 'Watanabe', 'Mercer', 'Diaz', 'Karim', 'Foster', 'Noor', 'Grant', 'Silva', 'Park'];
  const plans = ["'Medicare Plus'", "'BlueHorizon PPO'", "'Aetna Select'", 'NULL'];
  const cities = ['Portland', 'Seattle', 'Tacoma', 'Bellevue', 'Spokane', 'Eugene'];
  const meds = ['Atorvastatin 20mg', 'Lisinopril 10mg', 'Amoxicillin 500mg', 'Sumatriptan 50mg', 'Naproxen 500mg', 'Gabapentin 300mg', 'Metoprolol 25mg', 'Omeprazole 20mg'];
  const labTests = ['Lipid Panel', 'CBC Complete', 'HbA1c Panel', 'Troponin I', 'Thyroid TSH', 'Metabolic Panel', 'Brain MRI Screen', 'Vitamin D 25-OH'];
  const labFlags = ['normal', 'normal', 'normal', 'abnormal', 'critical', 'pending'];
  const claimStatuses = ['paid', 'paid', 'paid', 'submitted', 'denied'];

  const patientRows: string[] = [];
  for (let pid = 9; pid <= 268; pid++) {
    const fn = firstNames[pid % firstNames.length];
    const ln = lastNames[(pid * 7) % lastNames.length];
    const birthYear = 1952 + Math.floor(rand() * 52);
    const plan = plans[Math.floor(rand() * plans.length)];
    const city = cities[Math.floor(rand() * cities.length)];
    patientRows.push(`(${pid}, '${fn} ${ln}', ${birthYear}, ${plan}, '${city}')`);
  }

  const extraDoctors = [
    "(17, 'Dr. Simone Laurent', 'Cardiology', 'West', 255.00)",
    "(18, 'Dr. Benjamin Cho', 'Orthopedics', 'North', 215.00)",
    "(19, 'Dr. Priya Raman', 'Neurology', 'West', 290.00)",
    "(20, 'Dr. Lucas Meyer', 'Primary Care', 'Central', 145.00)",
  ];

  // Keep Dr. 11, 12, 14, 17, 19 free of no_show so anti-join challenges remain meaningful
  const noShowDoctors = new Set([13, 15, 16, 18, 20]);
  const apptRows: string[] = [];
  const rxRows: string[] = [];
  const labRows: string[] = [];
  const claimRows: string[] = [];
  let rxId = 309;
  let labId = 406;
  let claimId = 506;

  for (let aid = 215; aid <= 2264; aid++) {
    const pid = 1 + Math.floor(rand() * 268);
    const did = 11 + Math.floor(rand() * 10);
    const vdate = isoDate(2025, 180 + Math.floor(rand() * 100));
    const r = rand();
    let status = 'completed';
    if (r > 0.88) {
      status = 'cancelled';
    } else if (r > 0.78 && noShowDoctors.has(did)) {
      status = 'no_show';
    }
    const wait = status === 'completed' ? String(5 + Math.floor(rand() * 28)) : 'NULL';
    apptRows.push(`(${aid}, ${pid}, ${did}, '${vdate}', '${status}', ${wait})`);

    if (status === 'completed') {
      if (rand() > 0.38) {
        const med = meds[Math.floor(rand() * meds.length)];
        const days = [10, 14, 30, 60, 90][Math.floor(rand() * 5)];
        const copay = [8, 10, 12, 15, 18, 25][Math.floor(rand() * 6)];
        rxRows.push(`(${rxId++}, ${aid}, '${med}', ${days}, ${copay.toFixed(2)})`);
      }

      if (rand() > 0.48) {
        const testName = labTests[Math.floor(rand() * labTests.length)];
        const flag = labFlags[Math.floor(rand() * labFlags.length)];
        const turnaround = flag === 'pending' ? 'NULL' : String(flag === 'critical' ? 2 + Math.floor(rand() * 6) : 8 + Math.floor(rand() * 44));
        labRows.push(`(${labId++}, ${aid}, '${testName}', '${flag}', ${turnaround})`);
      }

      if (rand() > 0.35) {
        const cstatus = claimStatuses[Math.floor(rand() * claimStatuses.length)];
        const billed = 140 + Math.floor(rand() * 340);
        const covered = cstatus === 'paid' ? Number((billed * (0.7 + rand() * 0.25)).toFixed(2)) : 0;
        const sdate = isoDate(2025, 181 + Math.floor(rand() * 102));
        claimRows.push(`(${claimId++}, ${aid}, ${billed.toFixed(2)}, ${covered.toFixed(2)}, '${cstatus}', '${sdate}')`);
      }
    }
  }

  return [
    'BEGIN TRANSACTION;',
    batchInserts('patients', patientRows),
    batchInserts('doctors', extraDoctors),
    batchInserts('appointments', apptRows),
    batchInserts('prescriptions', rxRows),
    batchInserts('lab_orders', labRows),
    batchInserts('insurance_claims', claimRows),
    'COMMIT;',
  ].join('\n');
}

function buildSaasScaleSql(): string {
  const rand = mulberry32(303);
  const prefixes = ['Orbit', 'Vertex', 'Pulse', 'Beacon', 'Strata', 'Cascade', 'Vector', 'Helix', 'Lumen', 'Cobalt'];
  const suffixes = ['Cloud', 'Data', 'AI', 'Pay', 'Labs', 'Metrics', 'Stack', 'Ops'];
  const industries = ['Fintech', 'DevTools', 'AI', 'Media'];
  const regions = ['NA', 'EMEA', 'APAC'];
  const events = ['deploy_pipeline', 'api_call', 'invite_member', 'export_csv'];
  const severities = ['low', 'medium', 'high', 'critical'];
  const ticketCats = ['auth', 'billing', 'pipeline', 'api_rate'];
  const paidStatuses = ['paid', 'paid', 'paid', 'open', 'past_due'];
  const plans: [string, number][] = [
    ['Starter', 99.0],
    ['Growth', 490.0],
    ['Scale', 1490.0],
  ];

  const orgRows: string[] = [];
  const userRows: string[] = [];
  const subRows: string[] = [];
  const invoiceRows: string[] = [];
  let userId = 25;
  let subId = 508;
  let invoiceId = 3006;

  for (let oid = 8; oid <= 157; oid++) {
    const name = `${prefixes[oid % prefixes.length]} ${suffixes[(oid * 3) % suffixes.length]} ${oid}`;
    const ind = industries[oid % industries.length];
    const reg = regions[oid % regions.length];
    const created = isoDate(2025, Math.floor(rand() * 140));
    orgRows.push(`(${oid}, '${name}', '${ind}', '${reg}', '${created}')`);

    const seatCount = 2 + (oid % 4);
    for (let s = 0; s < seatCount; s++) {
      const role = s === 0 ? 'admin' : s % 2 === 0 ? 'viewer' : 'developer';
      const active = rand() > 0.12 ? 1 : 0;
      userRows.push(`(${userId++}, ${oid}, '${role}', ${active})`);
    }

    const [tier, mrr] = plans[oid % plans.length];
    const started = isoDate(2025, 10 + Math.floor(rand() * 140));
    const churned = tier === 'Starter' && rand() > 0.65 ? `'${isoDate(2025, 170 + Math.floor(rand() * 60))}'` : 'NULL';
    const currentSubId = subId++;
    subRows.push(`(${currentSubId}, ${oid}, '${tier}', ${mrr.toFixed(2)}, '${started}', ${churned})`);

    const invCount = 4 + (oid % 3);
    for (let m = 0; m < invCount; m++) {
      const pstat = churned !== 'NULL' && m === invCount - 1 ? 'past_due' : paidStatuses[Math.floor(rand() * paidStatuses.length)];
      const issued = isoDate(2025, 150 + m * 30);
      invoiceRows.push(`(${invoiceId++}, ${currentSubId}, ${oid}, ${mrr.toFixed(2)}, '${pstat}', '${issued}')`);
    }
  }

  // Keep org_id = 3 (Nordic Stream) with 0 usage_events for anti-join correctness
  const activeOrgs = Array.from({ length: 156 }, (_, idx) => (idx + 1 >= 3 ? idx + 2 : idx + 1));
  const eventRows: string[] = [];
  for (let eid = 911; eid <= 3410; eid++) {
    const oid = activeOrgs[Math.floor(rand() * activeOrgs.length)];
    const ev = events[Math.floor(rand() * events.length)];
    const edate = isoDate(2025, 180 + Math.floor(rand() * 90));
    const latency = ev === 'api_call' ? 25 + Math.floor(rand() * 90) : ev === 'export_csv' ? 400 + Math.floor(rand() * 700) : 110 + Math.floor(rand() * 480);
    eventRows.push(`(${eid}, ${oid}, '${ev}', '${edate}', ${latency})`);
  }

  const supportRows: string[] = [];
  for (let tid = 1205; tid <= 1824; tid++) {
    const oid = 1 + Math.floor(rand() * 157);
    const sev = severities[Math.floor(rand() * severities.length)];
    const cat = ticketCats[Math.floor(rand() * ticketCats.length)];
    const respMins = rand() > 0.08 ? String(6 + Math.floor(rand() * 180)) : 'NULL';
    const resolved = rand() > 0.16 ? `'${isoDate(2025, 185 + Math.floor(rand() * 95))}'` : 'NULL';
    supportRows.push(`(${tid}, ${oid}, '${sev}', '${cat}', ${respMins}, ${resolved})`);
  }

  return [
    'BEGIN TRANSACTION;',
    batchInserts('organizations', orgRows),
    batchInserts('users', userRows),
    batchInserts('subscriptions', subRows),
    batchInserts('usage_events', eventRows),
    batchInserts('support_tickets', supportRows),
    batchInserts('invoices', invoiceRows),
    'COMMIT;',
  ].join('\n');
}

function buildLogisticsScaleSql(): string {
  const rand = mulberry32(404);
  const extraWarehouses = [
    "(5, 'DFW', 'Dallas', 5300)",
    "(6, 'FRA', 'Frankfurt', 6100)",
    "(7, 'NRT', 'Tokyo', 4900)",
    "(8, 'YYZ', 'Toronto', 4400)",
  ];
  const extraCarriers = [
    "(14, 'Nordic Air Freight', 'Air', 4.65)",
    "(15, 'Atlas Roadway', 'Ground', 1.55)",
    "(16, 'Atlantic Container', 'Ocean', 0.82)",
  ];

  const slaByCarrier: Record<number, number> = {
    10: 24,
    11: 48,
    12: 144,
    13: 36,
    14: 24,
    15: 48,
    16: 168,
  };
  const portCodes = ['USORD', 'USLAX', 'NLRTM', 'SGSIN', 'DEFRK', 'JPNRT'];
  const inspStatuses = ['cleared', 'cleared', 'cleared', 'held', 'flagged'];
  const destCities = ['New York', 'Miami', 'Berlin', 'London', 'Osaka', 'Seoul', 'Zurich', 'Vancouver', 'Austin', 'Lyon'];

  const shipRows: string[] = [];
  const logRows: string[] = [];
  const customsRows: string[] = [];
  let logId = 9;
  let clearanceId = 905;

  for (let sid = 7011; sid <= 9010; sid++) {
    const wid = 1 + Math.floor(rand() * 8);
    const cid = 10 + Math.floor(rand() * 7);
    const sla = slaByCarrier[cid];
    const weight = (45 + rand() * (sla >= 144 ? 1450 : 480)).toFixed(1);
    const inTransit = rand() > 0.93;
    const delayed = rand() > 0.72;
    const actual = inTransit
      ? 'NULL'
      : String(Math.max(4, delayed ? sla + 2 + Math.floor(rand() * 14) : sla - Math.floor(rand() * Math.max(2, Math.floor(sla * 0.25)))));
    const sdate = isoDate(2025, 210 + Math.floor(rand() * 75));
    shipRows.push(`(${sid}, ${wid}, ${cid}, ${weight}, ${sla}, ${actual}, '${sdate}')`);

    if (rand() > 0.42) {
      logRows.push(`(${logId++}, ${sid}, 'Hub Departed', ${1 + Math.floor(rand() * 3)})`);
      if (!inTransit) {
        logRows.push(`(${logId++}, ${sid}, 'Delivered', ${actual})`);
      }
    }

    if (rand() > 0.66) {
      const port = portCodes[Math.floor(rand() * portCodes.length)];
      const istat = inTransit && rand() > 0.5 ? 'held' : inspStatuses[Math.floor(rand() * inspStatuses.length)];
      const duty = (25 + Number(weight) * (0.18 + rand() * 0.22)).toFixed(2);
      const chours = istat === 'held' ? 'NULL' : String(3 + Math.floor(rand() * 24));
      customsRows.push(`(${clearanceId++}, ${sid}, '${port}', '${istat}', ${duty}, ${chours})`);
    }
  }

  const routeRows: string[] = [];
  for (let rid = 6; rid <= 105; rid++) {
    const wid = 1 + (rid % 8);
    const cid = 10 + (rid % 7);
    const dcity = destCities[(rid * 3) % destCities.length];
    const dist = 350 + Math.floor(rand() * 9200);
    const active = rand() > 0.12 ? 1 : 0;
    routeRows.push(`(${rid}, ${wid}, '${dcity}', ${dist}, ${cid}, ${active})`);
  }

  return [
    'BEGIN TRANSACTION;',
    batchInserts('warehouses', extraWarehouses),
    batchInserts('carriers', extraCarriers),
    batchInserts('shipments', shipRows),
    batchInserts('delivery_logs', logRows),
    batchInserts('customs_clearances', customsRows),
    batchInserts('fleet_routes', routeRows),
    'COMMIT;',
  ].join('\n');
}

function buildFintechScaleSql(): string {
  const rand = mulberry32(505);
  const firstNames = ['Claire', 'Rafael', 'Zoe', 'Tariq', 'Grace', 'Daniel', 'Amelie', 'Noah', 'Kiran', 'Elena', 'Henry', 'Nadia'];
  const lastNames = ['Sterling', 'Morales', 'Lindstrom', 'Al-Mansoor', 'Kim', 'Vogel', 'Laurent', 'Becker', 'Mehta', 'Rostova', 'Brooks', 'Cho'];
  const acctTypes = ['Checking', 'Checking', 'Savings', 'Treasury'];
  const kycTiers = ['Standard', 'Enhanced'];
  const rules = ['high_risk_mcc_velocity', 'cross_border_crypto', 'large_travel_ticket', 'off_hours_wire'];
  const resolutions = ["'confirmed_fraud'", "'false_positive'", 'NULL'];
  const cardNetworks = ['Visa', 'Mastercard', 'Amex'];
  const cardTiers = ['Virtual', 'Physical', 'Corporate'];
  const disputeReasons = ['unauthorized', 'goods_not_received', 'duplicate_charge'];
  const disputeOutcomes = ["'won'", "'lost'", "'pending'", 'NULL'];

  const acctRows: string[] = [];
  const cardRows: string[] = [];
  let cardId = 306;

  for (let aid = 6; aid <= 185; aid++) {
    const fn = firstNames[aid % firstNames.length];
    const ln = lastNames[(aid * 5) % lastNames.length];
    const atype = acctTypes[aid % acctTypes.length];
    const kyc = atype === 'Treasury' ? 'Enhanced' : kycTiers[aid % kycTiers.length];
    const opened = isoDate(2024, 280 + Math.floor(rand() * 180));
    acctRows.push(`(${aid}, '${fn} ${ln} ${aid}', '${atype}', '${kyc}', '${opened}')`);

    const numCards = 2 + (aid % 2);
    for (let c = 0; c < numCards; c++) {
      const net = cardNetworks[(aid + c) % cardNetworks.length];
      const tier = atype === 'Treasury' ? 'Corporate' : cardTiers[(aid + c) % cardTiers.length];
      const limit = tier === 'Corporate' ? 25000 : tier === 'Physical' ? 8000 : 4000;
      const frozen = rand() > 0.88 ? 1 : 0;
      cardRows.push(`(${cardId++}, ${aid}, '${net}', '${tier}', ${limit.toFixed(2)}, ${frozen})`);
    }
  }

  const extraMerchants = [
    "(26, 'Cloudflare Enterprise', 'SaaS', 'US')",
    "(27, 'Lufthansa Cargo', 'Travel', 'DE')",
    "(28, 'Vortex Digital Assets', 'Crypto', 'CH')",
    "(29, 'Saffron Kitchen', 'Dining', 'UK')",
    "(30, 'Nordic Compute Grid', 'SaaS', 'SE')",
  ];

  const txRows: string[] = [];
  const alertRows: string[] = [];
  const chargebackRows: string[] = [];
  let alertId = 804;
  let cbId = 704;

  for (let tid = 5015; tid <= 8014; tid++) {
    const aid = 1 + Math.floor(rand() * 185);
    const rType = rand();
    let txType = 'debit';
    let mid = String(21 + Math.floor(rand() * 10));
    let amount = -(18 + rand() * 3200);
    if (rType > 0.78) {
      txType = 'credit';
      mid = 'NULL';
      amount = 1500 + rand() * 14000;
    } else if (rType > 0.72) {
      txType = 'refund';
      amount = 45 + rand() * 480;
    }
    const status = rand() > 0.92 ? 'declined' : rand() > 0.88 ? 'pending' : 'settled';
    const tdate = isoDate(2025, 210 + Math.floor(rand() * 70));
    txRows.push(`(${tid}, ${aid}, ${mid}, '${txType}', ${amount.toFixed(2)}, '${status}', '${tdate}')`);

    if ((status === 'declined' || Math.abs(amount) > 2750) && rand() > 0.35) {
      const score = status === 'declined' ? 75 + Math.floor(rand() * 25) : 50 + Math.floor(rand() * 40);
      const rule = rules[Math.floor(rand() * rules.length)];
      const safeMerchants = mid === '21' || mid === '24' || mid === '29';
      const res = safeMerchants
        ? rand() > 0.4
          ? "'false_positive'"
          : 'NULL'
        : resolutions[Math.floor(rand() * resolutions.length)];
      alertRows.push(`(${alertId++}, ${tid}, ${score}, '${rule}', ${res})`);
    }

    if (txType === 'debit' && status === 'settled' && rand() > 0.89 && chargebackRows.length < 300) {
      const reason = disputeReasons[Math.floor(rand() * disputeReasons.length)];
      const disputed = Math.max(20, Math.abs(amount));
      const outcome = disputeOutcomes[Math.floor(rand() * disputeOutcomes.length)];
      const odate = isoDate(2025, 220 + Math.floor(rand() * 75));
      chargebackRows.push(`(${cbId++}, ${tid}, '${reason}', ${disputed.toFixed(2)}, ${outcome}, '${odate}')`);
    }
  }

  return [
    'BEGIN TRANSACTION;',
    batchInserts('accounts', acctRows),
    batchInserts('merchants', extraMerchants),
    batchInserts('transactions', txRows),
    batchInserts('fraud_alerts', alertRows),
    batchInserts('cards', cardRows),
    batchInserts('chargebacks', chargebackRows),
    'COMMIT;',
  ].join('\n');
}

function buildMediaScaleSql(): string {
  const rand = mulberry32(606);
  const genres = ['Electronic', 'Indie', 'Tech Podcast', 'Jazz'];
  const plans = ['Free', 'Standard', 'HiFi Plus'];
  const countries = ['US', 'UK', 'DE', 'CA', 'JP', 'SE'];
  const payoutStatuses = ['paid', 'paid', 'paid', 'scheduled', 'held'];
  const payoutMonths = ['2025-05', '2025-06', '2025-07', '2025-08', '2025-09'];

  const creatorRows: string[] = [];
  for (let cid = 5; cid <= 40; cid++) {
    const genre = genres[cid % genres.length];
    const verified = cid % 3 === 0 ? 0 : 1;
    creatorRows.push(`(${cid}, 'Studio Collective ${cid}', '${genre}', ${verified})`);
  }

  const trackDurations = new Map<number, number>([
    [101, 240],
    [102, 210],
    [103, 260],
    [104, 195],
    [105, 1800],
    [106, 310],
  ]);

  const trackRows: string[] = [];
  for (let tid = 107; tid <= 246; tid++) {
    const cid = 1 + Math.floor(rand() * 40);
    const dur = tid % 5 === 0 ? 1200 + Math.floor(rand() * 900) : 170 + Math.floor(rand() * 180);
    trackDurations.set(tid, dur);
    const year = 2023 + (tid % 3);
    trackRows.push(`(${tid}, ${cid}, 'Session Track ${tid}', ${dur}, ${year})`);
  }

  const listenerRows: string[] = [];
  const playlistRows: string[] = [];
  let playlistId = 204;
  for (let lid = 16; lid <= 335; lid++) {
    const plan = plans[lid % plans.length];
    const country = countries[lid % countries.length];
    listenerRows.push(`(${lid}, 'listener_${lid}', '${plan}', '${country}')`);

    if (lid % 2 === 0 || plan === 'HiFi Plus') {
      const isPub = rand() > 0.35 ? 1 : 0;
      const cdate = isoDate(2025, 160 + Math.floor(rand() * 110));
      playlistRows.push(`(${playlistId++}, ${lid}, 'Mixtape ${lid}', ${isPub}, '${cdate}')`);
    }
  }

  const streamRows: string[] = [];
  for (let sid = 9013; sid <= 12512; sid++) {
    const tid = 101 + Math.floor(rand() * 146);
    const dur = trackDurations.get(tid) ?? 240;
    const lid = 11 + Math.floor(rand() * 325);
    const skipped = rand() > 0.72 ? 1 : 0;
    const played = skipped
      ? Math.max(15, Math.floor(dur * (0.1 + rand() * 0.35)))
      : Math.max(30, Math.floor(dur * (0.88 + rand() * 0.12)));
    const sdate = isoDate(2025, 230 + Math.floor(rand() * 65));
    streamRows.push(`(${sid}, ${tid}, ${lid}, ${played}, ${skipped}, '${sdate}')`);
  }

  const payoutRows: string[] = [];
  let payoutId = 405;
  for (let cid = 1; cid <= 40; cid++) {
    for (const month of payoutMonths) {
      if (cid <= 4 && month === '2025-08') continue;
      const gross = Number((120 + rand() * 1450).toFixed(2));
      const pstatus = month === '2025-09' ? 'scheduled' : payoutStatuses[Math.floor(rand() * payoutStatuses.length)];
      payoutRows.push(`(${payoutId++}, ${cid}, '${month}', ${gross.toFixed(2)}, '${pstatus}')`);
    }
  }

  return [
    'BEGIN TRANSACTION;',
    batchInserts('creators', creatorRows),
    batchInserts('tracks', trackRows),
    batchInserts('listeners', listenerRows),
    batchInserts('streams', streamRows),
    batchInserts('playlists', playlistRows),
    batchInserts('creator_payouts', payoutRows),
    'COMMIT;',
  ].join('\n');
}

export const DATASET_SCALE_SQL: Record<DatasetId, string> = {
  ecommerce: buildEcommerceScaleSql(),
  healthcare: buildHealthcareScaleSql(),
  saas: buildSaasScaleSql(),
  logistics: buildLogisticsScaleSql(),
  fintech: buildFintechScaleSql(),
  media: buildMediaScaleSql(),
};

export const DATASET_ROW_COUNTS: Record<DatasetId, { totalRows: number; primaryTable: string; primaryRows: number }> = {
  ecommerce: { totalRows: 6683, primaryTable: 'orders', primaryRows: 2215 },
  healthcare: { totalRows: 5425, primaryTable: 'appointments', primaryRows: 2064 },
  saas: { totalRows: 4741, primaryTable: 'usage_events', primaryRows: 2510 },
  logistics: { totalRows: 5060, primaryTable: 'shipments', primaryRows: 2010 },
  fintech: { totalRows: 4563, primaryTable: 'transactions', primaryRows: 3014 },
  media: { totalRows: 4440, primaryTable: 'streams', primaryRows: 3512 },
};
