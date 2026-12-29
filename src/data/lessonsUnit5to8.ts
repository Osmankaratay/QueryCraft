import type { LessonDefinition } from '../types';

export const LESSONS_UNIT_5_TO_8: LessonDefinition[] = [
  // ======================== UNIT 5: SUBQUERIES & MODULAR CTE PIPELINES ========================
  {
    id: 'l25',
    unitId: 'u06',
    constructTag: 'Scalar & IN Subqueries',
    number: 25,
    title: 'Subqueries: Scalar Benchmarks & IN Membership Lists',
    tier: 4,
    tierLabel: 'Subqueries & CTEs',
    durationMinutes: 10,
    summary:
      'Nest a query inside WHERE or SELECT to compute dynamic benchmarks like AVG(weight_kg) or filter against derived ID lists—while avoiding the deadly NOT IN (NULL) trap.',
    instructorBrief: {
      openingPitch:
        'SQL forbids `WHERE weight_kg > AVG(weight_kg)` because WHERE runs before aggregates exist. A scalar subquery computes that single aggregate first and hands the number cleanly back to WHERE.',
      mentalModel:
        'A subquery wrapped in parentheses runs like an inner helper function: scalar subqueries return 1x1 values; column subqueries return a 1-column list for `IN (...)`.',
      checklist: [
        'Verify a scalar subquery always returns at most 1 row and 1 column (otherwise SQL raises a runtime cardinality error).',
        'Never use `NOT IN (SELECT nullable_col ...)` without filtering `IS NOT NULL` or switching to `NOT EXISTS`.',
        'Test the inner subquery independently first before embedding it.',
      ],
    },
    walkthroughDatasetId: 'logistics',
    stepByStepWalkthrough: [
      {
        stepNumber: 1,
        title: 'Run the inner scalar benchmark on its own',
        instructorVoice: 'Compute the network-wide average freight weight first so we know our exact threshold.',
        sqlSoFar: 'SELECT ROUND(AVG(weight_kg), 2) AS avg_weight_kg\nFROM shipments;',
        whyThisOrder: 'Testing the inner query confirms it returns exactly 1 row x 1 column.',
      },
      {
        stepNumber: 2,
        title: 'Embed the scalar subquery inside WHERE',
        instructorVoice: 'Compare each shipment row against that computed scalar average.',
        sqlSoFar:
          'SELECT shipment_id, carrier_id, weight_kg, shipped_date\nFROM shipments\nWHERE weight_kg > (SELECT AVG(weight_kg) FROM shipments)\nORDER BY weight_kg DESC, shipment_id ASC;',
        whyThisOrder: 'The inner scalar query resolves first, allowing WHERE to filter row by row.',
      },
      {
        stepNumber: 3,
        title: 'Add an IN (SELECT ...) filter on hub capacity',
        instructorVoice: 'Combine with a list subquery targeting high-capacity fulfillment hubs (>= 5000 units).',
        sqlSoFar:
          'SELECT shipment_id, warehouse_id, weight_kg, sla_hours\nFROM shipments\nWHERE warehouse_id IN (SELECT warehouse_id FROM warehouses WHERE capacity_units >= 5000)\n  AND weight_kg > (SELECT AVG(weight_kg) FROM shipments)\nORDER BY weight_kg DESC;',
        whyThisOrder: 'IN safely accepts a multi-row, single-column list of non-NULL IDs.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'Scalar subquery `(SELECT AVG(weight_kg) FROM shipments)`',
        mechanism: 'Evaluates once to a single constant numeric scalar before filtering rows',
        output: 'Row-level comparison `weight_kg > 475.85` works inside WHERE',
      },
      {
        input: 'List subquery `IN (SELECT warehouse_id FROM warehouses WHERE ...)`',
        mechanism: 'Evaluates to a set of qualifying warehouse IDs',
        output: 'Shipments originating strictly from matching hubs',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Scalar Subqueries in SELECT vs WHERE & The NOT IN Trap',
        explanation:
          'You can also place a scalar subquery directly inside SELECT to display global percentages alongside each row. However, watch out for `NOT IN`: if the inner query emits even ONE NULL value, `col NOT IN (1, 2, NULL)` evaluates to UNKNOWN for every row and returns an empty result!',
        badSql:
          'SELECT merchant_id, merchant_name\nFROM merchants\nWHERE merchant_id NOT IN (SELECT merchant_id FROM transactions);',
        goodSql:
          'SELECT merchant_id, merchant_name\nFROM merchants\nWHERE merchant_id NOT IN (\n  SELECT merchant_id FROM transactions WHERE merchant_id IS NOT NULL\n);',
        comparisonNote: 'Transactions has NULL merchant_id on direct deposits—filtering IS NOT NULL rescues the query.',
      },
    ],
    syntaxReference: [
      {
        syntax: 'WHERE col > (SELECT AVG(col) FROM tbl)',
        purpose: 'Compares each row against an ungrouped scalar benchmark',
        dialectNote: 'Inner query must return <= 1 row and 1 column',
      },
      {
        syntax: 'WHERE key IN (SELECT key FROM dim WHERE ...)',
        purpose: 'Filters rows matching a dynamic list of keys',
        dialectNote: 'Exclude NULLs explicitly if using NOT IN',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Writing a scalar subquery that unexpectedly returns 2+ rows',
        whyItFails: 'SQL raises an error ("subquery returned more than 1 row") because > expects one scalar.',
        fix: 'Use an aggregate (AVG/MAX/MIN) or LIMIT 1, or switch to IN / EXISTS.',
      },
      {
        mistake: 'Using NOT IN on a nullable subquery column',
        whyItFails: 'Any single NULL turns the entire NOT IN comparison into UNKNOWN (0 rows returned).',
        fix: 'Add `WHERE col IS NOT NULL` inside the subquery or use `NOT EXISTS`.',
      },
    ],
    keyTakeaways: [
      'Scalar subqueries return a single 1x1 value for WHERE comparisons or SELECT ratios.',
      'List subqueries with IN work cleanly for multi-row single-column sets.',
      'Always filter NULLs out of NOT IN subqueries—or prefer NOT EXISTS.',
    ],
    examples: [
      {
        title: 'Shipments Exceeding Average Freight Weight',
        explanation: 'Uses a scalar AVG() subquery inside WHERE to spot heavyweight manifests.',
        datasetId: 'logistics',
        sql: 'SELECT shipment_id, weight_kg, sla_hours, shipped_date\nFROM shipments\nWHERE weight_kg > (SELECT AVG(weight_kg) FROM shipments)\nORDER BY weight_kg DESC;',
      },
      {
        title: 'Scalar Share-of-Revenue Column in SELECT',
        explanation: 'Divides each completed order by a global completed revenue scalar subquery.',
        datasetId: 'ecommerce',
        sql: "SELECT order_id, customer_id, total_amount,\n       ROUND(100.0 * total_amount / (SELECT SUM(total_amount) FROM orders WHERE status = 'completed'), 2) AS pct_of_revenue\nFROM orders\nWHERE status = 'completed'\nORDER BY total_amount DESC\nLIMIT 6;",
      },
      {
        title: 'Orders Linked to Enterprise Buyers via IN Subquery',
        explanation: 'Filters orders dynamically without duplicating buyer rows.',
        datasetId: 'ecommerce',
        sql: "SELECT order_id, customer_id, order_date, total_amount\nFROM orders\nWHERE customer_id IN (SELECT customer_id FROM customers WHERE segment = 'Enterprise')\n  AND status = 'completed'\nORDER BY total_amount DESC;",
      },
      {
        title: 'Above-Average Consult Fee Physicians',
        explanation: 'Compares doctor fees against clinic average using scalar benchmark.',
        datasetId: 'healthcare',
        sql: 'SELECT doctor_name, specialty, clinic_campus, consult_fee\nFROM doctors\nWHERE consult_fee > (SELECT AVG(consult_fee) FROM doctors)\nORDER BY consult_fee DESC;',
      },
    ],
    knowledgeCheck: [
      {
        question: 'Why did `WHERE merchant_id NOT IN (SELECT merchant_id FROM transactions)` return 0 rows?',
        options: [
          'Transactions must be joined first',
          'At least one transaction has merchant_id = NULL, making NOT IN evaluate to UNKNOWN',
          'SQLite does not support NOT IN',
        ],
        correctIndex: 1,
        explanation: 'Three-valued logic treats `x != NULL` inside NOT IN as UNKNOWN, filtering out every row.',
      },
    ],
    relatedChallengeIds: ['c13'],
  },

  {
    id: 'l26',
    unitId: 'u06',
    constructTag: 'Correlated Subqueries',
    number: 26,
    title: 'Correlated Subqueries: Per-Group Dynamic Thresholds',
    tier: 4,
    tierLabel: 'Subqueries & CTEs',
    durationMinutes: 10,
    summary:
      'Reference outer query columns inside an inner subquery to compute group-relative comparisons (such as products priced above their own category average or latest order per customer).',
    instructorBrief: {
      openingPitch:
        'A plain scalar subquery computes ONE global average for the whole company. A correlated subquery compares each product against the average of ITS OWN category—changing dynamically for every outer row!',
      mentalModel:
        'An outer row passes its category (e.g., `p.category = "Audio"`) as a parameter into the inner query: `WHERE p2.category = p.category`.',
      checklist: [
        'Always assign distinct aliases to the outer table and inner table (e.g., `p` vs `p2`).',
        'Verify the correlation predicate (`WHERE p2.category = p.category`) links inner to outer.',
        'Consider CTE + JOIN or window functions when dataset sizes grow large to avoid repeated nested scans.',
      ],
    },
    walkthroughDatasetId: 'ecommerce',
    stepByStepWalkthrough: [
      {
        stepNumber: 1,
        title: 'Observe the outer row candidate columns',
        instructorVoice: 'Start by selecting SKU name, category, and price from products aliased as `p`.',
        sqlSoFar:
          'SELECT p.product_id, p.product_name, p.category, p.unit_price\nFROM products p\nORDER BY p.category ASC, p.unit_price DESC;',
        whyThisOrder: 'Alias `p` anchors the outer row whose `p.category` will parameterize the subquery.',
      },
      {
        stepNumber: 2,
        title: 'Add a correlated AVG subquery in SELECT to inspect benchmarks',
        instructorVoice: 'Look at how `WHERE p2.category = p.category` calculates a custom average per category.',
        sqlSoFar:
          'SELECT p.product_name, p.category, p.unit_price,\n       ROUND((SELECT AVG(p2.unit_price) FROM products p2 WHERE p2.category = p.category), 2) AS cat_avg\nFROM products p\nORDER BY p.category ASC, p.unit_price DESC;',
        whyThisOrder: 'Inspecting the category average right beside each price makes the correlation transparent.',
      },
      {
        stepNumber: 3,
        title: 'Filter rows strictly above their own category average',
        instructorVoice: 'Move the correlated subquery into WHERE (or keep both) to isolate premium SKUs in each category.',
        sqlSoFar:
          'SELECT p.product_name, p.category, p.unit_price\nFROM products p\nWHERE p.unit_price >= (\n  SELECT AVG(p2.unit_price)\n  FROM products p2\n  WHERE p2.category = p.category\n)\nORDER BY p.category ASC, p.unit_price DESC;',
        whyThisOrder: 'Each row is tested fairly against peers in its own department rather than a skewed global average.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'Outer row `(Monitor, Electronics, $540)` + correlated subquery `WHERE p2.category = p.category`',
        mechanism: 'Subquery evaluates Electronics average ($380) using outer `p.category`',
        output: 'TRUE ($540 >= $380) while cheaper Electronics items return FALSE',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Correlated Subquery vs Window Function / CTE',
        explanation:
          'Correlated subqueries are expressive for filtering or fetching latest per-entity dates, but can perform O(N²) nested loops if unindexed. Often a `GROUP BY` CTE or `AVG() OVER (PARTITION BY category)` reads the table only once.',
        goodSql:
          'SELECT p.product_name, p.category, p.unit_price\nFROM products p\nWHERE p.unit_price = (\n  SELECT MAX(p2.unit_price) FROM products p2 WHERE p2.category = p.category\n);',
        comparisonNote: 'Cleanly retrieves the single most expensive SKU in every category (including ties).',
      },
    ],
    syntaxReference: [
      {
        syntax: 'WHERE outer.val > (SELECT AVG(inner.val) FROM tbl inner WHERE inner.grp = outer.grp)',
        purpose: 'Filters rows relative to their own group benchmark',
        dialectNote: 'Supported in all 5 SQL dialects',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Using identical table aliases inside and outside the subquery',
        whyItFails: 'Without distinct aliases (`p` and `p2`), `WHERE category = category` compares the inner column to itself (always true!).',
        fix: 'Always give outer and inner copies explicit distinct aliases like `p` and `p2`.',
      },
    ],
    keyTakeaways: [
      'Correlated subqueries reference at least one column from the outer query.',
      'Always use distinct aliases (`outer_t` vs `inner_t`) so correlation keys never resolve ambiguously.',
      'Ideal for "above own group average" or "latest record per customer" problems.',
    ],
    examples: [
      {
        title: 'Products Priced At or Above Their Own Category Average',
        explanation: 'Correlates `p2.category = p.category` dynamically per department.',
        datasetId: 'ecommerce',
        sql: 'SELECT p.product_name, p.category, p.unit_price\nFROM products p\nWHERE p.unit_price >= (\n  SELECT AVG(p2.unit_price) FROM products p2 WHERE p2.category = p.category\n)\nORDER BY p.category ASC, p.unit_price DESC;',
      },
      {
        title: 'Most Recent Completed Order per Customer',
        explanation: 'Finds each customer’s latest completed order using `MAX(order_date)` correlation.',
        datasetId: 'ecommerce',
        sql: "SELECT o.customer_id, o.order_id, o.order_date, o.total_amount\nFROM orders o\nWHERE o.status = 'completed'\n  AND o.order_date = (\n    SELECT MAX(o2.order_date)\n    FROM orders o2\n    WHERE o2.customer_id = o.customer_id AND o2.status = 'completed'\n  )\nORDER BY o.customer_id ASC;",
      },
      {
        title: 'Heaviest Shipment per Warehouse Hub',
        explanation: 'Identifies the peak cargo weight manifest for each fulfillment center.',
        datasetId: 'logistics',
        sql: 'SELECT s.warehouse_id, s.shipment_id, s.weight_kg, s.shipped_date\nFROM shipments s\nWHERE s.weight_kg = (\n  SELECT MAX(s2.weight_kg) FROM shipments s2 WHERE s2.warehouse_id = s.warehouse_id\n)\nORDER BY s.warehouse_id ASC;',
      },
      {
        title: 'Track Playback Duration Above Creator Average',
        explanation: 'Compares each stream against the average played seconds across all streams for that track.',
        datasetId: 'media',
        sql: 'SELECT s.stream_id, s.track_id, s.played_sec\nFROM streams s\nWHERE s.played_sec > (\n  SELECT AVG(s2.played_sec) FROM streams s2 WHERE s2.track_id = s.track_id\n)\nORDER BY s.track_id ASC, s.played_sec DESC;',
      },
    ],
    knowledgeCheck: [
      {
        question: 'What happens if you forget aliases and write `WHERE category = category` inside a correlated subquery?',
        options: [
          'It matches the outer row automatically',
          'Both sides bind to the inner table column, evaluating TRUE for all non-NULL rows',
          'It sorts by category',
        ],
        correctIndex: 1,
        explanation: 'Inner scope shadows outer columns unless qualified with distinct table aliases (`p2.category = p.category`).',
      },
    ],
    relatedChallengeIds: ['c13'],
  },

  {
    id: 'l27',
    unitId: 'u06',
    constructTag: 'EXISTS & NOT EXISTS Semi-Joins',
    number: 27,
    title: 'Semi-Joins & Anti-Joins with EXISTS / NOT EXISTS',
    tier: 4,
    tierLabel: 'Subqueries & CTEs',
    durationMinutes: 10,
    summary:
      'Use EXISTS for fast short-circuiting semi-joins that never cause row multiplication, and NOT EXISTS as the NULL-safe replacement for NOT IN.',
    instructorBrief: {
      openingPitch:
        'Suppose you join `organizations` to `usage_events` just to check if an org ever ran a pipeline. Suddenly Vanguard Pay appears twice in your result! EXISTS solves both fan-out duplication AND `NOT IN (NULL)` bugs in one idiomatic pattern.',
      mentalModel:
        'EXISTS asks a pure Yes/No boolean question per parent row: "Does at least one matching child row exist?" As soon as it sees row #1, it stops scanning and returns TRUE.',
      checklist: [
        'Always write `SELECT 1` inside EXISTS—specific column selection inside EXISTS is ignored.',
        'Include the correlation condition (`WHERE child.fk = parent.pk`) inside the EXISTS subquery.',
        'Choose `NOT EXISTS` over `NOT IN` every time nullable columns might exist.',
      ],
    },
    walkthroughDatasetId: 'saas',
    stepByStepWalkthrough: [
      {
        stepNumber: 1,
        title: 'Observe the fan-out problem when joining 1-to-many events',
        instructorVoice: 'If we INNER JOIN organizations to usage_events directly, active users duplicate parent orgs.',
        sqlSoFar:
          "SELECT o.org_id, o.org_name, u.event_name\nFROM organizations o\nJOIN usage_events u ON u.org_id = o.org_id\nWHERE u.event_name = 'deploy_pipeline';",
        whyThisOrder: 'Notice Vanguard Pay appears twice because it fired 2 deploy events.',
      },
      {
        stepNumber: 2,
        title: 'Switch to an EXISTS semi-join for zero duplication',
        instructorVoice: 'Move the usage_events check into `AND EXISTS (SELECT 1 ...)` so each organization appears at most once.',
        sqlSoFar:
          "SELECT o.org_id, o.org_name, s.plan_tier\nFROM organizations o\nJOIN subscriptions s ON o.org_id = s.org_id\nWHERE s.churned_at IS NULL\n  AND EXISTS (\n    SELECT 1 FROM usage_events u\n    WHERE u.org_id = o.org_id AND u.event_name = 'deploy_pipeline'\n  )\nORDER BY o.org_id ASC;",
        whyThisOrder: 'EXISTS preserves 1-row-per-organization grain without needing DISTINCT.',
      },
      {
        stepNumber: 3,
        title: 'Flip to NOT EXISTS for NULL-safe exclusion',
        instructorVoice: 'Want active orgs that have NEVER run `deploy_pipeline`? Simply write `NOT EXISTS`.',
        sqlSoFar:
          "SELECT o.org_id, o.org_name, s.plan_tier\nFROM organizations o\nJOIN subscriptions s ON o.org_id = s.org_id\nWHERE s.churned_at IS NULL\n  AND NOT EXISTS (\n    SELECT 1 FROM usage_events u\n    WHERE u.org_id = o.org_id AND u.event_name = 'deploy_pipeline'\n  )\nORDER BY o.org_id ASC;",
        whyThisOrder: 'NOT EXISTS handles NULLs safely and short-circuits on the first counter-example.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'Outer org row + correlated `EXISTS (SELECT 1 FROM usage_events u WHERE u.org_id = o.org_id)`',
        mechanism: 'Engine stops scanning `usage_events` at the very first matching row for that org',
        output: 'Clean boolean TRUE/FALSE keeping exact parent grain (no fan-out!)',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Why Semi-Joins Beat INNER JOIN + DISTINCT',
        explanation:
          'Writing `SELECT DISTINCT o.org_id` after an INNER JOIN forces the database to join ALL 500 child events and then run an expensive sort/hash deduplication pass. `EXISTS` stops at row 1 for every org—far faster and conceptually cleaner.',
        badSql:
          "SELECT DISTINCT o.org_id, o.org_name\nFROM organizations o\nJOIN usage_events u ON o.org_id = u.org_id\nWHERE u.event_name = 'deploy_pipeline';",
        goodSql:
          "SELECT o.org_id, o.org_name\nFROM organizations o\nWHERE EXISTS (\n  SELECT 1 FROM usage_events u\n  WHERE u.org_id = o.org_id AND u.event_name = 'deploy_pipeline'\n);",
        comparisonNote: 'Both produce identical orgs, but EXISTS skips multiplying and deduplicating parent rows.',
      },
    ],
    syntaxReference: [
      {
        syntax: 'WHERE EXISTS (SELECT 1 FROM child c WHERE c.fk = p.id)',
        purpose: 'Semi-join: tests presence without duplicating parent rows',
        dialectNote: 'SELECT 1 or SELECT * behave identically inside EXISTS',
      },
      {
        syntax: 'WHERE NOT EXISTS (SELECT 1 FROM child c WHERE c.fk = p.id)',
        purpose: 'Anti-join: NULL-safe exclusion test',
        dialectNote: 'Safe across NULLs in all SQL dialects',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Forgetting the correlation predicate inside EXISTS',
        whyItFails: 'Without `WHERE u.org_id = o.org_id`, if ANY row in usage_events exists globally, EXISTS returns TRUE for EVERY org!',
        fix: 'Always link child foreign key to parent primary key inside EXISTS.',
      },
    ],
    keyTakeaways: [
      'EXISTS evaluates to TRUE as soon as 1 matching child row is found (short-circuiting).',
      'EXISTS preserves parent row grain—preventing accidental 1-to-many multiplication.',
      'NOT EXISTS is always immune to NULL poisoning unlike NOT IN.',
    ],
    examples: [
      {
        title: 'Active Subscribers Running Deploy Pipelines (EXISTS)',
        explanation: 'Checks pipeline adoption without duplicating multi-event organizations.',
        datasetId: 'saas',
        sql: "SELECT o.org_id, o.org_name, s.plan_tier\nFROM organizations o\nJOIN subscriptions s ON o.org_id = s.org_id\nWHERE s.churned_at IS NULL\n  AND EXISTS (\n    SELECT 1 FROM usage_events u\n    WHERE u.org_id = o.org_id AND u.event_name = 'deploy_pipeline'\n  )\nORDER BY o.org_id ASC;",
      },
      {
        title: 'Merchants With Zero Transactions (NULL-Safe NOT EXISTS)',
        explanation: 'Cleanly isolates merchants absent from transactions despite NULL merchant_ids.',
        datasetId: 'fintech',
        sql: 'SELECT m.merchant_id, m.merchant_name, m.mcc_category\nFROM merchants m\nWHERE EXISTS (\n  SELECT 1 FROM transactions t WHERE t.merchant_id = m.merchant_id AND t.status = \'declined\'\n)\nORDER BY m.merchant_id ASC;',
      },
      {
        title: 'Doctors With At Least One No-Show Appointment',
        explanation: 'Semi-join identifying physicians affected by patient no-shows.',
        datasetId: 'healthcare',
        sql: "SELECT d.doctor_id, d.doctor_name, d.specialty\nFROM doctors d\nWHERE EXISTS (\n  SELECT 1 FROM appointments a\n  WHERE a.doctor_id = d.doctor_id AND a.status = 'no_show'\n)\nORDER BY d.doctor_id ASC;",
      },
      {
        title: 'Customers Never Placing a Cancelled Order',
        explanation: 'Anti-join confirming spotless buyer history.',
        datasetId: 'ecommerce',
        sql: "SELECT c.customer_id, c.full_name, c.segment\nFROM customers c\nWHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id)\n  AND NOT EXISTS (SELECT 1 FROM orders o2 WHERE o2.customer_id = c.customer_id AND o2.status = 'cancelled')\nORDER BY c.customer_id ASC;",
      },
    ],
    knowledgeCheck: [
      {
        question: 'Does `SELECT *` vs `SELECT 1` inside `EXISTS (...)` change query correctness?',
        options: [
          'SELECT * fails if columns are duplicated',
          'No—EXISTS only checks whether at least one row matches and ignores projected values',
          'SELECT 1 returns only 1 column globally',
        ],
        correctIndex: 1,
        explanation: 'SQL engines ignore the projection list inside EXISTS and test only for row presence.',
      },
    ],
    relatedChallengeIds: ['c14'],
  },

  {
    id: 'l28',
    unitId: 'u07',
    constructTag: 'WITH CTEs & Multi-Stage Pipelines',
    number: 28,
    title: 'Common Table Expressions (WITH): Modular Pipelines',
    tier: 4,
    tierLabel: 'Subqueries & CTEs',
    durationMinutes: 11,
    summary:
      'Replace nested unreadable subqueries with clean, linear top-to-bottom CTE stages—filtering early, pre-aggregating safely before joins, and reusing summary sets multiple times.',
    instructorBrief: {
      openingPitch:
        'Senior analytics engineers rarely write 3-level nested subqueries (`FROM (SELECT ... FROM (SELECT ...))`). Instead, they write linear `WITH step1 AS (...), step2 AS (...)` pipelines that read like documented paragraphs.',
      mentalModel:
        'Think of each CTE as a temporary labeled whiteboard created for one query: Stage 1 cleans raw rows, Stage 2 aggregates to customer grain, and the final SELECT joins and compares.',
      checklist: [
        'Separate multiple CTEs with a comma `,` — never repeat the `WITH` keyword.',
        'Pre-aggregate 1-to-many child tables inside a CTE BEFORE joining them together to prevent fan-out multiplication.',
        'End every CTE block with a single outer SELECT statement.',
      ],
    },
    walkthroughDatasetId: 'ecommerce',
    stepByStepWalkthrough: [
      {
        stepNumber: 1,
        title: 'Define Stage 1 CTE aggregating customer lifetime spend',
        instructorVoice: 'Compute completed spend per customer_id once inside `customer_spend`.',
        sqlSoFar:
          "WITH customer_spend AS (\n  SELECT customer_id,\n         COUNT(*) AS completed_orders,\n         ROUND(SUM(total_amount), 2) AS total_spend\n  FROM orders\n  WHERE status = 'completed'\n  GROUP BY customer_id\n)\nSELECT * FROM customer_spend ORDER BY total_spend DESC;",
        whyThisOrder: 'Verifying Stage 1 output first guarantees accurate grain (one row per customer).',
      },
      {
        stepNumber: 2,
        title: 'Join Stage 1 back to dimensions and reuse it in WHERE',
        instructorVoice: 'Notice we reference `customer_spend` twice: once as the main table joined to `customers`, and once inside `(SELECT AVG(total_spend) FROM customer_spend)`.',
        sqlSoFar:
          "WITH customer_spend AS (\n  SELECT customer_id,\n         COUNT(*) AS completed_orders,\n         ROUND(SUM(total_amount), 2) AS total_spend\n  FROM orders\n  WHERE status = 'completed'\n  GROUP BY customer_id\n)\nSELECT c.full_name, c.segment, cs.completed_orders, cs.total_spend\nFROM customer_spend cs\nJOIN customers c ON cs.customer_id = c.customer_id\nWHERE cs.total_spend > (SELECT AVG(total_spend) FROM customer_spend)\nORDER BY cs.total_spend DESC;",
        whyThisOrder: 'CTEs eliminate copying and pasting identical subqueries in both FROM and WHERE.',
      },
      {
        stepNumber: 3,
        title: 'Chain two independent CTEs cleanly with a comma',
        instructorVoice: 'Enrich high-risk fraud alerts by filtering first in `high_risk`, then joining accounts and nullable merchants.',
        sqlSoFar:
          "WITH customer_spend AS (\n  SELECT customer_id, ROUND(SUM(total_amount), 2) AS total_spend\n  FROM orders WHERE status = 'completed' GROUP BY customer_id\n),\navg_benchmark AS (\n  SELECT ROUND(AVG(total_spend), 2) AS avg_ltv FROM customer_spend\n)\nSELECT c.full_name, c.segment, cs.total_spend, ab.avg_ltv\nFROM customer_spend cs\nCROSS JOIN avg_benchmark ab\nJOIN customers c ON cs.customer_id = c.customer_id\nWHERE cs.total_spend > ab.avg_ltv\nORDER BY cs.total_spend DESC;",
        whyThisOrder: 'Chaining CTEs lets later stages read earlier CTEs while keeping every formula modular.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'Stage 1 CTE `customer_spend` + Stage 2 CTE `avg_benchmark`',
        mechanism: 'Linear comma-separated CTEs read sequentially from top to bottom',
        output: 'Readable executive table comparing every customer against exact cohort benchmark',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Pre-Aggregating Fan-Out Branches Inside Independent CTEs',
        explanation:
          'Never join two unrelated 1-to-many child tables (such as `subscriptions` and `usage_events`) directly together—you create a Cartesian product per org! Instead, summarize `usage_events` per org in CTE 1, summarize `users` per org in CTE 2, and `LEFT JOIN` both 1-row-per-org CTEs onto `organizations`.',
        goodSql:
          "WITH seat_counts AS (\n  SELECT org_id, COUNT(*) AS active_seats FROM users WHERE is_active = 1 GROUP BY org_id\n),\nevent_counts AS (\n  SELECT org_id, COUNT(*) AS event_cnt FROM usage_events GROUP BY org_id\n)\nSELECT o.org_name, COALESCE(sc.active_seats, 0) AS active_seats, COALESCE(ec.event_cnt, 0) AS events\nFROM organizations o\nLEFT JOIN seat_counts sc ON sc.org_id = o.org_id\nLEFT JOIN event_counts ec ON ec.org_id = o.org_id\nORDER BY events DESC, o.org_name ASC;",
        comparisonNote: 'Zero row multiplication because every branch reduces to 1 row per `org_id` before joining.',
      },
    ],
    syntaxReference: [
      {
        syntax: 'WITH cte_a AS (...), cte_b AS (SELECT ... FROM cte_a) SELECT ... FROM cte_b;',
        purpose: 'Defines chained named temporary result sets scoped to one statement',
        dialectNote: 'Supported in PostgreSQL, MySQL 8+, SQL Server, Oracle, SQLite',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Repeating the WITH keyword before the second CTE (`WITH a AS (...), WITH b AS (...)`)',
        whyItFails: 'Causes an immediate syntax error in every SQL engine.',
        fix: 'Write `WITH` once at the top, followed by comma-separated `name AS (...)` blocks.',
      },
    ],
    keyTakeaways: [
      'CTEs turn nested inside-out SQL into linear, self-documenting top-to-bottom stages.',
      'Pre-aggregate 1-to-many branches in separate CTEs before joining them to prevent fan-out.',
      'Multiple CTEs share one leading `WITH` separated by commas.',
    ],
    examples: [
      {
        title: 'Customers Above Cohort Average Spend via CTE',
        explanation: 'Reuses `customer_spend` CTE in both JOIN and scalar AVG filter.',
        datasetId: 'ecommerce',
        sql: "WITH customer_spend AS (\n  SELECT customer_id, ROUND(SUM(total_amount), 2) AS total_spend\n  FROM orders WHERE status = 'completed' GROUP BY customer_id\n)\nSELECT c.full_name, c.segment, cs.total_spend\nFROM customer_spend cs\nJOIN customers c ON cs.customer_id = c.customer_id\nWHERE cs.total_spend > (SELECT AVG(total_spend) FROM customer_spend)\nORDER BY cs.total_spend DESC;",
      },
      {
        title: 'Fan-Out-Free SaaS Tenant Summary (Multi-CTE Join)',
        explanation: 'Aggregates `users` and `usage_events` separately per org_id before joining.',
        datasetId: 'saas',
        sql: "WITH seat_counts AS (\n  SELECT org_id, COUNT(*) AS active_seats FROM users WHERE is_active = 1 GROUP BY org_id\n),\nevent_counts AS (\n  SELECT org_id, COUNT(*) AS total_events FROM usage_events GROUP BY org_id\n)\nSELECT o.org_name, o.industry, COALESCE(sc.active_seats, 0) AS active_seats, COALESCE(ec.total_events, 0) AS total_events\nFROM organizations o\nLEFT JOIN seat_counts sc ON sc.org_id = o.org_id\nLEFT JOIN event_counts ec ON ec.org_id = o.org_id\nORDER BY total_events DESC, o.org_name ASC;",
      },
      {
        title: 'High-Risk Fraud Alert Queue With Early CTE Filter',
        explanation: 'Narrows `fraud_alerts` to risk_score >= 80 first, then enriches account and merchant names.',
        datasetId: 'fintech',
        sql: "WITH high_risk AS (\n  SELECT alert_id, tx_id, risk_score, resolution\n  FROM fraud_alerts\n  WHERE risk_score >= 80\n)\nSELECT hr.alert_id, a.holder_name, COALESCE(m.merchant_name, 'Direct Transfer') AS merchant_name,\n       ABS(t.amount_usd) AS abs_amount, hr.risk_score, hr.resolution\nFROM high_risk hr\nJOIN transactions t ON hr.tx_id = t.tx_id\nJOIN accounts a ON t.account_id = a.account_id\nLEFT JOIN merchants m ON t.merchant_id = m.merchant_id\nORDER BY hr.risk_score DESC;",
      },
      {
        title: 'Carrier SLA Breaches & Average Delay via CTE',
        explanation: 'Computes completed delivery metrics in Stage 1 and ranks carriers in Stage 2.',
        datasetId: 'logistics',
        sql: 'WITH completed_shipments AS (\n  SELECT carrier_id, weight_kg, (actual_hours - sla_hours) AS delay_hrs\n  FROM shipments WHERE actual_hours IS NOT NULL\n)\nSELECT c.carrier_name, COUNT(*) AS delivered_cnt,\n       SUM(CASE WHEN cs.delay_hrs > 0 THEN 1 ELSE 0 END) AS late_cnt,\n       ROUND(AVG(cs.delay_hrs), 1) AS avg_variance_hrs\nFROM completed_shipments cs\nJOIN carriers c ON cs.carrier_id = c.carrier_id\nGROUP BY c.carrier_id, c.carrier_name\nORDER BY late_cnt DESC, avg_variance_hrs DESC;',
      },
    ],
    knowledgeCheck: [
      {
        question: 'How do you define a second CTE `stage_2` after `WITH stage_1 AS (...)`?',
        options: [
          'Write `, WITH stage_2 AS (...)`',
          'Write `, stage_2 AS (...)` without repeating WITH',
          'Nest stage_2 inside SELECT',
        ],
        correctIndex: 1,
        explanation: 'Only the very first CTE uses `WITH`; subsequent CTEs follow after a comma.',
      },
    ],
    relatedChallengeIds: ['c15', 'c23'],
  },

  // ======================== UNIT 6: ANALYTICAL WINDOW FUNCTIONS ========================
  {
    id: 'l29',
    unitId: 'u08',
    constructTag: 'OVER() & PARTITION BY Aggregates',
    number: 30,
    title: 'Window Functions: Non-Collapsing OVER(PARTITION BY)',
    tier: 5,
    tierLabel: 'Window & Optimization',
    durationMinutes: 10,
    summary:
      'Compute group totals, averages, and percentages alongside every detail row without collapsing grain via GROUP BY.',
    instructorBrief: {
      openingPitch:
        'GROUP BY destroys individual row detail—100 transactions shrink to 5 account rows. Adding `OVER (PARTITION BY ...)` lets you show the individual transaction AND the account’s total side-by-side on the exact same row!',
      mentalModel:
        'Imagine placing a magnifying glass over every row: `SUM(amount) OVER (PARTITION BY account_id)` peers across all sibling rows sharing that `account_id` while leaving every row intact.',
      checklist: [
        'An empty `OVER ()` spans the entire post-WHERE result set.',
        '`OVER (PARTITION BY col)` computes independent subtotals per distinct group key.',
        'Never try to filter a window function inside WHERE—wrap it in a CTE first.',
      ],
    },
    walkthroughDatasetId: 'ecommerce',
    stepByStepWalkthrough: [
      {
        stepNumber: 1,
        title: 'Compare detail rows with an unpartitioned OVER () window',
        instructorVoice: 'Start with `products`: compute the global catalog price alongside each individual SKU.',
        sqlSoFar:
          'SELECT product_name, category, unit_price,\n       ROUND(AVG(unit_price) OVER (), 2) AS catalog_avg_price\nFROM products\nORDER BY unit_price DESC;',
        whyThisOrder: 'Empty `OVER ()` proves rows stay uncollapsed while aggregates appear on every line.',
      },
      {
        stepNumber: 2,
        title: 'Add PARTITION BY category for department-level windows',
        instructorVoice: 'Now add `PARTITION BY category` so each product compares fairly against its own department average.',
        sqlSoFar:
          'SELECT product_name, category, unit_price,\n       ROUND(AVG(unit_price) OVER (PARTITION BY category), 2) AS category_avg,\n       ROUND(unit_price - AVG(unit_price) OVER (PARTITION BY category), 2) AS diff_from_cat_avg\nFROM products\nORDER BY category ASC, unit_price DESC;',
        whyThisOrder: 'Partitioning acts like a non-destructive GROUP BY attached to every row.',
      },
      {
        stepNumber: 3,
        title: 'Compute share of partition total (`% of group`)',
        instructorVoice: 'Compute each product’s share of total department pricing cleanly with `100.0 * val / SUM(val) OVER (PARTITION BY ...)`.',
        sqlSoFar:
          'SELECT product_name, category, unit_price,\n       ROUND(SUM(unit_price) OVER (PARTITION BY category), 2) AS category_price_pool,\n       ROUND(100.0 * unit_price / SUM(unit_price) OVER (PARTITION BY category), 1) AS share_pct\nFROM products\nORDER BY category ASC, share_pct DESC;',
        whyThisOrder: 'Zero self-joins or subqueries needed for share-of-category calculations.',
      },
    ],
    whatMakesWhat: [
      {
        input: '8 SKU rows + `AVG(unit_price) OVER (PARTITION BY category)`',
        mechanism: 'Window step evaluates after GROUP BY/HAVING and before SELECT/ORDER BY',
        output: 'All 8 SKU rows preserved, each stamped with its exact department average',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Why Window Functions Evaluate After WHERE & GROUP BY',
        explanation:
          'Because windows run at step 5 (AFTER WHERE and GROUP BY), they see only rows that survived filtering. Even better, you can combine GROUP BY AND OVER() in one query: GROUP BY builds product revenue, and `SUM(SUM(...)) OVER (PARTITION BY category)` computes category share!',
        goodSql:
          "SELECT p.category, p.product_name, ROUND(SUM(oi.quantity * oi.unit_price), 2) AS sku_rev,\n       ROUND(100.0 * SUM(oi.quantity * oi.unit_price) / SUM(SUM(oi.quantity * oi.unit_price)) OVER (PARTITION BY p.category), 1) AS cat_share_pct\nFROM orders o\nJOIN order_items oi ON o.order_id = oi.order_id\nJOIN products p ON oi.product_id = p.product_id\nWHERE o.status = 'completed'\nGROUP BY p.category, p.product_name;",
        comparisonNote: 'Inside SELECT, the inner `SUM(oi...)` belongs to GROUP BY while the outer `SUM(...) OVER` runs over the grouped buckets.',
      },
    ],
    syntaxReference: [
      {
        syntax: 'SUM(col) OVER ()',
        purpose: 'Grand total across the entire filtered query result',
        dialectNote: 'Standard SQL:2003 across all modern dialects',
      },
      {
        syntax: 'AVG(col) OVER (PARTITION BY group_col)',
        purpose: 'Group-level metric attached to each uncollapsed row',
        dialectNote: 'Supports COUNT, SUM, AVG, MIN, MAX',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Trying to filter a window calculation directly inside WHERE',
        whyItFails: 'WHERE evaluates at step 2 before WINDOW functions run at step 5.',
        fix: 'Wrap the window calculation inside a WITH CTE, then filter in the outer WHERE.',
      },
    ],
    keyTakeaways: [
      'OVER() transforms aggregate functions into non-collapsing window metrics.',
      'PARTITION BY divides rows into independent calculation buckets without merging rows.',
      'Always wrap window outputs in a CTE before filtering on them.',
    ],
    examples: [
      {
        title: 'Product Price vs Category Average (Non-Collapsing)',
        explanation: 'Shows each SKU alongside its department average and delta.',
        datasetId: 'ecommerce',
        sql: 'SELECT product_name, category, unit_price,\n       ROUND(AVG(unit_price) OVER (PARTITION BY category), 2) AS cat_avg,\n       ROUND(unit_price - AVG(unit_price) OVER (PARTITION BY category), 2) AS delta_vs_avg\nFROM products\nORDER BY category ASC, unit_price DESC;',
      },
      {
        title: 'Creator Share of Genre Listening Seconds',
        explanation: 'Combines GROUP BY with `SUM() OVER (PARTITION BY primary_genre)` to calculate creator market share.',
        datasetId: 'media',
        sql: 'SELECT c.primary_genre, c.creator_name, SUM(s.played_sec) AS creator_secs,\n       ROUND(100.0 * SUM(s.played_sec) / SUM(SUM(s.played_sec)) OVER (PARTITION BY c.primary_genre), 1) AS genre_share_pct\nFROM creators c\nJOIN tracks t ON t.creator_id = c.creator_id\nJOIN streams s ON s.track_id = t.track_id\nGROUP BY c.primary_genre, c.creator_id, c.creator_name\nORDER BY c.primary_genre ASC, creator_secs DESC;',
      },
      {
        title: 'Order Size vs Customer Personal Mean',
        explanation: 'Compares every completed order against that specific buyer’s historical average order.',
        datasetId: 'ecommerce',
        sql: "SELECT order_id, customer_id, order_date, total_amount,\n       ROUND(AVG(total_amount) OVER (PARTITION BY customer_id), 2) AS buyer_avg_order\nFROM orders\nWHERE status = 'completed'\nORDER BY customer_id ASC, order_date ASC;",
      },
      {
        title: 'Specialty Physician Fee Benchmark',
        explanation: 'Attaches specialty average fee and total campus count without hiding doctors.',
        datasetId: 'healthcare',
        sql: 'SELECT doctor_name, specialty, clinic_campus, consult_fee,\n       ROUND(AVG(consult_fee) OVER (PARTITION BY specialty), 2) AS specialty_avg,\n       COUNT(*) OVER (PARTITION BY clinic_campus) AS doctors_at_campus\nFROM doctors\nORDER BY specialty ASC, consult_fee DESC;',
      },
    ],
    knowledgeCheck: [
      {
        question: 'If a table has 14 orders, how many rows does `SELECT order_id, SUM(total_amount) OVER () FROM orders` return?',
        options: ['1 row', '14 rows, each showing the identical grand sum', '0 rows without GROUP BY'],
        correctIndex: 1,
        explanation: 'Window functions never collapse rows—every single row stays in the result set.',
      },
    ],
    relatedChallengeIds: [],
  },

  {
    id: 'l30',
    unitId: 'u08',
    constructTag: 'ROW_NUMBER, RANK & DENSE_RANK',
    number: 31,
    title: 'Window Ranking: ROW_NUMBER, RANK & DENSE_RANK',
    tier: 5,
    tierLabel: 'Window & Optimization',
    durationMinutes: 10,
    summary:
      'Solve Top-N-per-group leaderboards and deduplication cleanly while choosing the right tie behavior between ROW_NUMBER (1,2,3), RANK (1,1,3), and DENSE_RANK (1,1,2).',
    instructorBrief: {
      openingPitch:
        'Top-N-per-group ("find the #1 or Top 2 products in every category") is the most famous Senior SQL interview pattern. You CANNOT solve it cleanly with `LIMIT 1`—you solve it by partitioning with `DENSE_RANK()` or `ROW_NUMBER()` inside a CTE.',
      mentalModel:
        'Suppose two runners tie for 1st place: ROW_NUMBER picks an arbitrary winner (1, 2, 3); RANK leaves a gap (1, 1, 3); DENSE_RANK keeps ranks tight (1, 1, 2).',
      checklist: [
        'Use `DENSE_RANK()` when ties should share the medal without skipping #2.',
        'Use `ROW_NUMBER()` with a deterministic primary key tie-breaker when deduplicating to strictly 1 row per partition.',
        'Always wrap the ranking query in a `WITH` CTE before writing `WHERE rnk <= N`.',
      ],
    },
    walkthroughDatasetId: 'ecommerce',
    stepByStepWalkthrough: [
      {
        stepNumber: 1,
        title: 'Aggregate revenue at category + SKU grain first',
        instructorVoice: 'Compute `product_revenue` per category and product inside completed orders.',
        sqlSoFar:
          "SELECT p.category, p.product_name,\n       ROUND(SUM(oi.quantity * oi.unit_price), 2) AS product_revenue\nFROM orders o\nJOIN order_items oi ON o.order_id = oi.order_id\nJOIN products p ON oi.product_id = p.product_id\nWHERE o.status = 'completed'\nGROUP BY p.category, p.product_id, p.product_name;",
        whyThisOrder: 'Window functions run AFTER GROUP BY, so aggregates must be ready first.',
      },
      {
        stepNumber: 2,
        title: 'Attach DENSE_RANK() OVER (PARTITION BY category ...)',
        instructorVoice: 'Inspect ranks across every SKU before filtering to #1.',
        sqlSoFar:
          "WITH ranked_products AS (\n  SELECT p.category, p.product_name,\n         ROUND(SUM(oi.quantity * oi.unit_price), 2) AS product_revenue,\n         DENSE_RANK() OVER (PARTITION BY p.category ORDER BY SUM(oi.quantity * oi.unit_price) DESC) AS rnk\n  FROM orders o\n  JOIN order_items oi ON o.order_id = oi.order_id\n  JOIN products p ON oi.product_id = p.product_id\n  WHERE o.status = 'completed'\n  GROUP BY p.category, p.product_id, p.product_name\n)\nSELECT * FROM ranked_products ORDER BY category ASC, rnk ASC;",
        whyThisOrder: 'Checking the full ranked CTE lets us verify ties and partition resets.',
      },
      {
        stepNumber: 3,
        title: 'Filter WHERE rnk = 1 in the outer SELECT',
        instructorVoice: 'Extract strictly the #1 champion product inside each department.',
        sqlSoFar:
          "WITH ranked_products AS (\n  SELECT p.category, p.product_name,\n         ROUND(SUM(oi.quantity * oi.unit_price), 2) AS product_revenue,\n         DENSE_RANK() OVER (PARTITION BY p.category ORDER BY SUM(oi.quantity * oi.unit_price) DESC) AS rnk\n  FROM orders o\n  JOIN order_items oi ON o.order_id = oi.order_id\n  JOIN products p ON oi.product_id = p.product_id\n  WHERE o.status = 'completed'\n  GROUP BY p.category, p.product_id, p.product_name\n)\nSELECT category, product_name, product_revenue\nFROM ranked_products\nWHERE rnk = 1\nORDER BY product_revenue DESC;",
        whyThisOrder: 'Filtering window ranks cleanly in the outer query solves Top-N-per-group in one pass.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'Tied values `[500, 500, 300]` inside a partition',
        mechanism: 'ROW_NUMBER -> [1,2,3], RANK -> [1,1,3], DENSE_RANK -> [1,1,2]',
        output: 'Choose the exact tie policy required by the business rule',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Using ROW_NUMBER() for Deterministic Deduplication',
        explanation:
          'When picking strictly the latest order per customer (where a customer could theoretically have 2 orders on the same date), `ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC)` guarantees at most ONE row receives `rn = 1`.',
        goodSql:
          "WITH latest_orders AS (\n  SELECT customer_id, order_id, order_date, total_amount,\n         ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC) AS rn\n  FROM orders WHERE status = 'completed'\n)\nSELECT customer_id, order_id, order_date, total_amount\nFROM latest_orders WHERE rn = 1 ORDER BY customer_id ASC;",
        comparisonNote: 'Adding `, order_id DESC` makes ties 100% deterministic.',
      },
    ],
    syntaxReference: [
      {
        syntax: 'ROW_NUMBER() OVER (PARTITION BY grp ORDER BY val DESC, id ASC)',
        purpose: 'Unique sequential integers starting at 1 per partition',
        dialectNote: 'PostgreSQL/Snowflake also offer QUALIFY, while CTE + WHERE works everywhere',
      },
      {
        syntax: 'DENSE_RANK() OVER (PARTITION BY grp ORDER BY val DESC)',
        purpose: 'Ranks allowing ties without leaving numerical gaps',
        dialectNote: 'All 5 modern SQL dialects',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Omitting ORDER BY inside ROW_NUMBER() / DENSE_RANK() OVER ()',
        whyItFails: 'Ranking requires an explicit ordering rule; without ORDER BY most engines throw an error.',
        fix: 'Always specify `ORDER BY ...` inside `OVER (...)` for ranking functions.',
      },
    ],
    keyTakeaways: [
      'ROW_NUMBER assigns unique 1,2,3 ranks; RANK leaves gaps (1,1,3); DENSE_RANK is gapless (1,1,2).',
      'Wrap window ranks in a `WITH` CTE so you can filter `WHERE rnk <= N`.',
      'Always include a primary key tie-breaker when using ROW_NUMBER() for deduplication.',
    ],
    examples: [
      {
        title: 'Top-Selling Product per Category (DENSE_RANK)',
        explanation: 'Crowns #1 SKU by completed revenue inside every category.',
        datasetId: 'ecommerce',
        sql: "WITH ranked_products AS (\n  SELECT p.category, p.product_name,\n         ROUND(SUM(oi.quantity * oi.unit_price), 2) AS product_revenue,\n         DENSE_RANK() OVER (PARTITION BY p.category ORDER BY SUM(oi.quantity * oi.unit_price) DESC) AS rnk\n  FROM orders o\n  JOIN order_items oi ON o.order_id = oi.order_id\n  JOIN products p ON oi.product_id = p.product_id\n  WHERE o.status = 'completed'\n  GROUP BY p.category, p.product_id, p.product_name\n)\nSELECT category, product_name, product_revenue FROM ranked_products WHERE rnk = 1 ORDER BY product_revenue DESC;",
      },
      {
        title: 'Compare ROW_NUMBER vs RANK vs DENSE_RANK Side-by-Side',
        explanation: 'Demonstrates tie behavior on order amounts or listener playtimes.',
        datasetId: 'saas',
        sql: 'SELECT org_id, plan_tier, mrr_usd,\n       ROW_NUMBER() OVER (ORDER BY mrr_usd DESC, org_id ASC) AS row_num,\n       RANK() OVER (ORDER BY mrr_usd DESC) AS rnk,\n       DENSE_RANK() OVER (ORDER BY mrr_usd DESC) AS dense_rnk\nFROM subscriptions;',
      },
      {
        title: 'Latest Completed Appointment per Patient',
        explanation: 'Uses `ROW_NUMBER() ... WHERE rn = 1` to deduplicate to most recent visit.',
        datasetId: 'healthcare',
        sql: "WITH visits AS (\n  SELECT a.patient_id, p.full_name, d.doctor_name, a.visit_date,\n         ROW_NUMBER() OVER (PARTITION BY a.patient_id ORDER BY a.visit_date DESC, a.appt_id DESC) AS rn\n  FROM appointments a\n  JOIN patients p ON p.patient_id = a.patient_id\n  JOIN doctors d ON d.doctor_id = a.doctor_id\n  WHERE a.status = 'completed'\n)\nSELECT patient_id, full_name, doctor_name, visit_date FROM visits WHERE rn = 1 ORDER BY patient_id ASC;",
      },
      {
        title: 'Top Streamed Track Inside Each Genre',
        explanation: 'Ranks tracks within `primary_genre` by total listening seconds.',
        datasetId: 'media',
        sql: 'WITH track_ranks AS (\n  SELECT c.primary_genre, t.title, SUM(s.played_sec) AS total_sec,\n         DENSE_RANK() OVER (PARTITION BY c.primary_genre ORDER BY SUM(s.played_sec) DESC) AS genre_rank\n  FROM tracks t\n  JOIN creators c ON c.creator_id = t.creator_id\n  JOIN streams s ON s.track_id = t.track_id\n  GROUP BY c.primary_genre, t.track_id, t.title\n)\nSELECT primary_genre, title, total_sec, genre_rank FROM track_ranks WHERE genre_rank <= 2 ORDER BY primary_genre ASC, genre_rank ASC;',
      },
    ],
    knowledgeCheck: [
      {
        question: 'Two items tie for 1st place at $490, and a third costs $99. What ranks does `DENSE_RANK()` assign?',
        options: ['1, 2, 3', '1, 1, 3', '1, 1, 2'],
        correctIndex: 2,
        explanation: 'DENSE_RANK assigns identical ranks to ties without leaving a gap for the next value.',
      },
    ],
    relatedChallengeIds: ['c17', 'c30'],
  },

  {
    id: 'l31',
    unitId: 'u09',
    constructTag: 'LAG & LEAD Sequential Offsets',
    number: 32,
    title: 'Time-Series Windows: LAG & LEAD Period Comparisons',
    tier: 5,
    tierLabel: 'Window & Optimization',
    durationMinutes: 10,
    summary:
      'Look backward (LAG) and forward (LEAD) across ordered rows without messy calendar self-joins—powering MoM revenue growth, checkpoint durations, and churn gap detection.',
    instructorBrief: {
      openingPitch:
        'Before window functions existed, comparing June revenue to July revenue required joining a monthly summary table to itself on date arithmetic. `LAG(monthly_revenue, 1) OVER (ORDER BY month)` grabs the previous period in one clean expression!',
      mentalModel:
        'Imagine standing in an ordered line of monthly reports: `LAG(col, 1)` taps the person behind you for their number; `LEAD(col, 1)` taps the person ahead of you.',
      checklist: [
        'Always supply an explicit `ORDER BY` inside `OVER (...)` so "previous" and "next" are unambiguous.',
        'Use the optional 3rd argument `LAG(val, 1, 0)` when you want `0` instead of `NULL` on the very first row.',
        'Aggregate to monthly/daily grain in a CTE BEFORE running `LAG()` if computing MoM/DoD metrics.',
      ],
    },
    walkthroughDatasetId: 'ecommerce',
    stepByStepWalkthrough: [
      {
        stepNumber: 1,
        title: 'Aggregate completed orders into clean monthly buckets',
        instructorVoice: 'Collapse raw orders into 1 row per YYYY-MM month inside a `monthly` CTE first.',
        sqlSoFar:
          "WITH monthly AS (\n  SELECT SUBSTR(order_date, 1, 7) AS month,\n         ROUND(SUM(total_amount), 2) AS monthly_revenue\n  FROM orders\n  WHERE status = 'completed'\n  GROUP BY SUBSTR(order_date, 1, 7)\n)\nSELECT * FROM monthly ORDER BY month ASC;",
        whyThisOrder: 'Aggregating to monthly grain ensures LAG jumps month-to-month rather than order-to-order.',
      },
      {
        stepNumber: 2,
        title: 'Pull the previous month revenue using LAG()',
        instructorVoice: 'Attach `LAG(monthly_revenue) OVER (ORDER BY month)` to see June beside July.',
        sqlSoFar:
          "WITH monthly AS (\n  SELECT SUBSTR(order_date, 1, 7) AS month,\n         ROUND(SUM(total_amount), 2) AS monthly_revenue\n  FROM orders WHERE status = 'completed'\n  GROUP BY SUBSTR(order_date, 1, 7)\n)\nSELECT month, monthly_revenue,\n       LAG(monthly_revenue) OVER (ORDER BY month) AS prev_month_revenue\nFROM monthly ORDER BY month ASC;",
        whyThisOrder: 'Notice row #1 displays NULL cleanly because no prior month exists in the window.',
      },
      {
        stepNumber: 3,
        title: 'Calculate dollar delta and percentage change',
        instructorVoice: 'Subtract `LAG(...)` from `monthly_revenue` and guard division with `NULLIF(..., 0)`.',
        sqlSoFar:
          "WITH monthly AS (\n  SELECT SUBSTR(order_date, 1, 7) AS month,\n         ROUND(SUM(total_amount), 2) AS monthly_revenue\n  FROM orders WHERE status = 'completed'\n  GROUP BY SUBSTR(order_date, 1, 7)\n)\nSELECT month, monthly_revenue,\n       LAG(monthly_revenue) OVER (ORDER BY month) AS prev_month_revenue,\n       ROUND(monthly_revenue - LAG(monthly_revenue) OVER (ORDER BY month), 2) AS mom_delta\nFROM monthly ORDER BY month ASC;",
        whyThisOrder: 'Both absolute value and delta sit side-by-side cleanly.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'Ordered monthly revenue stream `(2025-06: 1775, 2025-07: 1230, ...)`',
        mechanism: '`LAG(monthly_revenue, 1) OVER (ORDER BY month)` reads 1 row back',
        output: 'Row 1 prev = NULL; Row 2 prev = 1775 -> delta = -545',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Using PARTITION BY + LAG for Entity-Level Timelines',
        explanation:
          'When tracking sequential events per entity (like delivery checkpoints per shipment or transaction gaps per bank account), combine `PARTITION BY shipment_id ORDER BY logged_hour` so shipment 7002 never leaks into shipment 7001!',
        goodSql:
          'SELECT shipment_id, checkpoint, logged_hour,\n       logged_hour - LAG(logged_hour, 1, 0) OVER (PARTITION BY shipment_id ORDER BY logged_hour ASC) AS hours_since_prev_scan\nFROM delivery_logs\nORDER BY shipment_id ASC, logged_hour ASC;',
        comparisonNote: 'Notice `LAG(logged_hour, 1, 0)` defaults to `0` on the initial hub scan.',
      },
    ],
    syntaxReference: [
      {
        syntax: 'LAG(col [, offset [, default]]) OVER ([PARTITION BY grp] ORDER BY seq)',
        purpose: 'Reads value from `offset` rows earlier in the partition',
        dialectNote: 'All 5 dialects support 1, 2, or 3 arguments',
      },
      {
        syntax: 'LEAD(col [, offset [, default]]) OVER ([PARTITION BY grp] ORDER BY seq)',
        purpose: 'Peeks forward `offset` rows ahead in the partition',
        dialectNote: 'Useful for next-event timestamps and session end windows',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Omitting PARTITION BY when computing gaps across multiple users or shipments',
        whyItFails: 'The first event of User B compares against the last event of User A!',
        fix: 'Add `PARTITION BY user_id` inside `OVER (...)` to isolate each entity timeline.',
      },
    ],
    keyTakeaways: [
      'LAG reads backward; LEAD peeks forward inside ordered partitions.',
      'Pass a 3rd argument (`LAG(col, 1, 0)`) to avoid NULL on boundary rows when appropriate.',
      'Always aggregate to target period grain first before running MoM/YoY LAG calculations.',
    ],
    examples: [
      {
        title: 'Month-over-Month Revenue Growth with LAG()',
        explanation: 'Computes monthly revenue, previous month revenue, and MoM dollar delta.',
        datasetId: 'ecommerce',
        sql: "WITH monthly AS (\n  SELECT SUBSTR(order_date, 1, 7) AS month, ROUND(SUM(total_amount), 2) AS monthly_revenue\n  FROM orders WHERE status = 'completed'\n  GROUP BY SUBSTR(order_date, 1, 7)\n)\nSELECT month, monthly_revenue,\n       LAG(monthly_revenue) OVER (ORDER BY month) AS prev_month_revenue,\n       ROUND(monthly_revenue - LAG(monthly_revenue) OVER (ORDER BY month), 2) AS mom_delta\nFROM monthly ORDER BY month ASC;",
      },
      {
        title: 'Elapsed Hours Between Delivery Checkpoints',
        explanation: 'Partitions by `shipment_id` to measure hop duration cleanly.',
        datasetId: 'logistics',
        sql: 'SELECT shipment_id, checkpoint, logged_hour,\n       logged_hour - LAG(logged_hour, 1, 0) OVER (PARTITION BY shipment_id ORDER BY logged_hour ASC) AS segment_hours\nFROM delivery_logs\nORDER BY shipment_id ASC, logged_hour ASC;',
      },
      {
        title: 'Next Transaction Preview per Account with LEAD()',
        explanation: 'Shows each settled posting alongside the next transaction date.',
        datasetId: 'fintech',
        sql: "SELECT account_id, tx_id, tx_date, amount_usd,\n       LEAD(tx_date) OVER (PARTITION BY account_id ORDER BY tx_date ASC, tx_id ASC) AS next_tx_date\nFROM transactions WHERE status = 'settled'\nORDER BY account_id ASC, tx_date ASC, tx_id ASC;",
      },
      {
        title: 'Customer Repeat Purchase Order Interval',
        explanation: 'Computes days elapsed between consecutive completed orders per customer.',
        datasetId: 'ecommerce',
        sql: "SELECT customer_id, order_id, order_date,\n       CAST(julianday(order_date) - julianday(LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date ASC, order_id ASC)) AS INTEGER) AS days_since_last_order\nFROM orders WHERE status = 'completed'\nORDER BY customer_id ASC, order_date ASC;",
      },
    ],
    knowledgeCheck: [
      {
        question: 'In `LAG(rev, 1, 0) OVER (ORDER BY month)`, what does the `0` control?',
        options: [
          'Minimum revenue filter',
          'Fallback value returned on the very first row instead of NULL',
          'Decimal rounding precision',
        ],
        correctIndex: 1,
        explanation: 'The optional 3rd parameter specifies the default value when the offset goes before the start of the partition.',
      },
    ],
    relatedChallengeIds: ['c18'],
  },

  {
    id: 'l32',
    unitId: 'u09',
    constructTag: 'Running Totals & Window Frames',
    number: 33,
    title: 'Running Totals & Rolling Windows: ROWS vs RANGE Frames',
    tier: 5,
    tierLabel: 'Window & Optimization',
    durationMinutes: 10,
    summary:
      'Build deterministic cumulative ledger balances and N-period rolling moving averages by mastering explicit `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` frames.',
    instructorBrief: {
      openingPitch:
        'A subtle bug catches even experienced engineers: `SUM(amt) OVER (ORDER BY tx_date)` defaults to `RANGE` instead of `ROWS`. Whenever two transactions occur on the same date, RANGE lumps them together! Explicit `ROWS BETWEEN` keeps every single ledger row accurate.',
      mentalModel:
        '`ROWS` counts physical row offsets (`1 PRECEDING`, `CURRENT ROW`). `RANGE` groups rows with equal ORDER BY peer values together.',
      checklist: [
        'Always include a unique tie-breaker in `ORDER BY` (e.g., `tx_date ASC, tx_id ASC`).',
        'Write `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` explicitly for cumulative sums.',
        'Use `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` for 3-row moving averages.',
      ],
    },
    walkthroughDatasetId: 'fintech',
    stepByStepWalkthrough: [
      {
        stepNumber: 1,
        title: 'Filter settled ledger rows first',
        instructorVoice: 'Declined and pending transactions must never enter customer running bank balances.',
        sqlSoFar:
          "SELECT account_id, tx_id, tx_date, amount_usd\nFROM transactions\nWHERE status = 'settled'\nORDER BY account_id ASC, tx_date ASC, tx_id ASC;",
        whyThisOrder: 'WHERE excludes invalid postings before the window frame starts summing.',
      },
      {
        stepNumber: 2,
        title: 'Add PARTITION BY account_id and explicit ROWS frame',
        instructorVoice: 'Reset balances per `account_id` and accumulate strictly row-by-row from UNBOUNDED PRECEDING to CURRENT ROW.',
        sqlSoFar:
          "SELECT account_id, tx_id, tx_date, amount_usd,\n       ROUND(SUM(amount_usd) OVER (\n         PARTITION BY account_id\n         ORDER BY tx_date ASC, tx_id ASC\n         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n       ), 2) AS running_balance\nFROM transactions\nWHERE status = 'settled'\nORDER BY account_id ASC, tx_date ASC, tx_id ASC;",
        whyThisOrder: 'Match the outer ORDER BY to the window ORDER BY so ledger printouts read naturally.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'Account 1 settled postings `[+15000, -1200, -3400, +420]`',
        mechanism: '`SUM(amount_usd) OVER (PARTITION BY account_id ORDER BY tx_date, tx_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)`',
        output: 'Running balance progression: `[15000, 13800, 10400, 10820]`',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Sliding Moving Averages With N PRECEDING',
        explanation:
          'Swap `UNBOUNDED PRECEDING` for `2 PRECEDING` to compute a 3-point rolling moving average across time-ordered shipments, sales, or daily active usage.',
        goodSql:
          "SELECT order_id, order_date, total_amount,\n       ROUND(AVG(total_amount) OVER (\n         ORDER BY order_date ASC, order_id ASC\n         ROWS BETWEEN 2 PRECEDING AND CURRENT ROW\n       ), 2) AS rolling_3_order_avg\nFROM orders WHERE status = 'completed'\nORDER BY order_date ASC, order_id ASC;",
        comparisonNote: 'Notice rows 1 and 2 gracefully average the available 1 or 2 rows without failing.',
      },
    ],
    syntaxReference: [
      {
        syntax: 'ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW',
        purpose: 'Exact cumulative sum from row 1 up to current row',
        dialectNote: 'All 5 modern SQL engines',
      },
      {
        syntax: 'ROWS BETWEEN 2 PRECEDING AND CURRENT ROW',
        purpose: 'Sliding 3-row moving window frame',
        dialectNote: 'Adjust N PRECEDING / M FOLLOWING as needed',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Omitting PARTITION BY account_id in multi-account running balances',
        whyItFails: 'Account 2 starts at Account 1’s ending balance instead of resetting to 0!',
        fix: 'Always include `PARTITION BY account_id` inside `OVER (...)`.',
      },
    ],
    keyTakeaways: [
      'Specify `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` for deterministic running totals.',
      'Include a unique ID tie-breaker alongside dates in `ORDER BY`.',
      'Use `ROWS BETWEEN N PRECEDING AND CURRENT ROW` for rolling moving averages.',
    ],
    examples: [
      {
        title: 'Partitioned Running Bank Account Balance',
        explanation: 'Computes chronological running balances isolated cleanly per `account_id`.',
        datasetId: 'fintech',
        sql: "SELECT account_id, tx_id, tx_date, amount_usd,\n       ROUND(SUM(amount_usd) OVER (\n         PARTITION BY account_id\n         ORDER BY tx_date ASC, tx_id ASC\n         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n       ), 2) AS running_balance\nFROM transactions\nWHERE status = 'settled'\nORDER BY account_id ASC, tx_date ASC, tx_id ASC;",
      },
      {
        title: 'Cumulative Active SaaS MRR Growth Curve',
        explanation: 'Tracks total active recurring revenue accumulated as subscriptions started.',
        datasetId: 'saas',
        sql: 'SELECT sub_id, started_at, mrr_usd,\n       SUM(mrr_usd) OVER (\n         ORDER BY started_at ASC, sub_id ASC\n         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n       ) AS running_mrr\nFROM subscriptions\nWHERE churned_at IS NULL\nORDER BY started_at ASC, sub_id ASC;',
      },
      {
        title: '3-Order Rolling Moving Average',
        explanation: 'Uses `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` to smooth order volatility.',
        datasetId: 'ecommerce',
        sql: "SELECT order_id, order_date, total_amount,\n       ROUND(AVG(total_amount) OVER (\n         ORDER BY order_date ASC, order_id ASC\n         ROWS BETWEEN 2 PRECEDING AND CURRENT ROW\n       ), 2) AS rolling_3_avg\nFROM orders\nWHERE status = 'completed'\nORDER BY order_date ASC, order_id ASC;",
      },
      {
        title: 'Cumulative Playback Seconds per Listener',
        explanation: 'Accumulates total listened seconds chronologically per listener.',
        datasetId: 'media',
        sql: 'SELECT listener_id, stream_id, stream_date, played_sec,\n       SUM(played_sec) OVER (\n         PARTITION BY listener_id\n         ORDER BY stream_date ASC, stream_id ASC\n         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n       ) AS cumulative_sec\nFROM streams\nORDER BY listener_id ASC, stream_date ASC, stream_id ASC;',
      },
    ],
    knowledgeCheck: [
      {
        question: 'Why specify `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` instead of relying on the default frame?',
        options: [
          'Default RANGE lumps tied ORDER BY keys together instead of stepping row-by-row',
          'ROWS automatically sorts descending',
          'SQLite forbids OVER(ORDER BY) without ROWS',
        ],
        correctIndex: 0,
        explanation: 'Default RANGE groups peers sharing identical ORDER BY timestamps; ROWS steps deterministically one row at a time.',
      },
    ],
    relatedChallengeIds: ['c19', 'c24', 'c36'],
  },

  // ======================== UNIT 10: INDEXING, CONSTRAINTS & TRANSACTIONAL STAGING ========================
  {
    id: 'l33',
    unitId: 'u10',
    constructTag: 'CREATE INDEX & EXPLAIN QUERY PLAN',
    number: 34,
    title: 'Physical Optimization: B-Tree Indexes & EXPLAIN QUERY PLAN',
    tier: 5,
    tierLabel: 'Window & Optimization',
    durationMinutes: 12,
    summary:
      'Read physical execution trees (SCAN vs SEARCH USING INDEX vs COVERING INDEX), apply the Equality-First Range-Second composite index rule, and eliminate costly sorts.',
    instructorBrief: {
      openingPitch:
        'A syntactically correct query can still crash a production database if it scans 50 million rows when an index could seek 12 rows in 0.4 ms. Always verify your fast paths directly inside EXPLAIN QUERY PLAN.',
      mentalModel:
        'A B-Tree index works like a library phonebook sorted by `(LastName, FirstName)`: searching exact `LastName = "Smith"` + range `FirstName >= "J"` is instant, whereas searching `FirstName = "John"` alone still flips every page.',
      checklist: [
        'Follow **Equality-First, Range-Second** column ordering inside composite indexes.',
        'Include SELECT columns at the trailing edge to create a **COVERING INDEX** that skips reading the main table heap.',
        'Keep WHERE predicates SARGable: never wrap indexed columns in `STRFTIME(...)` or arithmetic.',
      ],
    },
    walkthroughDatasetId: 'ecommerce',
    stepByStepWalkthrough: [
      {
        stepNumber: 1,
        title: 'Inspect the unindexed baseline query plan',
        instructorVoice: 'Run EXPLAIN QUERY PLAN before creating an index: notice `SCAN orders` reads the entire table.',
        sqlSoFar:
          "EXPLAIN QUERY PLAN\nSELECT order_id, customer_id, total_amount\nFROM orders\nWHERE status = 'completed' AND order_date >= '2025-08-01'\nORDER BY order_date ASC;",
        whyThisOrder: 'Establishing a baseline lets you prove your index actually changed the physical plan.',
      },
      {
        stepNumber: 2,
        title: 'Create an Equality-First, Range-Second composite index',
        instructorVoice: 'Put `status` (=) first, then `order_date` (>= and ORDER BY) second.',
        sqlSoFar:
          "CREATE INDEX IF NOT EXISTS idx_orders_status_date\nON orders(status, order_date);\n\nEXPLAIN QUERY PLAN\nSELECT order_id, customer_id, total_amount\nFROM orders\nWHERE status = 'completed' AND order_date >= '2025-08-01'\nORDER BY order_date ASC;",
        whyThisOrder: 'Now `SCAN` upgrades to `SEARCH orders USING INDEX idx_orders_status_date` with zero temp B-Tree sort!',
      },
      {
        stepNumber: 3,
        title: 'Execute the indexed query and open the Execution Plan tab',
        instructorVoice: 'Run the actual SELECT after creating the index and inspect both results and the Execution Plan visualizer.',
        sqlSoFar:
          "CREATE INDEX IF NOT EXISTS idx_orders_status_date\nON orders(status, order_date);\n\nSELECT order_id, customer_id, total_amount\nFROM orders\nWHERE status = 'completed' AND order_date >= '2025-08-01'\nORDER BY order_date ASC;",
        whyThisOrder: 'Verifying both row correctness and physical SEARCH operations completes tuning.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'Unindexed `WHERE status = ? AND order_date >= ?`',
        mechanism: 'Engine performs `SCAN orders` + `USE TEMP B-TREE FOR ORDER BY`',
        output: 'O(N) full scan plus extra sorting memory overhead',
      },
      {
        input: 'Composite index `ON orders(status, order_date)`',
        mechanism: 'Engine performs `SEARCH orders USING INDEX idx_orders_status_date`',
        output: 'O(log N) direct seek already sorted by order_date',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Leftmost Prefix Rule & Covering Indexes',
        explanation:
          'An index on `(status, order_date, customer_id, total_amount)` not only seeks `(status, order_date)` quickly—it also contains `customer_id` and `total_amount` right inside the index leaf (`USING COVERING INDEX`), avoiding table lookups altogether!',
        goodSql:
          "CREATE INDEX IF NOT EXISTS idx_orders_covering\nON orders(status, order_date, customer_id, total_amount);\n\nEXPLAIN QUERY PLAN\nSELECT order_id, customer_id, total_amount\nFROM orders\nWHERE status = 'completed' AND order_date >= '2025-08-01';",
        comparisonNote: 'Look for `USING COVERING INDEX` in the query plan output.',
      },
    ],
    syntaxReference: [
      {
        syntax: 'CREATE INDEX IF NOT EXISTS idx_name ON tbl(eq_col, range_col);',
        purpose: 'Creates a persistent B-Tree index respecting Equality-First ordering',
        dialectNote: 'PostgreSQL supports CONCURRENTLY for zero-lock production builds',
      },
      {
        syntax: 'EXPLAIN QUERY PLAN SELECT ...',
        purpose: 'Shows SQLite physical scan/search/sort plan without executing full output',
        dialectNote: 'PostgreSQL uses EXPLAIN (ANALYZE, BUFFERS); MySQL uses EXPLAIN',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Putting range columns before equality columns in a composite index',
        whyItFails: '`ON orders(order_date, status)` breaks index ordering for equality `status` once `order_date` spans multiple days.',
        fix: 'Put equality `=` columns strictly before `>= / < / BETWEEN` range columns.',
      },
      {
        mistake: 'Over-indexing write-heavy tables',
        whyItFails: 'Every INSERT, UPDATE, and DELETE must update every index on that table.',
        fix: 'Drop redundant indexes and design targeted composite indexes shared by multiple queries.',
      },
    ],
    keyTakeaways: [
      'Use EXPLAIN QUERY PLAN to confirm `SCAN` switches to `SEARCH USING INDEX`.',
      'Composite indexes follow Equality-First, Range/Sort-Second ordering.',
      'Covering indexes include projected columns at the trailing edge to skip table heap fetches.',
    ],
    examples: [
      {
        title: 'Observe Full SCAN Before Indexing',
        explanation: 'Runs `EXPLAIN QUERY PLAN` to inspect baseline scan and sort behavior.',
        datasetId: 'ecommerce',
        sql: "EXPLAIN QUERY PLAN\nSELECT order_id, customer_id, total_amount\nFROM orders\nWHERE status = 'completed' AND order_date >= '2025-08-01'\nORDER BY order_date ASC;",
      },
      {
        title: 'Create Composite Index & Verify SEARCH USING INDEX',
        explanation: 'Builds `(status, order_date)` and verifies `SEARCH` in `EXPLAIN QUERY PLAN`.',
        datasetId: 'ecommerce',
        sql: "CREATE INDEX IF NOT EXISTS idx_orders_status_date\nON orders(status, order_date);\n\nEXPLAIN QUERY PLAN\nSELECT order_id, customer_id, total_amount\nFROM orders\nWHERE status = 'completed' AND order_date >= '2025-08-01'\nORDER BY order_date ASC;",
      },
      {
        title: 'Covering Index Eliminating Table Heap Lookups',
        explanation: 'Appends projected columns `(customer_id, total_amount)` so SQLite reports `USING COVERING INDEX`.',
        datasetId: 'ecommerce',
        sql: "CREATE INDEX IF NOT EXISTS idx_orders_covering\nON orders(status, order_date, customer_id, total_amount);\n\nEXPLAIN QUERY PLAN\nSELECT order_id, customer_id, total_amount\nFROM orders\nWHERE status = 'completed' AND order_date >= '2025-08-01';",
      },
      {
        title: 'Composite Index on FinTech Account Ledger',
        explanation: 'Indexes `(status, account_id, tx_date)` for instant settled account statement queries.',
        datasetId: 'fintech',
        sql: "CREATE INDEX IF NOT EXISTS idx_tx_settled_acct\nON transactions(status, account_id, tx_date);\n\nSELECT tx_id, account_id, tx_date, amount_usd\nFROM transactions\nWHERE status = 'settled' AND account_id = 1\nORDER BY tx_date ASC;",
      },
    ],
    knowledgeCheck: [
      {
        question: 'For `WHERE status = "completed" AND order_date >= "2025-08-01"`, which composite index order is optimal?',
        options: [
          '(order_date, status)',
          '(status, order_date)',
          '(total_amount, order_date)',
        ],
        correctIndex: 1,
        explanation: 'Equality-First, Range-Second places `status` (=) ahead of `order_date` (>=) for tight B-Tree range scanning.',
      },
    ],
    relatedChallengeIds: ['c20'],
  },

  // ======================== UNIT 8: SCHEMA CONSTRAINTS, DML & SQL DIALECTS ========================
  {
    id: 'l34',
    unitId: 'u10',
    constructTag: 'DDL, Constraints & SQL Dialects',
    number: 35,
    title: 'Schema Design, Safe DML Mutations & Cross-Dialect SQL',
    tier: 5,
    tierLabel: 'Window & Optimization',
    durationMinutes: 14,
    showTypesPanel: true,
    summary:
      'Design normalized tables with PRIMARY KEY, FOREIGN KEY, NOT NULL, and CHECK constraints; run safe guarded INSERT/UPDATE/DELETE mutations; and translate idioms across PostgreSQL, MySQL, SQL Server, and Oracle.',
    instructorBrief: {
      openingPitch:
        'A database is more than SELECT queries—clean schemas enforce invariants automatically via constraints, safe DML uses WHERE + preview checks before mutating state, and seasoned engineers move effortlessly across PostgreSQL, MySQL, T-SQL, and Oracle.',
      mentalModel:
        'Constraints act as bouncers at the table door (rejecting invalid prices or orphan foreign keys at write time); safe DML always previews affected rows with `SELECT` before running `UPDATE`/`DELETE`.',
      checklist: [
        'Enforce NOT NULL, UNIQUE, CHECK, and FOREIGN KEY constraints at table creation time.',
        'ALWAYS preview `UPDATE` and `DELETE` predicates with a matching `SELECT` first.',
        'Learn the top 4 dialect translations: string concatenation, LIMIT/TOP, date truncation, and NULL fallbacks.',
      ],
    },
    walkthroughDatasetId: 'ecommerce',
    stepByStepWalkthrough: [
      {
        stepNumber: 1,
        title: 'Create a normalized sandbox table with constraints',
        instructorVoice: 'Build a temporary `promo_campaigns` table enforcing `PRIMARY KEY`, `UNIQUE`, and `CHECK` constraints.',
        sqlSoFar:
          "DROP TABLE IF EXISTS promo_campaigns;\nCREATE TEMP TABLE promo_campaigns (\n  campaign_id INTEGER PRIMARY KEY,\n  promo_code TEXT NOT NULL UNIQUE,\n  discount_pct REAL NOT NULL CHECK (discount_pct > 0 AND discount_pct <= 50)\n);\nINSERT INTO promo_campaigns VALUES (1, 'LAUNCH15', 15.0), (2, 'VIP25', 25.0);\nSELECT * FROM promo_campaigns;",
        whyThisOrder: 'Using TEMP keeps core curriculum datasets intact while letting you test full DDL/DML live.',
      },
      {
        stepNumber: 2,
        title: 'Update safely with an explicit WHERE filter',
        instructorVoice: 'Always preview or scope UPDATE with a precise primary key or WHERE filter.',
        sqlSoFar:
          "DROP TABLE IF EXISTS promo_campaigns;\nCREATE TEMP TABLE promo_campaigns (campaign_id INTEGER PRIMARY KEY, promo_code TEXT NOT NULL UNIQUE, discount_pct REAL NOT NULL);\nINSERT INTO promo_campaigns VALUES (1, 'LAUNCH15', 15.0), (2, 'VIP25', 25.0);\nUPDATE promo_campaigns SET discount_pct = 20.0 WHERE promo_code = 'LAUNCH15';\nSELECT * FROM promo_campaigns ORDER BY campaign_id ASC;",
        whyThisOrder: 'Without WHERE, UPDATE silently overwrites every single campaign in the table!',
      },
      {
        stepNumber: 3,
        title: 'Delete conditionally & verify remaining rows',
        instructorVoice: 'Remove expired test rows using WHERE and verify final state cleanly.',
        sqlSoFar:
          "DROP TABLE IF EXISTS promo_campaigns;\nCREATE TEMP TABLE promo_campaigns (campaign_id INTEGER PRIMARY KEY, promo_code TEXT NOT NULL UNIQUE, discount_pct REAL NOT NULL);\nINSERT INTO promo_campaigns VALUES (1, 'LAUNCH15', 15.0), (2, 'VIP25', 25.0);\nDELETE FROM promo_campaigns WHERE promo_code = 'LAUNCH15';\nSELECT * FROM promo_campaigns;",
        whyThisOrder: 'Verifying immediately after DML confirms the exact intended mutation.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'CHECK (unit_price > 0) + FOREIGN KEY (customer_id) REFERENCES customers(customer_id)',
        mechanism: 'Engine validates constraints on every INSERT/UPDATE',
        output: 'Bad negative prices or orphan orders are blocked before corrupting analytics',
      },
      {
        input: 'Portable ANSI SQL (`COALESCE`, `||`, `CAST`)',
        mechanism: 'Maps cleanly across PostgreSQL, MySQL 8+, T-SQL, and Oracle',
        output: 'Maintainable queries across multi-cloud engineering teams',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Cross-Dialect SQL Cheat Reference',
        explanation:
          'Core SELECT/JOIN/GROUP BY/CTE/Window syntax is standardized across modern databases, while 4 areas vary by dialect: (1) Pagination: `LIMIT n` vs T-SQL `TOP n` / `FETCH NEXT`; (2) Strings: `||` vs MySQL `CONCAT()`; (3) Dates: `strftime` vs Postgres `DATE_TRUNC` vs MySQL `DATE_FORMAT`; (4) Case-insensitive match: `ILIKE` in Postgres vs `LOWER()` everywhere.',
        goodSql:
          "SELECT customer_id, full_name, COALESCE(email, 'Guest') AS contact_email,\n       SUBSTR(signup_date, 1, 7) AS signup_month\nFROM customers\nORDER BY customer_id ASC\nLIMIT 5;",
        comparisonNote: 'Using `COALESCE()` and ISO `SUBSTR(date, 1, 7)` stays readable across engines.',
      },
    ],
    syntaxReference: [
      {
        syntax: 'CREATE TABLE t (id INT PRIMARY KEY, amt REAL CHECK (amt >= 0))',
        purpose: 'Defines schema types and write-time data integrity constraints',
        dialectNote: 'All 5 dialects support CHECK and FOREIGN KEY',
      },
      {
        syntax: 'INSERT INTO t (c1, c2) VALUES (...); UPDATE t SET c1 = v WHERE id = 1;',
        purpose: 'Inserts new rows and modifies targeted rows safely',
        dialectNote: 'Wrap multi-step updates in BEGIN ... COMMIT transactions',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Running UPDATE or DELETE without a WHERE clause',
        whyItFails: 'Mutates or wipes EVERY row in the table without a second prompt.',
        fix: 'Write and run `SELECT * FROM tbl WHERE ...` first, then convert SELECT to UPDATE/DELETE.',
      },
      {
        mistake: 'Storing floating-point REAL/FLOAT for exact currency balances',
        whyItFails: 'Binary floats accumulate rounding noise (`0.1 + 0.2 = 0.30000000000000004`).',
        fix: 'Use `NUMERIC(12, 2)` or `DECIMAL(12, 2)` in PostgreSQL, MySQL, T-SQL, and Oracle.',
      },
    ],
    keyTakeaways: [
      'Enforce data quality at ingestion with NOT NULL, UNIQUE, CHECK, and FOREIGN KEY.',
      'Never run UPDATE or DELETE without testing your WHERE predicate in a SELECT first.',
      'Prefer NUMERIC/DECIMAL over FLOAT for financial currency columns in production schemas.',
      'Use ANSI-standard COALESCE and explicit JOINs for cross-dialect portability.',
    ],
    examples: [
      {
        title: 'Create Constraint-Enforced Temp Table & Insert',
        explanation: 'Demonstrates PRIMARY KEY, UNIQUE, NOT NULL, and CHECK in a safe TEMP table.',
        datasetId: 'ecommerce',
        sql: "DROP TABLE IF EXISTS warehouse_audit;\nCREATE TEMP TABLE warehouse_audit (\n  audit_id INTEGER PRIMARY KEY,\n  hub_code TEXT NOT NULL,\n  variance_qty INTEGER NOT NULL CHECK (variance_qty >= 0)\n);\nINSERT INTO warehouse_audit VALUES (1, 'ORD', 0), (2, 'LAX', 3);\nSELECT * FROM warehouse_audit;",
      },
      {
        title: 'Safe Scoped UPDATE With Verification SELECT',
        explanation: 'Updates a single temporary promo tier using an exact WHERE predicate.',
        datasetId: 'ecommerce',
        sql: "DROP TABLE IF EXISTS promo_sandbox;\nCREATE TEMP TABLE promo_sandbox (code TEXT PRIMARY KEY, pct INTEGER);\nINSERT INTO promo_sandbox VALUES ('SUMMER10', 10), ('PRO20', 20);\nUPDATE promo_sandbox SET pct = 25 WHERE code = 'PRO20';\nSELECT * FROM promo_sandbox ORDER BY pct DESC;",
      },
      {
        title: 'INSERT ... SELECT Pipeline Summary Snapshot',
        explanation: 'Populates a summary table directly from aggregated `orders` data.',
        datasetId: 'ecommerce',
        sql: "DROP TABLE IF EXISTS buyer_snapshot;\nCREATE TEMP TABLE buyer_snapshot (segment TEXT PRIMARY KEY, orders_cnt INTEGER, rev REAL);\nINSERT INTO buyer_snapshot (segment, orders_cnt, rev)\nSELECT c.segment, COUNT(*), ROUND(SUM(o.total_amount), 2)\nFROM orders o\nJOIN customers c ON c.customer_id = o.customer_id\nWHERE o.status = 'completed'\nGROUP BY c.segment;\nSELECT * FROM buyer_snapshot ORDER BY rev DESC;",
      },
      {
        title: 'Cross-Dialect Safe Cleanup & Portable Cohort Projection',
        explanation: 'Combines portable `COALESCE` and `SUBSTR` formatting across SaaS organizations.',
        datasetId: 'saas',
        sql: "SELECT o.org_id, o.org_name, SUBSTR(s.started_at, 1, 7) AS start_month,\n       COALESCE(s.churned_at, 'Active') AS status_or_churn_date\nFROM organizations o\nJOIN subscriptions s ON s.org_id = o.org_id\nORDER BY s.started_at ASC;",
      },
    ],
    knowledgeCheck: [
      {
        question: 'Which habit protects production tables most effectively before executing `DELETE FROM orders ...`?',
        options: [
          'Running DELETE twice to confirm',
          'Running an identical `SELECT * FROM orders WHERE ...` first to verify affected rows',
          'Omitting WHERE so the table stays clean',
        ],
        correctIndex: 1,
        explanation: 'Previewing exact matched rows with SELECT before mutating catches missing or overly broad WHERE conditions.',
      },
    ],
    relatedChallengeIds: [],
  },
  {
    id: 'l35',
    unitId: 'u07',
    constructTag: 'Multi-CTE & WITH RECURSIVE',
    number: 29,
    title: 'Fan-Out Isolation & Recursive Hierarchies (WITH RECURSIVE)',
    tier: 4,
    tierLabel: 'Subqueries & CTEs',
    durationMinutes: 12,
    summary:
      'Prevent silent 1:N row multiplication across unrelated child tables using independent pre-aggregated CTEs, and traverse referral trees or generate contiguous date/number series with WITH RECURSIVE.',
    instructorBrief: {
      openingPitch:
        'Joining two 1:N child tables directly silently inflates sums by N×M. Independent pre-aggregated CTEs isolate each grain to 1:1 before joining, while WITH RECURSIVE walks arbitrary-depth referral chains cleanly.',
      mentalModel:
        'Think of recursive CTEs as an anchor seed (`SELECT ...`) combined via `UNION ALL` with a step query (`JOIN cte`) capped by a depth guard.',
      checklist: [
        'Always summarize 1:N branches in separate CTEs before joining back to a parent dimension.',
        'Include an anchor member, UNION ALL, recursive step, and termination guard in every WITH RECURSIVE.',
        'Track hierarchy depth (`depth + 1`) to avoid cycles and sort deterministically.',
      ],
    },
    walkthroughDatasetId: 'ecommerce',
    stepByStepWalkthrough: [
      {
        stepNumber: 1,
        title: 'Seed root accounts with depth 0',
        instructorVoice: 'Start with root customers who have `referred_by IS NULL` as the anchor branch.',
        sqlSoFar:
          'WITH RECURSIVE referral_tree AS (\n  SELECT customer_id, full_name, referred_by, 0 AS depth\n  FROM customers\n  WHERE referred_by IS NULL\n)\nSELECT * FROM referral_tree ORDER BY customer_id ASC LIMIT 10;',
        whyThisOrder: 'Testing the anchor branch first confirms base grain and root count.',
      },
      {
        stepNumber: 2,
        title: 'Append recursive child join via UNION ALL',
        instructorVoice: 'Join `customers` back onto `referral_tree` with a depth bound (`rt.depth < 5`).',
        sqlSoFar:
          'WITH RECURSIVE referral_tree AS (\n  SELECT customer_id, full_name, referred_by, 0 AS depth\n  FROM customers\n  WHERE referred_by IS NULL\n  UNION ALL\n  SELECT c.customer_id, c.full_name, c.referred_by, rt.depth + 1\n  FROM customers c\n  JOIN referral_tree rt ON c.referred_by = rt.customer_id\n  WHERE rt.depth < 5\n)\nSELECT depth, COUNT(*) AS customer_count\nFROM referral_tree\nGROUP BY depth\nORDER BY depth ASC;',
        whyThisOrder: 'Aggregating by depth verifies tree propagation cleanly without infinite recursion.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'Anchor query + UNION ALL + self-referencing recursive step',
        mechanism: 'Iteratively expands matching child rows until empty or depth cap reached',
        output: 'Complete hierarchy depths or gap-free integer/date sequences',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Guaranteeing Termination & Preventing Cartesian Fan-Out',
        explanation:
          'Every recursive CTE needs a strict stopping condition (`WHERE n < 10` or `depth < 5`). Meanwhile, multi-CTE joins keep every branch at 1 row per key so metrics never multiply.',
        goodSql:
          'WITH RECURSIVE seq(n) AS (\n  SELECT 1\n  UNION ALL\n  SELECT n + 1 FROM seq WHERE n < 6\n)\nSELECT n FROM seq;',
        comparisonNote: 'Always terminate recursive steps deterministically.',
      },
    ],
    syntaxReference: [
      {
        syntax: 'WITH RECURSIVE tree AS (anchor UNION ALL step) SELECT * FROM tree;',
        purpose: 'Generates synthetic sequences or walks tree-structured foreign keys',
        dialectNote: 'Supported in SQLite, PostgreSQL, MySQL 8+, T-SQL (WITH without RECURSIVE keyword)',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Omitting a depth/limit condition in WITH RECURSIVE',
        whyItFails: 'Cyclic foreign keys cause infinite loops until query memory or iteration limits abort execution.',
        fix: 'Always include an upper-bound predicate (`WHERE depth < 10`).',
      },
    ],
    keyTakeaways: [
      'Pre-aggregate unrelated 1:N tables in independent CTEs before joining onto dimensions.',
      'WITH RECURSIVE pairs an anchor SELECT with a recursive UNION ALL step and termination guard.',
    ],
    examples: [
      {
        title: 'Recursive Customer Referral Depth Breakdown',
        explanation: 'Computes how many buyers sit at each referral generation depth starting from root accounts.',
        datasetId: 'ecommerce',
        sql: 'WITH RECURSIVE referral_tree AS (\n  SELECT customer_id, referred_by, 0 AS depth\n  FROM customers\n  WHERE referred_by IS NULL\n  UNION ALL\n  SELECT c.customer_id, c.referred_by, rt.depth + 1\n  FROM customers c\n  JOIN referral_tree rt ON c.referred_by = rt.customer_id\n  WHERE rt.depth < 6\n)\nSELECT depth, COUNT(*) AS member_count\nFROM referral_tree\nGROUP BY depth\nORDER BY depth ASC;',
      },
      {
        title: 'Generate Contiguous Month Calendar Series & Join Orders',
        explanation: 'Uses WITH RECURSIVE to generate June–September 2025 months so zero-volume months never disappear.',
        datasetId: 'ecommerce',
        sql: "WITH RECURSIVE months(m) AS (\n  SELECT '2025-06'\n  UNION ALL\n  SELECT CASE m\n           WHEN '2025-06' THEN '2025-07'\n           WHEN '2025-07' THEN '2025-08'\n           WHEN '2025-08' THEN '2025-09'\n         END\n  FROM months\n  WHERE m < '2025-09'\n),\nmonthly_rev AS (\n  SELECT SUBSTR(order_date, 1, 7) AS m, ROUND(SUM(total_amount), 2) AS rev\n  FROM orders WHERE status = 'completed'\n  GROUP BY SUBSTR(order_date, 1, 7)\n)\nSELECT months.m AS month, COALESCE(monthly_rev.rev, 0) AS completed_revenue\nFROM months\nLEFT JOIN monthly_rev ON monthly_rev.m = months.m\nORDER BY months.m ASC;",
      },
      {
        title: 'Fan-Out-Free Warehouse Volume & Delayed Checkpoint Audit',
        explanation: 'Aggregates shipments and delivery_logs in separate CTEs per warehouse before joining.',
        datasetId: 'logistics',
        sql: 'WITH ship_stats AS (\n  SELECT warehouse_id, COUNT(*) AS shipment_cnt, ROUND(SUM(weight_kg), 1) AS total_kg\n  FROM shipments GROUP BY warehouse_id\n),\nlog_stats AS (\n  SELECT s.warehouse_id, COUNT(dl.log_id) AS checkpoint_cnt\n  FROM shipments s\n  JOIN delivery_logs dl ON dl.shipment_id = s.shipment_id\n  GROUP BY s.warehouse_id\n)\nSELECT w.hub_code, w.city, COALESCE(ss.shipment_cnt, 0) AS shipments,\n       COALESCE(ss.total_kg, 0) AS total_kg, COALESCE(ls.checkpoint_cnt, 0) AS logs\nFROM warehouses w\nLEFT JOIN ship_stats ss ON ss.warehouse_id = w.warehouse_id\nLEFT JOIN log_stats ls ON ls.warehouse_id = w.warehouse_id\nORDER BY shipments DESC, w.hub_code ASC;',
      },
      {
        title: 'Creator Track Count vs Stream Volume Reconciliation',
        explanation: 'Isolates track catalog counts and stream counts in dual CTEs per creator.',
        datasetId: 'media',
        sql: 'WITH track_cnt AS (\n  SELECT creator_id, COUNT(*) AS tracks_published FROM tracks GROUP BY creator_id\n),\nstream_cnt AS (\n  SELECT t.creator_id, COUNT(s.stream_id) AS total_streams\n  FROM tracks t JOIN streams s ON s.track_id = t.track_id\n  GROUP BY t.creator_id\n)\nSELECT c.creator_name, c.primary_genre,\n       COALESCE(tc.tracks_published, 0) AS tracks_published,\n       COALESCE(sc.total_streams, 0) AS total_streams\nFROM creators c\nLEFT JOIN track_cnt tc ON tc.creator_id = c.creator_id\nLEFT JOIN stream_cnt sc ON sc.creator_id = c.creator_id\nORDER BY total_streams DESC, c.creator_id ASC;',
      },
    ],
    knowledgeCheck: [
      {
        question: 'Why aggregate two 1:N child tables in separate CTEs instead of joining both directly to the parent table?',
        options: [
          'SQLite forbids joining three tables',
          'Joining two independent 1:N tables produces N × M row multiplication that inflates SUM and COUNT',
          'CTEs automatically create permanent database indexes',
        ],
        correctIndex: 1,
        explanation: 'Reducing each child table to 1 row per parent key inside its own CTE prevents Cartesian fan-out.',
      },
    ],
    relatedChallengeIds: ['c15', 'c23'],
  },
  {
    id: 'l36',
    unitId: 'u10',
    constructTag: 'Temp Staging, DML & ON CONFLICT',
    number: 36,
    title: 'Transactional Staging, Scoped DML & Idempotent Upserts',
    tier: 5,
    tierLabel: 'Window & Optimization',
    durationMinutes: 12,
    summary:
      'Isolate mutations inside temporary staging tables, execute scoped INSERT/UPDATE/DELETE statements, wrap multi-step writes in transactions, and handle duplicate keys cleanly via ON CONFLICT upserts.',
    instructorBrief: {
      openingPitch:
        'Production data pipelines never run blind mutations directly on live tables. Engineers stage target slices inside guarded TEMP tables, enforce idempotency with ON CONFLICT DO UPDATE, and verify exact final state before committing.',
      mentalModel:
        'An UPSERT (`INSERT ... ON CONFLICT(pk) DO UPDATE`) makes pipeline reruns safe: new keys insert once, while duplicate keys deterministically refresh their metrics.',
      checklist: [
        'Use `DROP TABLE IF EXISTS` before `CREATE TEMP TABLE` so scripts rerun cleanly.',
        'Always verify affected rows with `SELECT` inside the staging pipeline.',
        'Use `ON CONFLICT(key) DO UPDATE SET ...` for idempotent incremental loads.',
      ],
    },
    walkthroughDatasetId: 'fintech',
    stepByStepWalkthrough: [
      {
        stepNumber: 1,
        title: 'Stage pending rows into an isolated TEMP table',
        instructorVoice: 'Materialize only pending transactions into `pending_stage` so core tables stay untouched.',
        sqlSoFar:
          "DROP TABLE IF EXISTS pending_stage;\nCREATE TEMP TABLE pending_stage AS\nSELECT tx_id, account_id, amount_usd, status\nFROM transactions\nWHERE status = 'pending';\nSELECT * FROM pending_stage ORDER BY tx_id ASC LIMIT 10;",
        whyThisOrder: 'Inspecting the staged slice confirms exact batch scope before mutating.',
      },
      {
        stepNumber: 2,
        title: 'Apply scoped UPDATE & verify output state',
        instructorVoice: 'Promote qualifying pending rows to `settled` and query the reconciled stage.',
        sqlSoFar:
          "DROP TABLE IF EXISTS pending_stage;\nCREATE TEMP TABLE pending_stage AS\nSELECT tx_id, account_id, amount_usd, status\nFROM transactions\nWHERE status = 'pending';\nUPDATE pending_stage SET status = 'settled' WHERE amount_usd > -2000;\nSELECT tx_id, account_id, amount_usd, status FROM pending_stage ORDER BY tx_id ASC LIMIT 10;",
        whyThisOrder: 'Filtering inside UPDATE prevents unintended rows from mutating.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'INSERT ... ON CONFLICT(key) DO UPDATE SET val = excluded.val',
        mechanism: 'Engine checks unique/primary key index on insert and updates colliding row atomically',
        output: 'Idempotent state free of duplicate-key constraint crashes',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Idempotent Upserts with `excluded` in SQLite & PostgreSQL',
        explanation:
          'When re-ingesting daily summary metrics, `ON CONFLICT(id) DO UPDATE SET metric = excluded.metric` updates existing keys using the incoming row values without creating duplicates.',
        goodSql:
          "DROP TABLE IF EXISTS kpi_cache;\nCREATE TEMP TABLE kpi_cache (segment TEXT PRIMARY KEY, buyer_cnt INTEGER);\nINSERT INTO kpi_cache VALUES ('Enterprise', 10), ('Pro', 20)\nON CONFLICT(segment) DO UPDATE SET buyer_cnt = excluded.buyer_cnt;\nSELECT * FROM kpi_cache ORDER BY segment ASC;",
        comparisonNote: 'Rerunning identical upserts leaves kpi_cache in the exact same state.',
      },
    ],
    syntaxReference: [
      {
        syntax: 'INSERT INTO tbl(...) VALUES (...) ON CONFLICT(pk) DO UPDATE SET col = excluded.col;',
        purpose: 'Performs atomic insert-or-update without duplicate primary key errors',
        dialectNote: 'Identical syntax in SQLite 3.24+ and PostgreSQL 9.5+',
      },
      {
        syntax: 'DELETE FROM tbl WHERE condition;',
        purpose: 'Removes targeted rows matching a tested predicate',
        dialectNote: 'Always preview matched rows with SELECT first',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Forgetting `ON CONFLICT` target column list',
        whyItFails: 'SQLite/Postgres needs the explicit conflict key `(pk_col)` for `DO UPDATE SET`.',
        fix: 'Specify `ON CONFLICT(primary_key_col) DO UPDATE SET ...`.',
      },
    ],
    keyTakeaways: [
      'Stage mutations in TEMP tables with `DROP TABLE IF EXISTS` for repeatable verification.',
      'Use `ON CONFLICT(...) DO UPDATE SET` for idempotent incremental loads.',
    ],
    examples: [
      {
        title: 'Idempotent ON CONFLICT Upsert in Temp Staging',
        explanation: 'Inserts baseline segment targets then refreshes one segment atomically via `excluded`.',
        datasetId: 'ecommerce',
        sql: "DROP TABLE IF EXISTS segment_targets;\nCREATE TEMP TABLE segment_targets (segment TEXT PRIMARY KEY, min_spend REAL);\nINSERT INTO segment_targets VALUES ('Enterprise', 1000.0), ('Pro', 400.0);\nINSERT INTO segment_targets VALUES ('Enterprise', 1500.0), ('Consumer', 150.0)\nON CONFLICT(segment) DO UPDATE SET min_spend = excluded.min_spend;\nSELECT segment, min_spend FROM segment_targets ORDER BY min_spend DESC;",
      },
      {
        title: 'Scoped Batch Status Promotion in FinTech Staging',
        explanation: 'Stages pending transactions and updates records within the clearance threshold.',
        datasetId: 'fintech',
        sql: "DROP TABLE IF EXISTS clearing_batch;\nCREATE TEMP TABLE clearing_batch AS\nSELECT tx_id, account_id, amount_usd, status FROM transactions WHERE status = 'pending';\nUPDATE clearing_batch SET status = 'settled' WHERE ABS(amount_usd) <= 1500;\nSELECT status, COUNT(*) AS row_cnt FROM clearing_batch GROUP BY status ORDER BY status ASC;",
      },
      {
        title: 'Conditional DELETE Cleanup in Logistics Staging',
        explanation: 'Copies shipments into temp staging, deletes cancelled/in-transit nulls, and audits counts.',
        datasetId: 'logistics',
        sql: "DROP TABLE IF EXISTS delivered_stage;\nCREATE TEMP TABLE delivered_stage AS\nSELECT shipment_id, carrier_id, sla_hours, actual_hours FROM shipments;\nDELETE FROM delivered_stage WHERE actual_hours IS NULL;\nSELECT COUNT(*) AS remaining_delivered FROM delivered_stage;",
      },
      {
        title: 'INSERT OR IGNORE Duplicate Protection',
        explanation: 'Prevents constraint errors when loading overlapping country lists into a UNIQUE staging table.',
        datasetId: 'media',
        sql: "DROP TABLE IF EXISTS active_markets;\nCREATE TEMP TABLE active_markets (country TEXT PRIMARY KEY);\nINSERT OR IGNORE INTO active_markets (country)\nSELECT country FROM listeners;\nSELECT country FROM active_markets ORDER BY country ASC;",
      },
    ],
    knowledgeCheck: [
      {
        question: 'In `ON CONFLICT(id) DO UPDATE SET total = excluded.total`, what does `excluded` reference?',
        options: [
          'The old row deleted from the table',
          'The newly proposed incoming row that triggered the conflict',
          'All rows missing a PRIMARY KEY',
        ],
        correctIndex: 1,
        explanation: '`excluded` holds the column values of the incoming row that failed the uniqueness check.',
      },
    ],
    relatedChallengeIds: [],
  },
];
