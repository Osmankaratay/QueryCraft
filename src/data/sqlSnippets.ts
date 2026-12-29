import type { DatasetDefinition } from '../types';
import type { SqlDialectId } from './sqlTypes';

export type SnippetCategory =
  | 'Date Handling'
  | 'Common Table Expressions'
  | 'Complex Joins'
  | 'Window Functions'
  | 'Aggregations & Nulls';

export interface SqlSnippetTemplate {
  id: string;
  title: string;
  category: SnippetCategory;
  summary: string;
  gotcha?: string;
  buildSql: (dataset: DatasetDefinition, dialect?: SqlDialectId) => string;
}

export const SNIPPET_CATEGORIES: Array<'All' | SnippetCategory> = [
  'All',
  'Date Handling',
  'Common Table Expressions',
  'Complex Joins',
  'Window Functions',
  'Aggregations & Nulls',
];

function pickDateCol(dataset: DatasetDefinition): { table: string; column: string; metric: string; pk: string } {
  for (const t of dataset.tables) {
    const dateCol = t.columns.find((c) => /date|_at$/i.test(c.name));
    if (dateCol) {
      const metricCol =
        t.columns.find((c) => c.type === 'REAL' || (/amount|revenue|price|cost|duration|seconds|hours/i.test(c.name) && !c.isPrimaryKey))?.name ??
        t.columns[0].name;
      const pkCol = t.columns.find((c) => c.isPrimaryKey)?.name ?? t.columns[0].name;
      return { table: t.name, column: dateCol.name, metric: metricCol, pk: pkCol };
    }
  }
  const fallback = dataset.tables[0];
  return {
    table: fallback.name,
    column: fallback.columns[1]?.name ?? fallback.columns[0].name,
    metric: fallback.columns[0].name,
    pk: fallback.columns[0].name,
  };
}

function pickJoinPair(dataset: DatasetDefinition): {
  parentTable: string;
  parentPk: string;
  parentLabel: string;
  childTable: string;
  childFk: string;
  childPk: string;
  childMetric: string;
} {
  for (const preferDistinctTable of [true, false]) {
    for (const child of dataset.tables) {
      const fkCol = child.columns.find(
        (c) => c.foreignKey && (!preferDistinctTable || c.foreignKey.table !== child.name)
      );
      if (fkCol?.foreignKey) {
        const parent = dataset.tables.find((t) => t.name === fkCol.foreignKey!.table);
        if (parent) {
          const parentLabel =
            parent.columns.find((c) => c.type === 'TEXT' && !c.isPrimaryKey)?.name ??
            parent.columns[1]?.name ??
            parent.columns[0].name;
          const childPk = child.columns.find((c) => c.isPrimaryKey)?.name ?? child.columns[0].name;
          const childMetric =
            child.columns.find((c) => c.type === 'REAL' && !c.isPrimaryKey)?.name ??
            child.columns.find(
              (c) => c.type === 'INTEGER' && !c.isPrimaryKey && c.name !== fkCol.name
            )?.name ??
            child.columns.find((c) => c.name !== childPk && c.name !== fkCol.name)?.name ??
            childPk;
          return {
            parentTable: parent.name,
            parentPk: fkCol.foreignKey.column,
            parentLabel,
            childTable: child.name,
            childFk: fkCol.name,
            childPk,
            childMetric,
          };
        }
      }
    }
  }

  const p = dataset.tables[0];
  const c = dataset.tables[1] ?? dataset.tables[0];
  return {
    parentTable: p.name,
    parentPk: p.columns[0].name,
    parentLabel: p.columns[1]?.name ?? p.columns[0].name,
    childTable: c.name,
    childFk: p.columns[0].name,
    childPk: c.columns[0].name,
    childMetric: c.columns[1]?.name ?? c.columns[0].name,
  };
}

const ANTI_JOIN_MAP: Record<
  string,
  {
    parentTable: string;
    parentPk: string;
    parentLabel: string;
    childTable: string;
    childFk: string;
    childPk: string;
  }
