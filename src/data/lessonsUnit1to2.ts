import type { LessonDefinition } from '../types';

export const LESSONS_UNIT_1_TO_2: LessonDefinition[] = [
  {
    id: 'l01',
    unitId: 'u01',
    constructTag: 'FROM & Execution Order',
    number: 1,
    title: 'FROM Clause & Logical Query Execution Order',
    tier: 1,
    tierLabel: 'Foundations',
    durationMinutes: 10,
    summary:
      'Master the true order the database engine reads every SQL query (FROM → WHERE → GROUP BY → HAVING → WINDOW → SELECT → DISTINCT → ORDER BY → LIMIT), why SELECT aliases fail in WHERE, and how grain starts at FROM.',
    instructorBrief: {
      openingPitch:
        'Ninety percent of early SQL confusion happens because humans read top-to-bottom starting with SELECT, while the database engine executes starting with FROM. Once you read every query in logical engine order, alias errors and filtering bugs vanish immediately.',
      mentalModel:
        'Think of a factory floor: FROM brings the raw crates onto the line, WHERE removes defective crates early, SELECT packs and labels the boxes, and ORDER BY + LIMIT ships the sorted manifest.',
      checklist: [
        'Always read or write FROM first to confirm table name and what one row represents (table grain).',
        'Bind short, unambiguous table aliases (such as p for products) inside FROM.',
        'Keep SELECT aliases out of WHERE—repeat the raw expression or wrap the step in a CTE.',
      ],
    },
    walkthroughDatasetId: 'ecommerce',
    stepByStepWalkthrough: [
      {
        stepNumber: 1,
        title: 'Inspect source grain from FROM products',
        instructorVoice:
          'Anchor on the source table first. Confirming the exact schema of products reveals one row equals one retail SKU.',
        sqlSoFar:
          'SELECT product_id, product_name, category, unit_price, unit_cost\nFROM products\nLIMIT 5;',
        whyThisOrder: 'Checking row grain prevents downstream join or math mistakes.',
      },
      {
        stepNumber: 2,
        title: 'Filter before computing aliases inside WHERE',
        instructorVoice:
          'Notice we write unit_price - unit_cost > 100 in WHERE rather than referencing unit_margin—because WHERE runs before SELECT creates any alias.',
        sqlSoFar:
          'SELECT product_id, product_name, category, unit_price, unit_cost\nFROM products\nWHERE unit_price - unit_cost > 100;',
        whyThisOrder: 'WHERE evaluates raw columns before SELECT projections exist.',
      },
      {
        stepNumber: 3,
        title: 'Compute expressions and sort by SELECT alias in ORDER BY',
        instructorVoice:
          'Now compute unit_margin in SELECT. Because ORDER BY runs after SELECT, sorting by unit_margin DESC works cleanly.',
        sqlSoFar:
          'SELECT product_id, product_name, category,\n       ROUND(unit_price - unit_cost, 2) AS unit_margin\nFROM products\nWHERE unit_price - unit_cost > 100\nORDER BY unit_margin DESC, product_id ASC;',
        whyThisOrder: 'ORDER BY sees every SELECT alias; adding product_id breaks ties.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'Stored table on disk',
        mechanism: 'FROM table loads the working stream and registers table aliases',
        output: 'Unfiltered base row stream at table grain',
      },
      {
        input: 'Base row stream',
        mechanism: 'WHERE tests boolean conditions per row using base columns',
        output: 'Shrunk row stream ready for grouping or SELECT projection',
      },
      {
        input: 'Projected tuples',
        mechanism: 'ORDER BY sorts rows using raw columns or SELECT aliases; LIMIT slices N',
        output: 'Final ordered result set',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Written Syntax Order vs Engine Execution Order',
        explanation:
          'SQL forces you to type SELECT at line 1, yet SELECT is step 6 in evaluation order. Any alias defined in SELECT is invisible to FROM, WHERE, GROUP BY, and HAVING in standard SQL.',
        badSql:
          'SELECT product_name, unit_price - unit_cost AS margin\nFROM products\nWHERE margin > 100;',
        goodSql:
          'SELECT product_name, unit_price - unit_cost AS margin\nFROM products\nWHERE unit_price - unit_cost > 100\nORDER BY margin DESC;',
        comparisonNote:
          'Use raw expressions in WHERE, while freely sorting by SELECT aliases in ORDER BY.',
      },
    ],
    syntaxReference: [
      {
        syntax: 'FROM table_name AS alias',
        purpose: 'Identifies source relation and assigns a short qualifier',
        dialectNote: 'Oracle omits AS before table aliases (FROM products p)',
      },
      {
        syntax: 'FROM t1 ... WHERE ... SELECT ... ORDER BY ... LIMIT n',
        purpose: 'Standard written clause skeleton',
        dialectNote: 'All SQL dialects preserve identical logical order',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Filtering on a SELECT alias inside WHERE',
        whyItFails: 'WHERE executes before SELECT creates output column aliases.',
        fix: 'Duplicate the formula in WHERE or wrap the calculation in a CTE.',
      },
      {
        mistake: 'Forgetting table qualifiers on joined tables later',
        whyItFails: 'Ambiguous column errors appear as soon as two tables share a column name like country.',
        fix: 'Establish clear short aliases in FROM right from your first draft.',
      },
    ],
    keyTakeaways: [
      'Logical execution runs FROM/JOIN → WHERE → GROUP BY → HAVING → WINDOW → SELECT → DISTINCT → ORDER BY → LIMIT.',
      'Table aliases defined in FROM work everywhere inside that query block.',
      'SELECT column aliases exist only in ORDER BY (and outer queries), never in WHERE.',
    ],
    examples: [
      {
        title: 'Table Aliasing & Execution Order on Products',
        explanation: 'Uses FROM alias p, filters raw margin in WHERE, and sorts by SELECT alias.',
        datasetId: 'ecommerce',
        sql: "SELECT p.product_id, p.product_name,\n       ROUND(p.unit_price - p.unit_cost, 2) AS margin\nFROM products p\nWHERE p.unit_price - p.unit_cost >= 100\nORDER BY margin DESC, p.product_id ASC;",
      },
      {
        title: 'FROM Physicians Registry Inspection',
        explanation: 'Anchors on doctors table d and filters high-fee consults before sorting.',
        datasetId: 'healthcare',
        sql: "SELECT d.doctor_id, d.doctor_name, d.specialty, d.consult_fee\nFROM doctors d\nWHERE d.consult_fee >= 200\nORDER BY d.consult_fee DESC, d.doctor_id ASC;",
      },
      {
        title: 'FROM Freight Shipments Early Filter',
        explanation: 'Computes SLA variance in SELECT while filtering completed deliveries in WHERE.',
        datasetId: 'logistics',
        sql: "SELECT s.shipment_id, s.sla_hours, s.actual_hours,\n       (s.actual_hours - s.sla_hours) AS delay_hours\nFROM shipments s\nWHERE s.actual_hours > s.sla_hours\nORDER BY delay_hours DESC;",
      },
      {
        title: 'FROM Subscriptions MRR Projection',
        explanation: 'Calculates annualized ARR from monthly MRR after filtering active contracts.',
        datasetId: 'saas',
        sql: "SELECT sub.sub_id, sub.plan_tier, sub.mrr_usd,\n       ROUND(sub.mrr_usd * 12, 2) AS arr_usd\nFROM subscriptions sub\nWHERE sub.churned_at IS NULL\nORDER BY arr_usd DESC, sub.sub_id ASC;",
      },
    ],
    knowledgeCheck: [
      {
        question: 'Which clause is logically evaluated FIRST when the SQL engine runs a SELECT query?',
        options: ['SELECT', 'WHERE', 'FROM', 'ORDER BY'],
        correctIndex: 2,
        explanation: 'FROM loads the source tables and binds table aliases before WHERE, SELECT, or ORDER BY run.',
      },
    ],
    relatedChallengeIds: ['c01'],
  },
  {
    id: 'l02',
    unitId: 'u01',
    constructTag: 'SELECT & Aliases',
    number: 2,
    title: 'SELECT Projections, Computed Expressions & AS Aliases',
    tier: 1,
    tierLabel: 'Foundations',
    durationMinutes: 9,
    summary:
      'Control exactly which columns leave the database with explicit SELECT projections, inline arithmetic, constants, and clean AS aliases—and understand why SELECT * hurts production workloads.',
    instructorBrief: {
      openingPitch:
        'SELECT is not merely picking columns—it is shaping the contract between the database and every caller downstream. Naming every derived column with clean snake_case AS aliases prevents fragile reports.',
      mentalModel:
        'SELECT works like a custom shipping manifest: you list only the exact fields needed, rename cryptic codes into clear business terms, and never dump the whole warehouse via SELECT *.',
      checklist: [
        'Explicitly list required columns in production queries instead of SELECT *.',
        'Always give computed expressions a readable AS alias.',
        'Use single quotes for string literals and double quotes only if an alias has spaces (avoid spaces when possible).',
      ],
    },
    walkthroughDatasetId: 'healthcare',
    stepByStepWalkthrough: [
      {
        stepNumber: 1,
        title: 'Project explicit columns only',
        instructorVoice: 'Start by naming only needed columns from doctors instead of SELECT *.',
        sqlSoFar:
          'SELECT doctor_id, doctor_name, specialty, consult_fee\nFROM doctors;',
        whyThisOrder: 'Narrow projections allow covering indexes and prevent schema-drift breakage.',
      },
      {
        stepNumber: 2,
        title: 'Add inline arithmetic and constant metadata',
        instructorVoice:
          'Compute a 10% after-hours consult surcharge and label both raw and adjusted fees with AS aliases.',
        sqlSoFar:
          'SELECT doctor_id, doctor_name, specialty,\n       consult_fee AS base_fee,\n       ROUND(consult_fee * 1.10, 2) AS after_hours_fee\nFROM doctors\nORDER BY after_hours_fee DESC;',
        whyThisOrder: 'Clear aliases document exact output column contracts.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'Filtered table rows with 6+ stored columns',
        mechanism: 'SELECT col1, expr AS alias projects and transforms columns per row',
        output: 'Compact result tuple with exact required schema',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Why Explicit Projection Beats SELECT *',
        explanation:
          'SELECT * blocks covering index scans (forcing disk heap reads for unrequested columns), bloats memory/network transfers, and breaks pipelines when new columns are added to a table.',
        badSql: 'SELECT * FROM orders WHERE status = \'completed\';',
        goodSql:
          "SELECT order_id, customer_id, order_date, total_amount\nFROM orders\nWHERE status = 'completed';",
        comparisonNote: 'Listing columns guarantees stability and faster execution plans.',
      },
    ],
    syntaxReference: [
      {
        syntax: 'SELECT col1, col2 AS clean_name, (col3 * 2) AS doubled',
        purpose: 'Projects columns and computed expressions with aliases',
        dialectNote: 'All 5 dialects',
      },
      {
        syntax: "SELECT 'USD' AS currency, 100 AS weight",
        purpose: 'Attaches constant literal columns to each row',
        dialectNote: 'Use single quotes for string literals',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Mixing up single quotes vs double quotes',
        whyItFails: "Double quotes mean identifier/column in ANSI SQL & PostgreSQL; single quotes mean text literals ('US').",
        fix: 'Always use single quotes around string values and snake_case unquoted AS aliases.',
      },
    ],
    keyTakeaways: [
      'Explicit column lists protect downstream apps from table schema changes.',
      'Every formula in SELECT should receive an unambiguous AS alias.',
      'Covering indexes only accelerate queries when SELECT requests indexed columns only.',
    ],
    examples: [
      {
        title: 'Product Margin Percentage Projection',
        explanation: 'Computes dollar margin and percentage margin cleanly with AS aliases.',
        datasetId: 'ecommerce',
        sql: 'SELECT product_name, unit_price, unit_cost,\n       ROUND(unit_price - unit_cost, 2) AS gross_profit,\n       ROUND(100.0 * (unit_price - unit_cost) / unit_price, 1) AS margin_pct\nFROM products\nORDER BY margin_pct DESC;',
      },
      {
        title: 'Doctor Fee Projection With Campus Code',
        explanation: 'Projects attending physicians with derived after-hours rate.',
        datasetId: 'healthcare',
        sql: 'SELECT doctor_id, doctor_name, clinic_campus,\n       consult_fee AS standard_fee,\n       ROUND(consult_fee * 1.15, 2) AS urgent_fee\nFROM doctors\nORDER BY standard_fee DESC;',
      },
      {
        title: 'Track Duration in Minutes',
        explanation: 'Converts seconds into decimal minutes inside SELECT projection.',
        datasetId: 'media',
        sql: 'SELECT track_id, title, duration_sec,\n       ROUND(duration_sec / 60.0, 2) AS duration_min\nFROM tracks\nORDER BY duration_sec DESC;',
      },
      {
        title: 'Account Type Projection With Constant Environment Tag',
        explanation: 'Adds literal audit metadata alongside account attributes.',
        datasetId: 'fintech',
        sql: "SELECT 'LEDGER_V1' AS source_system, account_id, holder_name, account_type, kyc_tier\nFROM accounts\nORDER BY account_id ASC;",
      },
    ],
    knowledgeCheck: [
      {
        question: 'Why should production analytics queries avoid SELECT *?',
        options: [
          'SELECT * cannot run in SQLite',
          'It prevents covering-index optimization and breaks schemas when columns change',
          'SELECT * skips WHERE clauses',
          'SELECT * disables ORDER BY',
        ],
        correctIndex: 1,
        explanation: 'Pulling unrequested columns adds I/O overhead and prevents covering indexes.',
      },
    ],
    relatedChallengeIds: ['c01'],
  },
  {
    id: 'l03',
    unitId: 'u01',
    constructTag: 'DISTINCT',
    number: 3,
    title: 'DISTINCT: Eliminating Duplicate Output Tuples',
    tier: 1,
    tierLabel: 'Foundations',
    durationMinutes: 8,
    summary:
      'Use SELECT DISTINCT to extract unique values or unique multi-column combinations, understand why DISTINCT applies to the entire row, and know when GROUP BY or ROW_NUMBER is better.',
    instructorBrief: {
      openingPitch:
        'Beginners often treat DISTINCT like a magic eraser for messy joins. In reality, DISTINCT tells the engine to sort or hash the entire projected row and keep one copy of each unique tuple—which carries a real compute cost.',
      mentalModel:
        'Imagine stapling all selected columns of a row together as a single composite ID badge: DISTINCT keeps one person per unique full badge.',
      checklist: [
        'Use SELECT DISTINCT on narrow dimension lookups (countries, specialties, statuses).',
        'Remember DISTINCT operates across ALL columns listed in SELECT, not just the first.',
        'Do not slap DISTINCT on a broken join to hide duplicate rows—fix the join cardinality instead.',
      ],
    },
    walkthroughDatasetId: 'saas',
    stepByStepWalkthrough: [
      {
        stepNumber: 1,
        title: 'Inspect repeating categorical values',
        instructorVoice: 'Look at usage_events—event_name repeats on almost every row.',
        sqlSoFar: 'SELECT event_name FROM usage_events ORDER BY event_name;',
        whyThisOrder: 'Seeing duplicates makes deduplication concrete.',
      },
      {
        stepNumber: 2,
        title: 'Apply DISTINCT on single and multi-column tuples',
        instructorVoice: 'Add DISTINCT to collapse duplicate (industry, region) pairs cleanly.',
        sqlSoFar:
          'SELECT DISTINCT industry, region\nFROM organizations\nORDER BY region ASC, industry ASC;',
        whyThisOrder: 'DISTINCT runs right after SELECT and before ORDER BY.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'Projected output rows with repeats',
        mechanism: 'DISTINCT hashes/sorts full projected tuples and drops exact duplicates',
        output: 'Unique combinations only',
      },
    ],
    deepDiveSections: [
      {
        heading: 'DISTINCT Scope Covers Every Projected Column',
        explanation:
          'Writing SELECT DISTINCT customer_id, status does NOT give one row per customer—it gives one row per unique (customer_id, status) pair. A customer with completed and cancelled orders still appears twice.',
        badSql: '-- Expecting 1 row per customer, actually returns multiple rows if statuses differ\nSELECT DISTINCT customer_id, status FROM orders;',
        goodSql:
          'SELECT DISTINCT country, segment\nFROM customers\nORDER BY country ASC, segment ASC;',
        comparisonNote: 'Project only the columns whose combination defines uniqueness.',
      },
    ],
    syntaxReference: [
      {
        syntax: 'SELECT DISTINCT col1, col2 FROM table',
        purpose: 'Deduplicates combined column combinations',
        dialectNote: 'PostgreSQL also supports DISTINCT ON (col1) for first-per-group',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Using DISTINCT to paper over accidental many-to-many join fan-out',
        whyItFails: 'Hides data modeling bugs and burns CPU sorting bloated intermediate rows.',
        fix: 'Deduplicate or aggregate child tables before joining.',
      },
    ],
    keyTakeaways: [
      'DISTINCT deduplicates the full row tuple projected by SELECT.',
      'DISTINCT treats NULL values as equal to each other (keeps at most one NULL bucket).',
      'COUNT(DISTINCT col) counts unique non-NULL values without collapsing outer rows awkwardly.',
    ],
    examples: [
      {
        title: 'Unique Industry & Region Matrix',
        explanation: 'Finds every active market pair in B2B organizations.',
        datasetId: 'saas',
        sql: 'SELECT DISTINCT industry, region\nFROM organizations\nORDER BY region ASC, industry ASC;',
      },
      {
        title: 'Unique Customer Country & Segment Tiers',
        explanation: 'Lists distinct geographic and buyer tier combinations.',
        datasetId: 'ecommerce',
        sql: 'SELECT DISTINCT country, segment\nFROM customers\nORDER BY country ASC, segment ASC;',
      },
      {
        title: 'Distinct Clinic Specialty & Campus Map',
        explanation: 'Shows which medical specialties operate on which hospital campuses.',
        datasetId: 'healthcare',
        sql: 'SELECT DISTINCT specialty, clinic_campus\nFROM doctors\nORDER BY clinic_campus ASC, specialty ASC;',
      },
      {
        title: 'Unique Listener Plan & Country Cohorts',
        explanation: 'Surfaces all represented subscription plans across countries.',
        datasetId: 'media',
        sql: 'SELECT DISTINCT plan, country\nFROM listeners\nORDER BY country ASC, plan ASC;',
      },
    ],
    knowledgeCheck: [
      {
        question: 'If customer 1 has both a completed and a pending order, how many rows does SELECT DISTINCT customer_id, status FROM orders WHERE customer_id = 1 return?',
        options: ['0 rows', '1 row', '2 rows', 'Syntax error'],
        correctIndex: 2,
        explanation: 'DISTINCT checks the combined pair (customer_id, status), which has two distinct pairs.',
      },
    ],
    relatedChallengeIds: ['c03'],
  },
  {
    id: 'l04',
    unitId: 'u01',
    constructTag: 'WHERE Comparisons',
    number: 4,
    title: 'WHERE Clause & Comparison Operators (=, <>, <, <=, >, >=)',
    tier: 1,
    tierLabel: 'Foundations',
    durationMinutes: 10,
    summary:
      'Filter individual rows before aggregation or sorting using exact equality, inequality (<> / !=), numeric thresholds, and ISO-8601 date string comparisons.',
    instructorBrief: {
      openingPitch:
        'Filtering early with WHERE is the single biggest lever for query speed and accuracy. By eliminating irrelevant rows at step 2, every downstream calculation operates on clean signal.',
      mentalModel:
        'WHERE acts as a row-by-row security gate: each row presents its attributes; only rows evaluating to TRUE walk through.',
      checklist: [
        'Use ISO-8601 YYYY-MM-DD strings so chronological < / >= comparisons match string sorting.',
        'Both <> and != mean not equal; <> is ANSI standard across all engines.',
        'Remember NULL fails = and <> checks—use IS NULL explicitly when needed.',
      ],
    },
    walkthroughDatasetId: 'ecommerce',
    stepByStepWalkthrough: [
      {
        stepNumber: 1,
        title: 'Test exact status equality',
        instructorVoice: "Filter orders down to status = 'completed'.",
        sqlSoFar:
          "SELECT order_id, customer_id, order_date, total_amount\nFROM orders\nWHERE status = 'completed';",
        whyThisOrder: 'Single-quoted string literals must match exact casing in SQLite/PostgreSQL.',
      },
      {
        stepNumber: 2,
        title: 'Combine numeric and ISO date comparisons',
        instructorVoice: 'Keep high-value completed orders posted on or after July 2025.',
        sqlSoFar:
          "SELECT order_id, customer_id, order_date, total_amount\nFROM orders\nWHERE status = 'completed'\n  AND total_amount >= 300\n  AND order_date >= '2025-07-01'\nORDER BY total_amount DESC;",
        whyThisOrder: 'ISO-8601 text dates sort identically to calendar dates.',
      },
    ],
    whatMakesWhat: [
      {
        input: '15 orders across all statuses',
        mechanism: "WHERE status <> 'cancelled' AND total_amount >= 300",
        output: 'Only non-cancelled orders >= $300 survive',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Why ISO Dates (YYYY-MM-DD) Work With Comparisons',
        explanation:
          'When dates are formatted strictly as YYYY-MM-DD, alphabetical order matches chronological order, allowing fast index-friendly >= and < comparisons without date parsing functions.',
        goodSql:
          "SELECT order_id, order_date, total_amount\nFROM orders\nWHERE order_date >= '2025-08-01' AND status = 'completed'\nORDER BY order_date ASC;",
        comparisonNote: 'Never store MM/DD/YYYY strings for comparison queries.',
      },
    ],
    syntaxReference: [
      {
        syntax: 'WHERE col = val | col <> val | col != val',
        purpose: 'Equality and inequality row predicates',
        dialectNote: '<> works in SQLite, PostgreSQL, MySQL, T-SQL, Oracle',
      },
      {
        syntax: 'WHERE num_col >= 100 AND date_col < \'2025-09-01\'',
        purpose: 'Numeric and chronological range bounds',
        dialectNote: 'All 5 dialects',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Using == instead of = for equality',
        whyItFails: 'SQL uses single = for equality testing (unlike Python/JavaScript ==).',
        fix: 'Always write a single = in SQL predicates.',
      },
    ],
    keyTakeaways: [
      'WHERE filters rows individually before any GROUP BY or SELECT alias runs.',
      'Single = tests equality; <> or != tests inequality.',
      'Only rows where the WHERE expression evaluates to TRUE (not FALSE or UNKNOWN) pass through.',
    ],
    examples: [
      {
        title: 'High-Value Completed Orders',
        explanation: 'Filters completed orders with total_amount >= 350.',
        datasetId: 'ecommerce',
        sql: "SELECT order_id, customer_id, order_date, total_amount\nFROM orders\nWHERE status = 'completed' AND total_amount >= 350\nORDER BY total_amount DESC;",
      },
      {
        title: 'Senior Outpatient Cohort Lookup',
        explanation: 'Finds patients born before 1980 using < comparison.',
        datasetId: 'healthcare',
        sql: 'SELECT patient_id, full_name, birth_year, city\nFROM patients\nWHERE birth_year < 1980\nORDER BY birth_year ASC;',
      },
      {
        title: 'High-Cost Air/Ground Carrier Rates',
        explanation: 'Excludes Ocean transport with <> and filters rate threshold.',
        datasetId: 'logistics',
        sql: "SELECT carrier_id, carrier_name, transport_mode, cost_per_kg\nFROM carriers\nWHERE transport_mode <> 'Ocean' AND cost_per_kg >= 1.50\nORDER BY cost_per_kg DESC;",
      },
      {
        title: 'Large Settled Debits Audit',
        explanation: 'Filters settled debit rows whose signed negative amount is <= -2000.',
        datasetId: 'fintech',
        sql: "SELECT tx_id, account_id, amount_usd, tx_date\nFROM transactions\nWHERE tx_type = 'debit' AND status = 'settled' AND amount_usd <= -2000\nORDER BY amount_usd ASC;",
      },
    ],
    knowledgeCheck: [
      {
        question: 'Which operator is ANSI-standard "not equal to" across every SQL dialect?',
        options: ['!==', '<>', 'NOT =', '=/='],
        correctIndex: 1,
        explanation: '<> is standard ANSI SQL supported across SQLite, PostgreSQL, MySQL, T-SQL, and Oracle.',
      },
    ],
    relatedChallengeIds: ['c01', 'c25'],
  },
  {
    id: 'l05',
    unitId: 'u01',
    constructTag: 'ORDER BY, Tie-Breakers & LIMIT',
    number: 5,
    title: 'Deterministic ORDER BY, Tie-Breakers & LIMIT / OFFSET',
    tier: 1,
    tierLabel: 'Foundations',
    durationMinutes: 9,
    summary:
      'Sort output stably across multiple columns, break ties with unique primary keys, and paginate reliably using LIMIT and OFFSET.',
    instructorBrief: {
      openingPitch:
        'A Top-5 leaderboard without a tie-breaker in ORDER BY is a bug waiting to happen: if items #5 and #6 share the same score, page 1 and page 2 can randomly duplicate or drop rows across runs.',
      mentalModel:
        'Think of ORDER BY as multi-tier filing rules: primary sort sets the rank, and trailing primary-key ASC acts as the final referee whenever two rows tie.',
      checklist: [
        'Specify ASC or DESC explicitly on every ORDER BY column.',
        'End pagination ORDER BY clauses with a unique key (such as order_id ASC).',
        'Remember keyset pagination (WHERE id > last_id LIMIT N) outperforms huge OFFSETs.',
      ],
    },
    walkthroughDatasetId: 'fintech',
    stepByStepWalkthrough: [
      {
        stepNumber: 1,
        title: 'Sort transactions by amount magnitude',
        instructorVoice: 'Notice two transactions can share the same date, so we break ties.',
        sqlSoFar:
          'SELECT tx_id, account_id, tx_type, amount_usd, tx_date\nFROM transactions\nORDER BY tx_date DESC, tx_id ASC;',
        whyThisOrder: 'tx_id ASC guarantees deterministic order when dates match.',
      },
      {
        stepNumber: 2,
        title: 'Slice deterministic pages with LIMIT and OFFSET',
        instructorVoice: 'Add LIMIT 5 OFFSET 0 (or OFFSET 5 for page 2).',
        sqlSoFar:
          'SELECT tx_id, account_id, tx_type, amount_usd, tx_date\nFROM transactions\nORDER BY ABS(amount_usd) DESC, tx_id ASC\nLIMIT 5 OFFSET 0;',
        whyThisOrder: 'LIMIT + OFFSET always slices after ORDER BY finishes sorting.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'Unordered result rows',
        mechanism: 'ORDER BY primary_metric DESC, pk ASC + LIMIT 5 OFFSET 5',
        output: 'Reproducible Page 2 slice of 5 rows',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Dialect Syntax Differences for Row Limiting',
        explanation:
          'SQLite, PostgreSQL, and MySQL use LIMIT n OFFSET m. SQL Server uses TOP n or OFFSET m ROWS FETCH NEXT n ROWS ONLY. Oracle uses FETCH FIRST n ROWS ONLY.',
        goodSql:
          'SELECT product_id, product_name, unit_price\nFROM products\nORDER BY unit_price DESC, product_id ASC\nLIMIT 4 OFFSET 2;',
        comparisonNote: 'Always place ORDER BY directly before LIMIT/OFFSET.',
      },
    ],
    syntaxReference: [
      {
        syntax: 'ORDER BY col1 DESC, col2 ASC',
        purpose: 'Multi-column directional sort',
        dialectNote: 'SQLite sorts NULLs first on ASC; PostgreSQL sorts NULLs last on ASC',
      },
      {
        syntax: 'LIMIT 5 OFFSET 5',
        purpose: 'Skips first 5 rows and returns next 5',
        dialectNote: 'Prefer keyset WHERE id > last_id for huge tables',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Writing LIMIT 5 before ORDER BY',
        whyItFails: 'Syntax error in SQL; LIMIT must follow ORDER BY at the very end.',
        fix: 'Place ORDER BY first, then LIMIT / OFFSET.',
      },
    ],
    keyTakeaways: [
      'LIMIT without ORDER BY produces non-deterministic samples.',
      'Always append a unique primary key as the final tie-breaker in ORDER BY.',
      'OFFSET skips rows linearly; keyset filters scale better on millions of rows.',
    ],
    examples: [
      {
        title: 'Top 5 Largest Transactions With Primary Key Tie-Breaker',
        explanation: 'Ranks financial movements deterministically by magnitude then tx_id.',
        datasetId: 'fintech',
        sql: 'SELECT tx_id, account_id, tx_type, amount_usd, tx_date\nFROM transactions\nORDER BY ABS(amount_usd) DESC, tx_id ASC\nLIMIT 5;',
      },
      {
        title: 'Page 2 of Product Catalog by Price',
        explanation: 'Demonstrates LIMIT 3 OFFSET 3 with product_id tie-breaker.',
        datasetId: 'ecommerce',
        sql: 'SELECT product_id, product_name, category, unit_price\nFROM products\nORDER BY unit_price DESC, product_id ASC\nLIMIT 3 OFFSET 3;',
      },
      {
        title: 'Longest Wait Times Top 4',
        explanation: 'Filters populated wait_minutes and returns top 4 waits deterministically.',
        datasetId: 'healthcare',
        sql: 'SELECT appt_id, patient_id, visit_date, wait_minutes\nFROM appointments\nWHERE wait_minutes IS NOT NULL\nORDER BY wait_minutes DESC, appt_id ASC\nLIMIT 4;',
      },
      {
        title: 'Highest Latency Telemetry Events Page',
        explanation: 'Sorts usage_events by execution duration descending.',
        datasetId: 'saas',
        sql: 'SELECT event_id, org_id, event_name, duration_ms\nFROM usage_events\nORDER BY duration_ms DESC, event_id ASC\nLIMIT 5;',
      },
    ],
    knowledgeCheck: [
      {
        question: 'Why should pagination queries append a unique primary key at the end of ORDER BY?',
        options: [
          'To compress text columns',
          'To ensure deterministic page boundaries when sort metrics tie',
          'To disable LIMIT',
          'SQLite requires primary keys in every SELECT',
        ],
        correctIndex: 1,
        explanation: 'Without a unique tie-breaker, tied rows can swap order between page 1 and page 2.',
      },
    ],
    relatedChallengeIds: ['c01', 'c03'],
  },
  {
    id: 'l06',
    unitId: 'u02',
    constructTag: 'AND / OR / NOT Precedence',
    number: 6,
    title: 'Boolean Precedence: Mastering AND, OR, NOT & Parentheses',
    tier: 1,
    tierLabel: 'Foundations',
    durationMinutes: 9,
    summary:
      'Prevent silent logic leaks caused by SQL operator precedence (NOT binds tightest, then AND, then OR) by explicitly grouping OR branches with parentheses.',
    instructorBrief: {
      openingPitch:
        'Unparenthesized OR inside a WHERE clause is one of the costliest silent bugs in analytics. The query runs with zero errors, yet leaks unauthorized or wrong-country rows because AND bound tighter than OR.',
      mentalModel:
        'AND behaves like multiplication and OR behaves like addition: A OR B AND C evaluates as A OR (B AND C) unless parentheses force (A OR B) AND C.',
      checklist: [
        'Strict SQL precedence is NOT → AND → OR.',
        'Always wrap every OR group inside parentheses when combined with AND.',
        'Test boundary rows to verify neither half of an OR leaked past filters.',
      ],
    },
    walkthroughDatasetId: 'logistics',
    stepByStepWalkthrough: [
      {
        stepNumber: 1,
        title: 'Spot the precedence trap without parentheses',
        instructorVoice:
          "Without parentheses, WHERE warehouse_id = 1 OR warehouse_id = 2 AND sla_hours <= 24 returns ALL warehouse 1 rows regardless of SLA!",
        sqlSoFar:
          'SELECT shipment_id, warehouse_id, sla_hours, weight_kg\nFROM shipments\nWHERE (warehouse_id = 1 OR warehouse_id = 2)\n  AND sla_hours <= 48\nORDER BY shipment_id ASC;',
        whyThisOrder: 'Parentheses force the warehouse filter to apply to both branches before sla_hours.',
      },
    ],
    whatMakesWhat: [
      {
        input: '10 freight shipments',
        mechanism: 'WHERE (warehouse_id = 1 OR warehouse_id = 2) AND sla_hours <= 48',
        output: 'Only fast-SLA shipments from ORD or LAX',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Operator Precedence: NOT > AND > OR',
        explanation:
          'Just like * beats + in arithmetic, AND binds tighter than OR. Whenever you combine AND and OR, wrap the OR options in parentheses.',
        badSql:
          "SELECT full_name, country, segment\nFROM customers\nWHERE country = 'US' OR country = 'CA' AND segment = 'Enterprise';",
        goodSql:
          "SELECT full_name, country, segment\nFROM customers\nWHERE (country = 'US' OR country = 'CA') AND segment = 'Enterprise';",
        comparisonNote: 'Or even cleaner: use country IN (\'US\', \'CA\').',
      },
    ],
    syntaxReference: [
      {
        syntax: 'WHERE (cond_a OR cond_b) AND NOT cond_c',
        purpose: 'Explicitly controls boolean evaluation grouping',
        dialectNote: 'Identical precedence across all SQL engines',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Omitting parentheses around OR conditions mixed with AND',
        whyItFails: 'AND steals one half of the OR, letting unconditioned rows pass through the other side.',
        fix: 'Wrap every OR block in parentheses or convert equality OR chains into IN (...).',
      },
    ],
    keyTakeaways: [
      'Boolean evaluation precedence is NOT first, AND second, OR third.',
      'Whenever AND and OR appear in the same WHERE clause, parenthesize the OR group.',
      'For same-column OR chains, prefer IN (...) for clarity.',
    ],
    examples: [
      {
        title: 'Parenthesized Hub Filter With SLA Constraint',
        explanation: 'Isolates ORD/LAX hubs strictly under <= 48h SLA.',
        datasetId: 'logistics',
        sql: 'SELECT shipment_id, warehouse_id, carrier_id, sla_hours\nFROM shipments\nWHERE (warehouse_id = 1 OR warehouse_id = 2) AND sla_hours <= 48\nORDER BY shipment_id ASC;',
      },
      {
        title: 'North American Non-Consumer Customers',
        explanation: 'Combines parentheses with NOT equality filter.',
        datasetId: 'ecommerce',
        sql: "SELECT customer_id, full_name, country, segment\nFROM customers\nWHERE (country = 'US' OR country = 'CA') AND NOT segment = 'Consumer'\nORDER BY customer_id ASC;",
      },
      {
        title: 'Cardiology or Neurology Physicians Under $270',
        explanation: 'Groups two specialties safely before applying fee cap.',
        datasetId: 'healthcare',
        sql: "SELECT doctor_id, doctor_name, specialty, consult_fee\nFROM doctors\nWHERE (specialty = 'Cardiology' OR specialty = 'Neurology') AND consult_fee < 270\nORDER BY consult_fee DESC;",
      },
      {
        title: 'Settled High Credits or Refunds',
        explanation: 'Filters settled ledger transactions meeting either credit type or large amount.',
        datasetId: 'fintech',
        sql: "SELECT tx_id, tx_type, amount_usd, status\nFROM transactions\nWHERE status = 'settled' AND (tx_type = 'refund' OR amount_usd >= 10000)\nORDER BY tx_id ASC;",
      },
    ],
    knowledgeCheck: [
      {
        question: 'In `WHERE a = 1 OR b = 2 AND c = 3`, which operator evaluates first?',
        options: ['OR', 'AND', 'Left to right strictly', 'Throws syntax error'],
        correctIndex: 1,
        explanation: 'AND has higher precedence than OR, so SQL interprets it as `a = 1 OR (b = 2 AND c = 3)`.',
      },
    ],
    relatedChallengeIds: ['c25', 'c31'],
  },
  {
    id: 'l07',
    unitId: 'u02',
    constructTag: 'IN, NOT IN & BETWEEN',
    number: 7,
    title: 'IN, NOT IN & Inclusive BETWEEN Range Predicates',
    tier: 1,
    tierLabel: 'Foundations',
    durationMinutes: 9,
    summary:
      'Write concise set-membership checks with IN, understand the inclusive bounds of BETWEEN, and avoid the notorious NOT IN + NULL trap.',
    instructorBrief: {
      openingPitch:
        'IN and BETWEEN make predicates cleaner to read than repetitive OR and >=/<= chains—but both carry sharp edges: BETWEEN includes BOTH endpoints (dangerous on timestamps!) and NOT IN collapses to zero rows if a single NULL slips into its list.',
      mentalModel:
        'IN checks membership in a set; BETWEEN low AND high checks closed bracket [low, high]. If any element in a NOT IN list is NULL, the entire test returns UNKNOWN.',
      checklist: [
        'BETWEEN low AND high is strictly inclusive on both bounds (>= low AND <= high).',
        'Never feed a nullable subquery column into NOT IN—use NOT EXISTS instead.',
        'Put lower value first in BETWEEN low AND high.',
      ],
    },
    walkthroughDatasetId: 'ecommerce',
    stepByStepWalkthrough: [
      {
        stepNumber: 1,
        title: 'Replace repetitive ORs with IN',
        instructorVoice: 'IN makes country and status lists concise and mistake-proof.',
        sqlSoFar:
          "SELECT order_id, order_date, status, total_amount\nFROM orders\nWHERE status IN ('completed', 'pending')\n  AND total_amount BETWEEN 200 AND 550\nORDER BY total_amount DESC;",
        whyThisOrder: 'Both $200 and $550 are included by BETWEEN.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'All orders',
        mechanism: "WHERE status IN ('completed', 'pending') AND total_amount BETWEEN 200 AND 550",
        output: 'Non-cancelled mid-to-high tier orders cleanly filtered',
      },
    ],
    deepDiveSections: [
      {
        heading: 'The NOT IN (..., NULL) Silent Wipeout',
        explanation:
          'x NOT IN (1, NULL) expands to x <> 1 AND x <> NULL. Since x <> NULL is always UNKNOWN, the AND returns UNKNOWN for every row—returning 0 rows! Prefer NOT EXISTS whenever NULLs are possible.',
        badSql:
          '-- Dangerous if subquery can emit NULL:\nSELECT customer_id FROM customers WHERE customer_id NOT IN (SELECT referred_by FROM customers);',
        goodSql:
          'SELECT customer_id, full_name\nFROM customers c\nWHERE customer_id NOT IN (1, 2, 3)\nORDER BY customer_id ASC;',
        comparisonNote: 'Literal non-NULL lists are safe with NOT IN; nullable subqueries are NOT.',
      },
    ],
    syntaxReference: [
      {
        syntax: "WHERE col IN ('val1', 'val2', 'val3')",
        purpose: 'Clean equality check against a finite set',
        dialectNote: 'All 5 dialects',
      },
      {
        syntax: 'WHERE col BETWEEN low AND high',
        purpose: 'Inclusive closed interval check [low, high]',
        dialectNote: 'Prefer >= AND < for DATETIME/TIMESTAMP columns',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Using NOT IN (SELECT nullable_col ...)',
        whyItFails: 'A single NULL inside the subquery turns NOT IN into UNKNOWN for every row.',
        fix: 'Filter IS NOT NULL inside the subquery or switch to NOT EXISTS.',
      },
    ],
    keyTakeaways: [
      'IN is shorthand for safe OR equality tests.',
      'BETWEEN is inclusive on both endpoints: x BETWEEN 10 AND 20 equals x >= 10 AND x <= 20.',
      'NOT IN fails silently if any member of the comparison list or subquery is NULL.',
    ],
    examples: [
      {
        title: 'Product Categories in Set With Inclusive Price Band',
        explanation: 'Finds Workspace/Audio products priced inclusively between $150 and $300.',
        datasetId: 'ecommerce',
        sql: "SELECT product_id, product_name, category, unit_price\nFROM products\nWHERE category IN ('Workspace', 'Audio')\n  AND unit_price BETWEEN 150 AND 300\nORDER BY unit_price DESC;",
      },
      {
        title: 'Selected Campuses With Consult Fee Range',
        explanation: 'Uses IN and BETWEEN together on doctors.',
        datasetId: 'healthcare',
        sql: "SELECT doctor_id, doctor_name, clinic_campus, consult_fee\nFROM doctors\nWHERE clinic_campus IN ('Central', 'West')\n  AND consult_fee BETWEEN 140 AND 260\nORDER BY consult_fee ASC;",
      },
      {
        title: 'Usage Events Latency Band',
        explanation: 'Selects product events whose duration falls within 40ms to 500ms.',
        datasetId: 'saas',
        sql: "SELECT event_id, org_id, event_name, duration_ms\nFROM usage_events\nWHERE event_name IN ('api_call', 'deploy_pipeline')\n  AND duration_ms BETWEEN 40 AND 500\nORDER BY duration_ms DESC;",
      },
      {
        title: 'Listeners Outside Free Tier',
        explanation: 'Uses NOT IN safely on non-nullable plan column.',
        datasetId: 'media',
        sql: "SELECT listener_id, username, plan, country\nFROM listeners\nWHERE plan NOT IN ('Free')\n  AND country IN ('US', 'CA', 'DE')\nORDER BY listener_id ASC;",
      },
    ],
    knowledgeCheck: [
      {
        question: 'What does `WHERE unit_price BETWEEN 100 AND 200` match?',
        options: [
          'Only prices strictly > 100 and < 200',
          'Prices >= 100 and <= 200 (both bounds inclusive)',
          'Prices < 100 or > 200',
          'Only exact integers between 100 and 200',
        ],
        correctIndex: 1,
        explanation: 'SQL BETWEEN is always inclusive on both low and high bounds.',
      },
    ],
    relatedChallengeIds: ['c04'],
  },
  {
    id: 'l08',
    unitId: 'u02',
    constructTag: 'LIKE Wildcards & SARGability',
    number: 8,
    title: 'LIKE Pattern Matching (% and _) & Index SARGability',
    tier: 1,
    tierLabel: 'Foundations',
    durationMinutes: 9,
    summary:
      'Match substrings and structured codes with LIKE wildcards (% and _), understand case sensitivity differences across engines, and see why leading wildcards disable B-Tree indexes.',
    instructorBrief: {
      openingPitch:
        'LIKE gives you lightweight pattern matching right inside SQL. But there is a massive performance difference between a prefix pattern (LIKE \'Studio%\') and a leading wildcard (LIKE \'%Studio%\').',
      mentalModel:
        'Think of a printed phone book sorted alphabetically: finding names starting with "Cla%" jumps straight to C; finding names containing "%ara%" forces reading every page cover to cover.',
      checklist: [
        '% matches zero or more characters; _ matches exactly one character.',
        "Prefer prefix LIKE '2025-08%' over leading wildcards '%term%' whenever possible.",
        'Check dialect case rules: SQLite LIKE is ASCII case-insensitive, while PostgreSQL LIKE is case-sensitive (use ILIKE).',
      ],
    },
    walkthroughDatasetId: 'ecommerce',
    stepByStepWalkthrough: [
      {
        stepNumber: 1,
        title: 'Match substring patterns with %',
        instructorVoice: 'Find products containing Studio or Dock anywhere in the title.',
        sqlSoFar:
          "SELECT product_id, product_name, category\nFROM products\nWHERE product_name LIKE '%Studio%' OR product_name LIKE '%Dock%';",
        whyThisOrder: 'Wrapping in % searches any position in the string.',
      },
      {
        stepNumber: 2,
        title: 'Use single-character _ wildcard for fixed patterns',
        instructorVoice: 'Match 2-char country codes or specific August 2025 date patterns with _.',
        sqlSoFar:
          "SELECT order_id, order_date, discount_code\nFROM orders\nWHERE discount_code LIKE 'PRO__'\n   OR order_date LIKE '2025-08-__'\nORDER BY order_id ASC;",
        whyThisOrder: 'Each underscore matches strictly one character.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'Text column strings',
        mechanism: "LIKE 'PRO__' checks prefix PRO + exactly 2 trailing chars",
        output: 'Only PRO20 matches the code pattern',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Prefix LIKE vs Leading-Wildcard LIKE',
        explanation:
          "A pattern like '2025-08%' has a known left prefix so a B-Tree index can seek directly to the range. A pattern like '%2025%' forces a full table scan.",
        badSql: "SELECT full_name, email FROM customers WHERE email LIKE '%northmail.com';",
        goodSql: "SELECT full_name, email FROM customers WHERE full_name LIKE 'Clara%';",
        comparisonNote: 'For substring search at scale, use full-text indexes (FTS5 / GIN trigram).',
      },
    ],
    syntaxReference: [
      {
        syntax: "WHERE col LIKE 'prefix%'",
        purpose: 'Matches zero or more trailing characters (index-capable)',
        dialectNote: 'PostgreSQL ILIKE is case-insensitive',
      },
      {
        syntax: "WHERE col LIKE 'A_C'",
        purpose: 'Underscore matches exactly 1 character',
        dialectNote: 'Use ESCAPE to match literal % or _',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Using = instead of LIKE with % wildcards',
        whyItFails: "col = 'Studio%' looks for a literal percent sign character instead of a wildcard match.",
        fix: 'Use LIKE whenever % or _ wildcards appear.',
      },
    ],
    keyTakeaways: [
      '% matches 0+ arbitrary characters; _ matches strictly 1 character.',
      'Prefix patterns (term%) preserve B-Tree index seeks; leading wildcards (%term) force full scans.',
      'Never wrap LIKE patterns with = operator.',
    ],
    examples: [
      {
        title: 'Product Name Keyword Search',
        explanation: 'Searches for Studio equipment with leading/trailing % wildcards.',
        datasetId: 'ecommerce',
        sql: "SELECT product_id, product_name, category, unit_price\nFROM products\nWHERE product_name LIKE '%Studio%' OR category LIKE 'Audio%';",
      },
      {
        title: 'Fixed-Length Promo Pattern Using _',
        explanation: 'Finds discount codes starting with PRO followed by exactly two characters.',
        datasetId: 'ecommerce',
        sql: "SELECT order_id, order_date, discount_code, total_amount\nFROM orders\nWHERE discount_code LIKE 'PRO__'\nORDER BY order_id ASC;",
      },
      {
        title: 'Medication Dosage Pattern Match',
        explanation: 'Matches prescriptions specifying mg dosages starting with A or L.',
        datasetId: 'healthcare',
        sql: "SELECT rx_id, medication, days_supply\nFROM prescriptions\nWHERE medication LIKE 'A%mg' OR medication LIKE 'L%mg'\nORDER BY rx_id ASC;",
      },
      {
        title: 'Rule Identifier Prefix Search',
        explanation: 'Matches fraud alert rules beginning with high_ or cross_.',
        datasetId: 'fintech',
        sql: "SELECT alert_id, tx_id, risk_score, rule_name\nFROM fraud_alerts\nWHERE rule_name LIKE 'high_%' OR rule_name LIKE 'cross_%'\nORDER BY risk_score DESC;",
      },
    ],
    knowledgeCheck: [
      {
        question: 'In SQL LIKE syntax, what does a single underscore `_` match?',
        options: ['Zero or more characters', 'Only digits', 'Exactly one character', 'A whitespace character only'],
        correctIndex: 2,
        explanation: '% matches zero or more characters; _ matches exactly one character.',
      },
    ],
    relatedChallengeIds: ['c04'],
  },
  {
    id: 'l09',
    unitId: 'u03',
    constructTag: 'IS NULL & 3VL',
    number: 9,
    title: 'IS NULL, IS NOT NULL & SQL Three-Valued Logic',
    tier: 1,
    tierLabel: 'Foundations',
    durationMinutes: 10,
    summary:
      'Understand why NULL means unknown (never zero or empty string), why `= NULL` and `<> NULL` always fail silently, and how SQL Three-Valued Logic (TRUE / FALSE / UNKNOWN) governs filters.',
    instructorBrief: {
      openingPitch:
        'SQL does not have just TRUE and FALSE—it has UNKNOWN. If a customer skipped entering an email, checking `email <> \'spam@x.com\'` evaluates to UNKNOWN and silently drops that customer! Always handle NULLs intentionally.',
      mentalModel:
        'NULL is an unopened sealed envelope: asking "does this sealed envelope equal gmail.com?" or "is it different from gmail.com?" cannot be answered TRUE—you must ask "IS the envelope empty?" via IS NULL.',
      checklist: [
        'Use IS NULL or IS NOT NULL—never = NULL or != NULL.',
        'Watch out when writing col <> \'X\': NULL rows are silently dropped unless you add OR col IS NULL.',
        'WHERE only keeps TRUE; both FALSE and UNKNOWN are discarded.',
      ],
    },
    walkthroughDatasetId: 'ecommerce',
    stepByStepWalkthrough: [
      {
        stepNumber: 1,
        title: 'Find rows with missing email using IS NULL',
        instructorVoice: 'Guest checkouts in customers have email IS NULL.',
        sqlSoFar:
          'SELECT customer_id, full_name, email, country\nFROM customers\nWHERE email IS NULL;',
        whyThisOrder: '= NULL would return 0 rows even though two guests lack emails.',
      },
      {
        stepNumber: 2,
        title: 'Protect inequality filters against silent NULL drops',
        instructorVoice:
          "Find orders whose promo code is not SUMMER10—including orders with NO promo code at all! Compare without vs with OR discount_code IS NULL.",
        sqlSoFar:
          "SELECT order_id, total_amount, discount_code\nFROM orders\nWHERE discount_code <> 'SUMMER10' OR discount_code IS NULL\nORDER BY order_id ASC;",
        whyThisOrder: 'Explicitly rescuing NULL rows prevents missing 10+ normal orders.',
      },
    ],
    whatMakesWhat: [
      {
        input: '15 orders (10 with NULL discount_code)',
        mechanism: "discount_code <> 'SUMMER10' OR discount_code IS NULL",
        output: '13 orders (all non-SUMMER10 orders, including full-price orders)',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Three-Valued Logic Truth Table',
        explanation:
          'In SQL, TRUE AND UNKNOWN = UNKNOWN, TRUE OR UNKNOWN = TRUE, and NOT UNKNOWN = UNKNOWN. That is why every NULL comparison in WHERE needs explicit IS NULL / IS NOT NULL handling.',
        badSql: "SELECT order_id, discount_code FROM orders WHERE discount_code <> 'SUMMER10';",
        goodSql:
          "SELECT order_id, discount_code FROM orders WHERE discount_code <> 'SUMMER10' OR discount_code IS NULL;",
        comparisonNote: 'Notice the bad query silently hides all 10 full-price orders!',
      },
    ],
    syntaxReference: [
      {
        syntax: 'WHERE col IS NULL / WHERE col IS NOT NULL',
        purpose: 'Tests presence or absence of unknown/missing values',
        dialectNote: 'All 5 dialects; PostgreSQL also supports IS DISTINCT FROM',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Writing WHERE col = NULL or WHERE col != NULL',
        whyItFails: 'Returns UNKNOWN for every row, producing an empty result set with no error.',
        fix: 'Replace = NULL with IS NULL and != NULL with IS NOT NULL.',
      },
    ],
    keyTakeaways: [
      'NULL represents missing/unknown data, never 0 or empty string.',
      '= NULL and <> NULL always evaluate to UNKNOWN—never TRUE.',
      'Inequality filters (col <> val) exclude NULL rows unless you add OR col IS NULL.',
    ],
    examples: [
      {
        title: 'Guest Customers Missing Email Addresses',
        explanation: 'Safely identifies customers without a registered email using IS NULL.',
        datasetId: 'ecommerce',
        sql: 'SELECT customer_id, full_name, segment, country\nFROM customers\nWHERE email IS NULL\nORDER BY customer_id ASC;',
      },
      {
        title: 'Active SaaS Subscriptions (churned_at IS NULL)',
        explanation: 'Isolates active contracts where cancellation timestamp is still NULL.',
        datasetId: 'saas',
        sql: 'SELECT sub_id, org_id, plan_tier, mrr_usd, started_at\nFROM subscriptions\nWHERE churned_at IS NULL\nORDER BY mrr_usd DESC;',
      },
      {
        title: 'In-Transit Shipments Missing Delivery Hours',
        explanation: 'Finds active freight not yet delivered.',
        datasetId: 'logistics',
        sql: 'SELECT shipment_id, warehouse_id, carrier_id, sla_hours, shipped_date\nFROM shipments\nWHERE actual_hours IS NULL;',
      },
      {
        title: 'Open Unresolved Fraud Alerts & Null-Safe Inequality',
        explanation: 'Keeps open alerts (resolution IS NULL) alongside false positives.',
        datasetId: 'fintech',
        sql: "SELECT alert_id, tx_id, risk_score, rule_name, resolution\nFROM fraud_alerts\nWHERE resolution <> 'confirmed_fraud' OR resolution IS NULL\nORDER BY risk_score DESC;",
      },
    ],
    knowledgeCheck: [
      {
        question: 'If an order has discount_code = NULL, what does `WHERE discount_code <> \'VIP\'` evaluate to for that row?',
        options: ['TRUE (included)', 'FALSE', 'UNKNOWN (excluded)', 'Raises a NULL error'],
        correctIndex: 2,
        explanation: 'Any comparison with NULL using <> yields UNKNOWN, and WHERE drops UNKNOWN rows.',
      },
    ],
    relatedChallengeIds: ['c02'],
  },
  {
    id: 'l10',
    unitId: 'u03',
    constructTag: 'COALESCE & NULLIF',
    number: 10,
    title: 'COALESCE & NULLIF: Safe Fallbacks & Zero-Division Guards',
    tier: 1,
    tierLabel: 'Foundations',
    durationMinutes: 9,
    summary:
      'Substitute clean defaults for missing values using COALESCE and eliminate division-by-zero crashes cleanly using NULLIF(denominator, 0).',
    instructorBrief: {
      openingPitch:
        'Missing data should never turn KPI math into NULL or crash a query with ZeroDivisionError. COALESCE and NULLIF are your defensive shield pair in SQL expressions.',
      mentalModel:
        'COALESCE walks left-to-right and grabs the first non-NULL fallback; NULLIF(a, b) turns a matching trap value (like 0) into NULL so division safely returns NULL instead of crashing.',
      checklist: [
        'Keep fallback types consistent inside COALESCE(text_col, \'Default\') or COALESCE(num_col, 0).',
        'Wrap any risky denominator in NULLIF(denom, 0).',
        'Combine COALESCE(num / NULLIF(denom, 0), 0) to return 0.0 instead of NULL on zero denominators.',
      ],
    },
    walkthroughDatasetId: 'healthcare',
    stepByStepWalkthrough: [
      {
        stepNumber: 1,
        title: 'Label missing insurance plans with COALESCE',
        instructorVoice: "Replace NULL insurance_plan values with 'Self-Pay'.",
        sqlSoFar:
          "SELECT patient_id, full_name,\n       COALESCE(insurance_plan, 'Self-Pay') AS coverage_label\nFROM patients\nORDER BY patient_id ASC;",
        whyThisOrder: 'COALESCE is standard ANSI SQL supported in every engine.',
      },
      {
        stepNumber: 2,
        title: 'Guard denominators with NULLIF inside ratios',
        instructorVoice:
          'Prevent zero-division by wrapping a divisor inside NULLIF(..., 0).',
        sqlSoFar:
          "SELECT patient_id, full_name,\n       COALESCE(insurance_plan, 'Self-Pay') AS coverage,\n       ROUND(100.0 / NULLIF(2025 - birth_year, 0), 2) AS age_index\nFROM patients\nORDER BY patient_id ASC;",
        whyThisOrder: 'NULLIF returns NULL if denominator equals 0, preventing runtime aborts.',
      },
    ],
    whatMakesWhat: [
      {
        input: 'insurance_plan = NULL and denominator = 0',
        mechanism: "COALESCE(insurance_plan, 'Self-Pay') + 100.0 / NULLIF(denom, 0)",
        output: 'Clean readable labels and crash-proof ratios',
      },
    ],
    deepDiveSections: [
      {
        heading: 'COALESCE vs Dialect Synonyms (ISNULL / IFNULL / NVL)',
        explanation:
          'MySQL has IFNULL(a, b), T-SQL has ISNULL(a, b), Oracle has NVL(a, b). All 5 dialects support standard ANSI COALESCE(a, b, c) which also accepts multiple fallback arguments.',
        goodSql:
          "SELECT order_id, COALESCE(discount_code, 'NONE') AS promo_applied, total_amount\nFROM orders\nLIMIT 6;",
        comparisonNote: 'Always prefer COALESCE in portable analytical SQL.',
      },
    ],
    syntaxReference: [
      {
        syntax: 'COALESCE(expr1, expr2, fallback)',
        purpose: 'Returns first non-NULL expression in the list',
        dialectNote: 'ANSI standard; works across all 5 dialects',
      },
      {
        syntax: 'numerator / NULLIF(denominator, 0)',
        purpose: 'Returns NULL instead of dividing by zero',
        dialectNote: 'Wrap outer ratio in COALESCE(..., 0) if 0 is desired',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Using COALESCE(numeric_col, \'N/A\') mixing numbers and text',
        whyItFails: 'Strict typed engines like PostgreSQL reject mixing integer and string branches.',
        fix: 'Keep all COALESCE arguments the same data type (cast explicitly if formatting as text).',
      },
    ],
    keyTakeaways: [
      'COALESCE returns the first non-NULL argument from left to right.',
      'NULLIF(a, b) returns NULL when a = b, otherwise returns a.',
      'Wrap denominators in NULLIF(denom, 0) whenever zero counts are possible.',
    ],
    examples: [
      {
        title: 'Self-Pay Fallback Label on Patient Registry',
        explanation: 'Replaces NULL insurance plans cleanly using COALESCE.',
        datasetId: 'healthcare',
        sql: "SELECT patient_id, full_name, city,\n       COALESCE(insurance_plan, 'Self-Pay') AS billing_plan\nFROM patients\nORDER BY patient_id ASC;",
      },
      {
        title: 'Guest Checkout Contact & Promo Labeling',
        explanation: 'Uses multi-argument COALESCE and labels missing promo codes.',
        datasetId: 'ecommerce',
        sql: "SELECT customer_id, full_name,\n       COALESCE(email, 'missing_email@guest.local') AS contact_email\nFROM customers\nORDER BY customer_id ASC;",
      },
      {
        title: 'Zero-Safe Completion Rate Per Order Status',
        explanation: 'Demonstrates COALESCE + NULLIF zero-division protection.',
        datasetId: 'fintech',
        sql: "SELECT account_id,\n       SUM(CASE WHEN tx_type = 'debit' THEN ABS(amount_usd) ELSE 0 END) AS total_debits,\n       COALESCE(ROUND(100.0 * SUM(CASE WHEN status = 'declined' THEN 1 ELSE 0 END) / NULLIF(SUM(CASE WHEN tx_type = 'debit' THEN 1 ELSE 0 END), 0), 1), 0.0) AS decline_rate_pct\nFROM transactions\nGROUP BY account_id\nORDER BY account_id ASC;",
      },
      {
        title: 'Wait Minutes Numeric Fallback in Aggregation',
        explanation: 'Handles NULL wait_minutes in non-completed visits via COALESCE.',
        datasetId: 'healthcare',
        sql: "SELECT appt_id, status,\n       COALESCE(wait_minutes, 0) AS recorded_wait_min\nFROM appointments\nORDER BY appt_id ASC;",
      },
    ],
    knowledgeCheck: [
      {
        question: 'What does `100.0 / NULLIF(0, 0)` return in SQL?',
        options: ['Throws DivisionByZeroError', '0', 'NULL', 'Infinity'],
        correctIndex: 2,
        explanation: 'NULLIF(0, 0) returns NULL, and dividing by NULL evaluates safely to NULL.',
      },
    ],
    relatedChallengeIds: ['c02'],
  },
  {
    id: 'l11',
    unitId: 'u03',
    constructTag: 'String Functions',
    number: 11,
    title: 'String Normalization: ||, UPPER, LOWER, TRIM, SUBSTR & LENGTH',
    tier: 1,
    tierLabel: 'Foundations',
    durationMinutes: 9,
    summary:
      'Standardize messy text with UPPER/LOWER/TRIM, extract fixed substrings with SUBSTR, measure LENGTH, and concatenate readable labels with ||.',
    instructorBrief: {
      openingPitch:
        'Real-world strings arrive dirty—mixed capitalization, extra spaces, or raw codes needing formatting for executive tables. String functions clean and shape values at presentation time.',
      mentalModel:
        'Normalize strings in SELECT for display, but avoid wrapping indexed columns in UPPER(col) inside WHERE unless you have a matching expression index.',
      checklist: [
        'Standard SQL and SQLite concatenate with || (MySQL uses CONCAT()).',
        'SQL SUBSTR(text, start, len) is 1-indexed (first character is position 1, not 0).',
        'Avoid applying UPPER/TRIM on table columns in WHERE when an index exists.',
      ],
    },
    walkthroughDatasetId: 'ecommerce',
    stepByStepWalkthrough: [
      {
        stepNumber: 1,
        title: 'Concatenate & normalize labels in SELECT',
        instructorVoice: 'Format a standardized segment badge: COUNTRY · UPPER(SEGMENT).',
        sqlSoFar:
          "SELECT customer_id, full_name,\n       UPPER(country) || ' · ' || UPPER(segment) AS market_badge,\n       LENGTH(full_name) AS name_chars\nFROM customers\nORDER BY customer_id ASC;",
        whyThisOrder: '|| stitches expressions with literal separators.',
      },
      {
        stepNumber: 2,
        title: 'Extract substrings cleanly with 1-based SUBSTR',
        instructorVoice: 'Pull the YYYY-MM month prefix cleanly using SUBSTR(signup_date, 1, 7).',
        sqlSoFar:
          "SELECT customer_id, full_name,\n       SUBSTR(signup_date, 1, 7) AS signup_month,\n       LOWER(TRIM(segment)) AS normalized_tier\nFROM customers;",
        whyThisOrder: 'Remember SQL string positions begin at index 1.',
      },
    ],
    whatMakesWhat: [
      {
        input: "country='US', segment='Enterprise', signup_date='2025-01-12'",
        mechanism: "UPPER(country) || ' · ' || segment and SUBSTR(signup_date, 1, 7)",
        output: "'US · Enterprise' and '2025-01'",
      },
    ],
    deepDiveSections: [
      {
        heading: 'SQLite / PostgreSQL || vs MySQL CONCAT()',
        explanation:
          'SQLite, PostgreSQL, and Oracle use the ANSI || concatenation operator. Notice in SQLite/PostgreSQL that concatenating any string with NULL yields NULL unless wrapped in COALESCE.',
        goodSql:
          "SELECT full_name || ' (' || COALESCE(email, 'no-email') || ')' AS directory_entry\nFROM customers\nORDER BY customer_id ASC;",
        comparisonNote: 'COALESCE prevents NULL email from wiping out full_name in || concatenation.',
      },
    ],
    syntaxReference: [
      {
        syntax: "col_a || ' - ' || col_b",
        purpose: 'String concatenation',
        dialectNote: 'MySQL uses CONCAT(); T-SQL uses CONCAT() or +',
      },
      {
        syntax: 'SUBSTR(col, start_1_based, length)',
        purpose: 'Extracts fixed character slice',
        dialectNote: 'PostgreSQL / T-SQL call it SUBSTRING()',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Using 0 as the start index in SUBSTR(str, 0, 4)',
        whyItFails: 'SQL strings are 1-indexed; start index 0 produces an off-by-one short slice.',
        fix: 'Always pass 1 as the starting index for the first character.',
      },
    ],
    keyTakeaways: [
      'SQL string indices start at 1 (SUBSTR(str, 1, 4)).',
      'Concatenating with NULL via || yields NULL—wrap nullable parts in COALESCE.',
      'Use UPPER/LOWER/TRIM for normalization without mutating stored data.',
    ],
    examples: [
      {
        title: 'Directory Formatting With NULL-Safe ||',
        explanation: 'Formats buyer directory cards safely even when email is NULL.',
        datasetId: 'ecommerce',
        sql: "SELECT customer_id,\n       UPPER(country) || ' | ' || full_name || ' (' || COALESCE(email, 'guest') || ')' AS directory_line\nFROM customers\nORDER BY customer_id ASC;",
      },
      {
        title: 'Extract Hub Prefix & City Title Tag',
        explanation: 'Combines hub_code, uppercase city, and length check.',
        datasetId: 'logistics',
        sql: "SELECT warehouse_id, hub_code || ' - ' || UPPER(city) AS hub_label,\n       LENGTH(city) AS city_name_len\nFROM warehouses\nORDER BY warehouse_id ASC;",
      },
      {
        title: 'Normalize Specialty Short Codes',
        explanation: 'Uses SUBSTR(UPPER(specialty), 1, 4) to generate 4-letter dept codes.',
        datasetId: 'healthcare',
        sql: "SELECT doctor_id, doctor_name,\n       SUBSTR(UPPER(specialty), 1, 4) || '-' || UPPER(clinic_campus) AS dept_tag\nFROM doctors\nORDER BY doctor_id ASC;",
      },
      {
        title: 'Extract Year & Clean Handle Formatting',
        explanation: 'Formats verified creator labels cleanly with ||.',
        datasetId: 'media',
        sql: "SELECT creator_id, TRIM(creator_name) AS clean_name,\n       LOWER(primary_genre) AS genre_slug\nFROM creators\nORDER BY creator_id ASC;",
      },
    ],
    knowledgeCheck: [
      {
        question: "What does `SUBSTR('2025-08-14', 1, 7)` return in SQL?",
        options: ["'2025-0'", "'2025-08'", "'025-08-'", "'2025'"],
        correctIndex: 1,
        explanation: 'Starting at 1-based position 1 for 7 characters returns YYYY-MM (2025-08).',
      },
    ],
    relatedChallengeIds: ['c04'],
  },
  {
    id: 'l12',
    unitId: 'u03',
    constructTag: 'CAST, Integer Division & ROUND',
    number: 12,
    title: 'CAST, Integer Division Pitfalls, ROUND & ABS Math',
    tier: 1,
    tierLabel: 'Foundations',
    durationMinutes: 9,
    summary:
      'Prevent integer division truncation (where 3 / 4 silently becomes 0!) using 1.0 multipliers or CAST(x AS REAL), and compute clean precision with ROUND and ABS.',
    instructorBrief: {
      openingPitch:
        'Imagine writing a completion-rate dashboard that shows 0% for every team—because both numerator and denominator were INTEGER columns! SQLite and PostgreSQL perform integer division unless at least one side is floating point or decimal.',
      mentalModel:
        'When an INTEGER meets an INTEGER in `/` division, SQL throws away the remainder. Multiply by `1.0` or `100.0` (or `CAST(... AS REAL)`) first to upgrade the math into floating point.',
      checklist: [
        'Multiply by 100.0 (with .0!) or CAST(x AS REAL) before dividing two INTEGER columns.',
        'Always verify whether integers are signed (like debits in fintech) and use ABS() when summing gross volume.',
        'Apply ROUND(expr, 2) only at final display—do not round intermediate averages.',
      ],
    },
    walkthroughDatasetId: 'fintech',
    stepByStepWalkthrough: [
      {
        stepNumber: 1,
        title: 'Compare integer division vs floating point CAST',
        instructorVoice:
          'Look at played_sec / duration_sec vs 100.0 * played_sec / duration_sec on Media streams.',
        sqlSoFar:
          'SELECT tx_id, amount_usd,\n       ABS(amount_usd) AS magnitude_usd,\n       ROUND(ABS(amount_usd) / 1000.0, 2) AS thousands_usd\nFROM transactions\nORDER BY magnitude_usd DESC\nLIMIT 6;',
        whyThisOrder: 'ABS turns signed negative debits positive for volume sorting.',
      },
      {
        stepNumber: 2,
        title: 'Use explicit CAST when columns are integer types',
        instructorVoice: 'Compute percentage scores with CAST(... AS REAL) cleanly.',
        sqlSoFar:
          'SELECT alert_id, risk_score,\n       ROUND(CAST(risk_score AS REAL) / 100, 2) AS risk_ratio\nFROM fraud_alerts\nORDER BY risk_score DESC;',
        whyThisOrder: 'Without CAST or 100.0, risk_score / 100 evaluates to 0!',
      },
    ],
    whatMakesWhat: [
      {
        input: 'INTEGER risk_score = 94 divided by 100',
        mechanism: 'CAST(risk_score AS REAL) / 100 vs integer risk_score / 100',
        output: '0.94 (accurate ratio) instead of 0 (truncated)',
      },
    ],
    deepDiveSections: [
      {
        heading: 'Silent Integer Division in SQLite & PostgreSQL',
        explanation:
          'In SQLite and PostgreSQL, 45 / 210 evaluates to 0, whereas 100.0 * 45 / 210 evaluates to 21.428... Wait until the end before calling ROUND(..., 1).',
        badSql:
          'SELECT stream_id, played_sec / 60 AS truncated_minutes FROM streams LIMIT 5;',
        goodSql:
          'SELECT stream_id, ROUND(CAST(played_sec AS REAL) / 60, 2) AS exact_minutes FROM streams LIMIT 5;',
        comparisonNote: 'CAST(... AS REAL) or * 1.0 preserves fractional accuracy.',
      },
    ],
    syntaxReference: [
      {
        syntax: 'CAST(col AS REAL) | CAST(col AS INTEGER)',
        purpose: 'Explicit data type conversion',
        dialectNote: 'PostgreSQL also accepts col::NUMERIC or col::FLOAT',
      },
      {
        syntax: 'ROUND(numeric_expr, decimals) | ABS(numeric_expr)',
        purpose: 'Decimal rounding and absolute value magnitude',
        dialectNote: 'Use ROUND(..., 2) for financial display formatting',
      },
    ],
    commonMistakes: [
      {
        mistake: 'Writing ROUND(col1 / col2, 2) when both columns are INTEGERs',
        whyItFails: 'Division truncates to 0 BEFORE ROUND even runs.',
        fix: 'Write ROUND(1.0 * col1 / NULLIF(col2, 0), 2).',
      },
    ],
    keyTakeaways: [
      'Integer / Integer = Integer in SQLite and PostgreSQL (fractional part dropped).',
      'Promote math first with * 1.0, * 100.0, or CAST(col AS REAL).',
      'Use ABS(col) to measure unsigned magnitude on signed debit/credit ledgers.',
    ],
    examples: [
      {
        title: 'Gross Transaction Magnitude With ABS & Decimal Scale',
        explanation: 'Computes unsigned USD volume and percentage share vs $10,000 threshold.',
        datasetId: 'fintech',
        sql: 'SELECT tx_id, tx_type, amount_usd,\n       ABS(amount_usd) AS abs_usd,\n       ROUND(100.0 * ABS(amount_usd) / 22000.0, 1) AS pct_of_max_tx\nFROM transactions\nORDER BY abs_usd DESC\nLIMIT 6;',
      },
      {
        title: 'Audio Completion Rate Avoiding Integer Division',
        explanation: 'Uses 100.0 * played_sec / duration_sec for true track completion %.',
        datasetId: 'media',
        sql: 'SELECT s.stream_id, s.track_id, s.played_sec, t.duration_sec,\n       ROUND(100.0 * s.played_sec / NULLIF(t.duration_sec, 0), 1) AS completion_pct\nFROM streams s\nJOIN tracks t ON t.track_id = s.track_id\nORDER BY completion_pct DESC\nLIMIT 6;',
      },
      {
        title: 'Product Margin % Using CAST AS REAL',
        explanation: 'Explicitly casts unit margin ratio before rounding.',
        datasetId: 'ecommerce',
        sql: 'SELECT product_id, product_name, unit_price, unit_cost,\n       ROUND(CAST(unit_price - unit_cost AS REAL) * 100 / unit_price, 1) AS margin_pct\nFROM products\nORDER BY margin_pct DESC;',
      },
      {
        title: 'SLA Ratio With Real Division',
        explanation: 'Computes actual transit efficiency relative to promised SLA hours.',
        datasetId: 'logistics',
        sql: 'SELECT shipment_id, sla_hours, actual_hours,\n       ROUND(CAST(actual_hours AS REAL) / sla_hours, 2) AS sla_ratio\nFROM shipments\nWHERE actual_hours IS NOT NULL\nORDER BY sla_ratio DESC;',
      },
    ],
    knowledgeCheck: [
      {
        question: 'In SQLite, what is the result of `SELECT 3 / 4;` vs `SELECT 3.0 / 4;`?',
        options: ['0.75 and 0.75', '0 and 0.75', '1 and 0.75', 'Error and 0.75'],
        correctIndex: 1,
        explanation: 'Integer division truncates 3 / 4 to 0; using 3.0 triggers floating-point division (0.75).',
      },
    ],
    relatedChallengeIds: ['c31'],
  },
];
