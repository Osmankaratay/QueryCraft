import type { CareerScenarioPack, Challenge } from '../types';

export const TIER_META = [
  { tier: 1 as const, label: 'Foundations', subtitle: 'Zero · Filtering, sorting & projections' },
  { tier: 2 as const, label: 'Aggregation & Logic', subtitle: 'Metrics, grouping & conditional branching' },
  { tier: 3 as const, label: 'Multi-Table Joins', subtitle: 'Relational modeling, anti-joins & hierarchies' },
  { tier: 4 as const, label: 'Subqueries & CTEs', subtitle: 'Modular pipelines & existence checks' },
  { tier: 5 as const, label: 'Window & Optimization', subtitle: 'Expert analytics & physical query plans' },
];

export const CHALLENGES: Challenge[] = [
  // ======================== TIER 1: FOUNDATIONS (ZERO) ========================
  {
    id: 'c01',
    number: 1,
    title: 'High-Value Product Catalog',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'SELECT, WHERE & ORDER BY',
    datasetId: 'ecommerce',
    xp: 60,
    estimatedMinutes: 3,
    realWorldContext:
      'You are onboarding as a Junior Data Analyst at Northwind Commerce. Merchandising wants a list of premium hardware SKUs priced at $150 or more to feature in a seasonal showcase.',
    prompt:
      'Return product_name, category, and unit_price from products where unit_price is greater than or equal to 150, sorted from highest price to lowest.',
    expectedColumns: ['product_name', 'category', 'unit_price'],
    requiresOrder: true,
    starterSql:
      '-- Select product_name, category, unit_price from products\nSELECT product_name, category, unit_price\nFROM products\nWHERE \nORDER BY ;',
    solutionSql:
      'SELECT product_name, category, unit_price\nFROM products\nWHERE unit_price >= 150\nORDER BY unit_price DESC;',
    tutorGuide: {
      conceptSummary:
        'SQL queries read top-to-bottom visually, yet the engine logically evaluates FROM first, filters rows with WHERE, selects columns in SELECT, and sorts last in ORDER BY.',
      whyItMatters:
        'Every analytical report begins with precise column projection (avoiding SELECT *) and deterministic sorting.',
      clauseBreakdown: [
        { clause: 'FROM', role: 'Identifies the source table to scan first.', example: 'FROM <table_name>' },
        { clause: 'WHERE', role: 'Keeps only rows meeting the minimum inclusive threshold.', example: 'WHERE <numeric_column> >= <threshold>' },
        { clause: 'SELECT', role: 'Projects only the requested columns (avoid SELECT *).', example: 'SELECT <col_1>, <col_2>, <col_3>' },
        { clause: 'ORDER BY', role: 'Sorts output highest-to-lowest (DESC) or lowest-to-highest (ASC).', example: 'ORDER BY <sort_column> DESC' },
      ],
      commonPitfalls: [
        'Forgetting DESC in ORDER BY defaults to ascending (lowest first).',
        'Using > 150 instead of >= 150 accidentally excludes items priced at exactly $150.',
      ],
    },
    hints: [
      'Filter rows using WHERE unit_price >= 150.',
      'Sort from highest to lowest using ORDER BY unit_price DESC.',
      'Structural checklist: project the 3 requested columns from products, keep rows with unit_price >= 150 in WHERE, and sort descending (DESC) on unit_price.',
    ],
  },
  {
    id: 'c02',
    number: 2,
    title: 'Guest Checkouts Missing Emails',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'IS NULL & Pattern Matching',
    datasetId: 'ecommerce',
    xp: 70,
    estimatedMinutes: 4,
    realWorldContext:
      'CRM Growth noticed that some guest checkout customers have no email on file. Before launching a retention campaign, they need the exact list of affected customer accounts.',
    prompt:
      'Find customer_id, full_name, and country for all customers whose email is missing (NULL), ordered by customer_id ascending.',
    expectedColumns: ['customer_id', 'full_name', 'country'],
    requiresOrder: true,
    starterSql:
      'SELECT customer_id, full_name, country\nFROM customers\n-- Remember: NULL cannot be compared with =\nWHERE ',
    solutionSql:
      'SELECT customer_id, full_name, country\nFROM customers\nWHERE email IS NULL\nORDER BY customer_id ASC;',
    tutorGuide: {
      conceptSummary:
        'In SQL three-valued logic, NULL represents an unknown/absent value. Comparing anything to NULL using = or != evaluates to UNKNOWN, never TRUE.',
      whyItMatters:
        'Data hygiene checks in production pipelines constantly rely on IS NULL and IS NOT NULL to isolate incomplete records.',
      clauseBreakdown: [
        { clause: 'IS NULL', role: 'Explicitly tests whether a nullable column holds no value.', example: 'WHERE <nullable_column> IS NULL' },
        { clause: 'ORDER BY', role: 'Guarantees deterministic row ordering by primary key.', example: 'ORDER BY <id_column> ASC' },
      ],
      commonPitfalls: [
        'Writing WHERE email = NULL returns zero rows in SQL without throwing an error!',
        'Checking email = "" only catches empty strings, not SQL NULLs.',
      ],
    },
    hints: [
      'Never use = NULL in SQL. Use the special IS NULL operator.',
      'Combine WHERE email IS NULL with ORDER BY customer_id ASC.',
      'Structural checklist: select the 3 customer columns, filter email with IS NULL (never = NULL), and sort ascending on customer_id.',
    ],
  },
  {
    id: 'c03',
    number: 3,
    title: 'Distinct Active Specialties & Top Fees',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'DISTINCT & LIMIT',
    datasetId: 'healthcare',
    xp: 75,
    estimatedMinutes: 4,
    realWorldContext:
      'Meridian Health operations wants to audit the top 3 highest-fee specialists across their campuses to benchmark insurance reimbursement tiers.',
    prompt:
      'Return doctor_name, specialty, and consult_fee for the top 3 highest-charging doctors, ordered by consult_fee descending.',
    expectedColumns: ['doctor_name', 'specialty', 'consult_fee'],
    requiresOrder: true,
    starterSql:
      'SELECT doctor_name, specialty, consult_fee\nFROM doctors\nORDER BY consult_fee DESC\n',
    solutionSql:
      'SELECT doctor_name, specialty, consult_fee\nFROM doctors\nORDER BY consult_fee DESC\nLIMIT 3;',
    tutorGuide: {
      conceptSummary:
        'LIMIT restricts the final number of returned rows AFTER sorting has occurred. Without ORDER BY, LIMIT returns an arbitrary subset.',
      whyItMatters:
        'Top-N leaderboards, pagination APIs, and executive snapshots depend on pairing ORDER BY with LIMIT.',
      clauseBreakdown: [
        { clause: 'ORDER BY', role: 'Places the highest fee values at the top before slicing.', example: 'ORDER BY <metric_column> DESC' },
        { clause: 'LIMIT', role: 'Truncates the sorted stream to the requested Top-N row count.', example: 'LIMIT <N>' },
      ],
      commonPitfalls: [
        'Using LIMIT without ORDER BY can produce inconsistent rows across database engines.',
      ],
    },
    hints: [
      'Sort doctors by consult_fee descending first.',
      'Append LIMIT 3 at the very end of the query.',
      'Structural checklist: project doctor_name, specialty, and consult_fee from doctors, sort consult_fee DESC, and cap output to 3 rows with LIMIT.',
    ],
  },
  {
    id: 'c04',
    number: 4,
    title: 'Filtering SaaS Workspaces with IN & LIKE',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'IN, AND & LIKE',
    datasetId: 'saas',
    xp: 80,
    estimatedMinutes: 4,
    realWorldContext:
      'Your EMEA and APAC regional leads are hosting an AI & DevTools summit and need a target invite list of workspaces in those regions.',
    prompt:
      'Return org_id, org_name, industry, and region from organizations where region is either EMEA or APAC, and industry is AI or DevTools, ordered by org_id ASC.',
    expectedColumns: ['org_id', 'org_name', 'industry', 'region'],
    requiresOrder: true,
    starterSql:
      'SELECT org_id, org_name, industry, region\nFROM organizations\nWHERE region IN (\'EMEA\', \'APAC\')\n  AND ',
    solutionSql:
      "SELECT org_id, org_name, industry, region\nFROM organizations\nWHERE region IN ('EMEA', 'APAC')\n  AND industry IN ('AI', 'DevTools')\nORDER BY org_id ASC;",
    tutorGuide: {
      conceptSummary:
        'The IN operator cleanly replaces chained OR conditions, and parentheses protect precedence when mixing AND and OR.',
      whyItMatters:
        'Operator precedence bugs (AND binding tighter than OR) are one of the most common causes of wrong query results in analytics.',
      clauseBreakdown: [
        { clause: 'IN (...)', role: 'Matches any value inside a discrete list without precedence bugs.', example: "<col_a> IN ('<val_1>', '<val_2>')" },
        { clause: 'AND', role: 'Requires both regional and industry predicates to hold simultaneously.', example: "AND <col_b> IN ('<val_3>', '<val_4>')" },
      ],
      commonPitfalls: [
        "Writing region = 'EMEA' OR region = 'APAC' AND industry = 'AI' without parentheses evaluates AND before OR!",
      ],
    },
    hints: [
      "Use IN ('EMEA', 'APAC') for region and IN ('AI', 'DevTools') for industry.",
      'Combine both filters with AND, then sort by org_id ASC.',
      'Structural checklist: project the 4 organization columns, filter BOTH region IN (...) AND industry IN (...) inside WHERE, then sort ascending by org_id.',
    ],
  },

  // ======================== TIER 2: AGGREGATION & LOGIC ========================
  {
    id: 'c05',
    number: 5,
    title: 'Completed Revenue by Order Status',
    tier: 2,
    rank: 'easy',
    tierLabel: 'Aggregation & Logic',
    topic: 'GROUP BY, COUNT & SUM',
    datasetId: 'ecommerce',
    xp: 100,
    estimatedMinutes: 5,
    realWorldContext:
      'Finance needs a clean reconciliation table breaking down how many orders sit in each status (completed, pending, cancelled) and their total dollar volume.',
    prompt:
      'Group orders by status and return status, order_count, and total_revenue (rounded to 2 decimal places), ordered by total_revenue descending.',
    expectedColumns: ['status', 'order_count', 'total_revenue'],
    requiresOrder: true,
    starterSql:
      'SELECT status,\n       COUNT(*) AS order_count,\n       ROUND(SUM(total_amount), 2) AS total_revenue\nFROM orders\n-- Group rows by status before sorting\n',
    solutionSql:
      'SELECT status,\n       COUNT(*) AS order_count,\n       ROUND(SUM(total_amount), 2) AS total_revenue\nFROM orders\nGROUP BY status\nORDER BY total_revenue DESC;',
    tutorGuide: {
      conceptSummary:
        'GROUP BY collapses rows sharing the same grouping key into summary buckets, allowing aggregate functions (COUNT, SUM, AVG) to compute one metric per bucket.',
      whyItMatters:
        'Every KPI dashboard—revenue by region, orders by status, users by plan—is powered by GROUP BY aggregations.',
      clauseBreakdown: [
        { clause: 'GROUP BY', role: 'Creates one summary bucket per distinct grouping value.', example: 'GROUP BY <group_column>' },
        { clause: 'COUNT(*)', role: 'Counts total rows within each bucket.', example: 'COUNT(*) AS <count_alias>' },
        { clause: 'ROUND(SUM(...), 2)', role: 'Sums numeric values cleanly to 2 decimal places.', example: 'ROUND(SUM(<amount_col>), 2) AS <total_alias>' },
      ],
      commonPitfalls: [
        'Selecting a non-aggregated column that is missing from GROUP BY violates standard SQL.',
      ],
    },
    hints: [
      'Include GROUP BY status after FROM orders.',
      'Alias the aggregates as order_count and total_revenue so you can ORDER BY total_revenue DESC.',
      'Structural checklist: select status alongside COUNT(*) AS order_count and rounded SUM(total_amount) AS total_revenue, group by status, and sort descending by total_revenue.',
    ],
  },
  {
    id: 'c06',
    number: 6,
    title: 'Filtering Groups with HAVING',
    tier: 2,
    rank: 'easy',
    tierLabel: 'Aggregation & Logic',
    topic: 'WHERE vs HAVING',
    datasetId: 'ecommerce',
    xp: 110,
    estimatedMinutes: 6,
    realWorldContext:
      'Loyalty Marketing wants to reward repeat buyers who have placed 2 or more completed orders—excluding cancelled or pending orders before counting.',
    prompt:
      "From orders, consider only rows where status = 'completed'. Group by customer_id and return customer_id and completed_orders for customers with at least 2 completed orders, ordered by completed_orders DESC, customer_id ASC.",
    expectedColumns: ['customer_id', 'completed_orders'],
    requiresOrder: true,
    starterSql:
      "SELECT customer_id, COUNT(*) AS completed_orders\nFROM orders\nWHERE status = 'completed'\nGROUP BY customer_id\n-- Filter grouped counts here\n",
    solutionSql:
      "SELECT customer_id, COUNT(*) AS completed_orders\nFROM orders\nWHERE status = 'completed'\nGROUP BY customer_id\nHAVING COUNT(*) >= 2\nORDER BY completed_orders DESC, customer_id ASC;",
    tutorGuide: {
      conceptSummary:
        'WHERE filters individual rows BEFORE grouping. HAVING filters aggregated buckets AFTER GROUP BY completes.',
      whyItMatters:
        'Understanding the timing difference between WHERE and HAVING is a classic SQL interview question and essential for accurate cohort filtering.',
      clauseBreakdown: [
        { clause: 'WHERE', role: 'Discards non-qualifying statuses BEFORE counting groups.', example: "WHERE <status_col> = '<target_status>'" },
        { clause: 'GROUP BY', role: 'Clusters qualifying rows per entity key.', example: 'GROUP BY <entity_id>' },
        { clause: 'HAVING', role: 'Keeps only grouped buckets meeting the aggregate threshold.', example: 'HAVING COUNT(*) >= <min_count>' },
      ],
      commonPitfalls: [
        'Putting COUNT(*) >= 2 inside WHERE causes a syntax/execution error because aggregates do not exist yet during WHERE.',
      ],
    },
    hints: [
      'Filter status in WHERE, then group by customer_id.',
      'Use HAVING COUNT(*) >= 2 after GROUP BY customer_id.',
      'Structural checklist: filter completed orders in WHERE, aggregate counts per customer_id via GROUP BY, apply HAVING COUNT(*) >= 2, and sort completed_orders DESC, customer_id ASC.',
    ],
  },
  {
    id: 'c07',
    number: 7,
    title: 'SLA Breach Classification with CASE WHEN',
    tier: 2,
    rank: 'easy',
    tierLabel: 'Aggregation & Logic',
    topic: 'CASE WHEN Conditional Buckets',
    datasetId: 'logistics',
    xp: 120,
    estimatedMinutes: 6,
    realWorldContext:
      'Velocity Logistics operations needs to classify every shipment as On Time, Delayed, or In Transit so dispatchers can triage bottlenecks.',
    prompt:
      "Return shipment_id, sla_hours, actual_hours, and a computed column delivery_status: 'In Transit' when actual_hours IS NULL, 'Delayed' when actual_hours > sla_hours, otherwise 'On Time'. Order by shipment_id ASC.",
    expectedColumns: ['shipment_id', 'sla_hours', 'actual_hours', 'delivery_status'],
    requiresOrder: true,
    starterSql:
      "SELECT shipment_id,\n       sla_hours,\n       actual_hours,\n       CASE\n         WHEN actual_hours IS NULL THEN 'In Transit'\n         -- Add Delayed and ELSE branches\n       END AS delivery_status\nFROM shipments\nORDER BY shipment_id ASC;",
    solutionSql:
      "SELECT shipment_id,\n       sla_hours,\n       actual_hours,\n       CASE\n         WHEN actual_hours IS NULL THEN 'In Transit'\n         WHEN actual_hours > sla_hours THEN 'Delayed'\n         ELSE 'On Time'\n       END AS delivery_status\nFROM shipments\nORDER BY shipment_id ASC;",
    tutorGuide: {
      conceptSummary:
        'CASE WHEN evaluates branches in top-to-bottom order and returns the result of the first matching condition. Always handle NULLs first when comparisons are involved.',
      whyItMatters:
        'Conditional bucketing powers funnel stages, risk scoring, and pivot-style conditional counts (SUM(CASE WHEN ... THEN 1 ELSE 0 END)).',
      clauseBreakdown: [
        { clause: 'WHEN ... IS NULL', role: 'Catches missing values FIRST before numeric comparisons run.', example: "WHEN <nullable_metric> IS NULL THEN '<missing_label>'" },
        { clause: 'WHEN ... > ...', role: 'Flags SLA breaches when actual exceeds threshold.', example: "WHEN <actual_col> > <target_col> THEN '<breach_label>'" },
        { clause: 'ELSE', role: 'Fallback bucket for remaining compliant rows.', example: "ELSE '<default_label>'" },
      ],
      commonPitfalls: [
        'Forgetting the NULL check causes NULL > sla_hours to evaluate to UNKNOWN and fall into ELSE (incorrectly labeling In Transit as On Time!).',
      ],
    },
    hints: [
      'Check WHEN actual_hours IS NULL first inside CASE.',
      "Add WHEN actual_hours > sla_hours THEN 'Delayed' and ELSE 'On Time' END AS delivery_status.",
      'Structural checklist: inside CASE WHEN, check IS NULL -> In Transit first, then > sla_hours -> Delayed, fallback ELSE -> On Time, alias as delivery_status, and sort by shipment_id ASC.',
    ],
  },
  {
    id: 'c08',
    number: 8,
    title: 'Handling Missing Insurance with COALESCE',
    tier: 2,
    rank: 'easy',
    tierLabel: 'Aggregation & Logic',
    topic: 'COALESCE & Null-Safe Grouping',
    datasetId: 'healthcare',
    xp: 120,
    estimatedMinutes: 5,
    realWorldContext:
      'Billing analytics wants a patient count by insurance plan, labeling uninsured patients (NULL) clearly as Self-Pay instead of leaving blank labels in charts.',
    prompt:
      "From patients, return plan_label (using COALESCE(insurance_plan, 'Self-Pay')) and patient_count, grouped by plan_label and ordered by patient_count DESC, plan_label ASC.",
    expectedColumns: ['plan_label', 'patient_count'],
    requiresOrder: true,
    starterSql:
      "SELECT COALESCE(insurance_plan, 'Self-Pay') AS plan_label,\n       COUNT(*) AS patient_count\nFROM patients\n",
    solutionSql:
      "SELECT COALESCE(insurance_plan, 'Self-Pay') AS plan_label,\n       COUNT(*) AS patient_count\nFROM patients\nGROUP BY COALESCE(insurance_plan, 'Self-Pay')\nORDER BY patient_count DESC, plan_label ASC;",
    tutorGuide: {
      conceptSummary:
        'COALESCE(a, b, ...) returns the first non-NULL argument from left to right. It prevents NULL buckets from appearing nameless in dashboards.',
      whyItMatters:
        'Clean reporting models standardize missing attributes with COALESCE at query time.',
      clauseBreakdown: [
        { clause: 'COALESCE', role: 'Substitutes a fallback label whenever the column is NULL.', example: "COALESCE(<nullable_col>, '<fallback_label>') AS <alias>" },
        { clause: 'GROUP BY', role: 'Groups consistently using the same coalesced expression.', example: "GROUP BY COALESCE(<nullable_col>, '<fallback_label>')" },
      ],
      commonPitfalls: [
        'Forgetting to group by the COALESCE expression can separate rows or violate strict SQL dialects.',
      ],
    },
    hints: [
      "Use COALESCE(insurance_plan, 'Self-Pay') AS plan_label.",
      'Group by plan_label (or the COALESCE expression) and sort by patient_count DESC, plan_label ASC.',
      'Structural checklist: coalesce insurance_plan to Self-Pay as plan_label, count rows as patient_count, group by the coalesced plan expression, and sort patient_count DESC, plan_label ASC.',
    ],
  },

  // ======================== TIER 3: MULTI-TABLE JOINS ========================
  {
    id: 'c09',
    number: 9,
    title: 'Department Revenue & Wait-Time Report',
    tier: 3,
    rank: 'normal',
    tierLabel: 'Multi-Table Joins',
    topic: 'INNER JOIN & Multi-Metric Aggregation',
    datasetId: 'healthcare',
    xp: 150,
    estimatedMinutes: 7,
    realWorldContext:
      'Clinic leadership wants to compare completed appointment volume, average lobby wait time, and consultation revenue across medical specialties.',
    prompt:
      "Join doctors and appointments on doctor_id, keeping only appointments where status = 'completed'. Return specialty, completed_visits, avg_wait_mins (rounded to 1 decimal), and total_fees (sum of consult_fee), ordered by total_fees DESC.",
    expectedColumns: ['specialty', 'completed_visits', 'avg_wait_mins', 'total_fees'],
    requiresOrder: true,
    starterSql:
      "SELECT d.specialty,\n       COUNT(a.appt_id) AS completed_visits,\n       ROUND(AVG(a.wait_minutes), 1) AS avg_wait_mins,\n       ROUND(SUM(d.consult_fee), 2) AS total_fees\nFROM doctors d\nINNER JOIN appointments a ON d.doctor_id = a.doctor_id\n",
    solutionSql:
      "SELECT d.specialty,\n       COUNT(a.appt_id) AS completed_visits,\n       ROUND(AVG(a.wait_minutes), 1) AS avg_wait_mins,\n       ROUND(SUM(d.consult_fee), 2) AS total_fees\nFROM doctors d\nINNER JOIN appointments a ON d.doctor_id = a.doctor_id\nWHERE a.status = 'completed'\nGROUP BY d.specialty\nORDER BY total_fees DESC;",
    tutorGuide: {
      conceptSummary:
        'INNER JOIN pairs rows from two tables where the join key matches in both. Watch the Visual Execution Pipeline to see how JOIN expands rows before WHERE and GROUP BY collapse them.',
      whyItMatters:
        'Normalized databases store dimensions (doctors) and facts (appointments) separately; joining them accurately is core daily SQL work.',
      clauseBreakdown: [
        { clause: 'INNER JOIN', role: 'Links each fact row to its parent dimension via the foreign key.', example: 'INNER JOIN <fact_tbl> <f> ON <d>.<pk> = <f>.<fk>' },
        { clause: 'WHERE', role: 'Excludes non-completed visits BEFORE summing fees.', example: "WHERE <f>.<status_col> = '<target_status>'" },
      ],
      commonPitfalls: [
        'Forgetting WHERE a.status = "completed" inflates revenue by counting no-shows and cancellations.',
      ],
    },
    hints: [
      "Filter a.status = 'completed' in WHERE after joining doctors and appointments.",
      'Group by d.specialty and order by total_fees DESC.',
      'Structural checklist: join doctors to appointments on doctor_id, keep only completed visits in WHERE, compute visits, rounded average wait, and total fees per specialty, then sort total_fees DESC.',
    ],
  },
  {
    id: 'c10',
    number: 10,
    title: 'Silent Churn: Workspaces with Zero Usage Events',
    tier: 3,
    rank: 'normal',
    tierLabel: 'Multi-Table Joins',
    topic: 'LEFT JOIN Anti-Join Pattern',
    datasetId: 'saas',
    xp: 165,
    estimatedMinutes: 7,
    realWorldContext:
      'Customer Success wants to flag paying or trial organizations that have emitted ZERO telemetry events in usage_events so CSMs can reach out proactively.',
    prompt:
      'Return org_id, org_name, and industry for organizations that have zero matching rows in usage_events, ordered by org_id ASC.',
    expectedColumns: ['org_id', 'org_name', 'industry'],
    requiresOrder: true,
    starterSql:
      'SELECT o.org_id, o.org_name, o.industry\nFROM organizations o\nLEFT JOIN usage_events u ON o.org_id = u.org_id\n-- Which rows have no match on the right side?\n',
    solutionSql:
      'SELECT o.org_id, o.org_name, o.industry\nFROM organizations o\nLEFT JOIN usage_events u ON o.org_id = u.org_id\nWHERE u.event_id IS NULL\nORDER BY o.org_id ASC;',
    tutorGuide: {
      conceptSummary:
        'A LEFT JOIN preserves all rows from the left table and fills unmatched right-table columns with NULL. Checking WHERE right.pk IS NULL isolates records with zero children (an anti-join).',
      whyItMatters:
        'Finding customers without orders, users without logins, or products never sold is one of the highest-value patterns in business analytics.',
      clauseBreakdown: [
        { clause: 'LEFT JOIN', role: 'Preserves every left parent row even when 0 child rows match.', example: 'LEFT JOIN <child_tbl> <c> ON <p>.<pk> = <c>.<fk>' },
        { clause: 'WHERE <right_pk> IS NULL', role: 'Anti-join filter isolating parent rows whose join produced NULLs.', example: 'WHERE <c>.<child_pk> IS NULL' },
      ],
      commonPitfalls: [
        'Using INNER JOIN immediately drops organizations with 0 events, returning an empty result!',
      ],
    },
    hints: [
      'LEFT JOIN usage_events u ON o.org_id = u.org_id preserves unmatched organizations.',
      'Add WHERE u.event_id IS NULL to isolate organizations without any usage events.',
      'Structural checklist: anchor on organizations, LEFT JOIN usage_events on org_id, keep unmatched parents with WHERE right_pk IS NULL, and sort by org_id ASC.',
    ],
  },
  {
    id: 'c11',
    number: 11,
    title: '3-Table Gross Margin by Product Category',
    tier: 3,
    rank: 'normal',
    tierLabel: 'Multi-Table Joins',
    topic: 'Multi-Hop Joins & Computed Margins',
    datasetId: 'ecommerce',
    xp: 180,
    estimatedMinutes: 8,
    realWorldContext:
      'Executive leadership needs true realized gross profit per product category—factoring in only completed orders, quantities sold, and unit cost from products.',
    prompt:
      "Join orders, order_items, and products, keeping only orders where status = 'completed'. Return category, units_sold, gross_revenue, and gross_profit (SUM(quantity * (oi.unit_price - p.unit_cost))), all rounded to 2 decimals, ordered by gross_profit DESC.",
    expectedColumns: ['category', 'units_sold', 'gross_revenue', 'gross_profit'],
    requiresOrder: true,
    starterSql:
      "SELECT p.category,\n       SUM(oi.quantity) AS units_sold,\n       ROUND(SUM(oi.quantity * oi.unit_price), 2) AS gross_revenue\nFROM orders o\nJOIN order_items oi ON o.order_id = oi.order_id\nJOIN products p ON oi.product_id = p.product_id\n",
    solutionSql:
      "SELECT p.category,\n       SUM(oi.quantity) AS units_sold,\n       ROUND(SUM(oi.quantity * oi.unit_price), 2) AS gross_revenue,\n       ROUND(SUM(oi.quantity * (oi.unit_price - p.unit_cost)), 2) AS gross_profit\nFROM orders o\nJOIN order_items oi ON o.order_id = oi.order_id\nJOIN products p ON oi.product_id = p.product_id\nWHERE o.status = 'completed'\nGROUP BY p.category\nORDER BY gross_profit DESC;",
    tutorGuide: {
      conceptSummary:
        'Joining fact headers (orders) → line items (order_items) → product dimensions (products) connects transaction status to item-level unit economics.',
      whyItMatters:
        'Notice both order_items and products have a unit_price column—qualifying column names with table aliases (oi.unit_price) avoids ambiguity and preserves historical checkout prices.',
      clauseBreakdown: [
        { clause: 'JOIN <line_items>', role: 'Expands each parent header into its individual line items.', example: 'JOIN <items_tbl> <oi> ON <o>.<id> = <oi>.<fk>' },
        { clause: 'JOIN <dimension>', role: 'Brings in dimension attributes like category and unit cost.', example: 'JOIN <dim_tbl> <p> ON <oi>.<fk> = <p>.<pk>' },
      ],
      commonPitfalls: [
        'Forgetting to multiply by oi.quantity when an item has quantity > 1.',
        'Ambiguous column error if you write unit_price without oi. or p. prefix.',
      ],
    },
    hints: [
      'Compute gross_profit as ROUND(SUM(oi.quantity * (oi.unit_price - p.unit_cost)), 2).',
      "Filter WHERE o.status = 'completed', GROUP BY p.category, and ORDER BY gross_profit DESC.",
      'Structural checklist: join orders -> order_items -> products, filter completed orders in WHERE, sum units, line revenue, and rounded gross_profit per category, then sort gross_profit DESC.',
    ],
  },
  {
    id: 'c12',
    number: 12,
    title: 'Customer Referral Attribution (Self-Join)',
    tier: 3,
    rank: 'normal',
    tierLabel: 'Multi-Table Joins',
    topic: 'Self-Join & Hierarchies',
    datasetId: 'ecommerce',
    xp: 185,
    estimatedMinutes: 7,
    realWorldContext:
      'Growth wants to credit top advocates in our referral program by mapping every referred customer back to the name of the customer who referred them.',
    prompt:
      'Using a self-join on customers, return customer_name (the referred customer) and referrer_name (the customer who referred them) for all customers who have a referrer (referred_by IS NOT NULL), ordered by customer_name ASC.',
    expectedColumns: ['customer_name', 'referrer_name'],
    requiresOrder: true,
    starterSql:
      'SELECT c.full_name AS customer_name,\n       r.full_name AS referrer_name\nFROM customers c\n-- Join customers to itself using alias r\n',
    solutionSql:
      'SELECT c.full_name AS customer_name,\n       r.full_name AS referrer_name\nFROM customers c\nINNER JOIN customers r ON c.referred_by = r.customer_id\nORDER BY customer_name ASC;',
    tutorGuide: {
      conceptSummary:
        'A self-join joins a table to itself under two distinct aliases (e.g., c for customer, r for referrer) to traverse parent-child or referral links within the same entity.',
      whyItMatters:
        'Org charts (employee → manager), referral graphs, and bill-of-materials trees all rely on self-joins.',
      clauseBreakdown: [
        { clause: 'FROM <tbl> <child_alias>', role: 'Represents the child / referred entity row.', example: 'FROM <table_name> <c>' },
        { clause: 'JOIN <tbl> <parent_alias>', role: 'Looks up the parent / referrer row using the self-referencing FK.', example: 'INNER JOIN <table_name> <r> ON <c>.<fk> = <r>.<pk>' },
      ],
      commonPitfalls: [
        'Reversing the join direction or forgetting distinct aliases causes ambiguous column names.',
      ],
    },
    hints: [
      'INNER JOIN customers r ON c.referred_by = r.customer_id automatically excludes rows where referred_by IS NULL.',
      'Alias the two full_name columns as customer_name and referrer_name.',
      'Structural checklist: self-join customers c and customers r on c.referred_by = r.customer_id, project customer_name and referrer_name aliases, and sort by customer_name ASC.',
    ],
  },

  // ======================== TIER 4: SUBQUERIES & CTEs ========================
  {
    id: 'c13',
    number: 13,
    title: 'Heavyweight Shipments Above Hub Average',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Scalar Subqueries',
    datasetId: 'logistics',
    xp: 200,
    estimatedMinutes: 8,
    realWorldContext:
      'Warehouse engineers want to inspect shipments that are heavier than the overall network average cargo weight to evaluate crane capacity.',
    prompt:
      'Return shipment_id, weight_kg, and shipped_date for all shipments whose weight_kg is strictly greater than the overall average weight_kg across all shipments, ordered by weight_kg DESC.',
    expectedColumns: ['shipment_id', 'weight_kg', 'shipped_date'],
    requiresOrder: true,
    starterSql:
      'SELECT shipment_id, weight_kg, shipped_date\nFROM shipments\nWHERE weight_kg > (\n  -- Scalar subquery calculating AVG(weight_kg)\n)\nORDER BY weight_kg DESC;',
    solutionSql:
      'SELECT shipment_id, weight_kg, shipped_date\nFROM shipments\nWHERE weight_kg > (SELECT AVG(weight_kg) FROM shipments)\nORDER BY weight_kg DESC;',
    tutorGuide: {
      conceptSummary:
        'Because WHERE evaluates before aggregates exist, you cannot write WHERE weight_kg > AVG(weight_kg). Wrapping SELECT AVG(weight_kg) in parentheses computes a scalar value first.',
      whyItMatters:
        'Benchmarking individual transactions against global averages or medians is a staple of anomaly detection.',
      clauseBreakdown: [
        { clause: '(SELECT AVG(...))', role: 'Runs independently first to compute a single scalar benchmark.', example: '(SELECT AVG(<metric_col>) FROM <table_name>)' },
        { clause: 'WHERE <col> > (...)', role: 'Compares each row against that computed benchmark.', example: 'WHERE <metric_col> > (SELECT AVG(<metric_col>) FROM <table_name>)' },
      ],
      commonPitfalls: [
        'Writing WHERE weight_kg > AVG(weight_kg) directly throws a misuse-of-aggregate error.',
      ],
    },
    hints: [
      'Place (SELECT AVG(weight_kg) FROM shipments) on the right side of > in your WHERE clause.',
      'Sort the output with ORDER BY weight_kg DESC.',
      'Structural checklist: select the 3 shipment columns from shipments, filter weight_kg strictly greater than a parenthesized scalar subquery computing AVG(weight_kg), and sort weight_kg DESC.',
    ],
  },
  {
    id: 'c14',
    number: 14,
    title: 'Active Enterprise Orgs Using Deploy Pipelines',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'EXISTS Semi-Join',
    datasetId: 'saas',
    xp: 215,
    estimatedMinutes: 8,
    realWorldContext:
      'Product marketing wants case-study candidates: organizations with an active (non-churned) subscription that have triggered at least one deploy_pipeline event.',
    prompt:
      "Return org_id, org_name, and plan_tier for active subscriptions (churned_at IS NULL) where the organization has at least one 'deploy_pipeline' event in usage_events, ordered by org_id ASC.",
    expectedColumns: ['org_id', 'org_name', 'plan_tier'],
    requiresOrder: true,
    starterSql:
      "SELECT o.org_id, o.org_name, s.plan_tier\nFROM organizations o\nJOIN subscriptions s ON o.org_id = s.org_id\nWHERE s.churned_at IS NULL\n  AND EXISTS (\n    -- Check usage_events for this org_id and event_name = 'deploy_pipeline'\n  )\nORDER BY o.org_id ASC;",
    solutionSql:
      "SELECT o.org_id, o.org_name, s.plan_tier\nFROM organizations o\nJOIN subscriptions s ON o.org_id = s.org_id\nWHERE s.churned_at IS NULL\n  AND EXISTS (\n    SELECT 1\n    FROM usage_events u\n    WHERE u.org_id = o.org_id\n      AND u.event_name = 'deploy_pipeline'\n  )\nORDER BY o.org_id ASC;",
    tutorGuide: {
      conceptSummary:
        'EXISTS stops scanning as soon as it finds the first matching row in the correlated subquery—and unlike joining usage_events directly, it never duplicates parent organization rows!',
      whyItMatters:
        'Joining a 1-to-many event table just to check presence causes accidental row multiplication and inflated sums; EXISTS prevents fan-out bugs cleanly.',
      clauseBreakdown: [
        { clause: 'EXISTS (SELECT 1 ...)', role: 'Short-circuits as TRUE if at least one matching child event exists.', example: "EXISTS (SELECT 1 FROM <events> <e> WHERE <e>.<fk> = <p>.<pk> AND <e>.<type> = '<val>')" },
        { clause: 'IS NULL check', role: 'Ensures only active (non-churned) contracts qualify.', example: 'WHERE <sub_alias>.<ended_col> IS NULL' },
      ],
      commonPitfalls: [
        'Joining usage_events without DISTINCT or EXISTS duplicates Vanguard Pay and Forge Systems because they have multiple deploy_pipeline events!',
      ],
    },
    hints: [
      'Correlate the subquery with WHERE u.org_id = o.org_id AND u.event_name = \'deploy_pipeline\'.',
      'Make sure to also filter s.churned_at IS NULL in the outer WHERE.',
      'Structural checklist: join organizations and subscriptions for active rows (churned_at IS NULL), add AND EXISTS testing usage_events for matching org_id and deploy_pipeline, and sort org_id ASC.',
    ],
  },
  {
    id: 'c15',
    number: 15,
    title: 'Multi-Step Customer Lifetime Value with CTEs',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Common Table Expressions (WITH)',
    datasetId: 'ecommerce',
    xp: 230,
    estimatedMinutes: 9,
    realWorldContext:
      'Revenue Ops wants to isolate top-tier buyers whose lifetime completed spend exceeds the average completed spend per active buyer.',
    prompt:
      "Using a WITH CTE named customer_spend (computing customer_id and total_spend from completed orders), return full_name, segment, and total_spend for customers whose total_spend is greater than the average total_spend in customer_spend, ordered by total_spend DESC.",
    expectedColumns: ['full_name', 'segment', 'total_spend'],
    requiresOrder: true,
    starterSql:
      "WITH customer_spend AS (\n  SELECT customer_id, ROUND(SUM(total_amount), 2) AS total_spend\n  FROM orders\n  WHERE status = 'completed'\n  GROUP BY customer_id\n)\nSELECT c.full_name, c.segment, cs.total_spend\nFROM customer_spend cs\nJOIN customers c ON cs.customer_id = c.customer_id\n",
    solutionSql:
      "WITH customer_spend AS (\n  SELECT customer_id, ROUND(SUM(total_amount), 2) AS total_spend\n  FROM orders\n  WHERE status = 'completed'\n  GROUP BY customer_id\n)\nSELECT c.full_name, c.segment, cs.total_spend\nFROM customer_spend cs\nJOIN customers c ON cs.customer_id = c.customer_id\nWHERE cs.total_spend > (SELECT AVG(total_spend) FROM customer_spend)\nORDER BY cs.total_spend DESC;",
    tutorGuide: {
      conceptSummary:
        'A Common Table Expression (WITH cte_name AS (...)) breaks complex multi-stage logic into readable, reusable named building blocks—allowing you to compute an average of sums cleanly.',
      whyItMatters:
        'Production analytics codebases (dbt, Snowflake, BigQuery, Postgres) rely heavily on CTE pipelines for maintainability and peer review.',
      clauseBreakdown: [
        { clause: 'WITH <cte_name> AS', role: 'Aggregates per-entity spend once into a reusable virtual table.', example: 'WITH <cte_name> AS (SELECT <id>, ROUND(SUM(<amt>), 2) AS <alias> ...)' },
        { clause: 'AVG(<alias>)', role: 'Averages the pre-aggregated customer totals cleanly in WHERE.', example: 'WHERE <c>.<alias> > (SELECT AVG(<alias>) FROM <cte_name>)' },
      ],
      commonPitfalls: [
        'Forgetting WHERE status = "completed" inside the CTE skews both individual totals and the cohort average.',
      ],
    },
    hints: [
      'You can reference customer_spend twice: once in the FROM/JOIN and once in a scalar subquery for AVG(total_spend).',
      'Add WHERE cs.total_spend > (SELECT AVG(total_spend) FROM customer_spend) ORDER BY cs.total_spend DESC.',
      'Structural checklist: compute completed spend per customer in customer_spend CTE, join customers in the outer query, filter total_spend above a scalar AVG subquery over customer_spend, and sort descending.',
    ],
  },
  {
    id: 'c16',
    number: 16,
    title: 'Unified Operational Exceptions Feed (UNION ALL)',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'UNION ALL & Set Operations',
    datasetId: 'healthcare',
    xp: 230,
    estimatedMinutes: 8,
    realWorldContext:
      'Hospital administrators want a single chronological audit feed combining both missed appointments (no_show) and uninsured patient registrations for follow-up.',
    prompt:
      "Use UNION ALL to combine: (1) appointments with status = 'no_show' projecting record_type = 'Missed Visit', ref_id = appt_id, and detail = visit_date; and (2) patients with insurance_plan IS NULL projecting record_type = 'Self-Pay Patient', ref_id = patient_id, and detail = full_name. Order the combined result by record_type ASC, ref_id ASC.",
    expectedColumns: ['record_type', 'ref_id', 'detail'],
    requiresOrder: true,
    starterSql:
      "SELECT 'Missed Visit' AS record_type, appt_id AS ref_id, visit_date AS detail\nFROM appointments\nWHERE status = 'no_show'\nUNION ALL\n-- Second SELECT for Self-Pay Patients\n",
    solutionSql:
      "SELECT 'Missed Visit' AS record_type, appt_id AS ref_id, visit_date AS detail\nFROM appointments\nWHERE status = 'no_show'\nUNION ALL\nSELECT 'Self-Pay Patient' AS record_type, patient_id AS ref_id, full_name AS detail\nFROM patients\nWHERE insurance_plan IS NULL\nORDER BY record_type ASC, ref_id ASC;",
    tutorGuide: {
      conceptSummary:
        'UNION ALL stacks two result sets vertically without paying the expensive deduplication sort cost of UNION. Both SELECTs must align in column count and compatible types.',
      whyItMatters:
        'Building unified activity streams, reconciling ledger debits/credits, and merging partitioned logs all use UNION ALL.',
      clauseBreakdown: [
        { clause: 'UNION ALL', role: 'Stacks two identically shaped SELECT branches vertically.', example: "SELECT '<tag_1>' AS <type_col>, <id_col>, <detail_col> ... UNION ALL SELECT '<tag_2>', ..." },
        { clause: 'ORDER BY', role: 'Placed once at the very end to sort the combined set.', example: 'ORDER BY <col_1> ASC, <col_2> ASC' },
      ],
      commonPitfalls: [
        'Placing ORDER BY inside the first SELECT before UNION ALL causes a SQL syntax error.',
      ],
    },
    hints: [
      'Ensure both SELECTs return exactly 3 columns: record_type, ref_id, detail.',
      'Place ORDER BY record_type ASC, ref_id ASC only after the second SELECT.',
      'Structural checklist: branch 1 filters appointments for no_show, UNION ALL connects branch 2 filtering patients for NULL insurance_plan with identical column aliases, followed by a single ORDER BY at the end.',
    ],
  },

  // ======================== TIER 5: WINDOW & OPTIMIZATION (EXPERT) ========================
  {
    id: 'c17',
    number: 17,
    title: 'Top-Selling Product per Category (Window Rank)',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'DENSE_RANK() OVER (PARTITION BY ...)',
    datasetId: 'ecommerce',
    xp: 275,
    estimatedMinutes: 10,
    realWorldContext:
      'Category Managers want to crown the #1 revenue-generating SKU inside each product category for completed orders—without collapsing item details.',
    prompt:
      "Using a CTE with DENSE_RANK() OVER (PARTITION BY p.category ORDER BY SUM(oi.quantity * oi.unit_price) DESC), find the #1 product in each category for completed orders. Return category, product_name, and product_revenue (rounded to 2 decimals), ordered by product_revenue DESC.",
    expectedColumns: ['category', 'product_name', 'product_revenue'],
    requiresOrder: true,
    starterSql:
      "WITH ranked_products AS (\n  SELECT p.category,\n         p.product_name,\n         ROUND(SUM(oi.quantity * oi.unit_price), 2) AS product_revenue,\n         DENSE_RANK() OVER (\n           PARTITION BY p.category\n           ORDER BY SUM(oi.quantity * oi.unit_price) DESC\n         ) AS rnk\n  FROM orders o\n  JOIN order_items oi ON o.order_id = oi.order_id\n  JOIN products p ON oi.product_id = p.product_id\n  WHERE o.status = 'completed'\n  GROUP BY p.category, p.product_id, p.product_name\n)\n-- Filter where rnk = 1\n",
    solutionSql:
      "WITH ranked_products AS (\n  SELECT p.category,\n         p.product_name,\n         ROUND(SUM(oi.quantity * oi.unit_price), 2) AS product_revenue,\n         DENSE_RANK() OVER (\n           PARTITION BY p.category\n           ORDER BY SUM(oi.quantity * oi.unit_price) DESC\n         ) AS rnk\n  FROM orders o\n  JOIN order_items oi ON o.order_id = oi.order_id\n  JOIN products p ON oi.product_id = p.product_id\n  WHERE o.status = 'completed'\n  GROUP BY p.category, p.product_id, p.product_name\n)\nSELECT category, product_name, product_revenue\nFROM ranked_products\nWHERE rnk = 1\nORDER BY product_revenue DESC;",
    tutorGuide: {
      conceptSummary:
        'Window functions compute rankings, running totals, or lags across a frame of rows WITHOUT collapsing rows like GROUP BY. Wrapping the window function in a CTE lets you filter on rnk = 1.',
      whyItMatters:
        'Top-N-per-group is arguably the single most tested Senior Data Engineer SQL interview pattern.',
      clauseBreakdown: [
        { clause: 'PARTITION BY <grp>', role: 'Restarts the ranking counter independently for each group.', example: 'OVER (PARTITION BY <group_col> ORDER BY <metric_expr> DESC)' },
        { clause: 'CTE + Outer WHERE', role: 'Computes rank inside a WITH block, then filters rnk = 1 outside.', example: 'WITH <ranked_cte> AS (...) SELECT ... FROM <ranked_cte> WHERE <rnk_col> = 1' },
      ],
      commonPitfalls: [
        'Attempting WHERE DENSE_RANK() OVER (...) = 1 in the same SELECT fails because WHERE executes before window functions!',
      ],
    },
    hints: [
      'Window functions cannot be filtered directly inside WHERE; wrap them in a WITH CTE first.',
      'Project category, product_name, and product_revenue in an outer query reading ranked_products where rnk = 1, sorted descending by product_revenue.',
      'Structural checklist: inside CTE ranked_products, group completed line items by category & product, assign DENSE_RANK() partitioned by category ordered by product sum DESC, then filter rnk = 1 outside and sort product_revenue DESC.',
    ],
  },
  {
    id: 'c18',
    number: 18,
    title: 'Month-over-Month Revenue Growth with LAG()',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'LAG() Time-Series Comparison',
    datasetId: 'ecommerce',
    xp: 300,
    estimatedMinutes: 10,
    realWorldContext:
      'The CFO wants a monthly completed revenue trend showing each month alongside the previous month’s revenue and the dollar change.',
    prompt:
      "Aggregate completed orders by month (SUBSTR(order_date, 1, 7) AS month). Return month, monthly_revenue, prev_month_revenue (using LAG), and mom_delta (monthly_revenue - prev_month_revenue), ordered by month ASC.",
    expectedColumns: ['month', 'monthly_revenue', 'prev_month_revenue', 'mom_delta'],
    requiresOrder: true,
    starterSql:
      "WITH monthly AS (\n  SELECT SUBSTR(order_date, 1, 7) AS month,\n         ROUND(SUM(total_amount), 2) AS monthly_revenue\n  FROM orders\n  WHERE status = 'completed'\n  GROUP BY SUBSTR(order_date, 1, 7)\n)\nSELECT month,\n       monthly_revenue,\n       LAG(monthly_revenue) OVER (ORDER BY month) AS prev_month_revenue\n       -- Add mom_delta calculation\nFROM monthly\nORDER BY month ASC;",
    solutionSql:
      "WITH monthly AS (\n  SELECT SUBSTR(order_date, 1, 7) AS month,\n         ROUND(SUM(total_amount), 2) AS monthly_revenue\n  FROM orders\n  WHERE status = 'completed'\n  GROUP BY SUBSTR(order_date, 1, 7)\n)\nSELECT month,\n       monthly_revenue,\n       LAG(monthly_revenue) OVER (ORDER BY month) AS prev_month_revenue,\n       ROUND(monthly_revenue - LAG(monthly_revenue) OVER (ORDER BY month), 2) AS mom_delta\nFROM monthly\nORDER BY month ASC;",
    tutorGuide: {
      conceptSummary:
        'LAG(expr, 1) peeks 1 row backward in the ordered window frame without needing an awkward self-join on calendar offsets.',
      whyItMatters:
        'MoM growth, session-to-session delta, and churn gap detection all rely on LAG() and LEAD().',
      clauseBreakdown: [
        { clause: 'SUBSTR(<date_col>, 1, 7)', role: 'Extracts YYYY-MM month buckets from ISO date strings.', example: 'SUBSTR(<date_col>, 1, 7) AS <month_alias>' },
        { clause: 'LAG(...) OVER (ORDER BY ...)', role: 'Fetches the prior period metric (returns NULL on the first period).', example: '<current_metric> - LAG(<current_metric>) OVER (ORDER BY <period_col>)' },
      ],
      commonPitfalls: [
        'Omitting ORDER BY inside OVER() leaves the lag row sequence undefined.',
      ],
    },
    hints: [
      'First build a monthly CTE grouping completed orders by SUBSTR(order_date, 1, 7).',
      'Subtract LAG(monthly_revenue) OVER (ORDER BY month) from monthly_revenue for mom_delta.',
      'Structural checklist: compute completed monthly_revenue in a monthly CTE, then in the outer SELECT project month, monthly_revenue, LAG(monthly_revenue) ordered by month, and the rounded delta ordered ascending by month.',
    ],
  },
  {
    id: 'c19',
    number: 19,
    title: 'Cumulative Active MRR Growth Curve',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Running Totals & Window Frames',
    datasetId: 'saas',
    xp: 310,
    estimatedMinutes: 10,
    realWorldContext:
      'Apex Cloud SaaS investors want to inspect the cumulative build-up of active (non-churned) Monthly Recurring Revenue as each active contract started.',
    prompt:
      'For active subscriptions (churned_at IS NULL), return sub_id, started_at, mrr_usd, and running_mrr computed via SUM(mrr_usd) OVER (ORDER BY started_at ASC, sub_id ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW). Order by started_at ASC, sub_id ASC.',
    expectedColumns: ['sub_id', 'started_at', 'mrr_usd', 'running_mrr'],
    requiresOrder: true,
    starterSql:
      'SELECT sub_id,\n       started_at,\n       mrr_usd,\n       SUM(mrr_usd) OVER (\n         ORDER BY started_at ASC, sub_id ASC\n         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n       ) AS running_mrr\nFROM subscriptions\n',
    solutionSql:
      'SELECT sub_id,\n       started_at,\n       mrr_usd,\n       SUM(mrr_usd) OVER (\n         ORDER BY started_at ASC, sub_id ASC\n         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n       ) AS running_mrr\nFROM subscriptions\nWHERE churned_at IS NULL\nORDER BY started_at ASC, sub_id ASC;',
    tutorGuide: {
      conceptSummary:
        'Specifying ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW guarantees deterministic row-by-row accumulation even when two rows share the same timestamp (unlike default RANGE frames).',
      whyItMatters:
        'Financial ledgers, inventory running balances, and cumulative retention curves require exact window frame boundaries.',
      clauseBreakdown: [
        { clause: 'Explicit ROWS Frame', role: 'Accumulates strictly from row 1 up to the current row without peer-tie collisions.', example: 'SUM(<val>) OVER (ORDER BY <dt> ASC, <id> ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)' },
        { clause: 'IS NULL Filter', role: 'Excludes ended/churned rows BEFORE computing the running sum.', example: 'WHERE <end_date_col> IS NULL' },
      ],
      commonPitfalls: [
        'Leaving out sub_id as a tie-breaker in ORDER BY can cause non-deterministic tie ordering.',
      ],
    },
    hints: [
      'Filter WHERE churned_at IS NULL so churned contracts do not enter the running MRR curve.',
      'Order both the window OVER() and outer query by started_at ASC, sub_id ASC.',
      'Structural checklist: filter active rows with churned_at IS NULL, compute running_mrr with SUM(mrr_usd) OVER ordered by started_at ASC, sub_id ASC with an explicit ROWS frame, and match the outer ORDER BY.',
    ],
  },
  {
    id: 'c20',
    number: 20,
    title: 'Index Optimization Lab: Eliminating Full Scans',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'CREATE INDEX & EXPLAIN QUERY PLAN',
    datasetId: 'ecommerce',
    xp: 350,
    estimatedMinutes: 10,
    realWorldContext:
      'Orders are scaling rapidly and lookups filtering on status and order_date are triggering full table scans (SCAN orders). Create a composite index and run the target analytical lookup!',
    prompt:
      "First create a composite index named idx_orders_status_date on orders(status, order_date), then SELECT order_id, customer_id, total_amount FROM orders WHERE status = 'completed' AND order_date >= '2025-08-01' ORDER BY order_date ASC. Check the Execution Visualizer tab to watch SCAN transform into SEARCH USING INDEX!",
    expectedColumns: ['order_id', 'customer_id', 'total_amount'],
    requiresOrder: true,
    starterSql:
      "-- Step 1: Create composite index (equality column first, range column second)\n-- CREATE INDEX IF NOT EXISTS idx_orders_status_date ON orders(...);\n\n-- Step 2: Query completed orders from 2025-08-01 onward and inspect the Physical Plan\nSELECT order_id, customer_id, total_amount\nFROM orders\nWHERE \nORDER BY ;",
    solutionSql:
      "CREATE INDEX IF NOT EXISTS idx_orders_status_date ON orders(status, order_date);\nSELECT order_id, customer_id, total_amount\nFROM orders\nWHERE status = 'completed' AND order_date >= '2025-08-01'\nORDER BY order_date ASC;",
    tutorGuide: {
      conceptSummary:
        'B-Tree composite indexes follow the Equality-First, Range-Second rule: putting status (tested with =) before order_date (tested with >=) lets SQLite seek directly to completed orders and scan in date order without a temp sort!',
      whyItMatters:
        'Knowing how to read EXPLAIN QUERY PLAN and design composite indexes turns 12-second production timeouts into sub-millisecond lookups.',
      clauseBreakdown: [
        { clause: 'CREATE INDEX', role: 'Builds a sorted B-Tree ordered Equality-First, Range-Second.', example: 'CREATE INDEX IF NOT EXISTS <idx_name> ON <table>(<eq_col>, <range_col>)' },
        { clause: 'Execution Plan (D3)', role: 'Run the query and check the Execution Plan tab to verify SCAN becomes SEARCH USING INDEX.', example: 'WHERE <eq_col> = ? AND <range_col> >= ?' },
      ],
      commonPitfalls: [
        'Putting the range column (order_date) before the equality column (status) prevents the index from sorting both filters together efficiently.',
      ],
    },
    hints: [
      'Use CREATE INDEX IF NOT EXISTS idx_orders_status_date ON orders(status, order_date); before your SELECT statement.',
      'Open the Execution Visualizer tab after running to verify SQLite uses SEARCH orders USING INDEX instead of SCAN orders.',
      'Structural checklist: first create idx_orders_status_date on (status, order_date) Equality-First, then query order_id, customer_id, total_amount where status = completed and order_date >= 2025-08-01 ordered by order_date ASC.',
    ],
  },
  {
    id: 'c21',
    number: 21,
    title: 'Settled Net Cashflow by Bank Account',
    tier: 2,
    rank: 'easy',
    tierLabel: 'Aggregation & Logic',
    topic: 'Signed Ledger Aggregation',
    datasetId: 'fintech',
    xp: 125,
    estimatedMinutes: 6,
    realWorldContext:
      'FinTech Treasury Ops needs an end-of-day settled cash balance summary for every active account holder, excluding declined and pending card holds.',
    prompt:
      "Join accounts and transactions on account_id, filtering only rows where t.status = 'settled'. Return holder_name, settled_tx_count, and net_balance (rounded to 2 decimals), ordered by net_balance DESC.",
    expectedColumns: ['holder_name', 'settled_tx_count', 'net_balance'],
    requiresOrder: true,
    starterSql:
      "SELECT a.holder_name,\n       COUNT(t.tx_id) AS settled_tx_count,\n       ROUND(SUM(t.amount_usd), 2) AS net_balance\nFROM accounts a\nJOIN transactions t ON a.account_id = t.account_id\n",
    solutionSql:
      "SELECT a.holder_name,\n       COUNT(t.tx_id) AS settled_tx_count,\n       ROUND(SUM(t.amount_usd), 2) AS net_balance\nFROM accounts a\nJOIN transactions t ON a.account_id = t.account_id\nWHERE t.status = 'settled'\nGROUP BY a.account_id, a.holder_name\nORDER BY net_balance DESC;",
    tutorGuide: {
      conceptSummary:
        'In double-entry style transaction tables, credits are stored positive and debits negative so SUM(amount_usd) directly computes net balance—provided pending and declined rows are filtered out first.',
      whyItMatters:
        'Financial ledger reconciliation demands strict status filtering before summing signed amounts.',
      clauseBreakdown: [
        { clause: 'Filter Settled Status', role: 'Excludes pending holds and declined attempts before summing.', example: "WHERE <t>.<status_col> = '<target_status>'" },
        { clause: 'SUM(<signed_amount>)', role: 'Nets credits and debits per account key cleanly.', example: 'ROUND(SUM(<t>.<amount_col>), 2) AS <balance_alias>' },
      ],
      commonPitfalls: [
        'Forgetting WHERE t.status = "settled" deducts declined or unposted transactions from balances.',
      ],
    },
    hints: [
      "Filter t.status = 'settled' in WHERE before grouping.",
      'Group by a.account_id, a.holder_name and order by net_balance DESC.',
      'Structural checklist: join accounts to transactions on account_id, keep settled rows in WHERE, count transactions and sum rounded signed amounts per account/holder, and sort net_balance DESC.',
    ],
  },
  {
    id: 'c22',
    number: 22,
    title: 'Creator Listener Retention & Skip Audit',
    tier: 3,
    rank: 'normal',
    tierLabel: 'Multi-Table Joins',
    topic: 'Multi-Table Joins & Skip Rates',
    datasetId: 'media',
    xp: 185,
    estimatedMinutes: 8,
    realWorldContext:
      'StreamPulse Editorial wants to identify creators whose catalog maintains strong listener engagement across all playback events.',
    prompt:
      'Join creators, tracks, and streams. Return creator_name, primary_genre, total_streams, and skip_rate_pct (percentage of streams where skipped = 1, rounded to 1 decimal), ordered by skip_rate_pct ASC, total_streams DESC.',
    expectedColumns: ['creator_name', 'primary_genre', 'total_streams', 'skip_rate_pct'],
    requiresOrder: true,
    starterSql:
      'SELECT c.creator_name,\n       c.primary_genre,\n       COUNT(s.stream_id) AS total_streams,\n       ROUND(100.0 * SUM(s.skipped) / COUNT(s.stream_id), 1) AS skip_rate_pct\nFROM creators c\nJOIN tracks t ON c.creator_id = t.creator_id\nJOIN streams s ON t.track_id = s.track_id\n',
    solutionSql:
      'SELECT c.creator_name,\n       c.primary_genre,\n       COUNT(s.stream_id) AS total_streams,\n       ROUND(100.0 * SUM(s.skipped) / COUNT(s.stream_id), 1) AS skip_rate_pct\nFROM creators c\nJOIN tracks t ON c.creator_id = t.creator_id\nJOIN streams s ON t.track_id = s.track_id\nGROUP BY c.creator_id, c.creator_name, c.primary_genre\nORDER BY skip_rate_pct ASC, total_streams DESC;',
    tutorGuide: {
      conceptSummary:
        'Joining creators → tracks → streams aggregates playback telemetry up to the creator level. Multiplying by 100.0 avoids integer division truncation in SQLite.',
      whyItMatters:
        'Media analytics relies on completion and skip ratios across hierarchical content catalogs.',
      clauseBreakdown: [
        { clause: '100.0 * SUM(...)', role: 'Forces floating-point division when computing percentage ratios.', example: 'ROUND(100.0 * SUM(<flag_col>) / COUNT(<id_col>), 1)' },
        { clause: 'GROUP BY <creator_cols>', role: 'Rolls track-level streams cleanly up to each creator.', example: 'GROUP BY <id_col>, <name_col>, <genre_col>' },
      ],
      commonPitfalls: [
        'Writing 100 * SUM(...) / COUNT(...) performs integer division (0 instead of 33.3) in SQLite!',
      ],
    },
    hints: [
      'Group by c.creator_id, c.creator_name, c.primary_genre.',
      'Order by skip_rate_pct ASC, total_streams DESC.',
      'Structural checklist: join creators -> tracks -> streams, group by creator identity and genre, compute 100.0 * SUM(skipped) / COUNT(*) rounded to 1 decimal, and sort skip_rate_pct ASC, total_streams DESC.',
    ],
  },
  {
    id: 'c23',
    number: 23,
    title: 'Open High-Risk Fraud Queue Investigation',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Multi-Table Enrichment & Null Filtering',
    datasetId: 'fintech',
    xp: 240,
    estimatedMinutes: 8,
    realWorldContext:
      'Trust & Safety analysts need a prioritized queue of unresolved fraud alerts (or confirmed high-risk alerts with risk_score >= 80) enriched with account holder and merchant details.',
    prompt:
      'Using a WITH CTE or multi-table join across fraud_alerts, transactions, accounts, and merchants (using LEFT JOIN for merchants), return alert_id, holder_name, merchant_name (or NULL), abs_amount (ABS(t.amount_usd)), risk_score, and resolution for alerts with risk_score >= 80, ordered by risk_score DESC.',
    expectedColumns: ['alert_id', 'holder_name', 'merchant_name', 'abs_amount', 'risk_score', 'resolution'],
    requiresOrder: true,
    starterSql:
      'WITH high_risk AS (\n  SELECT alert_id, tx_id, risk_score, resolution\n  FROM fraud_alerts\n  WHERE risk_score >= 80\n)\nSELECT hr.alert_id,\n       a.holder_name,\n       m.merchant_name,\n       ABS(t.amount_usd) AS abs_amount,\n       hr.risk_score,\n       hr.resolution\nFROM high_risk hr\nJOIN transactions t ON hr.tx_id = t.tx_id\nJOIN accounts a ON t.account_id = a.account_id\n',
    solutionSql:
      'WITH high_risk AS (\n  SELECT alert_id, tx_id, risk_score, resolution\n  FROM fraud_alerts\n  WHERE risk_score >= 80\n)\nSELECT hr.alert_id,\n       a.holder_name,\n       m.merchant_name,\n       ABS(t.amount_usd) AS abs_amount,\n       hr.risk_score,\n       hr.resolution\nFROM high_risk hr\nJOIN transactions t ON hr.tx_id = t.tx_id\nJOIN accounts a ON t.account_id = a.account_id\nLEFT JOIN merchants m ON t.merchant_id = m.merchant_id\nORDER BY hr.risk_score DESC;',
    tutorGuide: {
      conceptSummary:
        'Filtering early inside a WITH CTE shrinks the driving row count before joining dimension tables (accounts, merchants). Using LEFT JOIN for optional foreign keys (merchant_id can be NULL) guarantees no alert is ever silently dropped.',
      whyItMatters:
        'Defensive LEFT JOINs on nullable foreign keys prevent silent data loss in compliance and fraud reporting.',
      clauseBreakdown: [
        { clause: 'WITH <cte_name> AS', role: 'Filters high-risk alerts first to shrink rows before joining dimensions.', example: 'WITH <cte_name> AS (SELECT ... FROM <alerts> WHERE <score> >= <threshold>)' },
        { clause: 'LEFT JOIN <optional_dim>', role: 'Safely enriches nullable foreign keys without dropping transfers.', example: 'LEFT JOIN <dim_tbl> <d> ON <fact>.<nullable_fk> = <d>.<pk>' },
      ],
      commonPitfalls: [
        'Using INNER JOIN merchants would silently drop direct ACH transfers where merchant_id IS NULL.',
      ],
    },
    hints: [
      'Complete the CTE pipeline by adding LEFT JOIN merchants m ON t.merchant_id = m.merchant_id.',
      'Sort the enriched queue with ORDER BY hr.risk_score DESC.',
      'Structural checklist: isolate risk_score >= 80 in the CTE, join transactions and accounts with INNER JOIN, attach nullable merchants with LEFT JOIN so direct transfers remain, and sort risk_score DESC.',
    ],
  },
  {
    id: 'c24',
    number: 24,
    title: 'Running Account Ledger Balance (Partitioned Window)',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'SUM() OVER (PARTITION BY ... ORDER BY ...)',
    datasetId: 'fintech',
    xp: 325,
    estimatedMinutes: 10,
    realWorldContext:
      'Banking statement exports require a chronological running balance after every settled transaction for each individual account holder.',
    prompt:
      "For settled transactions (status = 'settled'), return account_id, tx_id, tx_date, amount_usd, and running_balance computed as SUM(amount_usd) OVER (PARTITION BY account_id ORDER BY tx_date ASC, tx_id ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW). Order the output by account_id ASC, tx_date ASC, tx_id ASC.",
    expectedColumns: ['account_id', 'tx_id', 'tx_date', 'amount_usd', 'running_balance'],
    requiresOrder: true,
    starterSql:
      "SELECT account_id,\n       tx_id,\n       tx_date,\n       amount_usd,\n       ROUND(SUM(amount_usd) OVER (\n         PARTITION BY account_id\n         ORDER BY tx_date ASC, tx_id ASC\n         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n       ), 2) AS running_balance\nFROM transactions\n",
    solutionSql:
      "SELECT account_id,\n       tx_id,\n       tx_date,\n       amount_usd,\n       ROUND(SUM(amount_usd) OVER (\n         PARTITION BY account_id\n         ORDER BY tx_date ASC, tx_id ASC\n         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n       ), 2) AS running_balance\nFROM transactions\nWHERE status = 'settled'\nORDER BY account_id ASC, tx_date ASC, tx_id ASC;",
    tutorGuide: {
      conceptSummary:
        'Combining PARTITION BY account_id with ORDER BY tx_date, tx_id creates an isolated running sum inside each customer account—resetting cleanly when moving from account 1 to account 2.',
      whyItMatters:
        'Bank statements, wallet balances, and inventory stock ledgers all depend on partitioned running window sums.',
      clauseBreakdown: [
        { clause: 'PARTITION BY <entity_id>', role: 'Resets the running balance independently for each account.', example: 'OVER (PARTITION BY <group_id> ORDER BY <dt> ASC, <tie_id> ASC ...)' },
        { clause: 'ROWS BETWEEN ...', role: 'Accumulates strictly row-by-row up to the current transaction.', example: 'ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW' },
      ],
      commonPitfalls: [
        'Omitting PARTITION BY account_id mixes balances across different customers!',
      ],
    },
    hints: [
      "Filter WHERE status = 'settled' so declined or pending rows do not affect balances.",
      'Sort outer rows by account_id ASC, tx_date ASC, tx_id ASC.',
      'Structural checklist: keep only settled transactions via WHERE, compute rounded SUM(amount_usd) OVER partitioned by account_id ordered by tx_date ASC, tx_id ASC with a ROWS frame, and sort the outer rows identically.',
    ],
  },
  {
    id: 'c25',
    number: 25,
    title: 'Verified Five-Star Product Reviews Audit',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Multi-Condition Filtering',
    datasetId: 'ecommerce',
    xp: 70,
    estimatedMinutes: 4,
    realWorldContext:
      'Northwind Merchandising wants to showcase recent 5-star reviews written by verified buyers on storefront product pages.',
    prompt:
      'From product_reviews, return review_id, product_id, customer_id, and review_date where rating = 5 AND verified_purchase = 1, ordered by review_date DESC, review_id ASC LIMIT 25.',
    expectedColumns: ['review_id', 'product_id', 'customer_id', 'review_date'],
    requiresOrder: true,
    starterSql:
      'SELECT review_id, product_id, customer_id, review_date\nFROM product_reviews\n',
    solutionSql:
      'SELECT review_id, product_id, customer_id, review_date\nFROM product_reviews\nWHERE rating = 5 AND verified_purchase = 1\nORDER BY review_date DESC, review_id ASC\nLIMIT 25;',
    tutorGuide: {
      conceptSummary:
        'Combining exact equality predicates with deterministic tie-breaker sorting ensures repeatable top-N storefront feeds.',
      whyItMatters:
        'Unverified reviews dilute customer trust scores and distort merchandising carousels.',
      clauseBreakdown: [
        { clause: 'WHERE ... AND ...', role: 'Restricts to verified 5-star ratings.', example: 'WHERE rating = 5 AND verified_purchase = 1' },
        { clause: 'ORDER BY ... LIMIT 25', role: 'Guarantees deterministic pagination.', example: 'ORDER BY review_date DESC, review_id ASC LIMIT 25' },
      ],
      commonPitfalls: [
        'Omitting review_id ASC as a tie-breaker causes unstable ordering across identical review dates.',
      ],
    },
    hints: [
      'Filter both rating = 5 and verified_purchase = 1 in WHERE.',
      'Order by review_date DESC, review_id ASC with LIMIT 25.',
    ],
  },
  {
    id: 'c26',
    number: 26,
    title: 'Approved Refund Exposure by Return Reason',
    tier: 3,
    rank: 'normal',
    tierLabel: 'Multi-Table Joins',
    topic: 'Aggregated Financial Audits',
    datasetId: 'ecommerce',
    xp: 170,
    estimatedMinutes: 7,
    realWorldContext:
      'Fulfillment Quality Ops needs a breakdown of approved post-purchase refunds joined back to parent orders to prioritize carrier and packaging fixes.',
    prompt:
      "Join order_refunds and orders on order_id for rows where r.refund_status = 'approved'. Group by r.reason and return reason, refund_count, and total_refunded (ROUND(SUM(r.refund_amount), 2)), ordered by total_refunded DESC.",
    expectedColumns: ['reason', 'refund_count', 'total_refunded'],
    requiresOrder: true,
    starterSql:
      'SELECT r.reason,\n       COUNT(r.refund_id) AS refund_count,\n       ROUND(SUM(r.refund_amount), 2) AS total_refunded\nFROM order_refunds r\nJOIN orders o ON r.order_id = o.order_id\n',
    solutionSql:
      "SELECT r.reason,\n       COUNT(r.refund_id) AS refund_count,\n       ROUND(SUM(r.refund_amount), 2) AS total_refunded\nFROM order_refunds r\nJOIN orders o ON r.order_id = o.order_id\nWHERE r.refund_status = 'approved'\nGROUP BY r.reason\nORDER BY total_refunded DESC;",
    tutorGuide: {
      conceptSummary:
        'Filtering to approved refunds before grouping isolates realized financial loss per defect or logistics category.',
      whyItMatters:
        'Separating pending/rejected refund claims from approved payouts prevents overstated return loss metrics.',
      clauseBreakdown: [
        { clause: 'WHERE r.refund_status = \'approved\'', role: 'Excludes pending and rejected cases.', example: "WHERE r.refund_status = 'approved'" },
        { clause: 'GROUP BY r.reason', role: 'Aggregates volume and USD loss by root cause.', example: 'GROUP BY r.reason' },
      ],
      commonPitfalls: [
        'Summing all refund_status values inflates realized refund exposure.',
      ],
    },
    hints: [
      "Filter WHERE r.refund_status = 'approved' before GROUP BY r.reason.",
      'Order descending by total_refunded.',
    ],
  },
  {
    id: 'c27',
    number: 27,
    title: 'Diagnostic Lab Turnaround by Result Flag',
    tier: 2,
    rank: 'easy',
    tierLabel: 'Aggregation & Logic',
    topic: 'Grouped Means & NULL Exclusion',
    datasetId: 'healthcare',
    xp: 110,
    estimatedMinutes: 5,
    realWorldContext:
      'Clinical Lab Directors monitor processing speed across normal, abnormal, and critical diagnostic panels while excluding uncompleted pending assays.',
    prompt:
      "From lab_orders, exclude rows where result_flag = 'pending' (or turnaround_hours IS NULL). Group by result_flag and return result_flag, panel_count, and avg_turnaround_hours (ROUND(AVG(turnaround_hours), 1)), ordered by avg_turnaround_hours ASC.",
    expectedColumns: ['result_flag', 'panel_count', 'avg_turnaround_hours'],
    requiresOrder: true,
    starterSql:
      'SELECT result_flag,\n       COUNT(lab_id) AS panel_count,\n       ROUND(AVG(turnaround_hours), 1) AS avg_turnaround_hours\nFROM lab_orders\n',
    solutionSql:
      "SELECT result_flag,\n       COUNT(lab_id) AS panel_count,\n       ROUND(AVG(turnaround_hours), 1) AS avg_turnaround_hours\nFROM lab_orders\nWHERE turnaround_hours IS NOT NULL AND result_flag <> 'pending'\nGROUP BY result_flag\nORDER BY avg_turnaround_hours ASC;",
    tutorGuide: {
      conceptSummary:
        'Filtering out pending rows before grouping ensures every reported SLA bucket reflects completed lab turnarounds.',
      whyItMatters:
        'Critical troponin or emergency panels must meet tighter turnaround SLAs than routine bloodwork.',
      clauseBreakdown: [
        { clause: 'IS NOT NULL', role: 'Guards turnaround metrics against uncompleted pending tests.', example: 'WHERE turnaround_hours IS NOT NULL' },
        { clause: 'ROUND(AVG(...), 1)', role: 'Computes clean mean SLA hours per flag.', example: 'ROUND(AVG(turnaround_hours), 1) AS avg_turnaround_hours' },
      ],
      commonPitfalls: [
        'Leaving pending tests in GROUP BY emits a NULL avg_turnaround_hours row.',
      ],
    },
    hints: [
      "Filter turnaround_hours IS NOT NULL AND result_flag <> 'pending' in WHERE.",
      'Group by result_flag and sort avg_turnaround_hours ASC.',
    ],
  },
  {
    id: 'c28',
    number: 28,
    title: 'Insurance Claim Payout Ratio by Specialty',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Multi-Hop Ratios & Floating Division',
    datasetId: 'healthcare',
    xp: 210,
    estimatedMinutes: 8,
    realWorldContext:
      'Revenue Cycle Management wants to measure how much of billed outpatient claims is actually reimbursed by insurers across clinical specialties.',
    prompt:
      'Join doctors, appointments, and insurance_claims. Group by d.specialty and return specialty, total_billed (ROUND(SUM(ic.billed_amount), 2)), total_covered (ROUND(SUM(ic.covered_amount), 2)), and payout_pct (ROUND(100.0 * SUM(ic.covered_amount) / SUM(ic.billed_amount), 1)), ordered by payout_pct DESC, specialty ASC.',
    expectedColumns: ['specialty', 'total_billed', 'total_covered', 'payout_pct'],
    requiresOrder: true,
    starterSql:
      'SELECT d.specialty,\n       ROUND(SUM(ic.billed_amount), 2) AS total_billed,\n       ROUND(SUM(ic.covered_amount), 2) AS total_covered,\n       ROUND(100.0 * SUM(ic.covered_amount) / SUM(ic.billed_amount), 1) AS payout_pct\nFROM doctors d\nJOIN appointments a ON d.doctor_id = a.doctor_id\nJOIN insurance_claims ic ON a.appt_id = ic.appt_id\n',
    solutionSql:
      'SELECT d.specialty,\n       ROUND(SUM(ic.billed_amount), 2) AS total_billed,\n       ROUND(SUM(ic.covered_amount), 2) AS total_covered,\n       ROUND(100.0 * SUM(ic.covered_amount) / SUM(ic.billed_amount), 1) AS payout_pct\nFROM doctors d\nJOIN appointments a ON d.doctor_id = a.doctor_id\nJOIN insurance_claims ic ON a.appt_id = ic.appt_id\nGROUP BY d.specialty\nORDER BY payout_pct DESC, d.specialty ASC;',
    tutorGuide: {
      conceptSummary:
        'Computing weighted reimbursement ratio via SUM(covered) / SUM(billed) avoids Simpson-style unweighted average distortions across small and large claims.',
      whyItMatters:
        'Healthcare CFOs track payer reimbursement yield by specialty to detect coding denials early.',
      clauseBreakdown: [
        { clause: 'Weighted Ratio', role: 'Divides summed covered dollars by summed billed dollars.', example: 'ROUND(100.0 * SUM(ic.covered_amount) / SUM(ic.billed_amount), 1)' },
        { clause: 'Multi-Hop Join', role: 'Links claims -> appointments -> doctors.', example: 'JOIN appointments a ... JOIN insurance_claims ic ...' },
      ],
      commonPitfalls: [
        'Using AVG(covered / billed) instead of SUM(covered) / SUM(billed) misweights small claims.',
      ],
    },
    hints: [
      'Group by d.specialty across the 3-table join.',
      'Use 100.0 * SUM(ic.covered_amount) / SUM(ic.billed_amount) for payout_pct.',
    ],
  },
  {
    id: 'c29',
    number: 29,
    title: 'Open High-Severity Support Escalations',
    tier: 2,
    rank: 'easy',
    tierLabel: 'Aggregation & Logic',
    topic: 'Open SLA Triage',
    datasetId: 'saas',
    xp: 120,
    estimatedMinutes: 5,
    realWorldContext:
      'Support Engineering leads need a real-time triage feed of unresolved high and critical customer escalations ordered by longest wait for first reply.',
    prompt:
      "Join support_tickets and organizations on org_id where st.resolved_at IS NULL AND st.severity IN ('high', 'critical'). Return ticket_id, org_name, severity, category, and first_response_mins, ordered by first_response_mins DESC, ticket_id ASC LIMIT 20.",
    expectedColumns: ['ticket_id', 'org_name', 'severity', 'category', 'first_response_mins'],
    requiresOrder: true,
    starterSql:
      'SELECT st.ticket_id, o.org_name, st.severity, st.category, st.first_response_mins\nFROM support_tickets st\nJOIN organizations o ON st.org_id = o.org_id\n',
    solutionSql:
      "SELECT st.ticket_id, o.org_name, st.severity, st.category, st.first_response_mins\nFROM support_tickets st\nJOIN organizations o ON st.org_id = o.org_id\nWHERE st.resolved_at IS NULL AND st.severity IN ('high', 'critical')\nORDER BY COALESCE(st.first_response_mins, 999999) DESC, st.ticket_id ASC\nLIMIT 20;",
    tutorGuide: {
      conceptSummary:
        'Combining IS NULL status checks with IN set filtering surfaces active high-urgency escalations cleanly.',
      whyItMatters:
        'Enterprise SLA contracts impose financial credits if critical incidents sit open past response thresholds.',
      clauseBreakdown: [
        { clause: 'IS NULL', role: 'Identifies unresolved tickets.', example: 'WHERE st.resolved_at IS NULL' },
        { clause: 'IN (...)', role: 'Matches either high or critical severity.', example: "st.severity IN ('high', 'critical')" },
      ],
      commonPitfalls: [
        'Forgetting COALESCE or deterministic tie-breaking on first_response_mins.',
      ],
    },
    hints: [
      "Filter st.resolved_at IS NULL AND st.severity IN ('high', 'critical').",
      'Use LIMIT 20 with deterministic ticket_id ASC tie-breaker.',
    ],
  },
  {
    id: 'c30',
    number: 30,
    title: 'Past-Due Accounts Receivable Rank by Industry',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'CTE Aggregation + DENSE_RANK()',
    datasetId: 'saas',
    xp: 290,
    estimatedMinutes: 9,
    realWorldContext:
      'SaaS Finance Ops wants to identify the #1 highest past-due organization inside every customer industry vertical for collections outreach.',
    prompt:
      "Using a CTE that joins organizations and invoices for i.paid_status = 'past_due', compute past_due_usd (ROUND(SUM(i.amount_usd), 2)) per industry and org_name, rank with DENSE_RANK() OVER (PARTITION BY o.industry ORDER BY SUM(i.amount_usd) DESC, o.org_id ASC) AS debt_rank, and return industry, org_name, and past_due_usd for rows where debt_rank = 1, ordered by past_due_usd DESC, industry ASC.",
    expectedColumns: ['industry', 'org_name', 'past_due_usd'],
    requiresOrder: true,
    starterSql:
      "WITH org_debt AS (\n  SELECT o.industry,\n         o.org_name,\n         ROUND(SUM(i.amount_usd), 2) AS past_due_usd,\n         DENSE_RANK() OVER (\n           PARTITION BY o.industry\n           ORDER BY SUM(i.amount_usd) DESC, o.org_id ASC\n         ) AS debt_rank\n  FROM organizations o\n  JOIN invoices i ON o.org_id = i.org_id\n  WHERE i.paid_status = 'past_due'\n  GROUP BY o.industry, o.org_id, o.org_name\n)\n",
    solutionSql:
      "WITH org_debt AS (\n  SELECT o.industry,\n         o.org_name,\n         ROUND(SUM(i.amount_usd), 2) AS past_due_usd,\n         DENSE_RANK() OVER (\n           PARTITION BY o.industry\n           ORDER BY SUM(i.amount_usd) DESC, o.org_id ASC\n         ) AS debt_rank\n  FROM organizations o\n  JOIN invoices i ON o.org_id = i.org_id\n  WHERE i.paid_status = 'past_due'\n  GROUP BY o.industry, o.org_id, o.org_name\n)\nSELECT industry, org_name, past_due_usd\nFROM org_debt\nWHERE debt_rank = 1\nORDER BY past_due_usd DESC, industry ASC;",
    tutorGuide: {
      conceptSummary:
        'Aggregating inside a CTE before applying DENSE_RANK() lets you pick the single highest-debt account per vertical cleanly.',
      whyItMatters:
        'Segmented top-N collections prioritization combines GROUP BY rollups with partitioned window rankings.',
      clauseBreakdown: [
        { clause: 'PARTITION BY o.industry', role: 'Restarts ranking per industry segment.', example: 'OVER (PARTITION BY o.industry ORDER BY SUM(i.amount_usd) DESC, o.org_id ASC)' },
        { clause: 'WHERE debt_rank = 1', role: 'Keeps top past-due organization in each vertical.', example: 'WHERE debt_rank = 1' },
      ],
      commonPitfalls: [
        'Filtering on a window function inside the same SELECT triggers a SQL error.',
      ],
    },
    hints: [
      'Select industry, org_name, past_due_usd from org_debt where debt_rank = 1.',
      'Order by past_due_usd DESC, industry ASC.',
    ],
  },
  {
    id: 'c31',
    number: 31,
    title: 'Border Customs Holds & Flagged Shipments',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Exception Queue Filtering',
    datasetId: 'logistics',
    xp: 75,
    estimatedMinutes: 4,
    realWorldContext:
      'International Trade Compliance monitors border clearances stuck in held or flagged inspection states sorted by assessed duty cost.',
    prompt:
      "From customs_clearances, return clearance_id, shipment_id, port_code, inspection_status, and duty_usd where inspection_status IN ('held', 'flagged'), ordered by duty_usd DESC, clearance_id ASC LIMIT 25.",
    expectedColumns: ['clearance_id', 'shipment_id', 'port_code', 'inspection_status', 'duty_usd'],
    requiresOrder: true,
    starterSql:
      'SELECT clearance_id, shipment_id, port_code, inspection_status, duty_usd\nFROM customs_clearances\n',
    solutionSql:
      "SELECT clearance_id, shipment_id, port_code, inspection_status, duty_usd\nFROM customs_clearances\nWHERE inspection_status IN ('held', 'flagged')\nORDER BY duty_usd DESC, clearance_id ASC\nLIMIT 25;",
    tutorGuide: {
      conceptSummary:
        'Filtering categorical border statuses with IN and sorting high-duty shipments to the top powers customs exception triage.',
      whyItMatters:
        'High-duty held containers incur daily port demurrage fees until cleared.',
      clauseBreakdown: [
        { clause: 'WHERE ... IN (...)', role: 'Selects non-cleared border statuses.', example: "WHERE inspection_status IN ('held', 'flagged')" },
        { clause: 'ORDER BY ... LIMIT 25', role: 'Prioritizes highest duty exposure.', example: 'ORDER BY duty_usd DESC, clearance_id ASC LIMIT 25' },
      ],
      commonPitfalls: [
        'Using = instead of IN drops half of the exception states.',
      ],
    },
    hints: [
      "Use WHERE inspection_status IN ('held', 'flagged').",
      'Sort by duty_usd DESC, clearance_id ASC and LIMIT 25.',
    ],
  },
  {
    id: 'c32',
    number: 32,
    title: 'Active Fleet Lane Coverage by Carrier',
    tier: 4,
    rank: 'normal',
    tierLabel: 'Subqueries & CTEs',
    topic: 'Network Route Aggregations',
    datasetId: 'logistics',
    xp: 200,
    estimatedMinutes: 7,
    realWorldContext:
      'Network Planning evaluates how many active outbound fleet corridors each carrier operates and their average lane haul distance.',
    prompt:
      'Join carriers and fleet_routes on carrier_id filtering fr.active_flag = 1. Group by c.carrier_id, c.carrier_name, c.transport_mode and return carrier_name, transport_mode, active_routes (COUNT(fr.route_id)), and avg_distance_km (ROUND(AVG(fr.distance_km), 1)), ordered by active_routes DESC, avg_distance_km DESC, carrier_name ASC.',
    expectedColumns: ['carrier_name', 'transport_mode', 'active_routes', 'avg_distance_km'],
    requiresOrder: true,
    starterSql:
      'SELECT c.carrier_name,\n       c.transport_mode,\n       COUNT(fr.route_id) AS active_routes,\n       ROUND(AVG(fr.distance_km), 1) AS avg_distance_km\nFROM carriers c\nJOIN fleet_routes fr ON c.carrier_id = fr.carrier_id\n',
    solutionSql:
      'SELECT c.carrier_name,\n       c.transport_mode,\n       COUNT(fr.route_id) AS active_routes,\n       ROUND(AVG(fr.distance_km), 1) AS avg_distance_km\nFROM carriers c\nJOIN fleet_routes fr ON c.carrier_id = fr.carrier_id\nWHERE fr.active_flag = 1\nGROUP BY c.carrier_id, c.carrier_name, c.transport_mode\nORDER BY active_routes DESC, avg_distance_km DESC, c.carrier_name ASC;',
    tutorGuide: {
      conceptSummary:
        'Filtering active_flag = 1 before grouping prevents suspended seasonal lanes from skewing active carrier capacity metrics.',
      whyItMatters:
        'Route optimization depends on knowing current active carrier lane density and haul lengths.',
      clauseBreakdown: [
        { clause: 'WHERE fr.active_flag = 1', role: 'Retains only active lanes.', example: 'WHERE fr.active_flag = 1' },
        { clause: 'GROUP BY ...', role: 'Rolls route counts and average distance per carrier.', example: 'GROUP BY c.carrier_id, c.carrier_name, c.transport_mode' },
      ],
      commonPitfalls: [
        'Forgetting active_flag = 1 mixes suspended routes into active capacity.',
      ],
    },
    hints: [
      'Filter WHERE fr.active_flag = 1.',
      'Group by c.carrier_id, c.carrier_name, c.transport_mode.',
    ],
  },
  {
    id: 'c33',
    number: 33,
    title: 'Frozen Payment Card Limit Exposure',
    tier: 2,
    rank: 'easy',
    tierLabel: 'Aggregation & Logic',
    topic: 'Multi-Key Risk Aggregation',
    datasetId: 'fintech',
    xp: 120,
    estimatedMinutes: 5,
    realWorldContext:
      'Card Operations reviews the total monthly spend limit locked across frozen cards segmented by card network and card tier.',
    prompt:
      'From cards, filter is_frozen = 1. Group by card_network and card_tier and return card_network, card_tier, frozen_cards (COUNT(card_id)), and total_limit_usd (ROUND(SUM(monthly_limit_usd), 2)), ordered by total_limit_usd DESC, card_network ASC.',
    expectedColumns: ['card_network', 'card_tier', 'frozen_cards', 'total_limit_usd'],
    requiresOrder: true,
    starterSql:
      'SELECT card_network,\n       card_tier,\n       COUNT(card_id) AS frozen_cards,\n       ROUND(SUM(monthly_limit_usd), 2) AS total_limit_usd\nFROM cards\n',
    solutionSql:
      'SELECT card_network,\n       card_tier,\n       COUNT(card_id) AS frozen_cards,\n       ROUND(SUM(monthly_limit_usd), 2) AS total_limit_usd\nFROM cards\nWHERE is_frozen = 1\nGROUP BY card_network, card_tier\nORDER BY total_limit_usd DESC, card_network ASC;',
    tutorGuide: {
      conceptSummary:
        'Multi-column GROUP BY across card_network and card_tier lets risk teams monitor freeze concentration across Visa/Mastercard/Amex tiers.',
      whyItMatters:
        'A spike in frozen Corporate cards signals either compromised credentials or overly aggressive fraud rules.',
      clauseBreakdown: [
        { clause: 'WHERE is_frozen = 1', role: 'Isolates frozen cards.', example: 'WHERE is_frozen = 1' },
        { clause: 'GROUP BY card_network, card_tier', role: 'Creates network × tier risk cells.', example: 'GROUP BY card_network, card_tier' },
      ],
      commonPitfalls: [
        'Grouping only by card_network hides Virtual vs Corporate freeze anomalies.',
      ],
    },
    hints: [
      'Filter WHERE is_frozen = 1.',
      'Group by card_network, card_tier and order by total_limit_usd DESC, card_network ASC.',
    ],
  },
  {
    id: 'c34',
    number: 34,
    title: 'Chargeback Recovery Rate by Dispute Reason',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Conditional Ratio Pivot & Chargebacks',
    datasetId: 'fintech',
    xp: 280,
    estimatedMinutes: 8,
    realWorldContext:
      'Disputes Operations measures merchant representment win rates across chargeback reason codes on resolved disputes (won or lost).',
    prompt:
      "Join chargebacks and transactions on tx_id for resolved disputes where cb.outcome IN ('won', 'lost'). Group by cb.reason_code and return reason_code, resolved_cases (COUNT(*)), disputed_volume (ROUND(SUM(cb.disputed_usd), 2)), and win_rate_pct (ROUND(100.0 * SUM(CASE WHEN cb.outcome = 'won' THEN 1 ELSE 0 END) / COUNT(*), 1)), ordered by win_rate_pct DESC, reason_code ASC.",
    expectedColumns: ['reason_code', 'resolved_cases', 'disputed_volume', 'win_rate_pct'],
    requiresOrder: true,
    starterSql:
      "SELECT cb.reason_code,\n       COUNT(*) AS resolved_cases,\n       ROUND(SUM(cb.disputed_usd), 2) AS disputed_volume,\n       ROUND(100.0 * SUM(CASE WHEN cb.outcome = 'won' THEN 1 ELSE 0 END) / COUNT(*), 1) AS win_rate_pct\nFROM chargebacks cb\nJOIN transactions t ON cb.tx_id = t.tx_id\n",
    solutionSql:
      "SELECT cb.reason_code,\n       COUNT(*) AS resolved_cases,\n       ROUND(SUM(cb.disputed_usd), 2) AS disputed_volume,\n       ROUND(100.0 * SUM(CASE WHEN cb.outcome = 'won' THEN 1 ELSE 0 END) / COUNT(*), 1) AS win_rate_pct\nFROM chargebacks cb\nJOIN transactions t ON cb.tx_id = t.tx_id\nWHERE cb.outcome IN ('won', 'lost')\nGROUP BY cb.reason_code\nORDER BY win_rate_pct DESC, cb.reason_code ASC;",
    tutorGuide: {
      conceptSummary:
        'Using CASE WHEN inside SUM divided by 100.0-scaled COUNT(*) computes exact win percentages in a single pass while excluding pending/NULL disputes.',
      whyItMatters:
        'Excluding unresolved disputes avoids artificially depressing representment recovery rates.',
      clauseBreakdown: [
        { clause: 'WHERE cb.outcome IN (...)', role: 'Evaluates only finalized disputes.', example: "WHERE cb.outcome IN ('won', 'lost')" },
        { clause: 'SUM(CASE WHEN ...)', role: 'Counts winning outcomes cleanly.', example: "100.0 * SUM(CASE WHEN cb.outcome = 'won' THEN 1 ELSE 0 END) / COUNT(*)" },
      ],
      commonPitfalls: [
        'Including pending or NULL outcomes in COUNT(*) artificially lowers win_rate_pct.',
      ],
    },
    hints: [
      "Filter WHERE cb.outcome IN ('won', 'lost') before grouping.",
      'Group by cb.reason_code and sort win_rate_pct DESC, cb.reason_code ASC.',
    ],
  },
  {
    id: 'c35',
    number: 35,
    title: 'Public Listener Playlist Directory',
    tier: 1,
    rank: 'easy',
    tierLabel: 'Foundations',
    topic: 'Filtered Relational Lookup',
    datasetId: 'media',
    xp: 80,
    estimatedMinutes: 4,
    realWorldContext:
      'StreamPulse Discovery indexes newest public playlists curated by paid HiFi Plus subscribers for community recommendations.',
    prompt:
      "Join playlists and listeners on listener_id where p.is_public = 1 AND l.plan = 'HiFi Plus'. Return playlist_id, playlist_name, username, and created_date, ordered by created_date DESC, playlist_id ASC LIMIT 25.",
    expectedColumns: ['playlist_id', 'playlist_name', 'username', 'created_date'],
    requiresOrder: true,
    starterSql:
      'SELECT p.playlist_id, p.playlist_name, l.username, p.created_date\nFROM playlists p\nJOIN listeners l ON p.listener_id = l.listener_id\n',
    solutionSql:
      "SELECT p.playlist_id, p.playlist_name, l.username, p.created_date\nFROM playlists p\nJOIN listeners l ON p.listener_id = l.listener_id\nWHERE p.is_public = 1 AND l.plan = 'HiFi Plus'\nORDER BY p.created_date DESC, p.playlist_id ASC\nLIMIT 25;",
    tutorGuide: {
      conceptSummary:
        'Joining dimension attributes from listeners onto curated playlists respects user privacy flags while filtering subscription tiers.',
      whyItMatters:
        'Exposing private playlists (is_public = 0) violates user privacy controls.',
      clauseBreakdown: [
        { clause: 'WHERE p.is_public = 1', role: 'Enforces public visibility.', example: "WHERE p.is_public = 1 AND l.plan = 'HiFi Plus'" },
        { clause: 'ORDER BY ... LIMIT 25', role: 'Surfaces freshest collections deterministically.', example: 'ORDER BY p.created_date DESC, p.playlist_id ASC LIMIT 25' },
      ],
      commonPitfalls: [
        'Forgetting p.is_public = 1 leaks private playlists into discovery.',
      ],
    },
    hints: [
      "Filter p.is_public = 1 AND l.plan = 'HiFi Plus'.",
      'Order by p.created_date DESC, p.playlist_id ASC with LIMIT 25.',
    ],
  },
  {
    id: 'c36',
    number: 36,
    title: 'Cumulative Creator Royalty Ledger',
    tier: 5,
    rank: 'expert',
    tierLabel: 'Window & Optimization',
    topic: 'Partitioned Running Royalty Totals',
    datasetId: 'media',
    xp: 310,
    estimatedMinutes: 9,
    realWorldContext:
      'Creator Finance exports a cumulative month-by-month royalty payout ledger per creator for year-to-date earnings dashboards.',
    prompt:
      'Join creator_payouts and creators on creator_id. Return creator_name, period_month, gross_royalty_usd, payout_status, and cumulative_royalty computed as ROUND(SUM(cp.gross_royalty_usd) OVER (PARTITION BY cp.creator_id ORDER BY cp.period_month ASC, cp.payout_id ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW), 2), ordered by cp.creator_id ASC, cp.period_month ASC, cp.payout_id ASC LIMIT 40.',
    expectedColumns: ['creator_name', 'period_month', 'gross_royalty_usd', 'payout_status', 'cumulative_royalty'],
    requiresOrder: true,
    starterSql:
      'SELECT c.creator_name,\n       cp.period_month,\n       cp.gross_royalty_usd,\n       cp.payout_status,\n       ROUND(SUM(cp.gross_royalty_usd) OVER (\n         PARTITION BY cp.creator_id\n         ORDER BY cp.period_month ASC, cp.payout_id ASC\n         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n       ), 2) AS cumulative_royalty\nFROM creator_payouts cp\nJOIN creators c ON cp.creator_id = c.creator_id\n',
    solutionSql:
      'SELECT c.creator_name,\n       cp.period_month,\n       cp.gross_royalty_usd,\n       cp.payout_status,\n       ROUND(SUM(cp.gross_royalty_usd) OVER (\n         PARTITION BY cp.creator_id\n         ORDER BY cp.period_month ASC, cp.payout_id ASC\n         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n       ), 2) AS cumulative_royalty\nFROM creator_payouts cp\nJOIN creators c ON cp.creator_id = c.creator_id\nORDER BY cp.creator_id ASC, cp.period_month ASC, cp.payout_id ASC\nLIMIT 40;',
    tutorGuide: {
      conceptSummary:
        'Partitioned running window sums track cumulative disbursements independently for every creator over settlement months.',
      whyItMatters:
        'Creator portals rely on accurate cumulative YTD statements alongside individual payout statuses.',
      clauseBreakdown: [
        { clause: 'PARTITION BY cp.creator_id', role: 'Resets running royalty totals per creator.', example: 'PARTITION BY cp.creator_id ORDER BY cp.period_month ASC' },
        { clause: 'ORDER BY ... LIMIT 40', role: 'Matches outer order to the partitioned window order.', example: 'ORDER BY cp.creator_id ASC, cp.period_month ASC, cp.payout_id ASC LIMIT 40' },
      ],
      commonPitfalls: [
        'Sorting outer rows only by period_month interleaves creators and makes verification fail.',
      ],
    },
    hints: [
      'Add ORDER BY cp.creator_id ASC, cp.period_month ASC, cp.payout_id ASC LIMIT 40.',
    ],
  },
];