> = {
  ecommerce: {
    parentTable: 'customers',
    parentPk: 'customer_id',
    parentLabel: 'full_name',
    childTable: 'customers',
    childFk: 'referred_by',
    childPk: 'customer_id',
  },
  healthcare: {
    parentTable: 'appointments',
    parentPk: 'appt_id',
    parentLabel: 'visit_date',
    childTable: 'prescriptions',
    childFk: 'appt_id',
    childPk: 'rx_id',
  },
  saas: {
    parentTable: 'organizations',
    parentPk: 'org_id',
    parentLabel: 'org_name',
    childTable: 'usage_events',
    childFk: 'org_id',
    childPk: 'event_id',
  },
  logistics: {
    parentTable: 'shipments',
    parentPk: 'shipment_id',
    parentLabel: 'shipped_date',
    childTable: 'delivery_logs',
    childFk: 'shipment_id',
    childPk: 'log_id',
  },
  fintech: {
    parentTable: 'transactions',
    parentPk: 'tx_id',
    parentLabel: 'tx_date',
    childTable: 'fraud_alerts',
    childFk: 'tx_id',
    childPk: 'alert_id',
  },
  media: {
    parentTable: 'creators',
    parentPk: 'creator_id',
    parentLabel: 'creator_name',
    childTable: 'tracks',
    childFk: 'creator_id',
    childPk: 'track_id',
  },
};

function pickAntiJoinPair(dataset: DatasetDefinition) {
  return ANTI_JOIN_MAP[dataset.id] ?? pickJoinPair(dataset);
}

const DATE_WINDOW_MAP: Record<string, { start: string; end: string }> = {
  ecommerce: { start: '2025-01-01', end: '2025-05-01' },
  healthcare: { start: '2025-07-01', end: '2025-09-01' },
  saas: { start: '2025-01-01', end: '2025-05-01' },
  logistics: { start: '2025-08-01', end: '2025-10-01' },
  fintech: { start: '2024-10-01', end: '2025-04-01' },
  media: { start: '2025-09-01', end: '2025-10-15' },
};

