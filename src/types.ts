export type DatasetId =
  | 'ecommerce'
  | 'healthcare'
  | 'saas'
  | 'logistics'
  | 'fintech'
  | 'media';

export type SkillTier = 1 | 2 | 3 | 4 | 5;

export type TaskRank = 'easy' | 'normal' | 'expert';

export type LearningGoal =
  | 'Filtering & Null Hygiene'
  | 'Aggregations & KPIs'
  | 'Multi-Table Joins'
  | 'Subqueries & CTEs'
  | 'Window Functions & Ranking'
  | 'Query Optimization & Indexing';

export interface ColumnSchema {
  name: string;
  type: 'INTEGER' | 'TEXT' | 'REAL';
  isPrimaryKey?: boolean;
  foreignKey?: {
    table: string;
    column: string;
  };
  nullable?: boolean;
  description: string;
}

export interface TableSchema {
  name: string;
  description: string;
  columns: ColumnSchema[];
}

export interface DatasetDefinition {
  id: DatasetId;
  name: string;
  domain: string;
  summary: string;
  imageUrl: string;
  accentColor: string;
  tables: TableSchema[];
  seedSql: string;
  samplePrompts: string[];
}

export interface ClauseBreakdownItem {
  clause: string;
  role: string;
  example: string;
}

export interface Challenge {
  id: string;
  number: number;
  title: string;
  tier: SkillTier;
  rank: TaskRank;
  tierLabel: string;
  topic: string;
  datasetId: DatasetId;
  xp: number;
  estimatedMinutes: number;
  realWorldContext: string;
  prompt: string;
  expectedColumns: string[];
  requiresOrder: boolean;
  starterSql: string;
  solutionSql: string;
  tutorGuide: {
    conceptSummary: string;
    whyItMatters: string;
    clauseBreakdown: ClauseBreakdownItem[];
    commonPitfalls: string[];
  };
  hints: string[];
}

export interface CareerScenarioPack {
  id: string;
  title: string;
  role: string;
  datasetId: DatasetId;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  summary: string;
  challengeIds: string[];
}

export interface CustomScenario {
  id: string;
  title: string;
  datasetId: DatasetId;
  goalCategory: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  prompt: string;
  starterSql: string;
  solutionSql: string;
  hint: string;
  creatorId: string;
  creatorName: string;
  createdAt: string;
  solvedByCount: number;
}

export interface QueryResult {
  columns: string[];
  rows: (string | number | null)[][];
  rowCount: number;
  executionMs: number;
  dialectUsed?: string;
  translatedNotes?: string[];
  error?: string;
}

export interface ExecutionStageSnapshot {
  id: string;
  order: number;
  clause: 'FROM' | 'JOIN' | 'WHERE' | 'GROUP BY' | 'HAVING' | 'WINDOW' | 'SELECT' | 'ORDER BY' | 'LIMIT';
  title: string;
  expression: string;
  explanation: string;
  rowCount: number | null;
  deltaFromPrev: number | null;
  previewColumns: string[];
  previewRows: (string | number | null)[][];
  isLiveSnapshot: boolean;
}

export interface PhysicalPlanNode {
  id: number;
  parent: number;
  detail: string;
  operationType: 'SCAN' | 'SEARCH' | 'INDEX' | 'SORT' | 'MATERIALIZE' | 'COMPOUND' | 'OTHER';
  efficiency: 'optimal' | 'moderate' | 'heavy';
  explanation: string;
  children: PhysicalPlanNode[];
}

export interface QueryAnalysisResult {
  stages: ExecutionStageSnapshot[];
  physicalPlan: PhysicalPlanNode[];
  optimizationTips: string[];
  hasIndexOpportunity: boolean;
}

export interface VerificationResult {
  passed: boolean;
  summary: string;
  diagnostics: string[];
  expectedPreview?: QueryResult;
}

export interface BadgeDefinition {
  id: string;
  name: string;
  description: string;
  category: 'Mastery' | 'Precision' | 'Exploration' | 'Consistency';
  iconName: string;
  criteriaText: string;
}