export const CAREER_SCENARIO_PACKS: CareerScenarioPack[] = [
  {
    id: 'pack_revenue',
    title: 'E-Commerce Revenue & Growth Analyst',
    role: 'Revenue Analytics',
    datasetId: 'ecommerce',
    difficulty: 'Intermediate',
    summary: 'Audit gross margins, repeat buyer retention, referral attribution, verified product reviews, refund exposure, and MoM revenue trends.',
    challengeIds: ['c01', 'c05', 'c06', 'c11', 'c15', 'c18', 'c25', 'c26'],
  },
  {
    id: 'pack_clinical',
    title: 'Clinical Operations & Care Engineer',
    role: 'Healthcare Data Ops',
    datasetId: 'healthcare',
    difficulty: 'Intermediate',
    summary: 'Analyze clinic wait times, uninsured self-pay cohorts, diagnostic lab turnaround, payer claim yields, and exception feeds.',
    challengeIds: ['c03', 'c08', 'c09', 'c16', 'c27', 'c28'],
  },
  {
    id: 'pack_saas',
    title: 'B2B SaaS Retention & Product Lead',
    role: 'Product Growth',
    datasetId: 'saas',
    difficulty: 'Advanced',
    summary: 'Detect zero-usage churn risks, verify feature adoption with EXISTS, triage open escalations, rank past-due debt, and model cumulative MRR curves.',
    challengeIds: ['c04', 'c10', 'c14', 'c19', 'c29', 'c30'],
  },
  {
    id: 'pack_logistics',
    title: 'Supply Chain & SLA Investigator',
    role: 'Logistics Operations',
    datasetId: 'logistics',
    difficulty: 'Beginner',
    summary: 'Classify SLA breaches, audit customs holds, track active fleet lane coverage, and isolate heavyweight hub anomalies.',
    challengeIds: ['c07', 'c13', 'c31', 'c32'],
  },
  {
    id: 'pack_fintech',
    title: 'FinTech Risk & Ledger Engineer',
    role: 'Payments & Fraud Ops',
    datasetId: 'fintech',
    difficulty: 'Expert',
    summary: 'Reconcile settled account balances, audit frozen cards and chargeback recovery rates, triage fraud queues, and compute running ledgers.',
    challengeIds: ['c21', 'c23', 'c24', 'c33', 'c34'],
  },
  {
    id: 'pack_media',
    title: 'Streaming Growth & Content Analyst',
    role: 'Media Analytics',
    datasetId: 'media',
    difficulty: 'Intermediate',
    summary: 'Measure creator skip rates, public listener playlist adoption, and cumulative creator royalty payouts.',
    challengeIds: ['c22', 'c35', 'c36'],
  },
];
