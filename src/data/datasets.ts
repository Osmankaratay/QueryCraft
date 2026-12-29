import type { DatasetDefinition, DatasetId } from '../types';

export const DATASETS: Record<DatasetId, DatasetDefinition> = {
  ecommerce: {
    id: 'ecommerce',
    name: 'Northwind Commerce',
    domain: 'Retail & Revenue Analytics',
    summary:
      'Multi-region online storefront tracking customer cohorts, product margins, order lifecycle statuses, line-item baskets, verified buyer reviews, and post-purchase refunds.',
    imageUrl: '/src/assets/images/dataset_commerce_warehouse_1794658572313.jpg',
    accentColor: '#0284C7',
    samplePrompts: [
      'Which product categories generate the highest completed revenue?',
      'Find VIP customers with multiple orders and no cancellations.',
      'Compare verified review scores and refund rates by product category.',
    ],
    tables: [
      {
        name: 'customers',
        description: 'Registered buyers across North America, Europe, and APAC.',
        columns: [
          { name: 'customer_id', type: 'INTEGER', isPrimaryKey: true, description: 'Unique customer ID' },
          { name: 'full_name', type: 'TEXT', description: 'Customer full name' },
          { name: 'email', type: 'TEXT', nullable: true, description: 'Contact email (nullable for guest checkouts)' },
          { name: 'segment', type: 'TEXT', description: 'Buyer tier: Consumer, Pro, or Enterprise' },
          { name: 'country', type: 'TEXT', description: 'Country code (US, UK, DE, CA, FR, JP)' },
          { name: 'signup_date', type: 'TEXT', description: 'Account creation ISO date' },
          { name: 'referred_by', type: 'INTEGER', nullable: true, foreignKey: { table: 'customers', column: 'customer_id' }, description: 'Referrer customer ID' },
        ],
      },
      {
        name: 'products',
        description: 'Active retail catalog with unit cost and list pricing.',
        columns: [
          { name: 'product_id', type: 'INTEGER', isPrimaryKey: true, description: 'Unique SKU ID' },
          { name: 'product_name', type: 'TEXT', description: 'Product display title' },
          { name: 'category', type: 'TEXT', description: 'Department: Electronics, Workspace, Audio, Accessories' },
          { name: 'unit_price', type: 'REAL', description: 'Retail price in USD' },
          { name: 'unit_cost', type: 'REAL', description: 'Landed COGS in USD' },
          { name: 'stock_qty', type: 'INTEGER', description: 'Current warehouse stock' },
        ],
      },
      {
        name: 'orders',
        description: 'Customer purchase headers with fulfillment status.',
        columns: [
          { name: 'order_id', type: 'INTEGER', isPrimaryKey: true, description: 'Order identifier' },
          { name: 'customer_id', type: 'INTEGER', foreignKey: { table: 'customers', column: 'customer_id' }, description: 'Buyer ID' },
          { name: 'order_date', type: 'TEXT', description: 'Order timestamp (YYYY-MM-DD)' },
          { name: 'status', type: 'TEXT', description: 'completed, pending, or cancelled' },
          { name: 'total_amount', type: 'REAL', description: 'Order total in USD' },
          { name: 'discount_code', type: 'TEXT', nullable: true, description: 'Promo code applied if any' },
        ],
      },
      {
        name: 'order_items',
        description: 'Individual line items belonging to each order.',
        columns: [
          { name: 'item_id', type: 'INTEGER', isPrimaryKey: true, description: 'Line item ID' },
          { name: 'order_id', type: 'INTEGER', foreignKey: { table: 'orders', column: 'order_id' }, description: 'Parent order ID' },
          { name: 'product_id', type: 'INTEGER', foreignKey: { table: 'products', column: 'product_id' }, description: 'Purchased product ID' },
          { name: 'quantity', type: 'INTEGER', description: 'Units ordered' },
          { name: 'unit_price', type: 'REAL', description: 'Captured unit price at checkout' },
        ],
      },
      {
        name: 'product_reviews',
        description: 'Buyer product ratings and verified purchase flags.',
        columns: [
          { name: 'review_id', type: 'INTEGER', isPrimaryKey: true, description: 'Unique review ID' },
          { name: 'product_id', type: 'INTEGER', foreignKey: { table: 'products', column: 'product_id' }, description: 'Reviewed product ID' },
          { name: 'customer_id', type: 'INTEGER', foreignKey: { table: 'customers', column: 'customer_id' }, description: 'Author customer ID' },
          { name: 'rating', type: 'INTEGER', description: 'Star rating from 1 to 5' },
          { name: 'verified_purchase', type: 'INTEGER', description: '1 if verified buyer, 0 otherwise' },
          { name: 'review_date', type: 'TEXT', description: 'Review posted ISO date' },
        ],
      },
      {
        name: 'order_refunds',
        description: 'Post-purchase refund requests and approval statuses.',
        columns: [
          { name: 'refund_id', type: 'INTEGER', isPrimaryKey: true, description: 'Refund case ID' },
          { name: 'order_id', type: 'INTEGER', foreignKey: { table: 'orders', column: 'order_id' }, description: 'Associated order ID' },
          { name: 'reason', type: 'TEXT', description: 'defective, damaged_transit, wrong_item, or buyer_remorse' },
          { name: 'refund_amount', type: 'REAL', description: 'Requested refund in USD' },
          { name: 'refund_status', type: 'TEXT', description: 'approved, pending, or rejected' },
          { name: 'refund_date', type: 'TEXT', description: 'Refund filed ISO date' },
        ],
      },
    ],
    seedSql: `
CREATE TABLE customers (
  customer_id INTEGER PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE,
  segment TEXT NOT NULL CHECK (segment IN ('Consumer', 'Pro', 'Enterprise')),
  country TEXT NOT NULL,
  signup_date TEXT NOT NULL,
  referred_by INTEGER,
  FOREIGN KEY (referred_by) REFERENCES customers(customer_id)
);

CREATE TABLE products (
  product_id INTEGER PRIMARY KEY,
  product_name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Electronics', 'Workspace', 'Audio', 'Accessories')),
  unit_price REAL NOT NULL CHECK (unit_price > 0),
  unit_cost REAL NOT NULL CHECK (unit_cost >= 0),
  stock_qty INTEGER NOT NULL CHECK (stock_qty >= 0)
);

CREATE TABLE orders (
  order_id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL,
  order_date TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('completed', 'pending', 'cancelled')),
  total_amount REAL NOT NULL CHECK (total_amount >= 0),
  discount_code TEXT,
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
);

CREATE TABLE order_items (
  item_id INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL,
  product_id INTEGER NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price REAL NOT NULL CHECK (unit_price >= 0),
  FOREIGN KEY (order_id) REFERENCES orders(order_id),
  FOREIGN KEY (product_id) REFERENCES products(product_id)
);

CREATE TABLE product_reviews (
  review_id INTEGER PRIMARY KEY,
  product_id INTEGER NOT NULL,
  customer_id INTEGER NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  verified_purchase INTEGER NOT NULL CHECK (verified_purchase IN (0, 1)),
  review_date TEXT NOT NULL,
  FOREIGN KEY (product_id) REFERENCES products(product_id),
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
);

CREATE TABLE order_refunds (
  refund_id INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL,
  reason TEXT NOT NULL CHECK (reason IN ('defective', 'damaged_transit', 'wrong_item', 'buyer_remorse')),
  refund_amount REAL NOT NULL CHECK (refund_amount > 0),
  refund_status TEXT NOT NULL CHECK (refund_status IN ('approved', 'pending', 'rejected')),
  refund_date TEXT NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(order_id)
);

INSERT INTO customers VALUES
(1, 'Clara Vance', 'clara.vance@northmail.com', 'Enterprise', 'US', '2025-01-12', NULL),
(2, 'Liam O''Connor', 'liam.oc@dublinhub.ie', 'Pro', 'UK', '2025-01-25', 1),
(3, 'Hana Takahashi', 'hana.t@kanto.jp', 'Enterprise', 'US', '2025-02-04', 1),
(4, 'Noah Becker', NULL, 'Consumer', 'DE', '2025-02-18', 2),
(5, 'Amara Okafor', 'amara@oakstudio.ca', 'Pro', 'CA', '2025-03-02', NULL),
(6, 'Mateo Silva', 'msilva@verge.io', 'Consumer', 'US', '2025-03-19', 3),
(7, 'Freya Lindholm', NULL, 'Consumer', 'DE', '2025-04-05', 5),
(8, 'Julian Park', 'jpark@atelier.co', 'Pro', 'CA', '2025-04-14', 1),
(9, 'Nadia Karim', 'nadia.k@horizon.uk', 'Enterprise', 'UK', '2025-05-01', NULL),
(10, 'Owen Gallagher', 'owen.g@ridge.us', 'Consumer', 'US', '2025-05-20', 8);

INSERT INTO products VALUES
(101, 'Studio Mechanical Keyboard', 'Workspace', 185.00, 78.00, 42),
(102, '4K Reference Monitor 27"', 'Electronics', 540.00, 310.00, 15),
(103, 'Acoustic Studio Headphones', 'Audio', 290.00, 130.00, 28),
(104, 'USB-C Thunderbolt Dock', 'Electronics', 220.00, 95.00, 34),
(105, 'Ergo Aluminum Laptop Stand', 'Workspace', 85.00, 29.00, 65),
(106, 'Precision Wireless Mouse', 'Accessories', 95.00, 35.00, 80),
(107, 'Condenser Desk Microphone', 'Audio', 165.00, 68.00, 22),
(108, 'Wool Felt Desk Mat', 'Accessories', 45.00, 14.00, 120);

INSERT INTO orders VALUES
(1001, 1, '2025-06-02', 'completed', 725.00, NULL),
(1002, 2, '2025-06-05', 'completed', 290.00, 'SUMMER10'),
(1003, 3, '2025-06-11', 'completed', 760.00, NULL),
(1004, 4, '2025-06-14', 'cancelled', 185.00, NULL),
(1005, 1, '2025-07-03', 'completed', 385.00, 'PRO20'),
(1006, 5, '2025-07-08', 'completed', 305.00, NULL),
(1007, 3, '2025-07-19', 'completed', 540.00, NULL),
(1008, 6, '2025-07-22', 'pending', 140.00, NULL),
(1009, 9, '2025-08-01', 'completed', 830.00, 'CORP15'),
(1010, 2, '2025-08-09', 'completed', 260.00, NULL),
(1011, 5, '2025-08-18', 'completed', 455.00, NULL),
(1012, 8, '2025-08-25', 'cancelled', 290.00, 'SUMMER10'),
(1013, 1, '2025-09-04', 'completed', 540.00, NULL),
(1014, 9, '2025-09-12', 'completed', 385.00, NULL),
(1015, 3, '2025-09-19', 'completed', 250.00, 'PRO20');

INSERT INTO order_items VALUES
(1, 1001, 102, 1, 540.00),
(2, 1001, 101, 1, 185.00),
(3, 1002, 103, 1, 290.00),
(4, 1003, 102, 1, 540.00),
(5, 1003, 104, 1, 220.00),
(6, 1004, 101, 1, 185.00),
(7, 1005, 103, 1, 290.00),
(8, 1005, 106, 1, 95.00),
(9, 1006, 104, 1, 220.00),
(10, 1006, 105, 1, 85.00),
(11, 1007, 102, 1, 540.00),
(12, 1008, 106, 1, 95.00),
(13, 1008, 108, 1, 45.00),
(14, 1009, 102, 1, 540.00),
(15, 1009, 103, 1, 290.00),
(16, 1010, 107, 1, 165.00),
(17, 1010, 106, 1, 95.00),
(18, 1011, 101, 2, 185.00),
(19, 1011, 105, 1, 85.00),
(20, 1012, 103, 1, 290.00),
(21, 1013, 102, 1, 540.00),
(22, 1014, 104, 1, 220.00),
(23, 1014, 107, 1, 165.00),
(24, 1015, 107, 1, 165.00),
(25, 1015, 105, 1, 85.00);

INSERT INTO product_reviews VALUES
(1, 102, 1, 5, 1, '2025-06-10'),
(2, 103, 2, 4, 1, '2025-06-12'),
(3, 101, 4, 3, 0, '2025-06-20'),
(4, 104, 3, 5, 1, '2025-06-22'),
(5, 106, 1, 4, 1, '2025-07-08'),
(6, 107, 2, 5, 1, '2025-08-14');

INSERT INTO order_refunds VALUES
(1, 1004, 'buyer_remorse', 185.00, 'approved', '2025-06-16'),
(2, 1012, 'damaged_transit', 290.00, 'approved', '2025-08-27'),
(3, 1010, 'defective', 165.00, 'pending', '2025-08-15');
`,
  },

  healthcare: {
    id: 'healthcare',
    name: 'Meridian Health Network',
    domain: 'Clinical Operations & Scheduling',
    summary:
      'Regional outpatient care network managing physician specialties, patient appointments, no-show rates, medication prescriptions, diagnostic lab panels, and insurance claims.',
    imageUrl: '/src/assets/images/dataset_healthcare_network_1794658570722.jpg',
    accentColor: '#0D9488',
    samplePrompts: [
      'Calculate appointment completion vs no-show rate per department.',
      'Find doctors who have zero missed appointments.',
      'Analyze diagnostic lab turnaround hours and claim payout ratios.',
    ],
    tables: [
      {
        name: 'patients',
        description: 'Outpatient registry with primary insurance plan.',
        columns: [
          { name: 'patient_id', type: 'INTEGER', isPrimaryKey: true, description: 'Patient ID' },
          { name: 'full_name', type: 'TEXT', description: 'Patient name' },
          { name: 'birth_year', type: 'INTEGER', description: 'Year of birth' },
          { name: 'insurance_plan', type: 'TEXT', nullable: true, description: 'Coverage plan or NULL if self-pay' },
          { name: 'city', type: 'TEXT', description: 'City of residence' },
        ],
      },
      {
        name: 'doctors',
        description: 'Attending physicians and clinical departments.',
        columns: [
          { name: 'doctor_id', type: 'INTEGER', isPrimaryKey: true, description: 'Doctor ID' },
          { name: 'doctor_name', type: 'TEXT', description: 'Physician full name' },
          { name: 'specialty', type: 'TEXT', description: 'Cardiology, Orthopedics, Neurology, Primary Care' },
          { name: 'clinic_campus', type: 'TEXT', description: 'North, Central, or West campus' },
          { name: 'consult_fee', type: 'REAL', description: 'Standard visit fee in USD' },
        ],
      },
      {
        name: 'appointments',
        description: 'Scheduled patient visits and clinical outcomes.',
        columns: [
          { name: 'appt_id', type: 'INTEGER', isPrimaryKey: true, description: 'Appointment ID' },
          { name: 'patient_id', type: 'INTEGER', foreignKey: { table: 'patients', column: 'patient_id' }, description: 'Patient ID' },
          { name: 'doctor_id', type: 'INTEGER', foreignKey: { table: 'doctors', column: 'doctor_id' }, description: 'Doctor ID' },
          { name: 'visit_date', type: 'TEXT', description: 'Scheduled date (YYYY-MM-DD)' },
          { name: 'status', type: 'TEXT', description: 'completed, no_show, or cancelled' },
          { name: 'wait_minutes', type: 'INTEGER', nullable: true, description: 'Lobby wait time in minutes' },
        ],
      },
      {
        name: 'prescriptions',
        description: 'Medications issued during completed appointments.',
        columns: [
          { name: 'rx_id', type: 'INTEGER', isPrimaryKey: true, description: 'Prescription ID' },
          { name: 'appt_id', type: 'INTEGER', foreignKey: { table: 'appointments', column: 'appt_id' }, description: 'Originating appointment ID' },
          { name: 'medication', type: 'TEXT', description: 'Medication name' },
          { name: 'days_supply', type: 'INTEGER', description: 'Duration in days' },
          { name: 'copay_amount', type: 'REAL', description: 'Patient copay USD' },
        ],
      },
      {
        name: 'lab_orders',
        description: 'Diagnostic bloodwork and imaging panels ordered during clinical visits.',
        columns: [
          { name: 'lab_id', type: 'INTEGER', isPrimaryKey: true, description: 'Lab order ID' },
          { name: 'appt_id', type: 'INTEGER', foreignKey: { table: 'appointments', column: 'appt_id' }, description: 'Originating appointment ID' },
          { name: 'test_name', type: 'TEXT', description: 'Diagnostic test ordered' },
          { name: 'result_flag', type: 'TEXT', description: 'normal, abnormal, critical, or pending' },
          { name: 'turnaround_hours', type: 'INTEGER', nullable: true, description: 'Hours to publish result (NULL if pending)' },
        ],
      },
      {
        name: 'insurance_claims',
        description: 'Outpatient billing claims submitted to payers.',
        columns: [
          { name: 'claim_id', type: 'INTEGER', isPrimaryKey: true, description: 'Claim ID' },
          { name: 'appt_id', type: 'INTEGER', foreignKey: { table: 'appointments', column: 'appt_id' }, description: 'Billed appointment ID' },
          { name: 'billed_amount', type: 'REAL', description: 'Gross claim amount USD' },
          { name: 'covered_amount', type: 'REAL', description: 'Payer reimbursed amount USD' },
          { name: 'claim_status', type: 'TEXT', description: 'paid, denied, or submitted' },
          { name: 'submitted_date', type: 'TEXT', description: 'Claim filing ISO date' },
        ],
      },
    ],
    seedSql: `
CREATE TABLE patients (
  patient_id INTEGER PRIMARY KEY,
  full_name TEXT NOT NULL,
  birth_year INTEGER NOT NULL CHECK (birth_year BETWEEN 1900 AND 2026),
  insurance_plan TEXT,
  city TEXT NOT NULL
);

CREATE TABLE doctors (
  doctor_id INTEGER PRIMARY KEY,
  doctor_name TEXT NOT NULL,
  specialty TEXT NOT NULL CHECK (specialty IN ('Cardiology', 'Orthopedics', 'Neurology', 'Primary Care')),
  clinic_campus TEXT NOT NULL CHECK (clinic_campus IN ('North', 'Central', 'West')),
  consult_fee REAL NOT NULL CHECK (consult_fee > 0)
);

CREATE TABLE appointments (
  appt_id INTEGER PRIMARY KEY,
  patient_id INTEGER NOT NULL,
  doctor_id INTEGER NOT NULL,
  visit_date TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('completed', 'no_show', 'cancelled')),
  wait_minutes INTEGER CHECK (wait_minutes IS NULL OR wait_minutes >= 0),
  FOREIGN KEY (patient_id) REFERENCES patients(patient_id),
  FOREIGN KEY (doctor_id) REFERENCES doctors(doctor_id)
);

CREATE TABLE prescriptions (
  rx_id INTEGER PRIMARY KEY,
  appt_id INTEGER NOT NULL,
  medication TEXT NOT NULL,
  days_supply INTEGER NOT NULL CHECK (days_supply > 0),
  copay_amount REAL NOT NULL CHECK (copay_amount >= 0),
  FOREIGN KEY (appt_id) REFERENCES appointments(appt_id)
);

CREATE TABLE lab_orders (
  lab_id INTEGER PRIMARY KEY,
  appt_id INTEGER NOT NULL,
  test_name TEXT NOT NULL,
  result_flag TEXT NOT NULL CHECK (result_flag IN ('normal', 'abnormal', 'critical', 'pending')),
  turnaround_hours INTEGER CHECK (turnaround_hours IS NULL OR turnaround_hours > 0),
  FOREIGN KEY (appt_id) REFERENCES appointments(appt_id)
);

CREATE TABLE insurance_claims (
  claim_id INTEGER PRIMARY KEY,
  appt_id INTEGER NOT NULL,
  billed_amount REAL NOT NULL CHECK (billed_amount > 0),
  covered_amount REAL NOT NULL CHECK (covered_amount >= 0),
  claim_status TEXT NOT NULL CHECK (claim_status IN ('paid', 'denied', 'submitted')),
  submitted_date TEXT NOT NULL,
  FOREIGN KEY (appt_id) REFERENCES appointments(appt_id)
);

INSERT INTO patients VALUES
(1, 'Arthur Pendelton', 1958, 'Medicare Plus', 'Portland'),
(2, 'Maya Lin', 1989, 'BlueHorizon PPO', 'Seattle'),
(3, 'Carlos Mendez', 1974, NULL, 'Portland'),
(4, 'Sonia Patel', 1995, 'Aetna Select', 'Tacoma'),
(5, 'Evelyn Wright', 1965, 'Medicare Plus', 'Seattle'),
(6, 'Darius Cole', 1982, 'BlueHorizon PPO', 'Portland'),
(7, 'Hannah Abbott', 2001, NULL, 'Bellevue'),
(8, 'Kenji Watanabe', 1979, 'Aetna Select', 'Seattle');

INSERT INTO doctors VALUES
(11, 'Dr. Elena Alvarez', 'Cardiology', 'Central', 260.00),
(12, 'Dr. Samuel Osei', 'Cardiology', 'North', 240.00),
(13, 'Dr. Rachel Kim', 'Orthopedics', 'West', 210.00),
(14, 'Dr. Victor Hugo', 'Neurology', 'Central', 295.00),
(15, 'Dr. Nora Bennett', 'Primary Care', 'North', 135.00),
(16, 'Dr. Arjun Mehta', 'Primary Care', 'West', 140.00);

INSERT INTO appointments VALUES
(201, 1, 11, '2025-07-02', 'completed', 14),
(202, 2, 15, '2025-07-04', 'completed', 8),
(203, 3, 13, '2025-07-06', 'no_show', NULL),
(204, 4, 14, '2025-07-09', 'completed', 22),
(205, 5, 11, '2025-07-12', 'completed', 19),
(206, 6, 12, '2025-07-15', 'cancelled', NULL),
(207, 1, 11, '2025-08-03', 'completed', 11),
(208, 7, 15, '2025-08-06', 'no_show', NULL),
(209, 8, 13, '2025-08-10', 'completed', 16),
(210, 2, 16, '2025-08-14', 'completed', 6),
(211, 5, 14, '2025-08-18', 'completed', 27),
(212, 6, 12, '2025-08-22', 'completed', 13),
(213, 3, 15, '2025-09-01', 'completed', 9),
(214, 4, 11, '2025-09-05', 'completed', 15);

INSERT INTO prescriptions VALUES
(301, 201, 'Atorvastatin 20mg', 90, 15.00),
(302, 202, 'Amoxicillin 500mg', 10, 8.00),
(303, 204, 'Sumatriptan 50mg', 30, 25.00),
(304, 205, 'Lisinopril 10mg', 90, 10.00),
(305, 207, 'Atorvastatin 20mg', 90, 15.00),
(306, 209, 'Naproxen 500mg', 14, 12.00),
(307, 211, 'Gabapentin 300mg', 30, 18.00),
(308, 212, 'Metoprolol 25mg', 60, 12.00);

INSERT INTO lab_orders VALUES
(401, 201, 'Lipid Panel', 'abnormal', 18),
(402, 202, 'CBC Complete', 'normal', 12),
(403, 204, 'Brain MRI Screen', 'normal', 42),
(404, 205, 'Troponin I', 'critical', 4),
(405, 210, 'HbA1c Panel', 'pending', NULL);

INSERT INTO insurance_claims VALUES
(501, 201, 310.00, 248.00, 'paid', '2025-07-03'),
(502, 202, 155.00, 124.00, 'paid', '2025-07-05'),
(503, 204, 420.00, 0.00, 'denied', '2025-07-10'),
(504, 205, 290.00, 232.00, 'paid', '2025-07-13'),
(505, 214, 260.00, 0.00, 'submitted', '2025-09-06');
`,
  },

  saas: {
    id: 'saas',
    name: 'Apex Cloud SaaS',
    domain: 'Product Growth & Retention',
    summary:
      'B2B developer platform modeling tenant organizations, seat expansion, recurring MRR plans, product telemetry events, SLA support tickets, and recurring billing invoices.',
    imageUrl: '/src/assets/images/dataset_saas_analytics_1794658572208.jpg',
    accentColor: '#4F46E5',
    samplePrompts: [
      'Compute active Monthly Recurring Revenue (MRR) by plan tier.',
      'Find organizations that upgraded or never generated an API event.',
      'Audit open support tickets and past-due invoices across Scale tenants.',
    ],
    tables: [
      {
        name: 'organizations',
        description: 'B2B customer workspaces and industry segments.',
        columns: [
          { name: 'org_id', type: 'INTEGER', isPrimaryKey: true, description: 'Organization ID' },
          { name: 'org_name', type: 'TEXT', description: 'Company name' },
          { name: 'industry', type: 'TEXT', description: 'Fintech, DevTools, AI, Media' },
          { name: 'region', type: 'TEXT', description: 'NA, EMEA, or APAC' },
          { name: 'created_at', type: 'TEXT', description: 'Workspace creation date' },
        ],
      },
      {
        name: 'users',
        description: 'Seat holders inside each organization.',
        columns: [
          { name: 'user_id', type: 'INTEGER', isPrimaryKey: true, description: 'User ID' },
          { name: 'org_id', type: 'INTEGER', foreignKey: { table: 'organizations', column: 'org_id' }, description: 'Parent org ID' },
          { name: 'role', type: 'TEXT', description: 'admin, developer, or viewer' },
          { name: 'is_active', type: 'INTEGER', description: '1 for active, 0 for deactivated' },
        ],
      },
      {
        name: 'subscriptions',
        description: 'Billing contracts with MRR and churn tracking.',
        columns: [
          { name: 'sub_id', type: 'INTEGER', isPrimaryKey: true, description: 'Subscription ID' },
          { name: 'org_id', type: 'INTEGER', foreignKey: { table: 'organizations', column: 'org_id' }, description: 'Organization ID' },
          { name: 'plan_tier', type: 'TEXT', description: 'Starter, Growth, or Scale' },
          { name: 'mrr_usd', type: 'REAL', description: 'Monthly recurring revenue in USD' },
          { name: 'started_at', type: 'TEXT', description: 'Contract start date' },
          { name: 'churned_at', type: 'TEXT', nullable: true, description: 'Cancellation date or NULL if active' },
        ],
      },
      {
        name: 'usage_events',
        description: 'Product feature events emitted by users.',
        columns: [
          { name: 'event_id', type: 'INTEGER', isPrimaryKey: true, description: 'Event ID' },
          { name: 'org_id', type: 'INTEGER', foreignKey: { table: 'organizations', column: 'org_id' }, description: 'Organization ID' },
          { name: 'event_name', type: 'TEXT', description: 'deploy_pipeline, api_call, invite_member, export_csv' },
          { name: 'event_date', type: 'TEXT', description: 'Event date (YYYY-MM-DD)' },
          { name: 'duration_ms', type: 'INTEGER', description: 'Execution latency in ms' },
        ],
      },
      {
        name: 'support_tickets',
        description: 'Customer escalation tickets and response SLA durations.',
        columns: [
          { name: 'ticket_id', type: 'INTEGER', isPrimaryKey: true, description: 'Support ticket ID' },
          { name: 'org_id', type: 'INTEGER', foreignKey: { table: 'organizations', column: 'org_id' }, description: 'Tenant organization ID' },
          { name: 'severity', type: 'TEXT', description: 'low, medium, high, or critical' },
          { name: 'category', type: 'TEXT', description: 'auth, billing, pipeline, or api_rate' },
          { name: 'first_response_mins', type: 'INTEGER', nullable: true, description: 'Minutes to first engineer reply' },
          { name: 'resolved_at', type: 'TEXT', nullable: true, description: 'Resolution ISO date or NULL if open' },
        ],
      },
      {
        name: 'invoices',
        description: 'Monthly billing statements issued against subscriptions.',
        columns: [
          { name: 'invoice_id', type: 'INTEGER', isPrimaryKey: true, description: 'Invoice ID' },
          { name: 'sub_id', type: 'INTEGER', foreignKey: { table: 'subscriptions', column: 'sub_id' }, description: 'Subscription ID' },
          { name: 'org_id', type: 'INTEGER', foreignKey: { table: 'organizations', column: 'org_id' }, description: 'Organization ID' },
          { name: 'amount_usd', type: 'REAL', description: 'Billed invoice amount USD' },
          { name: 'paid_status', type: 'TEXT', description: 'paid, open, or past_due' },
          { name: 'issued_date', type: 'TEXT', description: 'Invoice issue ISO date' },
        ],
      },
    ],
    seedSql: `
CREATE TABLE organizations (
  org_id INTEGER PRIMARY KEY,
  org_name TEXT NOT NULL,
  industry TEXT NOT NULL CHECK (industry IN ('Fintech', 'DevTools', 'AI', 'Media')),
  region TEXT NOT NULL CHECK (region IN ('NA', 'EMEA', 'APAC')),
  created_at TEXT NOT NULL
);

CREATE TABLE users (
  user_id INTEGER PRIMARY KEY,
  org_id INTEGER NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'developer', 'viewer')),
  is_active INTEGER NOT NULL CHECK (is_active IN (0, 1)),
  FOREIGN KEY (org_id) REFERENCES organizations(org_id)
);

CREATE TABLE subscriptions (
  sub_id INTEGER PRIMARY KEY,
  org_id INTEGER NOT NULL,
  plan_tier TEXT NOT NULL CHECK (plan_tier IN ('Starter', 'Growth', 'Scale')),
  mrr_usd REAL NOT NULL CHECK (mrr_usd >= 0),
  started_at TEXT NOT NULL,
  churned_at TEXT,
  FOREIGN KEY (org_id) REFERENCES organizations(org_id)
);

CREATE TABLE usage_events (
  event_id INTEGER PRIMARY KEY,
  org_id INTEGER NOT NULL,
  event_name TEXT NOT NULL,
  event_date TEXT NOT NULL,
  duration_ms INTEGER NOT NULL CHECK (duration_ms >= 0),
  FOREIGN KEY (org_id) REFERENCES organizations(org_id)
);

CREATE TABLE support_tickets (
  ticket_id INTEGER PRIMARY KEY,
  org_id INTEGER NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  category TEXT NOT NULL CHECK (category IN ('auth', 'billing', 'pipeline', 'api_rate')),
  first_response_mins INTEGER CHECK (first_response_mins IS NULL OR first_response_mins >= 0),
  resolved_at TEXT,
  FOREIGN KEY (org_id) REFERENCES organizations(org_id)
);

CREATE TABLE invoices (
  invoice_id INTEGER PRIMARY KEY,
  sub_id INTEGER NOT NULL,
  org_id INTEGER NOT NULL,
  amount_usd REAL NOT NULL CHECK (amount_usd >= 0),
  paid_status TEXT NOT NULL CHECK (paid_status IN ('paid', 'open', 'past_due')),
  issued_date TEXT NOT NULL,
  FOREIGN KEY (sub_id) REFERENCES subscriptions(sub_id),
  FOREIGN KEY (org_id) REFERENCES organizations(org_id)
);

INSERT INTO organizations VALUES
(1, 'Vanguard Pay', 'Fintech', 'NA', '2025-01-10'),
(2, 'Kite Robotics', 'AI', 'NA', '2025-02-02'),
(3, 'Nordic Stream', 'Media', 'EMEA', '2025-02-19'),
(4, 'Forge Systems', 'DevTools', 'EMEA', '2025-03-08'),
(5, 'Solstice Labs', 'AI', 'APAC', '2025-03-25'),
(6, 'Harbor Ledger', 'Fintech', 'NA', '2025-04-11'),
(7, 'Pixelcraft Studio', 'Media', 'APAC', '2025-05-03');

INSERT INTO users VALUES
(10, 1, 'admin', 1), (11, 1, 'developer', 1), (12, 1, 'developer', 1),
(13, 2, 'admin', 1), (14, 2, 'developer', 1),
(15, 3, 'admin', 1), (16, 3, 'viewer', 0),
(17, 4, 'admin', 1), (18, 4, 'developer', 1), (19, 4, 'developer', 1), (20, 4, 'viewer', 1),
(21, 5, 'admin', 1),
(22, 6, 'admin', 1), (23, 6, 'developer', 0),
(24, 7, 'admin', 1);

INSERT INTO subscriptions VALUES
(501, 1, 'Scale', 1490.00, '2025-01-15', NULL),
(502, 2, 'Growth', 490.00, '2025-02-05', NULL),
(503, 3, 'Starter', 99.00, '2025-02-20', '2025-06-30'),
(504, 4, 'Scale', 1490.00, '2025-03-10', NULL),
(505, 5, 'Growth', 490.00, '2025-03-28', NULL),
(506, 6, 'Starter', 99.00, '2025-04-12', '2025-07-15'),
(507, 7, 'Growth', 490.00, '2025-05-05', NULL);

INSERT INTO usage_events VALUES
(901, 1, 'deploy_pipeline', '2025-07-01', 420),
(902, 1, 'api_call', '2025-07-02', 45),
(903, 1, 'deploy_pipeline', '2025-07-05', 390),
(904, 2, 'api_call', '2025-07-03', 62),
(905, 2, 'invite_member', '2025-07-06', 110),
(906, 4, 'deploy_pipeline', '2025-07-04', 310),
(907, 4, 'api_call', '2025-07-08', 38),
(908, 4, 'export_csv', '2025-07-10', 880),
(909, 5, 'deploy_pipeline', '2025-07-11', 510),
(910, 6, 'export_csv', '2025-07-12', 940);

INSERT INTO support_tickets VALUES
(1201, 1, 'high', 'pipeline', 18, '2025-07-02'),
(1202, 2, 'medium', 'api_rate', 45, '2025-07-06'),
(1203, 4, 'critical', 'auth', 9, NULL),
(1204, 6, 'low', 'billing', 120, '2025-07-14');

INSERT INTO invoices VALUES
(3001, 501, 1, 1490.00, 'paid', '2025-07-01'),
(3002, 502, 2, 490.00, 'paid', '2025-07-01'),
(3003, 503, 3, 99.00, 'past_due', '2025-06-01'),
(3004, 504, 4, 1490.00, 'paid', '2025-07-01'),
(3005, 507, 7, 490.00, 'open', '2025-08-01');
`,
  },

  logistics: {
    id: 'logistics',
    name: 'Velocity Logistics',
    domain: 'Supply Chain & SLA Performance',
    summary:
      'Freight hub network tracking regional warehouses, carrier service-level agreements (SLAs), transit durations, checkpoint delays, customs clearances, and contracted fleet lanes.',
    imageUrl: '/src/assets/images/dataset_logistics_fleet_1794658573338.jpg',
    accentColor: '#D97706',
    samplePrompts: [
      'Identify carriers exceeding their contracted SLA transit hours.',
      'Compare warehouse shipment volume and average freight weight.',
      'Measure customs hold rates and duty expenses across port codes.',
    ],
    tables: [
      {
        name: 'warehouses',
        description: 'Regional fulfillment hubs.',
        columns: [
          { name: 'warehouse_id', type: 'INTEGER', isPrimaryKey: true, description: 'Warehouse ID' },
          { name: 'hub_code', type: 'TEXT', description: '3-letter hub code (ORD, LAX, RTM, SIN)' },
          { name: 'city', type: 'TEXT', description: 'Hub city' },
          { name: 'capacity_units', type: 'INTEGER', description: 'Daily pallet capacity' },
        ],
      },
      {
        name: 'carriers',
        description: 'Contracted freight & parcel partners.',
        columns: [
          { name: 'carrier_id', type: 'INTEGER', isPrimaryKey: true, description: 'Carrier ID' },
          { name: 'carrier_name', type: 'TEXT', description: 'Carrier brand name' },
          { name: 'transport_mode', type: 'TEXT', description: 'Air, Ground, or Ocean' },
          { name: 'cost_per_kg', type: 'REAL', description: 'Contract rate per kg USD' },
        ],
      },
      {
        name: 'shipments',
        description: 'Freight manifests with contracted SLA vs actual hours.',
        columns: [
          { name: 'shipment_id', type: 'INTEGER', isPrimaryKey: true, description: 'Shipment ID' },
          { name: 'warehouse_id', type: 'INTEGER', foreignKey: { table: 'warehouses', column: 'warehouse_id' }, description: 'Origin warehouse ID' },
          { name: 'carrier_id', type: 'INTEGER', foreignKey: { table: 'carriers', column: 'carrier_id' }, description: 'Assigned carrier ID' },
          { name: 'weight_kg', type: 'REAL', description: 'Cargo weight in kg' },
          { name: 'sla_hours', type: 'INTEGER', description: 'Promised delivery window (hours)' },
          { name: 'actual_hours', type: 'INTEGER', nullable: true, description: 'Actual transit hours (NULL if in transit)' },
          { name: 'shipped_date', type: 'TEXT', description: 'Dispatch date (YYYY-MM-DD)' },
        ],
      },
      {
        name: 'delivery_logs',
        description: 'Checkpoint scan timestamps for shipment tracking.',
        columns: [
          { name: 'log_id', type: 'INTEGER', isPrimaryKey: true, description: 'Log ID' },
          { name: 'shipment_id', type: 'INTEGER', foreignKey: { table: 'shipments', column: 'shipment_id' }, description: 'Shipment ID' },
          { name: 'checkpoint', type: 'TEXT', description: 'Checkpoint name' },
          { name: 'logged_hour', type: 'INTEGER', description: 'Hours elapsed since dispatch' },
        ],
      },
      {
        name: 'customs_clearances',
        description: 'Port inspection statuses, tariffs, and clearance hours.',
        columns: [
          { name: 'clearance_id', type: 'INTEGER', isPrimaryKey: true, description: 'Customs clearance ID' },
          { name: 'shipment_id', type: 'INTEGER', foreignKey: { table: 'shipments', column: 'shipment_id' }, description: 'Inspected shipment ID' },
          { name: 'port_code', type: 'TEXT', description: 'Port / airport border code' },
          { name: 'inspection_status', type: 'TEXT', description: 'cleared, held, or flagged' },
          { name: 'duty_usd', type: 'REAL', description: 'Assessed customs duty USD' },
          { name: 'cleared_hours', type: 'INTEGER', nullable: true, description: 'Hours to release (NULL if held)' },
        ],
      },
      {
        name: 'fleet_routes',
        description: 'Authorized outbound lanes linking hubs and carriers.',
        columns: [
          { name: 'route_id', type: 'INTEGER', isPrimaryKey: true, description: 'Route ID' },
          { name: 'origin_warehouse_id', type: 'INTEGER', foreignKey: { table: 'warehouses', column: 'warehouse_id' }, description: 'Origin warehouse ID' },
          { name: 'dest_city', type: 'TEXT', description: 'Destination city' },
          { name: 'distance_km', type: 'INTEGER', description: 'Lane distance in km' },
          { name: 'carrier_id', type: 'INTEGER', foreignKey: { table: 'carriers', column: 'carrier_id' }, description: 'Primary carrier ID' },
          { name: 'active_flag', type: 'INTEGER', description: '1 if active lane, 0 if suspended' },
        ],
      },
    ],
    seedSql: `
CREATE TABLE warehouses (
  warehouse_id INTEGER PRIMARY KEY,
  hub_code TEXT NOT NULL UNIQUE,
  city TEXT NOT NULL,
  capacity_units INTEGER NOT NULL CHECK (capacity_units > 0)
);

CREATE TABLE carriers (
  carrier_id INTEGER PRIMARY KEY,
  carrier_name TEXT NOT NULL,
  transport_mode TEXT NOT NULL CHECK (transport_mode IN ('Air', 'Ground', 'Ocean')),
  cost_per_kg REAL NOT NULL CHECK (cost_per_kg > 0)
);

CREATE TABLE shipments (
  shipment_id INTEGER PRIMARY KEY,
  warehouse_id INTEGER NOT NULL,
  carrier_id INTEGER NOT NULL,
  weight_kg REAL NOT NULL CHECK (weight_kg > 0),
  sla_hours INTEGER NOT NULL CHECK (sla_hours > 0),
  actual_hours INTEGER CHECK (actual_hours IS NULL OR actual_hours > 0),
  shipped_date TEXT NOT NULL,
  FOREIGN KEY (warehouse_id) REFERENCES warehouses(warehouse_id),
  FOREIGN KEY (carrier_id) REFERENCES carriers(carrier_id)
);

CREATE TABLE delivery_logs (
  log_id INTEGER PRIMARY KEY,
  shipment_id INTEGER NOT NULL,
  checkpoint TEXT NOT NULL,
  logged_hour INTEGER NOT NULL CHECK (logged_hour >= 0),
  FOREIGN KEY (shipment_id) REFERENCES shipments(shipment_id)
);

CREATE TABLE customs_clearances (
  clearance_id INTEGER PRIMARY KEY,
  shipment_id INTEGER NOT NULL,
  port_code TEXT NOT NULL,
  inspection_status TEXT NOT NULL CHECK (inspection_status IN ('cleared', 'held', 'flagged')),
  duty_usd REAL NOT NULL CHECK (duty_usd >= 0),
  cleared_hours INTEGER CHECK (cleared_hours IS NULL OR cleared_hours >= 0),
  FOREIGN KEY (shipment_id) REFERENCES shipments(shipment_id)
);

CREATE TABLE fleet_routes (
  route_id INTEGER PRIMARY KEY,
  origin_warehouse_id INTEGER NOT NULL,
  dest_city TEXT NOT NULL,
  distance_km INTEGER NOT NULL CHECK (distance_km > 0),
  carrier_id INTEGER NOT NULL,
  active_flag INTEGER NOT NULL CHECK (active_flag IN (0, 1)),
  FOREIGN KEY (origin_warehouse_id) REFERENCES warehouses(warehouse_id),
  FOREIGN KEY (carrier_id) REFERENCES carriers(carrier_id)
);

INSERT INTO warehouses VALUES
(1, 'ORD', 'Chicago', 4200),
(2, 'LAX', 'Los Angeles', 5800),
(3, 'RTM', 'Rotterdam', 6400),
(4, 'SIN', 'Singapore', 5100);

INSERT INTO carriers VALUES
(10, 'AeroSwift Cargo', 'Air', 4.80),
(11, 'Continental Line', 'Ground', 1.45),
(12, 'Pacific Maritime', 'Ocean', 0.75),
(13, 'EuroRail Express', 'Ground', 1.90);

INSERT INTO shipments VALUES
(7001, 1, 10, 120.5, 24, 21, '2025-08-01'),
(7002, 1, 11, 450.0, 48, 54, '2025-08-02'),
(7003, 2, 10, 88.0, 24, 26, '2025-08-03'),
(7004, 2, 12, 1400.0, 168, 160, '2025-08-04'),
(7005, 3, 13, 310.0, 36, 33, '2025-08-05'),
(7006, 3, 13, 275.0, 36, 42, '2025-08-07'),
(7007, 4, 12, 980.0, 144, NULL, '2025-08-10'),
(7008, 1, 11, 510.0, 48, 46, '2025-08-12'),
(7009, 2, 10, 145.0, 24, 20, '2025-08-14'),
(7010, 4, 10, 95.0, 24, 29, '2025-08-16');

INSERT INTO delivery_logs VALUES
(1, 7001, 'Hub Departed', 1),
(2, 7001, 'Air Transit', 9),
(3, 7001, 'Delivered', 21),
(4, 7002, 'Hub Departed', 2),
(5, 7002, 'Regional Sort', 28),
(6, 7002, 'Delivered', 54),
(7, 7007, 'Port Loaded', 4),
(8, 7007, 'Customs Hold', 72);

INSERT INTO customs_clearances VALUES
(901, 7004, 'USLAX', 'cleared', 420.00, 14),
(902, 7005, 'NLRTM', 'cleared', 95.00, 6),
(903, 7007, 'SGSIN', 'held', 310.00, NULL),
(904, 7010, 'SGSIN', 'flagged', 64.50, 19);

INSERT INTO fleet_routes VALUES
(1, 1, 'New York', 1270, 10, 1),
(2, 1, 'Atlanta', 1150, 11, 1),
(3, 2, 'Tokyo', 8820, 12, 1),
(4, 3, 'Munich', 830, 13, 1),
(5, 4, 'Sydney', 6300, 10, 0);
`,
  },

  fintech: {
    id: 'fintech',
    name: 'FinTech Ledger & Risk',
    domain: 'Banking, Payments & Fraud Ops',
    summary:
      'Double-entry inspired payment clearing ledger tracking customer checking accounts, merchant categories, card transactions, flagged fraud alerts, issued payment cards, and merchant chargebacks.',
    imageUrl: '/src/assets/images/dataset_fintech_ledger_1794659073422.jpg',
    accentColor: '#059669',
    samplePrompts: [
      'Calculate net running account balance per user using window frames.',
      'Find high-risk merchants with declined or flagged transaction rates.',
      'Audit frozen cards and chargeback recovery rates by network.',
    ],
    tables: [
      {
        name: 'accounts',
        description: 'Verified bank and cardholder accounts.',
        columns: [
          { name: 'account_id', type: 'INTEGER', isPrimaryKey: true, description: 'Account ID' },
          { name: 'holder_name', type: 'TEXT', description: 'Account owner full name' },
          { name: 'account_type', type: 'TEXT', description: 'Checking, Savings, or Treasury' },
          { name: 'kyc_tier', type: 'TEXT', description: 'Standard or Enhanced' },
          { name: 'opened_date', type: 'TEXT', description: 'Account opening date' },
        ],
      },
      {
        name: 'merchants',
        description: 'Registered payment counterparties.',
        columns: [
          { name: 'merchant_id', type: 'INTEGER', isPrimaryKey: true, description: 'Merchant ID' },
          { name: 'merchant_name', type: 'TEXT', description: 'Merchant business name' },
          { name: 'mcc_category', type: 'TEXT', description: 'SaaS, Travel, Retail, Crypto, Dining' },
          { name: 'country', type: 'TEXT', description: 'Merchant jurisdiction' },
        ],
      },
      {
        name: 'transactions',
        description: 'Card and ACH ledger movements (credits positive, debits negative).',
        columns: [
          { name: 'tx_id', type: 'INTEGER', isPrimaryKey: true, description: 'Transaction ID' },
          { name: 'account_id', type: 'INTEGER', foreignKey: { table: 'accounts', column: 'account_id' }, description: 'Account ID' },
          { name: 'merchant_id', type: 'INTEGER', nullable: true, foreignKey: { table: 'merchants', column: 'merchant_id' }, description: 'Merchant ID (NULL for direct deposits)' },
          { name: 'tx_type', type: 'TEXT', description: 'debit, credit, or refund' },
          { name: 'amount_usd', type: 'REAL', description: 'Signed transaction amount USD' },
          { name: 'status', type: 'TEXT', description: 'settled, declined, or pending' },
          { name: 'tx_date', type: 'TEXT', description: 'Posting date (YYYY-MM-DD)' },
        ],
      },
      {
        name: 'fraud_alerts',
        description: 'Automated risk engine alerts tied to transactions.',
        columns: [
          { name: 'alert_id', type: 'INTEGER', isPrimaryKey: true, description: 'Alert ID' },
          { name: 'tx_id', type: 'INTEGER', foreignKey: { table: 'transactions', column: 'tx_id' }, description: 'Flagged transaction ID' },
          { name: 'risk_score', type: 'INTEGER', description: 'Score 1-100' },
          { name: 'rule_name', type: 'TEXT', description: 'Triggered rule identifier' },
          { name: 'resolution', type: 'TEXT', nullable: true, description: 'confirmed_fraud, false_positive, or NULL if open' },
        ],
      },
      {
        name: 'cards',
        description: 'Virtual and physical payment cards issued to accounts.',
        columns: [
          { name: 'card_id', type: 'INTEGER', isPrimaryKey: true, description: 'Issued card ID' },
          { name: 'account_id', type: 'INTEGER', foreignKey: { table: 'accounts', column: 'account_id' }, description: 'Linked account ID' },
          { name: 'card_network', type: 'TEXT', description: 'Visa, Mastercard, or Amex' },
          { name: 'card_tier', type: 'TEXT', description: 'Virtual, Physical, or Corporate' },
          { name: 'monthly_limit_usd', type: 'REAL', description: 'Configured monthly spend cap USD' },
          { name: 'is_frozen', type: 'INTEGER', description: '1 if frozen, 0 if active' },
        ],
      },
      {
        name: 'chargebacks',
        description: 'Cardholder payment disputes filed against settled transactions.',
        columns: [
          { name: 'chargeback_id', type: 'INTEGER', isPrimaryKey: true, description: 'Dispute ID' },
          { name: 'tx_id', type: 'INTEGER', foreignKey: { table: 'transactions', column: 'tx_id' }, description: 'Disputed transaction ID' },
          { name: 'reason_code', type: 'TEXT', description: 'unauthorized, goods_not_received, or duplicate_charge' },
          { name: 'disputed_usd', type: 'REAL', description: 'Disputed dollar amount USD' },
          { name: 'outcome', type: 'TEXT', nullable: true, description: 'won, lost, pending, or NULL if newly filed' },
          { name: 'opened_date', type: 'TEXT', description: 'Dispute filing ISO date' },
        ],
      },
    ],
    seedSql: `
CREATE TABLE accounts (
  account_id INTEGER PRIMARY KEY,
  holder_name TEXT NOT NULL,
  account_type TEXT NOT NULL CHECK (account_type IN ('Checking', 'Savings', 'Treasury')),
  kyc_tier TEXT NOT NULL CHECK (kyc_tier IN ('Standard', 'Enhanced')),
  opened_date TEXT NOT NULL
);

CREATE TABLE merchants (
  merchant_id INTEGER PRIMARY KEY,
  merchant_name TEXT NOT NULL,
  mcc_category TEXT NOT NULL CHECK (mcc_category IN ('SaaS', 'Travel', 'Retail', 'Crypto', 'Dining')),
  country TEXT NOT NULL
);

CREATE TABLE transactions (
  tx_id INTEGER PRIMARY KEY,
  account_id INTEGER NOT NULL,
  merchant_id INTEGER,
  tx_type TEXT NOT NULL CHECK (tx_type IN ('debit', 'credit', 'refund')),
  amount_usd REAL NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('settled', 'declined', 'pending')),
  tx_date TEXT NOT NULL,
  FOREIGN KEY (account_id) REFERENCES accounts(account_id),
  FOREIGN KEY (merchant_id) REFERENCES merchants(merchant_id)
);

CREATE TABLE fraud_alerts (
  alert_id INTEGER PRIMARY KEY,
  tx_id INTEGER NOT NULL,
  risk_score INTEGER NOT NULL CHECK (risk_score BETWEEN 1 AND 100),
  rule_name TEXT NOT NULL,
  resolution TEXT CHECK (resolution IS NULL OR resolution IN ('confirmed_fraud', 'false_positive')),
  FOREIGN KEY (tx_id) REFERENCES transactions(tx_id)
);

CREATE TABLE cards (
  card_id INTEGER PRIMARY KEY,
  account_id INTEGER NOT NULL,
  card_network TEXT NOT NULL CHECK (card_network IN ('Visa', 'Mastercard', 'Amex')),
  card_tier TEXT NOT NULL CHECK (card_tier IN ('Virtual', 'Physical', 'Corporate')),
  monthly_limit_usd REAL NOT NULL CHECK (monthly_limit_usd > 0),
  is_frozen INTEGER NOT NULL CHECK (is_frozen IN (0, 1)),
  FOREIGN KEY (account_id) REFERENCES accounts(account_id)
);

CREATE TABLE chargebacks (
  chargeback_id INTEGER PRIMARY KEY,
  tx_id INTEGER NOT NULL,
  reason_code TEXT NOT NULL CHECK (reason_code IN ('unauthorized', 'goods_not_received', 'duplicate_charge')),
  disputed_usd REAL NOT NULL CHECK (disputed_usd > 0),
  outcome TEXT CHECK (outcome IS NULL OR outcome IN ('won', 'lost', 'pending')),
  opened_date TEXT NOT NULL,
  FOREIGN KEY (tx_id) REFERENCES transactions(tx_id)
);

INSERT INTO accounts VALUES
(1, 'Claire Sterling', 'Treasury', 'Enhanced', '2024-11-05'),
(2, 'Rafael Morales', 'Checking', 'Standard', '2025-01-14'),
(3, 'Zoe Lindstrom', 'Checking', 'Enhanced', '2025-02-22'),
(4, 'Tariq Al-Mansoor', 'Treasury', 'Enhanced', '2025-03-09'),
(5, 'Grace Kim', 'Savings', 'Standard', '2025-04-18');

INSERT INTO merchants VALUES
(21, 'Apex Cloud Billing', 'SaaS', 'US'),
(22, 'Nordic Air Cargo', 'Travel', 'SE'),
(23, 'Orbit Exchange', 'Crypto', 'SG'),
(24, 'Bistro Verve', 'Dining', 'US'),
(25, 'Global Hardware Direct', 'Retail', 'DE');

INSERT INTO transactions VALUES
(5001, 1, NULL, 'credit', 15000.00, 'settled', '2025-08-01'),
(5002, 1, 21, 'debit', -1200.00, 'settled', '2025-08-03'),
(5003, 1, 22, 'debit', -3400.00, 'settled', '2025-08-05'),
(5004, 2, NULL, 'credit', 4200.00, 'settled', '2025-08-02'),
(5005, 2, 24, 'debit', -85.50, 'settled', '2025-08-04'),
(5006, 2, 23, 'debit', -2500.00, 'declined', '2025-08-06'),
(5007, 3, NULL, 'credit', 8500.00, 'settled', '2025-08-01'),
(5008, 3, 25, 'debit', -1950.00, 'settled', '2025-08-07'),
(5009, 3, 23, 'debit', -3100.00, 'settled', '2025-08-09'),
(5010, 4, NULL, 'credit', 22000.00, 'settled', '2025-08-03'),
(5011, 4, 22, 'debit', -4800.00, 'settled', '2025-08-10'),
(5012, 4, 21, 'debit', -950.00, 'pending', '2025-08-12'),
(5013, 5, NULL, 'credit', 3000.00, 'settled', '2025-08-04'),
(5014, 1, 25, 'refund', 420.00, 'settled', '2025-08-11');

INSERT INTO fraud_alerts VALUES
(801, 5006, 94, 'high_risk_mcc_velocity', 'confirmed_fraud'),
(802, 5009, 82, 'cross_border_crypto', NULL),
(803, 5011, 61, 'large_travel_ticket', 'false_positive');

INSERT INTO cards VALUES
(301, 1, 'Visa', 'Corporate', 25000.00, 0),
(302, 2, 'Mastercard', 'Physical', 4000.00, 1),
(303, 3, 'Visa', 'Virtual', 10000.00, 0),
(304, 4, 'Amex', 'Corporate', 35000.00, 0),
(305, 5, 'Mastercard', 'Virtual', 2500.00, 0);

INSERT INTO chargebacks VALUES
(701, 5008, 'goods_not_received', 1950.00, 'won', '2025-08-12'),
(702, 5009, 'unauthorized', 3100.00, 'lost', '2025-08-15'),
(703, 5003, 'duplicate_charge', 3400.00, 'pending', '2025-08-18');
`,
  },

  media: {
    id: 'media',
    name: 'StreamPulse Media',
    domain: 'Creator Audio & Engagement',
    summary:
      'Digital audio and podcast streaming platform tracking independent creators, track catalog lengths, listener tiers, playback completion logs, listener playlists, and monthly creator royalty payouts.',
    imageUrl: '/src/assets/images/dataset_media_streaming_1794659073475.jpg',
    accentColor: '#E11D48',
    samplePrompts: [
      'Rank top tracks within each genre by total listening minutes.',
      'Compare skip rates between Free and HiFi Plus listeners.',
      'Audit creator royalty payout statuses and public playlist adoption.',
    ],
    tables: [
      {
        name: 'creators',
        description: 'Music artists and podcast studios.',
        columns: [
          { name: 'creator_id', type: 'INTEGER', isPrimaryKey: true, description: 'Creator ID' },
          { name: 'creator_name', type: 'TEXT', description: 'Artist or studio name' },
          { name: 'primary_genre', type: 'TEXT', description: 'Electronic, Indie, Jazz, Tech Podcast' },
          { name: 'verified', type: 'INTEGER', description: '1 if verified, 0 otherwise' },
        ],
      },
      {
        name: 'tracks',
        description: 'Published audio tracks and episodes.',
        columns: [
          { name: 'track_id', type: 'INTEGER', isPrimaryKey: true, description: 'Track ID' },
          { name: 'creator_id', type: 'INTEGER', foreignKey: { table: 'creators', column: 'creator_id' }, description: 'Creator ID' },
          { name: 'title', type: 'TEXT', description: 'Track or episode title' },
          { name: 'duration_sec', type: 'INTEGER', description: 'Full track duration in seconds' },
          { name: 'release_year', type: 'INTEGER', description: 'Release year' },
        ],
      },
      {
        name: 'listeners',
        description: 'Registered streaming subscribers.',
        columns: [
          { name: 'listener_id', type: 'INTEGER', isPrimaryKey: true, description: 'Listener ID' },
          { name: 'username', type: 'TEXT', description: 'Listener handle' },
          { name: 'plan', type: 'TEXT', description: 'Free, Standard, or HiFi Plus' },
          { name: 'country', type: 'TEXT', description: 'Country code' },
        ],
      },
      {
        name: 'streams',
        description: 'Playback events with listened duration and skip status.',
        columns: [
          { name: 'stream_id', type: 'INTEGER', isPrimaryKey: true, description: 'Stream event ID' },
          { name: 'track_id', type: 'INTEGER', foreignKey: { table: 'tracks', column: 'track_id' }, description: 'Track ID' },
          { name: 'listener_id', type: 'INTEGER', foreignKey: { table: 'listeners', column: 'listener_id' }, description: 'Listener ID' },
          { name: 'played_sec', type: 'INTEGER', description: 'Seconds actually listened' },
          { name: 'skipped', type: 'INTEGER', description: '1 if skipped early, 0 if completed' },
          { name: 'stream_date', type: 'TEXT', description: 'Date of stream (YYYY-MM-DD)' },
        ],
      },
      {
        name: 'playlists',
        description: 'Curated user collections across listener plans.',
        columns: [
          { name: 'playlist_id', type: 'INTEGER', isPrimaryKey: true, description: 'Playlist ID' },
          { name: 'listener_id', type: 'INTEGER', foreignKey: { table: 'listeners', column: 'listener_id' }, description: 'Owner listener ID' },
          { name: 'playlist_name', type: 'TEXT', description: 'Playlist title' },
          { name: 'is_public', type: 'INTEGER', description: '1 if shared publicly, 0 if private' },
          { name: 'created_date', type: 'TEXT', description: 'Creation ISO date' },
        ],
      },
      {
        name: 'creator_payouts',
        description: 'Monthly royalty disbursements issued to artists and studios.',
        columns: [
          { name: 'payout_id', type: 'INTEGER', isPrimaryKey: true, description: 'Payout ledger ID' },
          { name: 'creator_id', type: 'INTEGER', foreignKey: { table: 'creators', column: 'creator_id' }, description: 'Recipient creator ID' },
          { name: 'period_month', type: 'TEXT', description: 'Settlement month (YYYY-MM)' },
          { name: 'gross_royalty_usd', type: 'REAL', description: 'Royalty disbursement USD' },
          { name: 'payout_status', type: 'TEXT', description: 'paid, scheduled, or held' },
        ],
      },
    ],
    seedSql: `
CREATE TABLE creators (
  creator_id INTEGER PRIMARY KEY,
  creator_name TEXT NOT NULL,
  primary_genre TEXT NOT NULL CHECK (primary_genre IN ('Electronic', 'Indie', 'Jazz', 'Tech Podcast')),
  verified INTEGER NOT NULL CHECK (verified IN (0, 1))
);

CREATE TABLE tracks (
  track_id INTEGER PRIMARY KEY,
  creator_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  duration_sec INTEGER NOT NULL CHECK (duration_sec > 0),
  release_year INTEGER NOT NULL CHECK (release_year BETWEEN 1950 AND 2030),
  FOREIGN KEY (creator_id) REFERENCES creators(creator_id)
);

CREATE TABLE listeners (
  listener_id INTEGER PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  plan TEXT NOT NULL CHECK (plan IN ('Free', 'Standard', 'HiFi Plus')),
  country TEXT NOT NULL
);

CREATE TABLE streams (
  stream_id INTEGER PRIMARY KEY,
  track_id INTEGER NOT NULL,
  listener_id INTEGER NOT NULL,
  played_sec INTEGER NOT NULL CHECK (played_sec >= 0),
  skipped INTEGER NOT NULL CHECK (skipped IN (0, 1)),
  stream_date TEXT NOT NULL,
  FOREIGN KEY (track_id) REFERENCES tracks(track_id),
  FOREIGN KEY (listener_id) REFERENCES listeners(listener_id)
);

CREATE TABLE playlists (
  playlist_id INTEGER PRIMARY KEY,
  listener_id INTEGER NOT NULL,
  playlist_name TEXT NOT NULL,
  is_public INTEGER NOT NULL CHECK (is_public IN (0, 1)),
  created_date TEXT NOT NULL,
  FOREIGN KEY (listener_id) REFERENCES listeners(listener_id)
);

CREATE TABLE creator_payouts (
  payout_id INTEGER PRIMARY KEY,
  creator_id INTEGER NOT NULL,
  period_month TEXT NOT NULL,
  gross_royalty_usd REAL NOT NULL CHECK (gross_royalty_usd >= 0),
  payout_status TEXT NOT NULL CHECK (payout_status IN ('paid', 'scheduled', 'held')),
  FOREIGN KEY (creator_id) REFERENCES creators(creator_id)
);

INSERT INTO creators VALUES
(1, 'Kuro Beats', 'Electronic', 1),
(2, 'Velvet Pines', 'Indie', 1),
(3, 'Query Weekly', 'Tech Podcast', 1),
(4, 'Blue Note Trio', 'Jazz', 0);

INSERT INTO tracks VALUES
(101, 1, 'Neon Horizon', 240, 2024),
(102, 1, 'Subzero Pulse', 210, 2025),
(103, 2, 'Autumn Glass', 260, 2024),
(104, 2, 'Cedar Rain', 195, 2025),
(105, 3, 'Distributed Indexing Ep 12', 1800, 2025),
(106, 4, 'Midnight Brass', 310, 2023);

INSERT INTO listeners VALUES
(11, 'aria_fm', 'HiFi Plus', 'US'),
(12, 'lukas_v', 'Standard', 'DE'),
(13, 'mira_k', 'Free', 'UK'),
(14, 'dev_cast', 'HiFi Plus', 'CA'),
(15, 'tessa_r', 'Free', 'US');

INSERT INTO streams VALUES
(9001, 101, 11, 240, 0, '2025-09-01'),
(9002, 101, 12, 235, 0, '2025-09-02'),
(9003, 102, 13, 45, 1, '2025-09-02'),
(9004, 103, 11, 260, 0, '2025-09-03'),
(9005, 103, 14, 255, 0, '2025-09-04'),
(9006, 104, 15, 30, 1, '2025-09-04'),
(9007, 105, 14, 1750, 0, '2025-09-05'),
(9008, 105, 11, 1620, 0, '2025-09-06'),
(9009, 106, 12, 300, 0, '2025-09-07'),
(9010, 101, 14, 240, 0, '2025-09-08'),
(9011, 102, 11, 210, 0, '2025-09-09'),
(9012, 105, 13, 240, 1, '2025-09-10');

INSERT INTO playlists VALUES
(201, 11, 'Late Night Synth', 1, '2025-08-15'),
(202, 12, 'Berlin Commute', 1, '2025-08-22'),
(203, 14, 'Systems Engineering Deep Dive', 0, '2025-09-01');

INSERT INTO creator_payouts VALUES
(401, 1, '2025-08', 640.50, 'paid'),
(402, 2, '2025-08', 415.00, 'paid'),
(403, 3, '2025-08', 920.00, 'scheduled'),
(404, 4, '2025-08', 110.25, 'held');
`,
  },
};