export interface ActivityEvent {
  id: string;
  timestamp: string;
  type: 'solve' | 'scenario_created' | 'badge';
  label: string;
  xpDelta: number;
  tier?: SkillTier;
}

export interface LessonExample {
  title: string;
  explanation: string;
  datasetId: DatasetId;
  sql: string;
}

export interface LessonDeepDiveSection {
  heading: string;
  explanation: string;
  badSql?: string;
  goodSql?: string;
  comparisonNote?: string;
}

export interface LessonSyntaxItem {
  syntax: string;
  purpose: string;
  dialectNote?: string;
}

export interface LessonMistakeItem {
  mistake: string;
  whyItFails: string;
  fix: string;
}

export interface LessonQuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonWalkthroughStep {
  stepNumber: number;
  title: string;
  instructorVoice: string;
  sqlSoFar: string;
  whyThisOrder: string;
}

export interface LessonInstructorBrief {
  openingPitch: string;
  mentalModel: string;
  checklist: string[];
}

export type TicketPriority = 'P1' | 'P2' | 'P3';
export type TicketStatus = 'open' | 'in_progress' | 'resolved';
export type ExplanationAidKey = 'conceptDeep' | 'clauseArch' | 'pitfalls';

export interface CurriculumUnit {
  id: string;
  number: number;
  title: string;
  titleTr: string;
  summary: string;
  summaryTr: string;
  tier: SkillTier;
  lessonIds: string[];
  targetDatasetIds: DatasetId[];
}

export interface SqlTicket {
  id: string;
  code: string;
  number: number;
  title: string;
  titleTr: string;
  priority: TicketPriority;
  requesterTeam: string;
  requesterTeamTr: string;
  unitId: string;
  lessonId: string;
  tier: SkillTier;
  rank: TaskRank;
  tierLabel: string;
  topic: string;
  topicTr: string;
  datasetId: DatasetId;
  xp: number;
  estimatedMinutes: number;
  businessBrief: string;
  businessBriefTr: string;
  prompt: string;
  promptTr: string;
  acceptanceCriteria: string[];
  acceptanceCriteriaTr: string[];
  expectedColumns: string[];
  requiresOrder: boolean;
  starterSql: string;
  solutionSql: string;
  tutorGuide: {
    conceptSummary: string;
    conceptSummaryTr: string;
    whyItMatters: string;
    whyItMattersTr: string;
    clauseBreakdown: ClauseBreakdownItem[];
    clauseBreakdownTr: ClauseBreakdownItem[];
    commonPitfalls: string[];
    commonPitfallsTr: string[];
  };
  hints: string[];
  hintsTr: string[];
}

export interface LessonDefinition {
  id: string;
  unitId?: string;
  constructTag?: string;
  number: number;
  title: string;
  tier: SkillTier;
  tierLabel: string;
  durationMinutes: number;
  summary: string;
  instructorBrief?: LessonInstructorBrief;
  walkthroughDatasetId?: DatasetId;
  stepByStepWalkthrough?: LessonWalkthroughStep[];
  whatMakesWhat: {
    input: string;
    mechanism: string;
    output: string;
  }[];
  deepDiveSections?: LessonDeepDiveSection[];
  syntaxReference?: LessonSyntaxItem[];
  commonMistakes?: LessonMistakeItem[];
  keyTakeaways: string[];
  examples: LessonExample[];
  knowledgeCheck?: LessonQuizQuestion[];
  showTypesPanel?: boolean;
  relatedChallengeIds: string[];
  relatedTicketIds?: string[];
}

export interface UserProfile {
  id: string;
  displayName: string;
  handle: string;
  email?: string;
  roleGoal: string;
  isGuest?: boolean;
  xp: number;
  streak: number;
  solvedChallengeIds: string[];
  solvedTicketIds?: string[];
  completedLessonIds: string[];
  exploredDatasets: DatasetId[];
  hintFreeSolves: number;
  totalAttempts: number;
  successfulSolves: number;
  unlockedBadgeIds: string[];
  solvedCustomScenarioIds: string[];
  activityLog: ActivityEvent[];
  lastActiveAt: string;
  isSeeded?: boolean;
}
