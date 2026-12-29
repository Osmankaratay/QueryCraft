import type { CustomScenario, DatasetId, LearningGoal } from '../types';

export const LEARNING_GOALS: LearningGoal[] = [
  'Filtering & Null Hygiene',
  'Aggregations & KPIs',
  'Multi-Table Joins',
  'Subqueries & CTEs',
  'Window Functions & Ranking',
  'Query Optimization & Indexing',
];

interface DrillTemplate {
  title: string;
  difficulty: CustomScenario['difficulty'];
  prompt: string;
  starterSql: string;
  solutionSql: string;
  hint: string;
}

const DRILL_BANK: Record<DatasetId, Record<LearningGoal, DrillTemplate>> = {
  ecommerce: {
    'Filtering & Null Hygiene': {
      title: 'Promo Code & Discount Order Audit',
      difficulty: 'Beginner',
      prompt:
        'Return order_id, customer_id, order_date, and discount_code for all completed orders where a discount_code was applied (IS NOT NULL), ordered by order_date ASC.',
      starterSql:
        "SELECT order_id, customer_id, order_date, discount_code\nFROM orders\nWHERE status = 'completed'\n  AND \nORDER BY order_date ASC;",
      solutionSql:
        "SELECT order_id, customer_id, order_date, discount_code\nFROM orders\nWHERE status = 'completed'\n  AND discount_code IS NOT NULL\nORDER BY order_date ASC;",
      hint: 'Use discount_code IS NOT NULL alongside status = \'completed\'.',
    },
    'Aggregations & KPIs': {
      title: 'Inventory Valuation by Product Category',
      difficulty: 'Intermediate',
      prompt:
        'From products, compute sku_count and total_inventory_cost (ROUND(SUM(stock_qty * unit_cost), 2)) grouped by category, ordered by total_inventory_cost DESC.',
      starterSql:
        'SELECT category,\n       COUNT(*) AS sku_count,\n       ROUND(SUM(stock_qty * unit_cost), 2) AS total_inventory_cost\nFROM products\n',
      solutionSql:
        'SELECT category,\n       COUNT(*) AS sku_count,\n       ROUND(SUM(stock_qty * unit_cost), 2) AS total_inventory_cost\nFROM products\nGROUP BY category\nORDER BY total_inventory_cost DESC;',
      hint: 'Group by category and sort descending by total_inventory_cost.',
    },
    'Multi-Table Joins': {
      title: 'Revenue by Customer Segment & Country',
      difficulty: 'Intermediate',
      prompt:
        "Join customers and orders for completed orders only. Return segment, country, order_count, and total_revenue (rounded to 2 decimals), ordered by total_revenue DESC.",
      starterSql:
        "SELECT c.segment, c.country,\n       COUNT(o.order_id) AS order_count,\n       ROUND(SUM(o.total_amount), 2) AS total_revenue\nFROM customers c\nJOIN orders o ON c.customer_id = o.customer_id\n",
      solutionSql:
        "SELECT c.segment, c.country,\n       COUNT(o.order_id) AS order_count,\n       ROUND(SUM(o.total_amount), 2) AS total_revenue\nFROM customers c\nJOIN orders o ON c.customer_id = o.customer_id\nWHERE o.status = 'completed'\nGROUP BY c.segment, c.country\nORDER BY total_revenue DESC;",
      hint: 'Filter o.status = \'completed\' before grouping by c.segment and c.country.',
    },
    'Subqueries & CTEs': {
      title: 'Zero-Cancellation Customers Check (CTE)',
      difficulty: 'Advanced',
      prompt:
        "Using a WITH CTE named cancelled_orders to count status = 'cancelled' orders per customer_id, return customer_id, full_name, and COALESCE(co.cancelled_count, 0) AS cancelled_count for customers with 0 cancelled orders, ordered by customer_id ASC.",
      starterSql:
        "WITH cancelled_orders AS (\n  -- Count cancelled orders per customer_id\n)\nSELECT c.customer_id, c.full_name, COALESCE(co.cancelled_count, 0) AS cancelled_count\nFROM customers c\n-- LEFT JOIN cancelled_orders and filter COALESCE(co.cancelled_count, 0) = 0\n",
      solutionSql:
        "WITH cancelled_orders AS (\n  SELECT customer_id, COUNT(*) AS cancelled_count\n  FROM orders\n  WHERE status = 'cancelled'\n  GROUP BY customer_id\n)\nSELECT c.customer_id, c.full_name, COALESCE(co.cancelled_count, 0) AS cancelled_count\nFROM customers c\nLEFT JOIN cancelled_orders co ON c.customer_id = co.customer_id\nWHERE COALESCE(co.cancelled_count, 0) = 0\nORDER BY c.customer_id ASC;",
      hint: "LEFT JOIN the CTE and wrap co.cancelled_count in COALESCE(..., 0) before filtering = 0.",
    },
    'Window Functions & Ranking': {
      title: 'Customer Order Sequence & Spend Rank',
      difficulty: 'Expert',
      prompt:
        "For completed orders, return order_id, customer_id, order_date, total_amount, and ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date ASC) AS order_seq, ordered by customer_id ASC, order_seq ASC.",
      starterSql:
        "SELECT order_id, customer_id, order_date, total_amount,\n       ROW_NUMBER() OVER () AS order_seq\nFROM orders\nWHERE status = 'completed'\n",
      solutionSql:
        "SELECT order_id, customer_id, order_date, total_amount,\n       ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date ASC) AS order_seq\nFROM orders\nWHERE status = 'completed'\nORDER BY customer_id ASC, order_seq ASC;",
      hint: 'Use PARTITION BY customer_id ORDER BY order_date ASC inside OVER().',
    },
    'Query Optimization & Indexing': {
      title: 'Covering Index on Order Items by Product',
      difficulty: 'Expert',
      prompt:
        'Create an index idx_order_items_product on order_items(product_id, quantity, unit_price), then return product_id, SUM(quantity) AS total_units FROM order_items WHERE product_id = 102 GROUP BY product_id.',
      starterSql:
        '-- Step 1: CREATE INDEX IF NOT EXISTS idx_order_items_product ON ...\n\n-- Step 2: Query total_units for product_id = 102\nSELECT product_id, \nFROM order_items\nWHERE \n',
      solutionSql:
        'CREATE INDEX IF NOT EXISTS idx_order_items_product ON order_items(product_id, quantity, unit_price);\nSELECT product_id, SUM(quantity) AS total_units\nFROM order_items\nWHERE product_id = 102\nGROUP BY product_id;',
      hint: 'Include product_id first in the covering index and check Physical Plan for USING COVERING INDEX.',
    },
  },

  healthcare: {
    'Filtering & Null Hygiene': {
      title: 'Long Lobby Wait-Time Audit',
      difficulty: 'Beginner',
      prompt:
        'Return appt_id, patient_id, visit_date, and wait_minutes from appointments where wait_minutes IS NOT NULL AND wait_minutes >= 15, ordered by wait_minutes DESC.',
      starterSql:
        'SELECT appt_id, patient_id, visit_date, wait_minutes\nFROM appointments\nWHERE \nORDER BY wait_minutes DESC;',
      solutionSql:
        'SELECT appt_id, patient_id, visit_date, wait_minutes\nFROM appointments\nWHERE wait_minutes IS NOT NULL AND wait_minutes >= 15\nORDER BY wait_minutes DESC;',
      hint: 'Combine wait_minutes IS NOT NULL with wait_minutes >= 15.',
    },
    'Aggregations & KPIs': {
      title: 'Medication Copay & Supply Summary',
      difficulty: 'Intermediate',
      prompt:
        'From prescriptions, group by medication and return medication, rx_count, and avg_days_supply (ROUND(AVG(days_supply), 1)), ordered by rx_count DESC, medication ASC.',
      starterSql:
        'SELECT medication, COUNT(*) AS rx_count, ROUND(AVG(days_supply), 1) AS avg_days_supply\nFROM prescriptions\n-- Group and sort results\n',
      solutionSql:
        'SELECT medication, COUNT(*) AS rx_count, ROUND(AVG(days_supply), 1) AS avg_days_supply\nFROM prescriptions\nGROUP BY medication\nORDER BY rx_count DESC, medication ASC;',
      hint: 'Group by medication and add ORDER BY rx_count DESC, medication ASC.',
    },
    'Multi-Table Joins': {
      title: 'Patient Prescription Copay Totals',
      difficulty: 'Intermediate',
      prompt:
        'Join patients, appointments, and prescriptions. Return full_name, COUNT(rx.rx_id) AS rx_count, and ROUND(SUM(rx.copay_amount), 2) AS total_copay, ordered by total_copay DESC, full_name ASC.',
      starterSql:
        'SELECT p.full_name, COUNT(rx.rx_id) AS rx_count, ROUND(SUM(rx.copay_amount), 2) AS total_copay\nFROM patients p\nJOIN appointments a ON p.patient_id = a.patient_id\n-- Join prescriptions, group by patient, and sort\n',
      solutionSql:
        'SELECT p.full_name, COUNT(rx.rx_id) AS rx_count, ROUND(SUM(rx.copay_amount), 2) AS total_copay\nFROM patients p\nJOIN appointments a ON p.patient_id = a.patient_id\nJOIN prescriptions rx ON a.appt_id = rx.appt_id\nGROUP BY p.patient_id, p.full_name\nORDER BY total_copay DESC, p.full_name ASC;',
      hint: 'Group by p.patient_id, p.full_name after joining all three tables.',
    },
    'Subqueries & CTEs': {
      title: 'Patients With Zero Missed Appointments',
      difficulty: 'Advanced',
      prompt:
        "Using NOT EXISTS, return patient_id and full_name for patients who have never had an appointment with status = 'no_show', ordered by patient_id ASC.",
      starterSql:
        "SELECT p.patient_id, p.full_name\nFROM patients p\nWHERE NOT EXISTS (\n  -- Correlate appointments where status = 'no_show'\n)\nORDER BY p.patient_id ASC;",
      solutionSql:
        "SELECT p.patient_id, p.full_name\nFROM patients p\nWHERE NOT EXISTS (\n  SELECT 1 FROM appointments a\n  WHERE a.patient_id = p.patient_id AND a.status = 'no_show'\n)\nORDER BY p.patient_id ASC;",
      hint: 'Correlate a.patient_id = p.patient_id inside NOT EXISTS.',
    },
    'Window Functions & Ranking': {
      title: 'Ranking Physicians Within Each Campus',
      difficulty: 'Expert',
      prompt:
        'Return clinic_campus, doctor_name, consult_fee, and DENSE_RANK() OVER (PARTITION BY clinic_campus ORDER BY consult_fee DESC) AS fee_rank, ordered by clinic_campus ASC, fee_rank ASC, doctor_name ASC.',
      starterSql:
        'SELECT clinic_campus, doctor_name, consult_fee,\n       DENSE_RANK() OVER () AS fee_rank\nFROM doctors\n-- Add outer ORDER BY\n',
      solutionSql:
        'SELECT clinic_campus, doctor_name, consult_fee,\n       DENSE_RANK() OVER (PARTITION BY clinic_campus ORDER BY consult_fee DESC) AS fee_rank\nFROM doctors\nORDER BY clinic_campus ASC, fee_rank ASC, doctor_name ASC;',
      hint: 'Partition by clinic_campus and order by consult_fee DESC inside OVER().',
    },
    'Query Optimization & Indexing': {
      title: 'Doctor Schedule Lookup Index',
      difficulty: 'Expert',
      prompt:
        "Create an index idx_appt_doctor_status on appointments(doctor_id, status), then return appt_id, patient_id, visit_date FROM appointments WHERE doctor_id = 11 AND status = 'completed' ORDER BY visit_date ASC.",
      starterSql:
        "-- Step 1: CREATE INDEX IF NOT EXISTS idx_appt_doctor_status ON ...\n\n-- Step 2: Query completed visits for doctor_id = 11\nSELECT appt_id, patient_id, visit_date\nFROM appointments\nWHERE \n",
      solutionSql:
        "CREATE INDEX IF NOT EXISTS idx_appt_doctor_status ON appointments(doctor_id, status);\nSELECT appt_id, patient_id, visit_date\nFROM appointments\nWHERE doctor_id = 11 AND status = 'completed'\nORDER BY visit_date ASC;",
      hint: 'Inspect the Physical Plan tab to confirm SEARCH appointments USING INDEX idx_appt_doctor_status.',
    },
  },

  saas: {
    'Filtering & Null Hygiene': {
      title: 'Churned Subscription Audit',
      difficulty: 'Beginner',
      prompt:
        'Return sub_id, org_id, plan_tier, mrr_usd, and churned_at from subscriptions where churned_at IS NOT NULL, ordered by churned_at ASC.',
      starterSql:
        'SELECT sub_id, org_id, plan_tier, mrr_usd, churned_at\nFROM subscriptions\nWHERE \nORDER BY churned_at ASC;',
      solutionSql:
        'SELECT sub_id, org_id, plan_tier, mrr_usd, churned_at\nFROM subscriptions\nWHERE churned_at IS NOT NULL\nORDER BY churned_at ASC;',
      hint: 'Use churned_at IS NOT NULL to isolate cancelled contracts.',
    },
    'Aggregations & KPIs': {
      title: 'Active MRR by Subscription Tier',
      difficulty: 'Intermediate',
      prompt:
        'For active subscriptions (churned_at IS NULL), return plan_tier, active_orgs (COUNT(*)), and total_mrr (ROUND(SUM(mrr_usd), 2)), ordered by total_mrr DESC.',
      starterSql:
        'SELECT plan_tier, COUNT(*) AS active_orgs, ROUND(SUM(mrr_usd), 2) AS total_mrr\nFROM subscriptions\n-- Filter active subscriptions, group by tier, and sort\n',
      solutionSql:
        'SELECT plan_tier, COUNT(*) AS active_orgs, ROUND(SUM(mrr_usd), 2) AS total_mrr\nFROM subscriptions\nWHERE churned_at IS NULL\nGROUP BY plan_tier\nORDER BY total_mrr DESC;',
      hint: 'Group by plan_tier after filtering WHERE churned_at IS NULL.',
    },
    'Multi-Table Joins': {
      title: 'Active Seat Count per Organization',
      difficulty: 'Intermediate',
      prompt:
        'Join organizations and users (only where u.is_active = 1). Return org_name, region, and active_seats (COUNT(u.user_id)), ordered by active_seats DESC, org_name ASC.',
      starterSql:
        'SELECT o.org_name, o.region, COUNT(u.user_id) AS active_seats\nFROM organizations o\n-- Join users, filter is_active = 1, group, and sort\n',
      solutionSql:
        'SELECT o.org_name, o.region, COUNT(u.user_id) AS active_seats\nFROM organizations o\nJOIN users u ON o.org_id = u.org_id\nWHERE u.is_active = 1\nGROUP BY o.org_id, o.org_name, o.region\nORDER BY active_seats DESC, o.org_name ASC;',
      hint: 'Group by o.org_id, o.org_name, o.region and sort by active_seats DESC, o.org_name ASC.',
    },
    'Subqueries & CTEs': {
      title: 'Slow API / Export Events Above Average Latency',
      difficulty: 'Advanced',
      prompt:
        'Using a scalar subquery, return event_id, org_id, event_name, and duration_ms from usage_events where duration_ms > (SELECT AVG(duration_ms) FROM usage_events), ordered by duration_ms DESC.',
      starterSql:
        'SELECT event_id, org_id, event_name, duration_ms\nFROM usage_events\nWHERE duration_ms > (\n  -- Scalar subquery computing average latency\n)\nORDER BY duration_ms DESC;',
      solutionSql:
        'SELECT event_id, org_id, event_name, duration_ms\nFROM usage_events\nWHERE duration_ms > (SELECT AVG(duration_ms) FROM usage_events)\nORDER BY duration_ms DESC;',
      hint: 'Compare duration_ms against the scalar AVG(duration_ms) subquery.',
    },
    'Window Functions & Ranking': {
      title: 'Latency Rank by Event Type',
      difficulty: 'Expert',
      prompt:
        'Return event_name, event_id, duration_ms, and RANK() OVER (PARTITION BY event_name ORDER BY duration_ms DESC) AS latency_rank from usage_events, ordered by event_name ASC, latency_rank ASC.',
      starterSql:
        'SELECT event_name, event_id, duration_ms,\n       RANK() OVER () AS latency_rank\nFROM usage_events\n-- Complete window framing and outer ORDER BY\n',
      solutionSql:
        'SELECT event_name, event_id, duration_ms,\n       RANK() OVER (PARTITION BY event_name ORDER BY duration_ms DESC) AS latency_rank\nFROM usage_events\nORDER BY event_name ASC, latency_rank ASC;',
      hint: 'Partition by event_name and order descending by duration_ms.',
    },
    'Query Optimization & Indexing': {
      title: 'Telemetry Event Lookup Index',
      difficulty: 'Expert',
      prompt:
        "Create an index idx_usage_org_event on usage_events(org_id, event_name), then return event_id, event_date, duration_ms FROM usage_events WHERE org_id = 4 AND event_name = 'api_call'.",
      starterSql:
        "-- Step 1: CREATE INDEX IF NOT EXISTS idx_usage_org_event ON ...\n\n-- Step 2: Query api_call events for org_id = 4\nSELECT event_id, event_date, duration_ms\nFROM usage_events\nWHERE ",
      solutionSql:
        "CREATE INDEX IF NOT EXISTS idx_usage_org_event ON usage_events(org_id, event_name);\nSELECT event_id, event_date, duration_ms\nFROM usage_events\nWHERE org_id = 4 AND event_name = 'api_call';",
      hint: 'Verify SEARCH usage_events USING INDEX idx_usage_org_event in the Physical Plan tab.',
    },
  },

  logistics: {
    'Filtering & Null Hygiene': {
      title: 'Active In-Transit Shipments',
      difficulty: 'Beginner',
      prompt:
        'Return shipment_id, warehouse_id, carrier_id, and shipped_date from shipments where actual_hours IS NULL, ordered by shipment_id ASC.',
      starterSql:
        'SELECT shipment_id, warehouse_id, carrier_id, shipped_date\nFROM shipments\nWHERE \nORDER BY shipment_id ASC;',
      solutionSql:
        'SELECT shipment_id, warehouse_id, carrier_id, shipped_date\nFROM shipments\nWHERE actual_hours IS NULL\nORDER BY shipment_id ASC;',
      hint: 'Use IS NULL to detect shipments that have not yet arrived.',
    },
    'Aggregations & KPIs': {
      title: 'Warehouse Dispatch Weight Summary',
      difficulty: 'Intermediate',
      prompt:
        'Join warehouses and shipments. Return hub_code, city, shipment_count, and ROUND(SUM(weight_kg), 1) AS total_weight_kg, ordered by total_weight_kg DESC.',
      starterSql:
        'SELECT w.hub_code, w.city, COUNT(s.shipment_id) AS shipment_count, ROUND(SUM(s.weight_kg), 1) AS total_weight_kg\nFROM warehouses w\nJOIN shipments s ON w.warehouse_id = s.warehouse_id\n-- Group and sort by total_weight_kg DESC\n',
      solutionSql:
        'SELECT w.hub_code, w.city, COUNT(s.shipment_id) AS shipment_count, ROUND(SUM(s.weight_kg), 1) AS total_weight_kg\nFROM warehouses w\nJOIN shipments s ON w.warehouse_id = s.warehouse_id\nGROUP BY w.warehouse_id, w.hub_code, w.city\nORDER BY total_weight_kg DESC;',
      hint: 'Group by warehouse columns and order descending by total_weight_kg.',
    },
    'Multi-Table Joins': {
      title: 'Estimated Freight Cost per Shipment',
      difficulty: 'Intermediate',
      prompt:
        'Join shipments and carriers. Return shipment_id, carrier_name, weight_kg, and ROUND(s.weight_kg * c.cost_per_kg, 2) AS freight_cost, ordered by freight_cost DESC.',
      starterSql:
        'SELECT s.shipment_id, c.carrier_name, s.weight_kg,\n       -- Compute freight_cost\nFROM shipments s\n-- Join carriers and sort\n',
      solutionSql:
        'SELECT s.shipment_id, c.carrier_name, s.weight_kg,\n       ROUND(s.weight_kg * c.cost_per_kg, 2) AS freight_cost\nFROM shipments s\nJOIN carriers c ON s.carrier_id = c.carrier_id\nORDER BY freight_cost DESC;',
      hint: 'Multiply s.weight_kg by c.cost_per_kg after joining on carrier_id.',
    },
    'Subqueries & CTEs': {
      title: 'Carriers With At Least One SLA Breach',
      difficulty: 'Advanced',
      prompt:
        'Using EXISTS, return carrier_id, carrier_name, and transport_mode for carriers that have at least one shipment where actual_hours > sla_hours, ordered by carrier_id ASC.',
      starterSql:
        'SELECT c.carrier_id, c.carrier_name, c.transport_mode\nFROM carriers c\nWHERE EXISTS (\n  -- Correlate shipments where actual_hours > sla_hours\n)\nORDER BY c.carrier_id ASC;',
      solutionSql:
        'SELECT c.carrier_id, c.carrier_name, c.transport_mode\nFROM carriers c\nWHERE EXISTS (\n  SELECT 1 FROM shipments s\n  WHERE s.carrier_id = c.carrier_id AND s.actual_hours > s.sla_hours\n)\nORDER BY c.carrier_id ASC;',
      hint: 'Correlate s.carrier_id = c.carrier_id inside EXISTS.',
    },
    'Window Functions & Ranking': {
      title: 'Checkpoint Duration Delta with LAG()',
      difficulty: 'Expert',
      prompt:
        'From delivery_logs, return shipment_id, checkpoint, logged_hour, and logged_hour - LAG(logged_hour, 1, 0) OVER (PARTITION BY shipment_id ORDER BY logged_hour ASC) AS hours_since_prev_step, ordered by shipment_id ASC, logged_hour ASC.',
      starterSql:
        'SELECT shipment_id, checkpoint, logged_hour,\n       -- Compute hours_since_prev_step using LAG()\nFROM delivery_logs\nORDER BY shipment_id ASC, logged_hour ASC;',
      solutionSql:
        'SELECT shipment_id, checkpoint, logged_hour,\n       logged_hour - LAG(logged_hour, 1, 0) OVER (PARTITION BY shipment_id ORDER BY logged_hour ASC) AS hours_since_prev_step\nFROM delivery_logs\nORDER BY shipment_id ASC, logged_hour ASC;',
      hint: 'LAG(logged_hour, 1, 0) defaults the first checkpoint offset to 0.',
    },
    'Query Optimization & Indexing': {
      title: 'Checkpoint Timeline Composite Index',
      difficulty: 'Expert',
      prompt:
        'Create an index idx_logs_ship_hour on delivery_logs(shipment_id, logged_hour), then return log_id, checkpoint, logged_hour FROM delivery_logs WHERE shipment_id = 7001 ORDER BY logged_hour ASC.',
      starterSql:
        '-- Step 1: CREATE INDEX IF NOT EXISTS idx_logs_ship_hour ON ...\n\n-- Step 2: Query checkpoint logs for shipment_id = 7001\nSELECT log_id, checkpoint, logged_hour\nFROM delivery_logs\nWHERE \n',
      solutionSql:
        'CREATE INDEX IF NOT EXISTS idx_logs_ship_hour ON delivery_logs(shipment_id, logged_hour);\nSELECT log_id, checkpoint, logged_hour\nFROM delivery_logs\nWHERE shipment_id = 7001\nORDER BY logged_hour ASC;',
      hint: 'Putting (shipment_id, logged_hour) in the index eliminates the temp B-Tree sort for ORDER BY logged_hour.',
    },
  },

  fintech: {
    'Filtering & Null Hygiene': {
      title: 'Unassigned Direct Credits & Open Alerts',
      difficulty: 'Beginner',
      prompt:
        "Return tx_id, account_id, tx_type, amount_usd, and tx_date from transactions where merchant_id IS NULL AND status = 'settled', ordered by tx_date ASC.",
      starterSql:
        "SELECT tx_id, account_id, tx_type, amount_usd, tx_date\nFROM transactions\nWHERE \nORDER BY tx_date ASC;",
      solutionSql:
        "SELECT tx_id, account_id, tx_type, amount_usd, tx_date\nFROM transactions\nWHERE merchant_id IS NULL AND status = 'settled'\nORDER BY tx_date ASC;",
      hint: 'Direct ACH deposits have merchant_id IS NULL.',
    },
    'Aggregations & KPIs': {
      title: 'Transaction Volume by Status',
      difficulty: 'Intermediate',
      prompt:
        'From transactions, group by status and return status, tx_count, and ROUND(SUM(ABS(amount_usd)), 2) AS gross_volume, ordered by gross_volume DESC.',
      starterSql:
        'SELECT status, COUNT(*) AS tx_count, \nFROM transactions\n-- Group by status and sort by gross_volume DESC\n',
      solutionSql:
        'SELECT status, COUNT(*) AS tx_count, ROUND(SUM(ABS(amount_usd)), 2) AS gross_volume\nFROM transactions\nGROUP BY status\nORDER BY gross_volume DESC;',
      hint: 'Use ABS(amount_usd) so debits and credits add to gross volume.',
    },
    'Multi-Table Joins': {
      title: 'Merchant Spend Breakdown by Category',
      difficulty: 'Intermediate',
      prompt:
        "Join merchants and transactions (only t.status = 'settled' AND t.tx_type = 'debit'). Return mcc_category, tx_count, and ROUND(SUM(ABS(t.amount_usd)), 2) AS total_spend, ordered by total_spend DESC.",
      starterSql:
        "SELECT m.mcc_category, COUNT(t.tx_id) AS tx_count, ROUND(SUM(ABS(t.amount_usd)), 2) AS total_spend\nFROM merchants m\nJOIN transactions t ON m.merchant_id = t.merchant_id\n-- Filter settled debits, group, and sort\n",
      solutionSql:
        "SELECT m.mcc_category, COUNT(t.tx_id) AS tx_count, ROUND(SUM(ABS(t.amount_usd)), 2) AS total_spend\nFROM merchants m\nJOIN transactions t ON m.merchant_id = t.merchant_id\nWHERE t.status = 'settled' AND t.tx_type = 'debit'\nGROUP BY m.mcc_category\nORDER BY total_spend DESC;",
      hint: 'Filter settled debits first, then group by m.mcc_category.',
    },
    'Subqueries & CTEs': {
      title: 'Accounts With Zero Fraud Alerts',
      difficulty: 'Advanced',
      prompt:
        'Using NOT EXISTS, return account_id, holder_name, and account_type for accounts that have never had a transaction flagged in fraud_alerts, ordered by account_id ASC.',
      starterSql:
        'SELECT a.account_id, a.holder_name, a.account_type\nFROM accounts a\nWHERE NOT EXISTS (\n  -- Correlate transactions joined to fraud_alerts\n)\nORDER BY a.account_id ASC;',
      solutionSql:
        'SELECT a.account_id, a.holder_name, a.account_type\nFROM accounts a\nWHERE NOT EXISTS (\n  SELECT 1\n  FROM transactions t\n  JOIN fraud_alerts f ON t.tx_id = f.tx_id\n  WHERE t.account_id = a.account_id\n)\nORDER BY a.account_id ASC;',
      hint: 'Join transactions and fraud_alerts inside NOT EXISTS correlated on t.account_id = a.account_id.',
    },
    'Window Functions & Ranking': {
      title: 'Largest Debit Rank per Account',
      difficulty: 'Expert',
      prompt:
        "For debit transactions (tx_type = 'debit'), return account_id, tx_id, ABS(amount_usd) AS debit_amt, and DENSE_RANK() OVER (PARTITION BY account_id ORDER BY ABS(amount_usd) DESC) AS amt_rank, ordered by account_id ASC, amt_rank ASC.",
      starterSql:
        "SELECT account_id, tx_id, ABS(amount_usd) AS debit_amt,\n       DENSE_RANK() OVER () AS amt_rank\nFROM transactions\nWHERE tx_type = 'debit'\n",
      solutionSql:
        "SELECT account_id, tx_id, ABS(amount_usd) AS debit_amt,\n       DENSE_RANK() OVER (PARTITION BY account_id ORDER BY ABS(amount_usd) DESC) AS amt_rank\nFROM transactions\nWHERE tx_type = 'debit'\nORDER BY account_id ASC, amt_rank ASC;",
      hint: 'Use ABS(amount_usd) DESC inside the window ORDER BY.',
    },
    'Query Optimization & Indexing': {
      title: 'Account Statement Ledger Index',
      difficulty: 'Expert',
      prompt:
        "Create index idx_tx_acct_status_date on transactions(account_id, status, tx_date), then return tx_id, tx_date, amount_usd FROM transactions WHERE account_id = 1 AND status = 'settled' ORDER BY tx_date ASC.",
      starterSql:
        "-- Step 1: CREATE INDEX IF NOT EXISTS idx_tx_acct_status_date ON ...\n\n-- Step 2: Query settled transactions for account_id = 1\nSELECT tx_id, tx_date, amount_usd\nFROM transactions\nWHERE ",
      solutionSql:
        "CREATE INDEX IF NOT EXISTS idx_tx_acct_status_date ON transactions(account_id, status, tx_date);\nSELECT tx_id, tx_date, amount_usd\nFROM transactions\nWHERE account_id = 1 AND status = 'settled'\nORDER BY tx_date ASC;",
      hint: 'Check Physical Plan to confirm SEARCH transactions USING INDEX idx_tx_acct_status_date.',
    },
  },

  media: {
    'Filtering & Null Hygiene': {
      title: 'Early Skip Events on Long Tracks',
      difficulty: 'Beginner',
      prompt:
        'Return stream_id, track_id, played_sec, and stream_date from streams where skipped = 1 AND played_sec < 60, ordered by stream_date ASC.',
      starterSql:
        'SELECT stream_id, track_id, played_sec, stream_date\nFROM streams\nWHERE \nORDER BY stream_date ASC;',
      solutionSql:
        'SELECT stream_id, track_id, played_sec, stream_date\nFROM streams\nWHERE skipped = 1 AND played_sec < 60\nORDER BY stream_date ASC;',
      hint: 'Filter skipped = 1 alongside played_sec < 60.',
    },
    'Aggregations & KPIs': {
      title: 'Listener Plan Engagement Metrics',
      difficulty: 'Intermediate',
      prompt:
        'Join listeners and streams. Group by l.plan and return plan, total_streams, and ROUND(SUM(s.played_sec) / 60.0, 1) AS total_minutes, ordered by total_minutes DESC.',
      starterSql:
        'SELECT l.plan, COUNT(s.stream_id) AS total_streams, \nFROM listeners l\n-- Join streams, group by l.plan, and sort\n',
      solutionSql:
        'SELECT l.plan, COUNT(s.stream_id) AS total_streams, ROUND(SUM(s.played_sec) / 60.0, 1) AS total_minutes\nFROM listeners l\nJOIN streams s ON l.listener_id = s.listener_id\nGROUP BY l.plan\nORDER BY total_minutes DESC;',
      hint: 'Divide by 60.0 (float) rather than 60 to preserve decimal minutes.',
    },
    'Multi-Table Joins': {
      title: 'Track Completion Percentage Report',
      difficulty: 'Intermediate',
      prompt:
        'Join tracks and streams. Return t.title, COUNT(s.stream_id) AS plays, and ROUND(100.0 * AVG(s.played_sec * 1.0 / t.duration_sec), 1) AS avg_completion_pct, ordered by avg_completion_pct DESC.',
      starterSql:
        'SELECT t.title, COUNT(s.stream_id) AS plays,\n       -- Compute avg_completion_pct\nFROM tracks t\n-- Join streams, group by track, and sort\n',
      solutionSql:
        'SELECT t.title, COUNT(s.stream_id) AS plays,\n       ROUND(100.0 * AVG(s.played_sec * 1.0 / t.duration_sec), 1) AS avg_completion_pct\nFROM tracks t\nJOIN streams s ON t.track_id = s.track_id\nGROUP BY t.track_id, t.title\nORDER BY avg_completion_pct DESC;',
      hint: 'Multiply s.played_sec by 1.0 before dividing by t.duration_sec.',
    },
    'Subqueries & CTEs': {
      title: 'Above-Average Stream Duration Events',
      difficulty: 'Advanced',
      prompt:
        'Using a WITH CTE or subquery, return stream_id, track_id, and played_sec for streams whose played_sec exceeds the overall average played_sec, ordered by played_sec DESC.',
      starterSql:
        'SELECT stream_id, track_id, played_sec\nFROM streams\nWHERE played_sec > (\n  -- Subquery for overall average played_sec\n)\nORDER BY played_sec DESC;',
      solutionSql:
        'SELECT stream_id, track_id, played_sec\nFROM streams\nWHERE played_sec > (SELECT AVG(played_sec) FROM streams)\nORDER BY played_sec DESC;',
      hint: 'Compare played_sec > (SELECT AVG(played_sec) FROM streams).',
    },
    'Window Functions & Ranking': {
      title: 'Top Played Track per Release Year',
      difficulty: 'Expert',
      prompt:
        'Using a CTE with DENSE_RANK() OVER (PARTITION BY t.release_year ORDER BY SUM(s.played_sec) DESC), return release_year, title, and total_played_sec for the #1 track per year, ordered by release_year DESC.',
      starterSql:
        'WITH yearly AS (\n  SELECT t.release_year, t.title, SUM(s.played_sec) AS total_played_sec,\n         DENSE_RANK() OVER () AS rnk\n  FROM tracks t\n  JOIN streams s ON t.track_id = s.track_id\n  GROUP BY t.release_year, t.track_id, t.title\n)\n-- Filter rnk = 1 and sort by release_year DESC\n',
      solutionSql:
        'WITH yearly AS (\n  SELECT t.release_year, t.title, SUM(s.played_sec) AS total_played_sec,\n         DENSE_RANK() OVER (PARTITION BY t.release_year ORDER BY SUM(s.played_sec) DESC) AS rnk\n  FROM tracks t\n  JOIN streams s ON t.track_id = s.track_id\n  GROUP BY t.release_year, t.track_id, t.title\n)\nSELECT release_year, title, total_played_sec\nFROM yearly\nWHERE rnk = 1\nORDER BY release_year DESC;',
      hint: 'Filter rnk = 1 outside the CTE.',
    },
    'Query Optimization & Indexing': {
      title: 'Stream Listener History Index',
      difficulty: 'Expert',
      prompt:
        'Create index idx_streams_listener_date on streams(listener_id, stream_date), then return stream_id, track_id, stream_date FROM streams WHERE listener_id = 11 ORDER BY stream_date ASC.',
      starterSql:
        '-- Step 1: CREATE INDEX IF NOT EXISTS idx_streams_listener_date ON ...\n\n-- Step 2: Query streams for listener_id = 11\nSELECT stream_id, track_id, stream_date\nFROM streams\nWHERE ',
      solutionSql:
        'CREATE INDEX IF NOT EXISTS idx_streams_listener_date ON streams(listener_id, stream_date);\nSELECT stream_id, track_id, stream_date\nFROM streams\nWHERE listener_id = 11\nORDER BY stream_date ASC;',
      hint: 'Check the Physical Plan tab to see SEARCH streams USING INDEX idx_streams_listener_date.',
    },
  },
};

export function generateTailoredScenario(
  datasetId: DatasetId,
  goal: LearningGoal
): CustomScenario {
  const tpl = DRILL_BANK[datasetId][goal];
  return {
    id: `tailored_${datasetId}_${goal.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
    title: tpl.title,
    datasetId,
    goalCategory: goal,
    difficulty: tpl.difficulty,
    prompt: tpl.prompt,
    starterSql: tpl.starterSql,
    solutionSql: tpl.solutionSql,
    hint: tpl.hint,
    creatorId: 'system_tailored',
    creatorName: 'Tailored Practice Studio',
    createdAt: new Date().toISOString(),
    solvedByCount: 0,
  };
}
