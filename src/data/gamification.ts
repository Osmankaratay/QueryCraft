import type { BadgeDefinition } from '../types';

export interface RankTier {
  name: string;
  minXp: number;
  nextXp: number | null;
  summary: string;
}

export const RANK_TIERS: RankTier[] = [
  { name: 'Data Apprentice', minXp: 0, nextXp: 400, summary: 'Learning core filtering, sorting, and projections' },
  { name: 'Query Analyst', minXp: 400, nextXp: 1000, summary: 'Aggregating metrics and joining relational tables' },
  { name: 'Schema Architect', minXp: 1000, nextXp: 1800, summary: 'Crafting multi-step CTEs and correlated subqueries' },
  { name: 'Pipeline Engineer', minXp: 1800, nextXp: 2800, summary: 'Mastering window frames and analytical rankings' },
  { name: 'Principal SQL Master', minXp: 2800, nextXp: null, summary: 'Optimizing physical query plans from zero to expert' },
];

export function getRankForXp(xp: number): RankTier {
  let current = RANK_TIERS[0];
  for (const tier of RANK_TIERS) {
    if (xp >= tier.minXp) current = tier;
  }
  return current;
}

export const BADGES: BadgeDefinition[] = [
  {
    id: 'first_query',
    name: 'First Query Master',
    description: 'Submitted and verified your very first SQL challenge or engineering ticket inside the sandbox.',
    category: 'Consistency',
    iconName: 'Terminal',
    criteriaText: 'Complete 1 challenge or ticket',
  },
  {
    id: 'data_explorer',
    name: 'Data Explorer',
    description: 'Inspected schemas and ran queries across 3 or more distinct in-app datasets.',
    category: 'Exploration',
    iconName: 'Database',
    criteriaText: 'Explore 3+ datasets',
  },
  {
    id: 'tier1_complete',
    name: 'Foundation Builder',
    description: 'Mastered SELECT, WHERE, pattern matching, NULL checks, and DISTINCT.',
    category: 'Mastery',
    iconName: 'Layers',
    criteriaText: 'Complete all Tier 1 challenges',
  },
  {
    id: 'tier2_complete',
    name: 'Aggregation Strategist',
    description: 'Commanded GROUP BY, HAVING, CASE WHEN, and null-safe COALESCE logic.',
    category: 'Mastery',
    iconName: 'BarChart3',
    criteriaText: 'Complete all Tier 2 challenges',
  },
  {
    id: 'tier3_complete',
    name: 'Join Whisperer',
    description: 'Connected multi-table schemas, anti-joins, and self-referential hierarchies.',
    category: 'Mastery',
    iconName: 'GitMerge',
    criteriaText: 'Complete all Tier 3 challenges',
  },
  {
    id: 'tier4_complete',
    name: 'CTE Architect',
    description: 'Structured clean analytical pipelines with subqueries, EXISTS, and WITH CTEs.',
    category: 'Mastery',
    iconName: 'Workflow',
    criteriaText: 'Complete all Tier 4 challenges',
  },
  {
    id: 'tier5_complete',
    name: 'Expert Query Engineer',
    description: 'Solved every window function and physical query plan optimization challenge.',
    category: 'Mastery',
    iconName: 'Award',
    criteriaText: 'Complete all Tier 5 challenges',
  },
  {
    id: 'hint_purist',
    name: 'Zero-Hint Purist',
    description: 'Demonstrated independent problem-solving without unlocking tutor hints.',
    category: 'Precision',
    iconName: 'Sparkles',
    criteriaText: 'Solve 5 challenges with 0 hints used',
  },
  {
    id: 'window_wizard',
    name: 'Window Wizard',
    description: 'Partitioned and ranked analytical frames with OVER() and LAG().',
    category: 'Mastery',
    iconName: 'Columns3',
    criteriaText: 'Solve any Tier 5 window function challenge',
  },
  {
    id: 'index_optimizer',
    name: 'Index Optimizer',
    description: 'Eliminated a full table scan by designing a targeted SQLite index.',
    category: 'Precision',
    iconName: 'Zap',
    criteriaText: 'Complete Index Optimization Lab',
  },
  {
    id: 'scenario_creator',
    name: 'Scenario Designer',
    description: 'Authored and verified a custom SQL practice scenario for the sandbox.',
    category: 'Exploration',
    iconName: 'Compass',
    criteriaText: 'Create 1 custom practice scenario',
  },
  {
    id: 'streak_7',
    name: 'Momentum Streak',
    description: 'Maintained a focused problem-solving streak across multiple challenges.',
    category: 'Consistency',
    iconName: 'Flame',
    criteriaText: 'Reach a solve streak of 5+',
  },
  {
    id: 'lesson_scholar',
    name: 'Lesson Scholar',
    description: 'Completed at least 8 foundational-to-expert interactive SQL concept lessons.',
    category: 'Mastery',
    iconName: 'BookOpen',
    criteriaText: 'Complete 8+ interactive lessons',
  },
  {
    id: 'zero_to_expert',
    name: 'Zero to Expert',
    description: 'Completed the entire 36-challenge SQL curriculum across all 6 datasets.',
    category: 'Mastery',
    iconName: 'Trophy',
    criteriaText: 'Complete all 36 curriculum challenges',
  },
  {
    id: 'ticket_triager',
    name: 'Ticket Triager',
    description: 'Resolved 10 engineering SQL tickets cleanly from the production ticket queue.',
    category: 'Consistency',
    iconName: 'Ticket',
    criteriaText: 'Resolve 10 engineering tickets',
  },
  {
    id: 'ticket_specialist',
    name: 'Senior Ticket Specialist',
    description: 'Delivered verified production queries across 50 engineering SQL tickets.',
    category: 'Mastery',
    iconName: 'Award',
    criteriaText: 'Resolve 50 engineering tickets',
  },
];