export const SQL_SNIPPETS_LIBRARY: SqlSnippetTemplate[] = [
  // ======================== DATE HANDLING ========================
  {
    id: 'date_monthly_truncation',
    title: 'Monthly Cohort Grouping',
    category: 'Date Handling',
    summary: 'Truncate ISO date/timestamp strings to monthly buckets using the active SQL dialect function.',
    gotcha: 'Keep WHERE filters as raw >= and < bounds so indexes still work; use date-truncation only in SELECT/GROUP BY.',
    buildSql: (dataset, dialect = 'sqlite') => {
      const d = pickDateCol(dataset);
      const monthExpr =
        dialect === 'postgresql'
          ? `DATE_TRUNC('month', ${d.column})`
          : dialect === 'mysql'
          ? `DATE_FORMAT(${d.column}, '%Y-%m')`
          : dialect === 'tsql'
          ? `DATETRUNC(month, ${d.column})`
          : dialect === 'oracle'
          ? `TO_CHAR(${d.column}, 'YYYY-MM')`
          : `strftime('%Y-%m', ${d.column})`;
      const limitSuffix = dialect === 'oracle' ? 'FETCH FIRST 12 ROWS ONLY;' : 'LIMIT 12;';
      const selectTop = dialect === 'tsql' ? 'SELECT TOP 12' : 'SELECT';
      const tail = dialect === 'tsql' ? ';' : `\n${limitSuffix}`;
      return `${selectTop}
  ${monthExpr} AS month_bucket,
  COUNT(*) AS record_count,
  ROUND(SUM(${d.metric}), 2) AS total_${d.metric}
FROM ${d.table}
WHERE ${d.column} IS NOT NULL
GROUP BY ${monthExpr}
ORDER BY month_bucket DESC${tail}`;
    },
  },
  {
    id: 'date_sargable_range',
    title: 'SARGable Half-Open Date Range Filter',
    category: 'Date Handling',
    summary: 'Filter a full month or quarter using >= start AND < next_start without wrapping the column in functions.',
    gotcha: 'Avoid BETWEEN on timestamps with time components (it misses 23:59:59 edge cases or overlaps midnight).',
    buildSql: (dataset) => {
      const d = pickDateCol(dataset);
      const win = DATE_WINDOW_MAP[dataset.id] ?? { start: '2025-07-01', end: '2025-10-01' };
      return `SELECT
  ${d.pk},
  ${d.column},
  ${d.metric}
FROM ${d.table}
WHERE ${d.column} >= '${win.start}'
  AND ${d.column} < '${win.end}'
ORDER BY ${d.column} ASC
LIMIT 25;`;
    },
  },
  {
    id: 'date_day_of_week_cohort',
    title: 'Day-of-Week Activity Breakdown',
    category: 'Date Handling',
    summary: 'Map SQLite weekday integers (0 = Sunday .. 6 = Saturday) to readable day names.',
    buildSql: (dataset) => {
      const d = pickDateCol(dataset);
      return `SELECT
  CASE CAST(strftime('%w', ${d.column}) AS INTEGER)
    WHEN 0 THEN 'Sun'
    WHEN 1 THEN 'Mon'
    WHEN 2 THEN 'Tue'
    WHEN 3 THEN 'Wed'
    WHEN 4 THEN 'Thu'
    WHEN 5 THEN 'Fri'
    ELSE 'Sat'
  END AS day_of_week,
  COUNT(*) AS event_count
FROM ${d.table}
WHERE ${d.column} IS NOT NULL
GROUP BY strftime('%w', ${d.column})
ORDER BY CAST(strftime('%w', ${d.column}) AS INTEGER);`;
    },
  },
  {
    id: 'date_lag_days_between',
    title: 'Days Elapsed Between Consecutive Events',
    category: 'Date Handling',
    summary: 'Combine julianday() with LAG() to measure days elapsed between sequential timestamps.',
    buildSql: (dataset) => {
      const d = pickDateCol(dataset);
      return `SELECT
  ${d.pk},
  ${d.column} AS current_date,
  LAG(${d.column}) OVER (ORDER BY ${d.column}, ${d.pk}) AS previous_date,
  ROUND(
    julianday(${d.column}) - julianday(LAG(${d.column}) OVER (ORDER BY ${d.column}, ${d.pk})),
    1
  ) AS days_since_prev
FROM ${d.table}
WHERE ${d.column} IS NOT NULL
ORDER BY ${d.column} DESC, ${d.pk} DESC
LIMIT 20;`;
    },
  },

  // ======================== COMMON TABLE EXPRESSIONS ========================
  {
    id: 'cte_multi_stage_pipeline',
    title: 'Multi-Stage Metric Aggregation CTE',
    category: 'Common Table Expressions',
    summary: 'Break complex business logic into readable named steps: first aggregate entities, then filter or benchmark.',
    buildSql: (dataset) => {
      const j = pickJoinPair(dataset);
      return `WITH entity_totals AS (
  SELECT
    p.${j.parentPk},
    p.${j.parentLabel} AS entity_name,
    COUNT(c.${j.childPk}) AS activity_count,
    ROUND(COALESCE(SUM(c.${j.childMetric}), 0), 2) AS total_value
  FROM ${j.parentTable} p
  LEFT JOIN ${j.childTable} c
    ON p.${j.parentPk} = c.${j.childFk}
  GROUP BY p.${j.parentPk}, p.${j.parentLabel}
),
benchmark AS (
  SELECT AVG(total_value) AS avg_value
  FROM entity_totals
)
SELECT
  e.entity_name,
  e.activity_count,
  e.total_value,
  ROUND(e.total_value - b.avg_value, 2) AS delta_from_avg
FROM entity_totals e
CROSS JOIN benchmark b
ORDER BY e.total_value DESC
LIMIT 20;`;
    },
  },
  {
    id: 'cte_dedup_latest',
    title: 'Deduplicate to Latest Record per Entity',
    category: 'Common Table Expressions',
    summary: 'Use ROW_NUMBER() inside a CTE and filter rn = 1 to isolate the single most recent row per parent.',
    buildSql: (dataset) => {
      const j = pickJoinPair(dataset);
      return `WITH ranked_events AS (
  SELECT
    c.${j.childFk} AS parent_key,
    c.${j.childPk} AS record_id,
    c.${j.childMetric} AS metric_value,
    ROW_NUMBER() OVER (
      PARTITION BY c.${j.childFk}
      ORDER BY c.${j.childPk} DESC
    ) AS rn
  FROM ${j.childTable} c
)
SELECT
  p.${j.parentPk},
  p.${j.parentLabel},
  r.record_id AS latest_record_id,
  r.metric_value AS latest_value
FROM ${j.parentTable} p
JOIN ranked_events r
  ON p.${j.parentPk} = r.parent_key
WHERE r.rn = 1
ORDER BY latest_value DESC
LIMIT 20;`;
    },
  },
  {
    id: 'cte_recursive_sequence',
    title: 'Recursive CTE Date / Number Spine',
    category: 'Common Table Expressions',
    summary: 'Generate a continuous calendar or numeric series with WITH RECURSIVE for gap-free reporting.',
    gotcha: 'Always include a strict termination predicate in the recursive member to prevent infinite loops.',
    buildSql: () => `WITH RECURSIVE month_spine(month_start) AS (
  SELECT date('2025-01-01')
  UNION ALL
  SELECT date(month_start, '+1 month')
  FROM month_spine
  WHERE month_start < '2025-12-01'
)
SELECT
  strftime('%Y-%m', month_start) AS month_label,
  month_start
FROM month_spine;`,
  },

  // ======================== COMPLEX JOINS ========================
  {
    id: 'join_left_anti_unmatched',
    title: 'LEFT JOIN Anti-Join (Find Unmatched Parents)',
    category: 'Complex Joins',
    summary: 'Find parent records that have zero matching child rows by checking WHERE child.pk IS NULL.',
    gotcha: 'Never place filters on the right-hand table inside WHERE unless checking IS NULL; put right-table filters in ON.',
    buildSql: (dataset) => {
      const j = pickAntiJoinPair(dataset);
      return `SELECT
  p.${j.parentPk},
  p.${j.parentLabel}
FROM ${j.parentTable} p
LEFT JOIN ${j.childTable} c
  ON p.${j.parentPk} = c.${j.childFk}
WHERE c.${j.childPk} IS NULL
ORDER BY p.${j.parentPk}
LIMIT 25;`;
    },
  },
  {
    id: 'join_not_exists_safe',
    title: 'NULL-Safe Exclusion with NOT EXISTS',
    category: 'Complex Joins',
    summary: 'Safely exclude matching records without falling into the NOT IN (SELECT ...) NULL trap.',
    buildSql: (dataset) => {
      const j = pickAntiJoinPair(dataset);
      return `SELECT
  p.${j.parentPk},
  p.${j.parentLabel}
FROM ${j.parentTable} p
WHERE NOT EXISTS (
  SELECT 1
  FROM ${j.childTable} c
  WHERE c.${j.childFk} = p.${j.parentPk}
)
ORDER BY p.${j.parentPk}
LIMIT 25;`;
    },
  },
  {
    id: 'join_multi_table_summary',
    title: 'Multi-Table Join with Share Percentage',
    category: 'Complex Joins',
    summary: 'Aggregate joined child facts per parent and calculate each parent share of the grand total.',
    buildSql: (dataset) => {
      const j = pickJoinPair(dataset);
      return `SELECT
  p.${j.parentPk},
  p.${j.parentLabel},
  COUNT(c.${j.childPk}) AS total_rows,
  ROUND(SUM(c.${j.childMetric}), 2) AS sum_metric,
  ROUND(
    100.0 * SUM(c.${j.childMetric}) / SUM(SUM(c.${j.childMetric})) OVER (),
    2
  ) AS pct_of_total
FROM ${j.parentTable} p
JOIN ${j.childTable} c
  ON p.${j.parentPk} = c.${j.childFk}
GROUP BY p.${j.parentPk}, p.${j.parentLabel}
ORDER BY sum_metric DESC
LIMIT 15;`;
    },
  },
  {
    id: 'join_self_comparison',
    title: 'Self-Join Pairwise Entity Comparison',
    category: 'Complex Joins',
    summary: 'Join a table to itself with a.id < b.id to compare unique pairs without duplicate or mirror rows.',
    buildSql: (dataset) => {
      const t = dataset.tables[0];
      const pk = t.columns.find((c) => c.isPrimaryKey)?.name ?? t.columns[0].name;
      const label = t.columns.find((c) => c.type === 'TEXT' && !c.isPrimaryKey)?.name ?? t.columns[1]?.name ?? pk;
      return `SELECT
  a.${pk} AS first_id,
  a.${label} AS first_label,
  b.${pk} AS second_id,
  b.${label} AS second_label
FROM ${t.name} a
JOIN ${t.name} b
  ON a.${pk} < b.${pk}
LIMIT 15;`;
    },
  },

  // ======================== WINDOW FUNCTIONS ========================
  {
    id: 'win_running_total',
    title: 'Explicit Frame Running Cumulative Total',
    category: 'Window Functions',
    summary: 'Use ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW for deterministic row-by-row running totals.',
    gotcha: 'Omitting ROWS BETWEEN defaults to RANGE BETWEEN, which sums peer ties together on duplicate sort keys.',
    buildSql: (dataset) => {
      const d = pickDateCol(dataset);
      return `SELECT
  ${d.pk},
  ${d.column},
  ${d.metric},
  ROUND(
    SUM(${d.metric}) OVER (
      ORDER BY ${d.column}, ${d.pk}
      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ),
    2
  ) AS running_total
FROM ${d.table}
ORDER BY ${d.column}, ${d.pk}
LIMIT 25;`;
    },
  },
  {
    id: 'win_top_n_per_group',
    title: 'Top-N Per Category with DENSE_RANK()',
    category: 'Window Functions',
    summary: 'Partition by parent/category and keep only rank <= 3 in an outer filter.',
    buildSql: (dataset) => {
      const j = pickJoinPair(dataset);
      return `WITH ranked AS (
  SELECT
    ${j.childFk},
    ${j.childPk},
    ${j.childMetric},
    DENSE_RANK() OVER (
      PARTITION BY ${j.childFk}
      ORDER BY ${j.childMetric} DESC
    ) AS rnk
  FROM ${j.childTable}
)
SELECT
  ${j.childFk},
  ${j.childPk},
  ${j.childMetric},
  rnk
FROM ranked
WHERE rnk <= 3
ORDER BY ${j.childFk}, rnk
LIMIT 30;`;
    },
  },

  // ======================== AGGREGATIONS & NULLS ========================
  {
    id: 'agg_conditional_pivot',
    title: 'Conditional Ratio Pivot (CASE inside SUM)',
    category: 'Aggregations & Nulls',
    summary: 'Compute multiple segmented counts and float percentages in a single scan without subqueries.',
    gotcha: 'Multiply numerator by 100.0 (float) in SQLite so integer division does not truncate percentages to 0.',
    buildSql: (dataset, dialect = 'sqlite') => {
      const t = dataset.tables[0];
      const groupCol =
        t.columns.find((c) => c.type === 'TEXT' && !c.isPrimaryKey)?.name ?? t.columns[0].name;
      const numCol =
        t.columns.find((c) => (c.type === 'REAL' || c.type === 'INTEGER') && !c.isPrimaryKey)?.name ??
        t.columns[0].name;
      const nullWrap =
        dialect === 'oracle'
          ? `NVL(${groupCol}, 'Unknown')`
          : dialect === 'tsql'
          ? `ISNULL(${groupCol}, 'Unknown')`
          : `COALESCE(${groupCol}, 'Unknown')`;
      return `SELECT
  ${nullWrap} AS segment,
  COUNT(*) AS total_rows,
  SUM(CASE WHEN ${numCol} IS NULL THEN 1 ELSE 0 END) AS null_count,
  ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 1) AS share_pct
FROM ${t.name}
GROUP BY ${nullWrap}
ORDER BY total_rows DESC
LIMIT 20;`;
    },
  },
];
