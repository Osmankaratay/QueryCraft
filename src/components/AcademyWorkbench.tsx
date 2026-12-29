import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookMarked,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  Database,
  Download,
  GitBranch,
  HelpCircle,
  Keyboard,
  Layers,
  Lightbulb,
  ListChecks,
  Lock,
  Play,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  TableProperties,
  Terminal,
  Ticket,
  Upload,
  Wand2,
} from 'lucide-react';
import { CHALLENGES, TIER_META } from '../data/curriculum';
import { DATASETS } from '../data/datasets';
import { BADGES } from '../data/gamification';
import { SQL_SNIPPETS_LIBRARY } from '../data/sqlSnippets';
import {
  SQL_DIALECTS,
  detectDialectHints,
  type SqlDialectId,
} from '../data/sqlTypes';
import {
  SQL_TICKETS,
  getLocalizedTicket,
  ticketToChallengeView,
} from '../data/tickets';
import {
  analyzeQueryExecution,
  executeSql,
  importTabularDataToDataset,
  loadSqliteBinaryIntoDataset,
  resetDatabase,
  verifyQueryResult,
} from '../lib/sqlEngine';
import {
  addQueryHistoryEntry,
  clearQueryHistory,
  downloadTextFile,
  exportResultToCsv,
  exportResultToJson,
  exportResultToMarkdown,
  inferSqlColumnType,
  loadQueryHistory,
  parseCsvText,
  parseJsonTabular,
  sanitizeSqlIdentifier,
  type QueryHistoryEntry,
} from '../lib/sandboxDataTools';
import { formatSql } from '../lib/sqlFormatter';
import { lintSqlSync, lintSqlWithEngine, type SqlLintIssue } from '../lib/sqlLinter';
import { analyzeSqlProTips } from '../lib/sqlProTips';
import {
  EXPLANATION_COST,
  HINT_COSTS,
  computeNetXpBreakdown,
  getChallengeDraft,
  getTaskAidState,
  getTicketDraft,
  saveChallengeDraft,
  saveTaskAidState,
  saveTicketDraft,
} from '../lib/xpScoring';
import { useLocale } from '../i18n/LocaleContext';
import {
  getLocalizedBadge,
  getLocalizedCareerPack,
  getLocalizedDataset,
  getLocalizedTailoredScenario,
  localizeDifficulty,
  localizeLearningGoal,
} from '../i18n/catalogTr';
import { getLocalizedChallenge } from '../i18n/challengesTr';
import type {
  CareerScenarioPack,
  Challenge,
  CustomScenario,
  DatasetId,
  ExplanationAidKey,
  LearningGoal,
  QueryAnalysisResult,
  QueryResult,
  SkillTier,
  SqlTicket,
  TaskRank,
  VerificationResult,
} from '../types';
import ExecutionVisualizer from './ExecutionVisualizer';
import ProTipsPanel from './ProTipsPanel';
import QueryHistoryDrawer from './QueryHistoryDrawer';
import SchemaExplorer, { type SchemaHighlightTarget } from './SchemaExplorer';
import SnippetLibraryDrawer from './SnippetLibraryDrawer';
import SqlCodeEditor from './SqlCodeEditor';
import SqlHighlightedBlock from './SqlHighlightedBlock';
import SqlTypesPanel from './SqlTypesPanel';
import type { SqlAutocompleteSchemaTarget } from '../lib/sqlAutocomplete';

export type WorkbenchMode =
  | { type: 'challenge'; challengeId: string; activePack?: CareerScenarioPack | null }
  | { type: 'ticket'; ticketId: string }
  | { type: 'custom'; scenario: CustomScenario }
  | { type: 'sandbox'; datasetId: DatasetId; initialSql?: string; autoVisualize?: boolean };

export type WorkbenchLeftTab = 'tutor' | 'hints' | 'protips' | 'schema' | 'types' | 'tasks';

interface AcademyWorkbenchProps {
  mode: WorkbenchMode;
  userScore?: number;
  solvedChallengeIds: string[];
  solvedTicketIds?: string[];
  solvedCustomIds: string[];
  requestedLeftTab?: WorkbenchLeftTab;
  tabRequestNonce?: number;
  onSelectChallenge: (challengeId: string, pack?: CareerScenarioPack | null) => void;
  onSelectTicket?: (ticketId: string) => void;
  onBackToTicketQueue?: () => void;
  onChangeSandboxDataset: (datasetId: DatasetId) => void;
  onOpenLesson?: (tier: SkillTier, challengeId?: string) => void;
  onOpenLessonById?: (lessonId: string) => void;
  onChallengeSolved: (payload: {
    challengeId: string;
    challengeTitle: string;
    baseXp: number;
    hintsUsed: number;
    explanationsUsed?: number;
    tier?: SkillTier;
    isCustomScenario?: boolean;
    isTicket?: boolean;
  }) => Promise<{ awardedXp: number; newlyUnlockedBadges: string[] }>;
  onAttemptFailed: () => Promise<void>;
}

const SQL_SNIPPETS = [
  { label: 'SELECT', text: 'SELECT ' },
  { label: 'JOIN', text: 'INNER JOIN  ON ' },
  { label: 'LEFT JOIN', text: 'LEFT JOIN  ON ' },
  { label: 'GROUP BY', text: 'GROUP BY ' },
  { label: 'HAVING', text: 'HAVING ' },
  { label: 'CASE', text: 'CASE WHEN  THEN  ELSE  END' },
  { label: 'WITH CTE', text: 'WITH cte AS (\n  SELECT \n)\n' },
  { label: 'OVER ()', text: 'OVER (PARTITION BY  ORDER BY )' },
];

const WB_LEFT_PCT_KEY = 'querycraft_wb_left_pct_v1';
const WB_EDITOR_H_KEY = 'querycraft_wb_editor_h_v1';
const WB_MOBILE_LEFT_H_KEY = 'querycraft_wb_mobile_left_h_v1';

function readStoredNumber(key: string, fallback: number, min: number, max: number): number {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return fallback;
    return Math.min(max, Math.max(min, parsed));
  } catch {
    return fallback;
  }
}

export default function AcademyWorkbench({
  mode,
  userScore = 0,
  solvedChallengeIds,
  solvedTicketIds = [],
  solvedCustomIds,
  requestedLeftTab,
  tabRequestNonce,
  onSelectChallenge,
  onSelectTicket,
  onBackToTicketQueue,
  onChangeSandboxDataset,
  onOpenLesson,
  onOpenLessonById,
  onChallengeSolved,
  onAttemptFailed,
}: AcademyWorkbenchProps) {
  const { locale, isTr, ui } = useLocale();
  const [tierFilter, setTierFilter] = useState<number | 'all'>('all');
  const [rankFilter, setRankFilter] = useState<'all' | TaskRank>('all');
  const [ticketSearch, setTicketSearch] = useState('');
  const [leftPanePct, setLeftPanePct] = useState<number>(() =>
    readStoredNumber(WB_LEFT_PCT_KEY, 42, 24, 66)
  );
  const [editorHeightPx, setEditorHeightPx] = useState<number>(() =>
    readStoredNumber(WB_EDITOR_H_KEY, 200, 110, 460)
  );
  const [mobileLeftHeightPx, setMobileLeftHeightPx] = useState<number>(() =>
    readStoredNumber(WB_MOBILE_LEFT_H_KEY, 320, 180, 620)
  );
  const [draggingAxis, setDraggingAxis] = useState<'x' | 'y' | 'mobile-y' | null>(null);
  const [highlightedSchemaTarget, setHighlightedSchemaTarget] =
    useState<SchemaHighlightTarget | null>(null);
  const [leftTab, setLeftTab] = useState<WorkbenchLeftTab>('tutor');
  const [outputTab, setOutputTab] = useState<'results' | 'visualizer' | 'schema'>('schema');
  const [dialect, setDialect] = useState<SqlDialectId>('sqlite');
  const stageRef = useRef<HTMLDivElement | null>(null);

  const rawChallenge: Challenge | null =
    mode.type === 'challenge'
      ? CHALLENGES.find((c) => c.id === mode.challengeId) ?? CHALLENGES[0]
      : null;

  const rawTicket: SqlTicket | null =
    mode.type === 'ticket'
      ? SQL_TICKETS.find((t) => t.id === mode.ticketId) ?? SQL_TICKETS[0]
      : null;

  const activeChallenge: Challenge | null = useMemo(() => {
    if (mode.type === 'challenge' && rawChallenge) {
      return getLocalizedChallenge(rawChallenge, locale);
    }
    if (mode.type === 'ticket' && rawTicket) {
      return ticketToChallengeView(rawTicket, locale);
    }
    return null;
  }, [mode.type, rawChallenge, rawTicket, locale]);

  const activeTicket: SqlTicket | null = useMemo(
    () => (rawTicket ? getLocalizedTicket(rawTicket, locale) : null),
    [rawTicket, locale]
  );

  const activeDatasetId: DatasetId =
    mode.type === 'challenge'
      ? rawChallenge!.datasetId
      : mode.type === 'ticket'
      ? rawTicket!.datasetId
      : mode.type === 'custom'
      ? mode.scenario.datasetId
      : mode.datasetId;

  const rawDataset = DATASETS[activeDatasetId];
  const activeDataset = useMemo(() => getLocalizedDataset(rawDataset, locale), [rawDataset, locale]);

  const displayPack = useMemo(
    () =>
      mode.type === 'challenge' && mode.activePack
        ? getLocalizedCareerPack(mode.activePack, locale)
        : null,
    [mode, locale]
  );

  const displayScenario = useMemo(
    () => (mode.type === 'custom' ? getLocalizedTailoredScenario(mode.scenario, locale) : null),
    [mode, locale]
  );

  const activeTaskId: string | null =
    mode.type === 'challenge'
      ? rawChallenge?.id ?? null
      : mode.type === 'ticket'
      ? rawTicket?.id ?? null
      : mode.type === 'custom'
      ? mode.scenario.id
      : null;

  const isTaskAlreadySolved =
    mode.type === 'challenge' && rawChallenge
      ? solvedChallengeIds.includes(rawChallenge.id)
      : mode.type === 'ticket' && rawTicket
      ? solvedTicketIds.includes(rawTicket.id)
      : mode.type === 'custom'
      ? solvedCustomIds.includes(mode.scenario.id)
      : false;

  const [sqlCode, setSqlCode] = useState('');
  const [revealedHints, setRevealedHints] = useState(0);
  const [unlockedExplanations, setUnlockedExplanations] = useState<ExplanationAidKey[]>([]);
  const [explainCmdInput, setExplainCmdInput] = useState('');
  const [explainCmdFeedback, setExplainCmdFeedback] = useState<string | null>(null);
  const [draftSavedNotice, setDraftSavedNotice] = useState(false);

  const [queryResult, setQueryResult] = useState<QueryResult | null>(null);
  const [queryHistory, setQueryHistory] = useState<QueryHistoryEntry[]>(() => loadQueryHistory());
  const [historyOpen, setHistoryOpen] = useState(false);
  const [copiedMd, setCopiedMd] = useState(false);
  const importFileInputRef = useRef<HTMLInputElement | null>(null);
  const [verification, setVerification] = useState<VerificationResult | null>(null);
  const [analysis, setAnalysis] = useState<QueryAnalysisResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [rewardBanner, setRewardBanner] = useState<{
    xp: number;
    badges: string[];
  } | null>(null);
  const [dbStatusMsg, setDbStatusMsg] = useState<string | null>(null);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [snippetDrawerOpen, setSnippetDrawerOpen] = useState(false);
  const [lintIssues, setLintIssues] = useState<SqlLintIssue[]>([]);

  const editorRef = useRef<HTMLTextAreaElement | null>(null);

  // Sync resizable pane dimensions to CSS custom properties and localStorage
  useEffect(() => {
    const stage = stageRef.current;
    if (stage) {
      stage.style.setProperty('--wb-left', `${leftPanePct}%`);
      stage.style.setProperty('--wb-editor-h', `${editorHeightPx}px`);
      stage.style.setProperty('--wb-mobile-left-h', `${mobileLeftHeightPx}px`);
    }
    try {
      window.localStorage.setItem(WB_LEFT_PCT_KEY, String(Math.round(leftPanePct * 10) / 10));
      window.localStorage.setItem(WB_EDITOR_H_KEY, String(Math.round(editorHeightPx)));
      window.localStorage.setItem(WB_MOBILE_LEFT_H_KEY, String(Math.round(mobileLeftHeightPx)));
    } catch {
      // ignore storage quota failures
    }
  }, [leftPanePct, editorHeightPx, mobileLeftHeightPx]);

  const handleInspectSchema = (target: SqlAutocompleteSchemaTarget) => {
    setOutputTab('schema');
    setHighlightedSchemaTarget({ ...target, nonce: Date.now() });
  };

  const startHorizontalSplitDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const stage = stageRef.current;
    if (!stage) return;
    e.preventDefault();
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);
    setDraggingAxis('x');
    const stageRect = stage.getBoundingClientRect();

    const onMove = (ev: PointerEvent) => {
      if (stageRect.width <= 0) return;
      const pct = ((ev.clientX - stageRect.left) / stageRect.width) * 100;
      setLeftPanePct(Math.min(66, Math.max(24, pct)));
    };
    const onUp = () => {
      setDraggingAxis(null);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const startEditorHeightDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);
    setDraggingAxis('y');
    const startY = e.clientY;
    const startH = editorHeightPx;
    const viewportH = window.innerHeight || 760;
    const maxEditorH = Math.max(180, Math.min(460, Math.round(viewportH * 0.44)));

    const onMove = (ev: PointerEvent) => {
      const next = startH + (ev.clientY - startY);
      setEditorHeightPx(Math.min(maxEditorH, Math.max(110, next)));
    };
    const onUp = () => {
      setDraggingAxis(null);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const startMobileLeftHeightDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);
    setDraggingAxis('mobile-y');
    const startY = e.clientY;
    const startH = mobileLeftHeightPx;

    const onMove = (ev: PointerEvent) => {
      const next = startH + (ev.clientY - startY);
      setMobileLeftHeightPx(Math.min(620, Math.max(180, next)));
    };
    const onUp = () => {
      setDraggingAxis(null);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  // Real-time SQL linting: instant lexical/efficiency pass + debounced dialect/schema check
  useEffect(() => {
    const immediate = lintSqlSync(sqlCode, dialect, locale, activeDatasetId);
    setLintIssues(immediate);

    if (!sqlCode.trim()) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      const fullIssues = await lintSqlWithEngine(sqlCode, activeDatasetId, dialect, locale);
      if (!cancelled) {
        setLintIssues(fullIssues);
      }
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [sqlCode, activeDatasetId, dialect, locale]);

  const jumpToLintIssue = (issue: SqlLintIssue) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    el.setSelectionRange(issue.start, issue.end);
  };

  const applyLintQuickFix = (issue: SqlLintIssue) => {
    if (!issue.quickFix) return;
    const { start, end, replacement } = issue.quickFix;
    setSqlCode((prev) => prev.slice(0, start) + replacement + prev.slice(end));
  };

  // Sync editor, load persisted aid unlocks/drafts, and reset transient UI when task changes
  useEffect(() => {
    let initial = '';
    if (mode.type === 'challenge' && rawChallenge) {
      initial = getChallengeDraft(rawChallenge.id) ?? rawChallenge.starterSql;
      setOutputTab('schema');
    } else if (mode.type === 'ticket' && rawTicket) {
      initial = getTicketDraft(rawTicket.id) ?? rawTicket.starterSql;
      setOutputTab('schema');
    } else if (mode.type === 'custom') {
      initial = mode.scenario.starterSql;
      setOutputTab('schema');
    } else if (mode.type === 'sandbox') {
      const sandboxDatasetName = getLocalizedDataset(DATASETS[mode.datasetId], locale).name;
      initial =
        mode.initialSql ||
        `-- ${isTr ? 'Serbest SQL Çalışma Alanı' : 'Freeform SQL Sandbox'} (${sandboxDatasetName})\nSELECT *\nFROM ${DATASETS[mode.datasetId].tables[0].name}\nLIMIT 10;`;
      setOutputTab(mode.autoVisualize ? 'visualizer' : 'schema');
    }

    const savedAid = activeTaskId
      ? getTaskAidState(activeTaskId)
      : { hintsUsed: 0, unlockedExplanations: [] };

    setSqlCode(initial);
    setRevealedHints(savedAid.hintsUsed);
    setUnlockedExplanations(savedAid.unlockedExplanations);
    setExplainCmdInput('');
    setExplainCmdFeedback(null);
    setDraftSavedNotice(false);
    setQueryResult(null);
    setVerification(null);
    setAnalysis(null);
    setRewardBanner(null);
    setDbStatusMsg(null);
    setHighlightedSchemaTarget(null);
    if (requestedLeftTab === 'schema') {
      setOutputTab('schema');
      setLeftTab('tutor');
    } else if (mode.type === 'ticket') {
      setLeftTab('tutor');
    } else {
      setLeftTab(requestedLeftTab ?? 'tutor');
    }

    if (mode.type === 'sandbox' && mode.autoVisualize && initial) {
      let cancelled = false;
      (async () => {
        setIsRunning(true);
        setIsAnalyzing(true);
        try {
          const res = await executeSql(mode.datasetId, initial, dialect, locale);
          if (cancelled) return;
          setQueryResult(res);
          if (!res.error) {
            const viz = await analyzeQueryExecution(mode.datasetId, initial, dialect, locale);
            if (!cancelled) setAnalysis(viz);
          }
        } finally {
          if (!cancelled) {
            setIsRunning(false);
            setIsAnalyzing(false);
          }
        }
      })();
      return () => {
        cancelled = true;
      };
    }
  }, [
    mode.type,
    mode.type === 'challenge' ? mode.challengeId : '',
    mode.type === 'ticket' ? mode.ticketId : '',
    mode.type === 'custom' ? mode.scenario.id : '',
    mode.type === 'sandbox'
      ? `${mode.datasetId}:${mode.initialSql ?? ''}:${Boolean(mode.autoVisualize)}`
      : '',
  ]);

  // Persist challenge & ticket SQL drafts automatically when typing
  useEffect(() => {
    if (mode.type === 'ticket' && rawTicket) {
      saveTicketDraft(rawTicket.id, sqlCode, rawTicket.starterSql);
    } else if (mode.type === 'challenge' && rawChallenge) {
      saveChallengeDraft(rawChallenge.id, sqlCode, rawChallenge.starterSql);
    }
  }, [mode.type, rawTicket, rawChallenge, sqlCode]);

  const availableHintCount =
    mode.type === 'custom' ? 1 : (activeChallenge?.hints.length ?? 0);

  const handleUnlockHint = () => {
    if (availableHintCount === 0) return;
    const next = Math.min(availableHintCount, revealedHints + 1);
    setRevealedHints(next);
    if (activeTaskId && !isTaskAlreadySolved) {
      saveTaskAidState(activeTaskId, {
        hintsUsed: next,
        unlockedExplanations,
      });
    }
  };

  const handleUnlockExplanation = (key: ExplanationAidKey) => {
    if (unlockedExplanations.includes(key)) return;
    const next = [...unlockedExplanations, key];
    setUnlockedExplanations(next);
    if (activeTaskId && !isTaskAlreadySolved) {
      saveTaskAidState(activeTaskId, {
        hintsUsed: revealedHints,
        unlockedExplanations: next,
      });
    }
  };

  const handleExplainCommand = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = explainCmdInput.trim();
    const match = raw.match(/^EXPLAIN\s*:\s*(.+)$/i);
    if (!match) {
      setExplainCmdFeedback(
        isTr
          ? 'Geçersiz komut. Biçim: EXPLAIN: [kavram]'
          : 'Invalid command. Format: EXPLAIN: [concept]'
      );
      return;
    }
    const topic = match[1].trim().toLowerCase();
    let targetKeys: ExplanationAidKey[] = [];
    if (/(pitfall|error|trap|bug|mistake|tuzak|hata)/i.test(topic)) {
      targetKeys = ['pitfalls'];
    } else if (/(clause|syntax|arch|blueprint|pattern|ifade|mimari|kalıp|sözdizimi)/i.test(topic)) {
      targetKeys = ['clauseArch'];
    } else if (/(all|everything|tümü|hepsi)/i.test(topic)) {
      targetKeys = ['conceptDeep', 'clauseArch', 'pitfalls'];
    } else {
      targetKeys = ['conceptDeep'];
    }

    const toUnlock = targetKeys.filter((k) => !unlockedExplanations.includes(k));
    if (toUnlock.length === 0) {
      setExplainCmdFeedback(
        isTr
          ? `İstenen açıklama bölümü zaten açık: "${match[1].trim()}".`
          : `Requested explanation section is already unlocked for "${match[1].trim()}".`
      );
      setExplainCmdInput('');
      return;
    }

    const next = [...unlockedExplanations, ...toUnlock];
    setUnlockedExplanations(next);
    if (activeTaskId && !isTaskAlreadySolved) {
      saveTaskAidState(activeTaskId, {
        hintsUsed: revealedHints,
        unlockedExplanations: next,
      });
    }
    const penalty = isTaskAlreadySolved ? 0 : toUnlock.length * EXPLANATION_COST;
    setExplainCmdFeedback(
      isTr
        ? `EXPLAIN: ${match[1].trim()} açıldı (${penalty > 0 ? `-${penalty} XP cezası uygulandı` : '0 XP — çözülmüş görev'}).`
        : `Unlocked EXPLAIN: ${match[1].trim()} (${penalty > 0 ? `-${penalty} XP penalty applied` : '0 XP — already solved'}).`
    );
    setExplainCmdInput('');
  };

  const xpBreakdown = useMemo(() => {
    if (mode.type === 'sandbox') return null;
    const baseXp =
      mode.type === 'challenge' && rawChallenge
        ? rawChallenge.xp
        : mode.type === 'ticket' && rawTicket
        ? rawTicket.xp
        : 100;
    return computeNetXpBreakdown({
      baseXp,
      hintsUsed: isTaskAlreadySolved ? 0 : revealedHints,
      explanationsUsed: isTaskAlreadySolved ? 0 : unlockedExplanations.length,
      isCustomScenario: mode.type === 'custom',
    });
  }, [
    mode.type,
    rawChallenge,
    rawTicket,
    isTaskAlreadySolved,
    revealedHints,
    unlockedExplanations.length,
  ]);

  const getRankLabel = (rank: TaskRank) =>
    rank === 'easy'
      ? ui.common.rankEasy
      : rank === 'normal'
      ? ui.common.rankNormal
      : ui.common.rankExpert;

  const getRankTextClass = (rank: TaskRank) =>
    rank === 'easy'
      ? 'text-emerald-700 dark:text-emerald-400 font-medium'
      : rank === 'normal'
      ? 'text-amber-700 dark:text-amber-400 font-medium'
      : 'text-rose-700 dark:text-rose-400 font-medium';

  const filteredChallenges = useMemo(() => {
    let list = CHALLENGES;
    if (mode.type === 'challenge' && mode.activePack) {
      list = list.filter((c) => mode.activePack!.challengeIds.includes(c.id));
    }
    if (tierFilter !== 'all') {
      list = list.filter((c) => c.tier === tierFilter);
    }
    if (rankFilter !== 'all') {
      list = list.filter((c) => c.rank === rankFilter);
    }
    return list;
  }, [mode, tierFilter, rankFilter]);

  const currentChallengeIdx =
    mode.type === 'challenge' && activeChallenge
      ? CHALLENGES.findIndex((c) => c.id === activeChallenge.id)
      : -1;

  const currentTicketIdx =
    mode.type === 'ticket' && rawTicket
      ? SQL_TICKETS.findIndex((t) => t.id === rawTicket.id)
      : -1;

  const ticketUnitStats = useMemo(() => {
    if (mode.type !== 'ticket' || !rawTicket) return null;
    const unitNum = Number(rawTicket.unitId.replace('u', '')) || 1;
    const unitList = SQL_TICKETS.filter((t) => t.unitId === rawTicket.unitId);
    const taskInUnit = unitList.findIndex((t) => t.id === rawTicket.id) + 1;
    return {
      unitNum,
      taskInUnit,
      unitTotal: unitList.length,
    };
  }, [mode.type, rawTicket]);

  const nextOpenTicketId = useMemo(() => {
    if (mode.type !== 'ticket' || !rawTicket) return null;
    const solvedSet = new Set(solvedTicketIds);
    const after = SQL_TICKETS.slice(currentTicketIdx + 1).find(
      (t) => !solvedSet.has(t.id)
    );
    if (after) return after.id;
    const before = SQL_TICKETS.find((t) => t.id !== rawTicket.id && !solvedSet.has(t.id));
    if (before) return before.id;
    return currentTicketIdx < SQL_TICKETS.length - 1
      ? SQL_TICKETS[currentTicketIdx + 1].id
      : null;
  }, [mode.type, rawTicket, solvedTicketIds, currentTicketIdx]);

  const insertTokenAtCursor = (token: string) => {
    const el = editorRef.current;
    if (!el) {
      setSqlCode((prev) => `${prev}${prev.endsWith(' ') || prev.endsWith('\n') ? '' : ' '}${token}`);
      return;
    }
    const start = el.selectionStart ?? sqlCode.length;
    const end = el.selectionEnd ?? sqlCode.length;
    const charBefore = start > 0 ? sqlCode[start - 1] : '';
    const needsLeadingSpace =
      start > 0 &&
      /[A-Za-z0-9_)]/.test(charBefore) &&
      !/^[\s.,;)]/.test(token);
    const inserted = `${needsLeadingSpace ? ' ' : ''}${token}`;
    const next = sqlCode.slice(0, start) + inserted + sqlCode.slice(end);
    setSqlCode(next);
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + inserted.length, start + inserted.length);
    });
  };

  useEffect(() => {
    if (tabRequestNonce && requestedLeftTab) {
      if (requestedLeftTab === 'schema') {
        setOutputTab('schema');
        setLeftTab('tutor');
      } else if (mode.type !== 'ticket') {
        setLeftTab(requestedLeftTab);
      }
    }
  }, [tabRequestNonce, requestedLeftTab, mode.type]);

  const runSqlText = async (targetSql: string) => {
    setIsRunning(true);
    setIsAnalyzing(true);
    setVerification(null);
    setRewardBanner(null);
    setDbStatusMsg(null);
    setOutputTab('results');
    try {
      const res = await executeSql(activeDatasetId, targetSql, dialect, locale);
      setQueryResult(res);
      setQueryHistory(
        addQueryHistoryEntry({
          sql: targetSql,
          datasetId: activeDatasetId,
          dialect: SQL_DIALECTS[dialect].name,
          rowCount: res.rowCount,
          executionMs: res.executionMs,
          error: res.error,
        })
      );
      if (!res.error) {
        const viz = await analyzeQueryExecution(activeDatasetId, targetSql, dialect, locale);
        setAnalysis(viz);
      } else {
        setAnalysis(null);
      }
    } finally {
      setIsRunning(false);
      setIsAnalyzing(false);
    }
  };

  const handleImportSandboxFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDbStatusMsg(null);
    try {
      const lower = file.name.toLowerCase();
      if (lower.endsWith('.sqlite') || lower.endsWith('.db') || lower.endsWith('.sqlite3')) {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const { tables } = await loadSqliteBinaryIntoDataset(activeDatasetId, bytes);
        if (tables.length === 0) {
          setDbStatusMsg(
            isTr
              ? `"${file.name}" yüklendi ancak içinde tablo bulunamadı.`
              : `Loaded "${file.name}", but no user tables were found.`
          );
        } else {
          const previewSql = `SELECT * FROM "${tables[0]}" LIMIT 25;`;
          setSqlCode(previewSql);
          setDbStatusMsg(
            isTr
              ? `"${file.name}" yüklendi (${tables.length} tablo: ${tables.slice(0, 5).join(', ')}).`
              : `Loaded "${file.name}" (${tables.length} table(s): ${tables.slice(0, 5).join(', ')}).`
          );
          await runSqlText(previewSql);
        }
      } else if (lower.endsWith('.csv')) {
        const text = await file.text();
        const { columns, rows } = parseCsvText(text);
        const colTypes = columns.map((_, idx) => inferSqlColumnType(rows, idx));
        const tableName = sanitizeSqlIdentifier(file.name, 'imported_csv');
        const res = await importTabularDataToDataset(activeDatasetId, tableName, columns, rows, colTypes);
        const previewSql = `SELECT * FROM "${res.tableName}" LIMIT 25;`;
        setSqlCode(previewSql);
        setDbStatusMsg(
          isTr
            ? `"${res.tableName}" tablosu oluşturuldu (${res.rowCount} satır, ${columns.length} sütun).`
            : `Imported table "${res.tableName}" (${res.rowCount} rows, ${columns.length} columns).`
        );
        await runSqlText(previewSql);
      } else if (lower.endsWith('.json')) {
        const text = await file.text();
        const { columns, rows } = parseJsonTabular(text);
        const colTypes = columns.map((_, idx) => inferSqlColumnType(rows, idx));
        const tableName = sanitizeSqlIdentifier(file.name, 'imported_json');
        const res = await importTabularDataToDataset(activeDatasetId, tableName, columns, rows, colTypes);
        const previewSql = `SELECT * FROM "${res.tableName}" LIMIT 25;`;
        setSqlCode(previewSql);
        setDbStatusMsg(
          isTr
            ? `"${res.tableName}" tablosu oluşturuldu (${res.rowCount} satır, ${columns.length} sütun).`
            : `Imported table "${res.tableName}" (${res.rowCount} rows, ${columns.length} columns).`
        );
        await runSqlText(previewSql);
      } else {
        setDbStatusMsg(
          isTr
            ? 'Desteklenen formatlar: .csv, .json, .sqlite, .db'
            : 'Supported formats: .csv, .json, .sqlite, .db'
        );
      }
    } catch (err) {
      setDbStatusMsg(
        err instanceof Error
          ? err.message
          : isTr
          ? 'Dosya içe aktarılamadı.'
          : 'Failed to import file.'
      );
    } finally {
      if (importFileInputRef.current) {
        importFileInputRef.current.value = '';
      }
    }
  };

  const handleExportCsv = () => {
    if (!queryResult || queryResult.error) return;
    downloadTextFile(
      exportResultToCsv(queryResult),
      `querycraft-${activeDatasetId}-result.csv`,
      'text/csv;charset=utf-8'
    );
  };

  const handleExportJson = () => {
    if (!queryResult || queryResult.error) return;
    downloadTextFile(
      exportResultToJson(queryResult),
      `querycraft-${activeDatasetId}-result.json`,
      'application/json;charset=utf-8'
    );
  };

  const handleCopyMarkdown = async () => {
    if (!queryResult || queryResult.error) return;
    try {
      await navigator.clipboard.writeText(exportResultToMarkdown(queryResult));
      setCopiedMd(true);
      window.setTimeout(() => setCopiedMd(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleRunQuery = async () => {
    await runSqlText(sqlCode);
  };

  const handleSubmitSolution = async () => {
    if (mode.type === 'sandbox') {
      await handleRunQuery();
      return;
    }

    setIsRunning(true);
    setIsAnalyzing(true);
    setRewardBanner(null);
    setDbStatusMsg(null);

    try {
      const res = await executeSql(activeDatasetId, sqlCode, dialect, locale);
      setQueryResult(res);
      setQueryHistory(
        addQueryHistoryEntry({
          sql: sqlCode,
          datasetId: activeDatasetId,
          dialect: SQL_DIALECTS[dialect].name,
          rowCount: res.rowCount,
          executionMs: res.executionMs,
          error: res.error,
        })
      );

      if (!res.error) {
        const viz = await analyzeQueryExecution(activeDatasetId, sqlCode, dialect, locale);
        setAnalysis(viz);
      } else {
        setAnalysis(null);
      }

      if (mode.type === 'challenge' && rawChallenge) {
        const ver = await verifyQueryResult(
          activeDatasetId,
          sqlCode,
          rawChallenge.solutionSql,
          rawChallenge.expectedColumns,
          rawChallenge.requiresOrder,
          dialect,
          locale
        );
        setVerification(ver);
        setOutputTab('results');

        if (ver.passed) {
          const reward = await onChallengeSolved({
            challengeId: rawChallenge.id,
            challengeTitle: rawChallenge.title,
            baseXp: rawChallenge.xp,
            hintsUsed: revealedHints,
            explanationsUsed: unlockedExplanations.length,
            tier: rawChallenge.tier,
            isCustomScenario: false,
            isTicket: false,
          });
          setRewardBanner({ xp: reward.awardedXp, badges: reward.newlyUnlockedBadges });
        } else {
          await onAttemptFailed();
        }
      } else if (mode.type === 'ticket' && rawTicket) {
        const ver = await verifyQueryResult(
          activeDatasetId,
          sqlCode,
          rawTicket.solutionSql,
          rawTicket.expectedColumns,
          rawTicket.requiresOrder,
          dialect,
          locale,
          true
        );
        setVerification(ver);
        setOutputTab('results');

        if (ver.passed) {
          const reward = await onChallengeSolved({
            challengeId: rawTicket.id,
            challengeTitle: `${rawTicket.code}: ${rawTicket.title}`,
            baseXp: rawTicket.xp,
            hintsUsed: revealedHints,
            explanationsUsed: unlockedExplanations.length,
            tier: rawTicket.tier,
            isCustomScenario: false,
            isTicket: true,
          });
          setRewardBanner({ xp: reward.awardedXp, badges: reward.newlyUnlockedBadges });
        } else {
          await onAttemptFailed();
        }
      } else if (mode.type === 'custom') {
        const expectedColsRes = await executeSql(
          activeDatasetId,
          mode.scenario.solutionSql,
          'sqlite',
          locale
        );
        const ver = await verifyQueryResult(
          activeDatasetId,
          sqlCode,
          mode.scenario.solutionSql,
          expectedColsRes.columns,
          true,
          dialect,
          locale
        );
        setVerification(ver);
        setOutputTab('results');

        if (ver.passed) {
          const reward = await onChallengeSolved({
            challengeId: mode.scenario.id,
            challengeTitle: mode.scenario.title,
            baseXp: 100,
            hintsUsed: revealedHints,
            explanationsUsed: 0,
            isCustomScenario: true,
            isTicket: false,
          });
          setRewardBanner({ xp: reward.awardedXp, badges: reward.newlyUnlockedBadges });
        } else {
          await onAttemptFailed();
        }
      }
    } finally {
      setIsRunning(false);
      setIsAnalyzing(false);
    }
  };

  const handleResetDb = async () => {
    await resetDatabase(activeDatasetId);
    setDbStatusMsg(
      isTr
        ? `${activeDataset.name} çalışma alanı veritabanı temiz başlangıç durumuna sıfırlandı.`
        : `Reset ${activeDataset.name} sandbox database to clean seed state.`
    );
  };

  const handleResetEditor = () => {
    if (mode.type === 'challenge' && rawChallenge) {
      setSqlCode(rawChallenge.starterSql);
      saveChallengeDraft(rawChallenge.id, rawChallenge.starterSql, rawChallenge.starterSql);
    } else if (mode.type === 'ticket' && rawTicket) {
      setSqlCode(rawTicket.starterSql);
      saveTicketDraft(rawTicket.id, rawTicket.starterSql, rawTicket.starterSql);
    } else if (mode.type === 'custom') {
      setSqlCode(mode.scenario.starterSql);
    } else {
      setSqlCode(`SELECT *\nFROM ${activeDataset.tables[0].name}\nLIMIT 10;`);
    }
    setVerification(null);
  };

  const handleFormatQuery = () => {
    setSqlCode((prev) => formatSql(prev));
  };

  const handleLoadDialectSample = () => {
    const sample =
      activeDatasetId === 'ecommerce'
        ? SQL_DIALECTS[dialect].sampleSnippet
        : SQL_SNIPPETS_LIBRARY[0].buildSql(activeDataset, dialect);
    setSqlCode(sample);
    if (mode.type === 'sandbox') {
      void runSqlText(sample);
    }
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      insertTokenAtCursor('  ');
    }
  };

  const shortcutHandlersRef = useRef({
    run: handleRunQuery,
    submit: handleSubmitSolution,
    resetEditor: handleResetEditor,
    format: handleFormatQuery,
    modeType: mode.type,
    availableHintCount,
  });

  shortcutHandlersRef.current = {
    run: handleRunQuery,
    submit: handleSubmitSolution,
    resetEditor: handleResetEditor,
    format: handleFormatQuery,
    modeType: mode.type,
    availableHintCount,
  };

  useEffect(() => {
    const onGlobalRun = () => {
      shortcutHandlersRef.current.run();
    };
    const onGlobalSubmit = () => {
      shortcutHandlersRef.current.submit();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;

      const key = e.key.toLowerCase();

      // Cmd/Ctrl + Shift + F -> Format Query
      if (e.shiftKey && key === 'f') {
        e.preventDefault();
        shortcutHandlersRef.current.format();
        return;
      }

      // Cmd/Ctrl + Shift + H -> Toggle Hint Display
      if (e.shiftKey && key === 'h') {
        const { modeType, availableHintCount: hintsTotal } = shortcutHandlersRef.current;
        if (modeType !== 'sandbox' && (modeType !== 'ticket' || hintsTotal > 0)) {
          e.preventDefault();
          setLeftTab((prev) => (prev === 'hints' ? 'tutor' : 'hints'));
        }
        return;
      }

      // Cmd/Ctrl + Shift + E -> Toggle Execution Visualizer
      if (e.shiftKey && key === 'e') {
        e.preventDefault();
        setOutputTab((prev) => (prev === 'visualizer' ? 'results' : 'visualizer'));
        return;
      }

      // Cmd/Ctrl + Shift + S -> Toggle Schema Explorer in Output Pane
      if (e.shiftKey && key === 's') {
        e.preventDefault();
        setOutputTab((prev) => (prev === 'schema' ? 'results' : 'schema'));
        return;
      }

      // Cmd/Ctrl + Shift + P -> Toggle Pro Tips
      if (e.shiftKey && key === 'p') {
        if (shortcutHandlersRef.current.modeType !== 'ticket') {
          e.preventDefault();
          setLeftTab((prev) => (prev === 'protips' ? 'tutor' : 'protips'));
        }
        return;
      }

      // Cmd/Ctrl + Shift + K -> Toggle Snippet Library Drawer (Ctrl/Cmd+Shift+L is reserved for global theme toggle)
      if (e.shiftKey && key === 'k') {
        if (shortcutHandlersRef.current.modeType !== 'ticket') {
          e.preventDefault();
          setSnippetDrawerOpen((prev) => !prev);
        }
        return;
      }

      // Cmd/Ctrl + Shift + R -> Reset Starter Code
      if (e.shiftKey && key === 'r') {
        e.preventDefault();
        shortcutHandlersRef.current.resetEditor();
      }
    };

    window.addEventListener('querycraft:run-query', onGlobalRun);
    window.addEventListener('querycraft:submit-solution', onGlobalSubmit);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('querycraft:run-query', onGlobalRun);
      window.removeEventListener('querycraft:submit-solution', onGlobalSubmit);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const dialectHints = useMemo(
    () => detectDialectHints(sqlCode, dialect, locale),
    [sqlCode, dialect, locale]
  );
  const proTipActionCount = useMemo(
    () =>
      analyzeSqlProTips(sqlCode, rawDataset, analysis, locale).filter(
        (t) => t.id !== 'empty_prompt' && t.id !== 'clean_query'
      ).length,
    [sqlCode, rawDataset, analysis, locale]
  );

  const customGoalLabel =
    mode.type === 'custom'
      ? localizeLearningGoal(mode.scenario.goalCategory as LearningGoal, locale) ||
        mode.scenario.goalCategory
      : '';

  const filteredTicketsForTab = useMemo(() => {
    const q = ticketSearch.trim().toLowerCase();
    return SQL_TICKETS.filter((rawT) => {
      if (rankFilter !== 'all' && rawT.rank !== rankFilter) return false;
      if (q) {
        const loc = getLocalizedTicket(rawT, locale);
        const hay = `${loc.code} ${loc.title} ${loc.requesterTeam}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [ticketSearch, rankFilter, locale]);

  const activeEditorSizePreset: 'compact' | 'normal' | 'tall' =
    editorHeightPx <= 180 ? 'compact' : editorHeightPx >= 300 ? 'tall' : 'normal';

  return (
    <div className="flex flex-col flex-1 min-h-0 md:h-full md:overflow-hidden bg-slate-50 dark:bg-slate-950">
      {/* Main Split Workbench */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0 md:overflow-hidden">
        {/* Workbench Sub-bar */}
        <div className="shrink-0 px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {(mode.type === 'challenge' || mode.type === 'ticket') && (
              <button
                type="button"
                onClick={() => setLeftTab((prev) => (prev === 'tasks' ? 'tutor' : 'tasks'))}
                aria-expanded={leftTab === 'tasks'}
                title={
                  mode.type === 'ticket'
                    ? isTr
                      ? 'Ticket listesi sekmesini aç/kapat'
                      : 'Toggle ticket list tab'
                    : isTr
                    ? 'Görev listesi sekmesini aç/kapat'
                    : 'Toggle challenge list tab'
                }
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  leftTab === 'tasks'
                    ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>
                  {mode.type === 'ticket'
                    ? isTr
                      ? 'Ticketlar'
                      : 'Tickets'
                    : isTr
                    ? 'Görevler'
                    : 'Challenges'}
                </span>
                {leftTab === 'tasks' ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5" />
                )}
              </button>
            )}

            <div className="min-w-0">
              {mode.type === 'challenge' && activeChallenge && (
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 truncate">
                  <span>
                    {isTr
                      ? `Görev ${activeChallenge.number} / ${CHALLENGES.length}`
                      : `Challenge ${activeChallenge.number} of ${CHALLENGES.length}`}
                  </span>
                  <span>·</span>
                  <span className={getRankTextClass(activeChallenge.rank)}>
                    {getRankLabel(activeChallenge.rank)}
                  </span>
                  <span>·</span>
                  <span>
                    {isTr
                      ? `Seviye ${activeChallenge.tier}: ${activeChallenge.tierLabel}`
                      : `Tier ${activeChallenge.tier}: ${activeChallenge.tierLabel}`}
                  </span>
                  <span>·</span>
                  <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400 font-medium">
                    {xpBreakdown ? `${xpBreakdown.netXp} XP` : `+${activeChallenge.xp} XP`}
                  </span>
                </div>
              )}
              {mode.type === 'ticket' && activeTicket && (
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  {onBackToTicketQueue && (
                    <button
                      type="button"
                      onClick={onBackToTicketQueue}
                      className="text-sky-700 dark:text-sky-400 hover:underline font-medium inline-flex items-center gap-1 mr-1"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      {ui.workbench.backToQueueBtn}
                    </button>
                  )}
                  <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1">
                    <Ticket className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                    {activeTicket.code}
                  </span>
                  {ticketUnitStats && (
                    <>
                      <span>·</span>
                      <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        {isTr
                          ? `ÜNİTE ${String(ticketUnitStats.unitNum).padStart(2, '0')}/10 · GÖREV ${String(ticketUnitStats.taskInUnit).padStart(2, '0')}/${ticketUnitStats.unitTotal}`
                          : `UNIT ${String(ticketUnitStats.unitNum).padStart(2, '0')}/10 · TASK ${String(ticketUnitStats.taskInUnit).padStart(2, '0')}/${ticketUnitStats.unitTotal}`}
                      </span>
                    </>
                  )}
                  <span>·</span>
                  <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
                    {isTr ? `SKOR: ${userScore} XP` : `SCORE: ${userScore} XP`}
                  </span>
                  <span>·</span>
                  <span
                    className={`font-mono font-semibold ${
                      activeTicket.priority === 'P1'
                        ? 'text-red-700 dark:text-red-400'
                        : activeTicket.priority === 'P2'
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {activeTicket.priority}
                  </span>
                  <span>·</span>
                  <span className={getRankTextClass(activeTicket.rank)}>
                    {getRankLabel(activeTicket.rank)}
                  </span>
                  <span>·</span>
                  <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400 font-medium">
                    {xpBreakdown ? `+${xpBreakdown.netXp} XP` : `+${activeTicket.xp} XP`}
                  </span>
                </div>
              )}
              {mode.type === 'custom' && (
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 truncate">
                  <span>{ui.workbench.customScenarioBadge}</span>
                  <span>·</span>
                  <span>{customGoalLabel}</span>
                  <span>·</span>
                  <span>{activeDataset.name}</span>
                </div>
              )}
              {mode.type === 'sandbox' && (
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>{ui.workbench.sandboxModeTitle}</span>
                  <span>·</span>
                  <select
                    value={activeDatasetId}
                    onChange={(e) => onChangeSandboxDataset(e.target.value as DatasetId)}
                    className="rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-0.5 text-xs font-medium text-slate-800 dark:text-slate-100"
                  >
                    {Object.values(DATASETS).map((d) => (
                      <option key={d.id} value={d.id}>
                        {getLocalizedDataset(d, locale).name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Challenge Stepper */}
          {mode.type === 'challenge' && activeChallenge && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={currentChallengeIdx <= 0}
                onClick={() =>
                  currentChallengeIdx > 0 &&
                  onSelectChallenge(CHALLENGES[currentChallengeIdx - 1].id, mode.activePack)
                }
                className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
                title={ui.workbench.prevChallenge}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={currentChallengeIdx >= CHALLENGES.length - 1}
                onClick={() =>
                  currentChallengeIdx < CHALLENGES.length - 1 &&
                  onSelectChallenge(CHALLENGES[currentChallengeIdx + 1].id, mode.activePack)
                }
                className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
                title={ui.workbench.nextChallenge}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Ticket Stepper & Save Draft */}
          {mode.type === 'ticket' && activeTicket && onSelectTicket && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  saveTicketDraft(activeTicket.id, sqlCode, activeTicket.starterSql);
                  setDraftSavedNotice(true);
                  window.setTimeout(() => setDraftSavedNotice(false), 1800);
                }}
                className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 transition-colors"
              >
                <Save className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                {draftSavedNotice ? ui.workbench.draftSavedToast : ui.workbench.saveDraftBtn}
              </button>
              <button
                type="button"
                disabled={currentTicketIdx <= 0}
                onClick={() =>
                  currentTicketIdx > 0 && onSelectTicket(SQL_TICKETS[currentTicketIdx - 1].id)
                }
                className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
                title={ui.workbench.prevChallenge}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={currentTicketIdx >= SQL_TICKETS.length - 1}
                onClick={() =>
                  currentTicketIdx < SQL_TICKETS.length - 1 &&
                  onSelectTicket(SQL_TICKETS[currentTicketIdx + 1].id)
                }
                className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
                title={ui.workbench.nextChallenge}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Resizable Split Stage: Left, SQL Editor, and Output/Schema each scroll independently */}
        <div
          ref={stageRef}
          className={`flex-1 flex flex-col md:flex-row min-h-0 md:overflow-hidden ${
            draggingAxis ? 'select-none' : ''
          }`}
        >
          {/* Left Pane: Collapsible Task List Tab, Problem Brief, Hints & Reference */}
          <div className="w-full md:w-[var(--wb-left,42%)] md:shrink-0 h-[var(--wb-mobile-left-h,320px)] md:h-full border-b md:border-b-0 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col min-h-0 overflow-hidden">
            {/* Left Tabs */}
            <div className="shrink-0 px-4 pt-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-4 overflow-x-auto">
              {(mode.type === 'challenge' || mode.type === 'ticket') && (
                <button
                  type="button"
                  onClick={() => setLeftTab((prev) => (prev === 'tasks' ? 'tutor' : 'tasks'))}
                  aria-expanded={leftTab === 'tasks'}
                  className={`pb-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    leftTab === 'tasks'
                      ? 'border-sky-600 text-sky-700 dark:border-sky-400 dark:text-sky-400'
                      : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>
                    {mode.type === 'ticket'
                      ? isTr
                        ? 'Ticket Listesi'
                        : 'Ticket List'
                      : displayPack
                      ? displayPack.title
                      : isTr
                      ? 'Görev Listesi'
                      : 'Challenges'}
                  </span>
                  <span className="font-mono tabular-nums text-[11px] opacity-80">
                    ({mode.type === 'ticket' ? solvedTicketIds.length : solvedChallengeIds.length}/
                    {mode.type === 'ticket' ? SQL_TICKETS.length : CHALLENGES.length})
                  </span>
                  {leftTab === 'tasks' ? (
                    <ChevronDown className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5" />
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => setLeftTab('tutor')}
                className={`pb-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  leftTab === 'tutor'
                    ? 'border-sky-600 text-sky-700 dark:border-sky-400 dark:text-sky-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                {mode.type === 'ticket' ? ui.workbench.ticketBadgeLabel : ui.workbench.tabBriefTutor}
              </button>

              {mode.type !== 'sandbox' && (mode.type !== 'ticket' || availableHintCount > 0) && (
                <button
                  type="button"
                  onClick={() => setLeftTab('hints')}
                  title={
                    isTr
                      ? 'İpucu görünümünü aç/kapat (Cmd/Ctrl + Shift + H)'
                      : 'Toggle hint display (Cmd/Ctrl + Shift + H)'
                  }
                  className={`pb-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    leftTab === 'hints'
                      ? 'border-sky-600 text-sky-700 dark:border-sky-400 dark:text-sky-400'
                      : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  {isTr ? 'İpuçları' : 'Hints'} ({revealedHints}/{availableHintCount})
                </button>
              )}

              {mode.type !== 'ticket' && (
                <button
                  type="button"
                  onClick={() => setLeftTab('protips')}
                  title={
                    isTr
                      ? 'Bağlamsal optimizasyon Pro İpuçlarını aç/kapat (Cmd/Ctrl + Shift + P)'
                      : 'Toggle contextual optimization Pro Tips (Cmd/Ctrl + Shift + P)'
                  }
                  className={`pb-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    leftTab === 'protips'
                      ? 'border-sky-600 text-sky-700 dark:border-sky-400 dark:text-sky-400'
                      : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  {ui.workbench.tabProTips}
                  {proTipActionCount > 0 && (
                    <span className="font-mono tabular-nums text-[10px] px-1.5 py-0.2 rounded bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300">
                      {proTipActionCount}
                    </span>
                  )}
                </button>
              )}

              {mode.type !== 'ticket' && (
                <button
                  type="button"
                  onClick={() => setLeftTab('types')}
                  className={`pb-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    leftTab === 'types'
                      ? 'border-sky-600 text-sky-700 dark:border-sky-400 dark:text-sky-400'
                      : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  {ui.workbench.tabSqlTypes}
                </button>
              )}
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 space-y-6">
              {leftTab === 'tutor' &&
                (mode.type === 'challenge' || mode.type === 'ticket') &&
                activeChallenge && (
                <>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        <span className={getRankTextClass(activeChallenge.rank)}>
                          {getRankLabel(activeChallenge.rank)}
                        </span>{' '}
                        ·{' '}
                        {mode.type === 'ticket' && activeTicket
                          ? `${activeTicket.code} · ${activeTicket.priority} · ${activeTicket.requesterTeam} · ${activeDataset.name}`
                          : `${activeChallenge.topic} · ${ui.common.dataset}: ${activeDataset.name}`}
                      </span>
                      {isTaskAlreadySolved && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {ui.common.completed}
                        </span>
                      )}
                    </div>
                    <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                      {mode.type === 'ticket' && activeTicket
                        ? `${activeTicket.code}: ${activeTicket.title}`
                        : `${activeChallenge.number}. ${activeChallenge.title}`}
                    </h1>
                  </div>

                  {/* Live XP Reward Meter */}
                  {xpBreakdown && (
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/70 p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {ui.workbench.xpMeterLabel}
                        </span>
                        <span className="font-mono tabular-nums font-bold text-sky-700 dark:text-sky-400">
                          {xpBreakdown.netXp} XP
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-400">
                        <span>
                          {ui.workbench.baseRewardLabel}: {xpBreakdown.baseXp} XP
                        </span>
                        <span aria-hidden="true">·</span>
                        {xpBreakdown.totalDeduction > 0 ? (
                          <span className="text-amber-700 dark:text-amber-400">
                            {ui.workbench.deductionsLabel}: −{xpBreakdown.totalDeduction} XP
                          </span>
                        ) : (
                          <span className="text-emerald-700 dark:text-emerald-400">
                            {ui.workbench.cleanBonusLabel}: +{xpBreakdown.cleanBonus} XP
                          </span>
                        )}
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {ui.workbench.netEarnableLabel}: {xpBreakdown.netXp} XP
                        </span>
                      </div>
                      {isTaskAlreadySolved && (
                        <div className="text-[11px] text-emerald-700 dark:text-emerald-400">
                          {ui.workbench.alreadySolvedNote}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Real-world context */}
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3.5 space-y-1">
                    <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {mode.type === 'ticket'
                        ? isTr
                          ? 'Bağlam / İş Senaryosu'
                          : 'Context / Business Scenario'
                        : ui.workbench.realWorldBrief}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {activeChallenge.realWorldContext}
                    </p>
                  </div>

                  {/* Task Specification / Input-Output Contract */}
                  <div className="space-y-2">
                    <h2 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {mode.type === 'ticket'
                        ? isTr
                          ? 'Girdi / Çıktı Sözleşmesi'
                          : 'Input / Output Contract'
                        : ui.workbench.taskPrompt}
                    </h2>
                    <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                      {activeChallenge.prompt}
                    </p>
                    <div className="text-xs text-slate-500 dark:text-slate-400 pt-0.5 space-y-0.5">
                      <div>
                        {ui.workbench.expectedColumns}:{' '}
                        <span className="font-mono text-slate-800 dark:text-slate-200">
                          {activeChallenge.expectedColumns.join(', ')}
                        </span>
                      </div>
                      {mode.type === 'ticket' && (
                        <div>
                          {isTr ? 'Sıralama kısıtı:' : 'Ordering constraint:'}{' '}
                          <span className="text-slate-700 dark:text-slate-300">
                            {activeChallenge.requiresOrder
                              ? isTr
                                ? 'Birebir sıra doğrulanır'
                                : 'Exact output sequence verified'
                              : isTr
                              ? 'Sıra bağımsız küme eşleşmesi'
                              : 'Order-independent set match'}
                          </span>
                        </div>
                      )}
                    </div>
                    {mode.type === 'ticket' &&
                      activeTicket &&
                      activeTicket.acceptanceCriteria.length > 0 && (
                        <div className="pt-1.5 space-y-1">
                          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                            {ui.workbench.acceptanceCriteriaLabel}
                          </div>
                          <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                            {activeTicket.acceptanceCriteria.map((crit, idx) => (
                              <li key={idx}>· {crit}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                  </div>

                  {/* Interactive Tutor Breakdown / Strict EXPLAIN Command Protocol */}
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                          {mode.type === 'ticket'
                            ? isTr
                              ? 'EXPLAIN: [kavram] (−15 XP)'
                              : 'EXPLAIN: [concept] (−15 XP)'
                            : ui.workbench.tutorGuideTitle}
                        </h2>
                        {mode.type === 'ticket' ? (
                          isTaskAlreadySolved &&
                          rawTicket &&
                          onOpenLessonById && (
                            <button
                              type="button"
                              onClick={() => onOpenLessonById(rawTicket.lessonId)}
                              className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
                            >
                              {isTr ? 'İlgili Kavram Dersini Aç →' : 'Study Paired Lesson →'}
                            </button>
                          )
                        ) : (
                          onOpenLesson && (
                            <button
                              type="button"
                              onClick={() => onOpenLesson(activeChallenge.tier, activeChallenge.id)}
                              className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
                            >
                              {isTr
                                ? 'İlgili Kavram Dersini Aç →'
                                : 'Study Paired Lesson →'}
                            </button>
                          )
                        )}
                      </div>
                      {!isTaskAlreadySolved && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                          {mode.type === 'ticket'
                            ? isTr
                              ? 'Ön bilgi ve istenmeyen açıklama yoktur. Yalnızca `EXPLAIN: [kavram]` yazdığınızda −15 XP karşılığında açılır.'
                              : 'Zero upfront pre-info or unsolicited explanations. Run `EXPLAIN: [concept]` only when needed (−15 XP).'
                            : ui.workbench.explanationCostNote}
                        </p>
                      )}
                    </div>

                    {mode.type === 'ticket' && (
                      <form onSubmit={handleExplainCommand} className="space-y-1.5">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={explainCmdInput}
                            onChange={(e) => setExplainCmdInput(e.target.value)}
                            placeholder={
                              isTr
                                ? 'EXPLAIN: [kavram | ifadeler | tuzaklar | all]'
                                : 'EXPLAIN: [concept | clauses | pitfalls | all]'
                            }
                            className="flex-1 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
                          />
                          <button
                            type="submit"
                            className="px-3 py-1.5 rounded-md border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-950/70 text-xs font-mono font-semibold whitespace-nowrap shrink-0 transition-colors"
                          >
                            {isTr ? 'Çalıştır (-15 XP)' : 'Run (-15 XP)'}
                          </button>
                        </div>
                        {explainCmdFeedback && (
                          <div className="text-[11px] font-mono text-amber-800 dark:text-amber-300">
                            {explainCmdFeedback}
                          </div>
                        )}
                      </form>
                    )}

                    {/* Explanation Aid 1: Concept Deep Dive */}
                    {isTaskAlreadySolved || unlockedExplanations.includes('conceptDeep') ? (
                      <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 bg-slate-50/60 dark:bg-slate-950/40 space-y-1.5">
                        <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {isTr ? 'Kavram Özeti & Önemi' : 'Concept Summary & Context'}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {activeChallenge.tutorGuide.conceptSummary}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                          <strong className="text-slate-700 dark:text-slate-300">
                            {ui.proTips.whyItMattersLabel}
                          </strong>{' '}
                          {activeChallenge.tutorGuide.whyItMatters}
                        </p>
                      </div>
                    ) : (
                      mode.type !== 'ticket' && (
                        <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-700 p-3.5 flex flex-wrap items-center justify-between gap-2">
                          <div className="text-xs text-slate-600 dark:text-slate-400">
                            {isTr
                              ? 'Kavram Özeti ve İş Bağlamı Açıklaması'
                              : 'Concept Summary & Why It Matters'}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleUnlockExplanation('conceptDeep')}
                            className="px-2.5 py-1 rounded-md border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 text-[11px] font-medium inline-flex items-center gap-1.5 hover:bg-amber-100 dark:hover:bg-amber-950/70 transition-colors"
                          >
                            <Lock className="w-3 h-3" />
                            {ui.workbench.unlockExplanationBtn}
                          </button>
                        </div>
                      )
                    )}

                    {/* Explanation Aid 2: Clause Architecture */}
                    {isTaskAlreadySolved || unlockedExplanations.includes('clauseArch') ? (
                      <div className="space-y-2">
                        <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          {ui.workbench.clauseArchitectureLabel}
                        </div>
                        <div className="space-y-2">
                          {activeChallenge.tutorGuide.clauseBreakdown.map((item, idx) => (
                            <div
                              key={idx}
                              className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 bg-slate-50/70 dark:bg-slate-950/50 space-y-1"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-xs font-semibold text-sky-700 dark:text-sky-400">
                                  {item.clause}
                                </span>
                              </div>
                              <p className="text-xs text-slate-600 dark:text-slate-300">{item.role}</p>
                              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1.5 overflow-x-auto">
                                <SqlHighlightedBlock code={item.example} className="text-[11px]" />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      mode.type !== 'ticket' && (
                        <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-700 p-3.5 flex flex-wrap items-center justify-between gap-2">
                          <div className="text-xs text-slate-600 dark:text-slate-400">
                            {ui.workbench.clauseArchitectureLabel} (
                            {activeChallenge.tutorGuide.clauseBreakdown.length}{' '}
                            {isTr ? 'ifade şablonu' : 'clause blueprints'})
                          </div>
                          <button
                            type="button"
                            onClick={() => handleUnlockExplanation('clauseArch')}
                            className="px-2.5 py-1 rounded-md border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 text-[11px] font-medium inline-flex items-center gap-1.5 hover:bg-amber-100 dark:hover:bg-amber-950/70 transition-colors"
                          >
                            <Lock className="w-3 h-3" />
                            {ui.workbench.unlockExplanationBtn}
                          </button>
                        </div>
                      )
                    )}

                    {/* Explanation Aid 3: Common Pitfalls */}
                    {isTaskAlreadySolved || unlockedExplanations.includes('pitfalls') ? (
                      <div className="space-y-1.5">
                        <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          {ui.workbench.commonPitfallsLabel}
                        </div>
                        <ul className="space-y-1.5">
                          {activeChallenge.tutorGuide.commonPitfalls.map((pitfall, idx) => (
                            <li
                              key={idx}
                              className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-2"
                            >
                              <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                              <span>{pitfall}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : (
                      mode.type !== 'ticket' && (
                        <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-700 p-3.5 flex flex-wrap items-center justify-between gap-2">
                          <div className="text-xs text-slate-600 dark:text-slate-400">
                            {ui.workbench.commonPitfallsLabel}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleUnlockExplanation('pitfalls')}
                            className="px-2.5 py-1 rounded-md border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 text-[11px] font-medium inline-flex items-center gap-1.5 hover:bg-amber-100 dark:hover:bg-amber-950/70 transition-colors"
                          >
                            <Lock className="w-3 h-3" />
                            {ui.workbench.unlockExplanationBtn}
                          </button>
                        </div>
                      )
                    )}

                    {/* Unsolicited coaching checklist suppressed in strict ticket mode */}
                    {mode.type !== 'ticket' && (
                      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 space-y-2.5">
                        <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {ui.workbench.verificationChecklistLabel}
                        </div>
                        <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                          <li>
                            ·{' '}
                            {isTr ? (
                              <>
                                <code className="font-mono text-slate-800 dark:text-slate-200">SELECT</code> sütunlarınızın ve{' '}
                                <code className="font-mono text-slate-800 dark:text-slate-200">AS</code> takma adlarınızın eşleştiğini doğrulayın:{' '}
                              </>
                            ) : (
                              <>
                                Confirm your <code className="font-mono text-slate-800 dark:text-slate-200">SELECT</code> columns and{' '}
                                <code className="font-mono text-slate-800 dark:text-slate-200">AS</code> aliases match:{' '}
                              </>
                            )}
                            <span className="font-mono text-slate-800 dark:text-slate-200">
                              {activeChallenge.expectedColumns.join(', ')}
                            </span>
                          </li>
                          <li>
                            ·{' '}
                            {activeChallenge.requiresOrder
                              ? isTr
                                ? 'Satır sıralaması birebir kontrol edilir — ORDER BY yönünü (ASC/DESC) ve eşitlik kırıcı sütunları doğrulayın.'
                                : 'Exact row order is checked — verify your ORDER BY direction (ASC/DESC) and any tie-breakers.'
                              : isTr
                              ? 'Satır sırası esnektir, ancak açık sıralama yapmak sonuçları öngörülebilir tutar.'
                              : 'Row order is flexible, though sorting explicitly keeps results predictable.'}
                          </li>
                          <li>
                            ·{' '}
                            {isTr ? (
                              <>
                                Önce <span className="font-medium text-slate-800 dark:text-slate-200">SQL Çalıştır</span> ile test edin ve ifadelerinizin satırları nasıl dönüştürdüğünü görmek için{' '}
                                <span className="font-medium text-slate-800 dark:text-slate-200">Yürütme Görselleştirici</span> sekmesini inceleyin.
                              </>
                            ) : (
                              <>
                                Run <span className="font-medium text-slate-800 dark:text-slate-200">Run Query</span> first and inspect the{' '}
                                <span className="font-medium text-slate-800 dark:text-slate-200">Execution Plan (D3)</span> to verify how your clauses transform rows.
                              </>
                            )}
                          </li>
                        </ul>
                        <div className="pt-1 flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setLeftTab('hints')}
                            className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1.5"
                          >
                            <HelpCircle className="w-3.5 h-3.5" />
                            {isTr
                              ? `Takıldınız mı? Aşamalı İpuçlarını Aç (${revealedHints}/${availableHintCount})`
                              : `Need a nudge? Open Progressive Hints (${revealedHints}/${availableHintCount})`}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}

              {leftTab === 'tutor' && mode.type === 'custom' && displayScenario && (
                <div className="space-y-4">
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {customGoalLabel} · {localizeDifficulty(mode.scenario.difficulty, locale)} ·{' '}
                      {isTr ? 'Oluşturan:' : 'By'} {mode.scenario.creatorName}
                    </div>
                    <h1 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                      {displayScenario.title}
                    </h1>
                    {solvedCustomIds.includes(mode.scenario.id) && (
                      <div className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {isTr ? 'Çözüldü (+100 XP kazanıldı)' : 'Solved (+100 XP earned)'}
                      </div>
                    )}
                  </div>

                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4">
                    <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {isTr ? 'Senaryo Görevi' : 'Scenario Prompt'}
                    </div>
                    <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                      {displayScenario.prompt}
                    </p>
                  </div>

                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 space-y-2">
                    <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {isTr ? 'Eğitmen Yaklaşımı' : 'Instructor Approach'}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {isTr
                        ? 'Sütun adlarını ve yabancı anahtarları doğrulamak için önce Şema sekmesini inceleyin, SQL Çalıştır ile keşif sorgusu yürütün ve göndermeden önce takma adlarınızı (alias) kontrol edin.'
                        : 'Inspect the Schema tab first to confirm column names and foreign keys, run an exploratory query with Run Query, and check your aliases before submitting.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setLeftTab('hints')}
                      className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1.5"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      {isTr ? 'Senaryo İpucunu Aç' : 'Open Scenario Hint'}
                    </button>
                  </div>
                </div>
              )}

              {leftTab === 'tutor' && mode.type === 'sandbox' && (
                <div className="space-y-4">
                  <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                    {activeDataset.name} {isTr ? 'Çalışma Alanı' : 'Sandbox'}
                  </h1>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {ui.workbench.freeSandboxTutorBody}
                  </p>
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {ui.workbench.samplePromptsLabel}
                    </div>
                    {activeDataset.samplePrompts.map((p, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 text-xs text-slate-700 dark:text-slate-300"
                      >
                        {p}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {leftTab === 'hints' &&
                (mode.type === 'challenge' || mode.type === 'ticket') &&
                activeChallenge && (
                <div className="space-y-4">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {mode.type === 'ticket'
                        ? isTr
                          ? 'Sınır Koşulu İpucu Politikası'
                          : 'Edge-Case Hint Policy'
                        : ui.workbench.progressiveHintsTitle}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {isTr
                        ? '0 ipucu ve 0 ekstra açıklamayla çözmek +25 XP Temiz Çözüm bonusu kazandırır. Açılan her ipucu veya EXPLAIN açıklaması −15 XP düşer.'
                        : 'Solving with 0 hints and 0 extra explanations awards a +25 XP Clean Solve bonus. Every hint or EXPLAIN explanation deducts −15 XP.'}
                    </p>
                  </div>

                  {xpBreakdown && (
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 px-3 py-2 flex items-center justify-between text-xs font-mono tabular-nums">
                      <span className="text-slate-600 dark:text-slate-400">
                        {ui.workbench.netEarnableLabel}:
                      </span>
                      <span className="font-bold text-sky-700 dark:text-sky-400">
                        {xpBreakdown.netXp} XP
                      </span>
                    </div>
                  )}

                  {activeChallenge.hints.length === 0 ? (
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-4 space-y-1.5">
                      <div className="text-xs font-mono font-semibold text-slate-800 dark:text-slate-200">
                        {isTr ? 'SIFIR İPUCU POLİTİKASI' : 'ZERO-HINT POLICY'}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {isTr
                          ? 'Bu ticket için tanımlanmış ipucu yoktur. Şema sekmesi ile Girdi / Çıktı sözleşmesini inceleyerek çözümü bağımsız üretin.'
                          : 'Default ZERO hints apply to this ticket. Derive the solution independently from the Schema tab and Input / Output Contract.'}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {activeChallenge.hints.map((hint, idx) => {
                        const isUnlocked = isTaskAlreadySolved || idx < revealedHints;
                        const hintCost = HINT_COSTS[idx] ?? EXPLANATION_COST;
                        const tierNames =
                          mode.type === 'ticket'
                            ? [isTr ? 'Sınır Koşulu Notu (≤5 kelime)' : 'Edge-Case Constraint (≤5 words)']
                            : isTr
                            ? [
                                'İpucu 1 · Kavramsal Yönlendirme',
                                'İpucu 2 · Sorgu Yapısı',
                                'İpucu 3 · Yapı Kontrol Listesi',
                              ]
                            : [
                                'Hint 1 · Conceptual Nudge',
                                'Hint 2 · Query Structure',
                                'Hint 3 · Structural Checklist',
                              ];
                        return (
                          <div
                            key={idx}
                            className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-3.5"
                          >
                            <div className="flex items-center justify-between gap-2 mb-1.5">
                              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                                {tierNames[idx]}
                              </span>
                              {!isUnlocked && idx === revealedHints && (
                                <button
                                  type="button"
                                  onClick={handleUnlockHint}
                                  className="px-2.5 py-1 rounded-md bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-medium transition-colors"
                                >
                                  {isTr
                                    ? `İpucunu Aç (-${hintCost} XP)`
                                    : `Unlock Hint (-${hintCost} XP)`}
                                </button>
                              )}
                            </div>
                            {isUnlocked ? (
                              <p className="text-xs text-slate-700 dark:text-slate-300 font-mono leading-relaxed break-words">
                                {hint}
                              </p>
                            ) : (
                              <p className="text-xs text-slate-400 dark:text-slate-500 italic">
                                {idx === revealedHints
                                  ? isTr
                                    ? `Bu notu görmek için İpucunu Aç (-${hintCost} XP) butonuna tıklayın.`
                                    : `Click Unlock Hint (-${hintCost} XP) to reveal this constraint.`
                                  : isTr
                                  ? 'Önce bir önceki ipucunu açın.'
                                  : 'Unlock the previous hint first.'}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {leftTab === 'hints' && mode.type === 'custom' && displayScenario && (
                <div className="space-y-3">
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {isTr ? 'Senaryo İpucu' : 'Scenario Hint'}
                  </h2>
                  {isTaskAlreadySolved || revealedHints > 0 ? (
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {displayScenario.hint}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={handleUnlockHint}
                      className="px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium"
                    >
                      {isTr ? 'Senaryo İpucunu Göster (-15 XP)' : 'Reveal Scenario Hint (-15 XP)'}
                    </button>
                  )}
                </div>
              )}

              {leftTab === 'tasks' && mode.type === 'challenge' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                        {displayPack
                          ? displayPack.title
                          : isTr
                          ? 'Sıfırdan → Uzmanlığa Yol'
                          : 'Zero → Expert Path'}
                      </h2>
                      <p className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-0.5">
                        {solvedChallengeIds.length}/{CHALLENGES.length}{' '}
                        {isTr ? 'tamamlandı' : 'completed'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setLeftTab('tutor')}
                      className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
                    >
                      {isTr ? 'Kapat' : 'Collapse'}
                    </button>
                  </div>

                  {mode.activePack && (
                    <button
                      type="button"
                      onClick={() => onSelectChallenge(activeChallenge!.id, null)}
                      className="text-xs text-sky-600 dark:text-sky-400 hover:underline"
                    >
                      {isTr
                        ? `Tüm ${CHALLENGES.length} görevlik yolu göster`
                        : `Show full ${CHALLENGES.length}-challenge path`}
                    </button>
                  )}

                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        onClick={() => setTierFilter('all')}
                        className={`px-2 py-1 text-[11px] font-medium rounded-md transition-colors ${
                          tierFilter === 'all'
                            ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {ui.common.all}
                      </button>
                      {TIER_META.map((t) => (
                        <button
                          key={t.tier}
                          type="button"
                          onClick={() => setTierFilter(t.tier)}
                          className={`px-2 py-1 text-[11px] font-medium rounded-md transition-colors ${
                            tierFilter === t.tier
                              ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {isTr ? `S${t.tier}` : `T${t.tier}`}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {(
                        [
                          { id: 'all', label: ui.workbench.allRanks },
                          { id: 'easy', label: ui.common.rankEasy },
                          { id: 'normal', label: ui.common.rankNormal },
                          { id: 'expert', label: ui.common.rankExpert },
                        ] as const
                      ).map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => setRankFilter(r.id)}
                          className={`px-2 py-1 text-[11px] font-medium rounded-md transition-colors ${
                            rankFilter === r.id
                              ? 'bg-sky-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800/70 overflow-hidden">
                    {filteredChallenges.map((rawC) => {
                      const c = getLocalizedChallenge(rawC, locale);
                      const isCurrent = c.id === activeChallenge?.id;
                      const isSolved = solvedChallengeIds.includes(c.id);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            onSelectChallenge(c.id, mode.activePack);
                            setLeftTab('tutor');
                          }}
                          className={`w-full text-left px-3.5 py-2.5 transition-colors flex items-start gap-2.5 ${
                            isCurrent
                              ? 'bg-sky-50/90 dark:bg-sky-950/40'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                          }`}
                        >
                          <div className="mt-0.5 shrink-0">
                            {isSolved ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <span className="w-4 h-4 rounded-full border border-slate-300 dark:border-slate-700 inline-flex items-center justify-center text-[10px] font-mono text-slate-500">
                                {c.number}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                              {c.title}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                              <span className={getRankTextClass(c.rank)}>{getRankLabel(c.rank)}</span> ·{' '}
                              {isTr ? `S${c.tier}` : `T${c.tier}`} · {c.topic} · {c.xp} XP
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {leftTab === 'tasks' && mode.type === 'ticket' && onSelectTicket && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                        {isTr ? 'Mühendislik Ticket Listesi' : 'Engineering Ticket List'}
                      </h2>
                      <p className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-0.5">
                        {solvedTicketIds.length}/{SQL_TICKETS.length}{' '}
                        {isTr ? 'çözüldü' : 'resolved'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setLeftTab('tutor')}
                      className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
                    >
                      {isTr ? 'Kapat' : 'Collapse'}
                    </button>
                  </div>

                  <div className="space-y-2">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={ticketSearch}
                        onChange={(e) => setTicketSearch(e.target.value)}
                        placeholder={
                          isTr ? 'Kod, başlık veya ekip ara...' : 'Search code, title, or team...'
                        }
                        className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-8 pr-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
                      />
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {(
                        [
                          { id: 'all', label: ui.workbench.allRanks },
                          { id: 'easy', label: ui.common.rankEasy },
                          { id: 'normal', label: ui.common.rankNormal },
                          { id: 'expert', label: ui.common.rankExpert },
                        ] as const
                      ).map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => setRankFilter(r.id)}
                          className={`px-2 py-1 text-[11px] font-medium rounded-md transition-colors ${
                            rankFilter === r.id
                              ? 'bg-sky-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800/70 overflow-hidden">
                    {filteredTicketsForTab.map((rawT) => {
                      const t = getLocalizedTicket(rawT, locale);
                      const isCurrent = t.id === rawTicket?.id;
                      const isSolved = solvedTicketIds.includes(t.id);
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            onSelectTicket(t.id);
                            setLeftTab('tutor');
                          }}
                          className={`w-full text-left px-3.5 py-2.5 transition-colors flex items-start gap-2.5 ${
                            isCurrent
                              ? 'bg-sky-50/90 dark:bg-sky-950/40'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                          }`}
                        >
                          <div className="mt-0.5 shrink-0">
                            {isSolved ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <Ticket className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 mt-0.5" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                              <span className="font-mono text-sky-700 dark:text-sky-400 mr-1.5">
                                {t.code}
                              </span>
                              {t.title}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                              <span className={getRankTextClass(t.rank)}>{getRankLabel(t.rank)}</span> ·{' '}
                              {t.priority} · {t.requesterTeam} · {t.xp} XP
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {leftTab === 'protips' && (
                <ProTipsPanel
                  sqlCode={sqlCode}
                  dataset={activeDataset}
                  analysis={analysis}
                  onApplySql={(nextSql) => setSqlCode(nextSql)}
                  onRunWithSql={(nextSql) => {
                    void runSqlText(nextSql);
                  }}
                />
              )}

              {leftTab === 'types' && (
                <SqlTypesPanel
                  activeDialect={dialect}
                  onChangeDialect={setDialect}
                  onInsertSnippet={(snippet) => setSqlCode(snippet)}
                />
              )}
            </div>
          </div>

          {/* Mobile Horizontal Resizer (Left Brief Pane vs SQL Workbench) */}
          <div
            role="separator"
            aria-orientation="horizontal"
            aria-label={
              isTr
                ? 'Görev paneli yüksekliğini yeniden boyutlandır (sıfırlamak için çift tıkla)'
                : 'Resize task pane height (double-click to reset)'
            }
            tabIndex={0}
            onPointerDown={startMobileLeftHeightDrag}
            onDoubleClick={() => setMobileLeftHeightPx(320)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowUp') {
                e.preventDefault();
                setMobileLeftHeightPx((h) => Math.max(180, h - 24));
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setMobileLeftHeightPx((h) => Math.min(620, h + 24));
              }
            }}
            title={
              isTr
                ? 'Panel yüksekliğini sürükleyerek ayarla · Sıfırlamak için çift tıkla'
                : 'Drag to resize pane height · Double-click to reset'
            }
            className={`md:hidden h-2 shrink-0 cursor-row-resize flex items-center justify-center border-y border-slate-200 dark:border-slate-800 transition-colors touch-none ${
              draggingAxis === 'mobile-y'
                ? 'bg-sky-500/20 border-sky-500'
                : 'bg-slate-100 dark:bg-slate-900 hover:bg-sky-500/15'
            }`}
          >
            <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
          </div>

          {/* Desktop Vertical Resizer (Left Pane vs Right SQL Pane) */}
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label={
              isTr
                ? 'Sol ve sağ çalışma alanı panellerini boyutlandır (sıfırlamak için çift tıkla)'
                : 'Resize left and right workbench panes (double-click to reset)'
            }
            tabIndex={0}
            onPointerDown={startHorizontalSplitDrag}
            onDoubleClick={() => setLeftPanePct(42)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') {
                e.preventDefault();
                setLeftPanePct((p) => Math.max(24, p - 2));
              } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                setLeftPanePct((p) => Math.min(66, p + 2));
              }
            }}
            title={
              isTr
                ? 'Panelleri sürükleyerek boyutlandır · Sıfırlamak için çift tıkla'
                : 'Drag to resize panes · Double-click to reset'
            }
            className={`hidden md:flex w-1.5 shrink-0 cursor-col-resize items-center justify-center border-x border-slate-200 dark:border-slate-800 transition-colors touch-none group ${
              draggingAxis === 'x'
                ? 'bg-sky-500/25 border-sky-500'
                : 'bg-slate-100 dark:bg-slate-900 hover:bg-sky-500/15'
            }`}
          >
            <div
              className={`w-0.5 h-10 rounded-full transition-colors ${
                draggingAxis === 'x'
                  ? 'bg-sky-600 dark:bg-sky-400'
                  : 'bg-slate-300 dark:bg-slate-700 group-hover:bg-sky-500'
              }`}
            />
          </div>

          {/* Right Pane: Always-Pinned SQL Editor + Independently Scrollable Results/Visualizer/Schema */}
          <div className="flex-1 min-w-0 flex flex-col min-h-0 md:h-full md:overflow-hidden bg-slate-50 dark:bg-slate-950">
            {/* Top Pinned Code Workspace (Never moves when scrolling left pane or bottom output) */}
            <div className="shrink-0 flex flex-col relative z-20">
              {/* Editor Toolbar */}
              <div className="relative px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Code2 className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                    {mode.type === 'sandbox'
                      ? ui.workbench.editorHeaderSandbox
                      : ui.workbench.editorHeaderChallenge}
                  </span>
                  <label
                    htmlFor="workbench-sql-dialect"
                    className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap"
                  >
                    {ui.workbench.dialectLabel}:
                  </label>
                  <select
                    id="workbench-sql-dialect"
                    aria-label={ui.workbench.dialectLabel}
                    value={dialect}
                    onChange={(e) => setDialect(e.target.value as SqlDialectId)}
                    className="rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-200"
                  >
                    {(Object.keys(SQL_DIALECTS) as SqlDialectId[]).map((dId) => (
                      <option key={dId} value={dId}>
                        {SQL_DIALECTS[dId].name}
                      </option>
                    ))}
                  </select>
                  {mode.type === 'sandbox' && (
                    <>
                      <button
                        type="button"
                        onClick={handleLoadDialectSample}
                        title={
                          isTr
                            ? `${SQL_DIALECTS[dialect].name} örnek sorgusunu yükle ve çalıştır`
                            : `Load and execute a ${SQL_DIALECTS[dialect].name} sample query`
                        }
                        className="px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-sky-700 dark:text-sky-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                      >
                        {isTr
                          ? `${SQL_DIALECTS[dialect].name.split(' ')[0]} Örneği Dene`
                          : `Try ${SQL_DIALECTS[dialect].name.split(' ')[0]} Sample`}
                      </button>
                      <button
                        type="button"
                        onClick={() => importFileInputRef.current?.click()}
                        title={
                          isTr
                            ? 'Kendi CSV, JSON veya SQLite dosyanızı içe aktarın'
                            : 'Import your own CSV, JSON, or SQLite (.db) file into Sandbox'
                        }
                        className="px-2 py-0.5 rounded border border-emerald-300 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/40 text-[11px] font-medium text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                      >
                        <Upload className="w-3 h-3" />
                        {isTr ? 'Veri İçe Aktar' : 'Import Data'}
                      </button>
                      <input
                        ref={importFileInputRef}
                        type="file"
                        accept=".csv,.json,.sqlite,.sqlite3,.db"
                        onChange={handleImportSandboxFile}
                        className="hidden"
                      />
                    </>
                  )}
                  <div
                    role="group"
                    aria-label={isTr ? 'Kod alanı yüksekliği' : 'Editor height'}
                    className="inline-flex items-center rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 p-0.5 shrink-0"
                  >
                    {(
                      [
                        { id: 'compact', label: 'S', px: 160 },
                        { id: 'normal', label: 'M', px: 224 },
                        { id: 'tall', label: 'L', px: 340 },
                      ] as const
                    ).map((size) => (
                      <button
                        key={size.id}
                        type="button"
                        onClick={() => setEditorHeightPx(size.px)}
                        title={
                          isTr
                            ? `Kod alanı boyutu: ${size.label}`
                            : `Editor height: ${size.label}`
                        }
                        className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold transition-colors ${
                          activeEditorSizePreset === size.id
                            ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-400 shadow-xs'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                        }`}
                      >
                        {size.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setShortcutsOpen((o) => !o)}
                    aria-expanded={shortcutsOpen}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Keyboard className="w-3 h-3" />
                    {isTr ? 'Kısayollar' : 'Shortcuts'}
                  </button>
                </div>

                {shortcutsOpen && (
                  <div className="absolute left-4 top-11 z-30 w-80 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-900 dark:text-white">
                        {isTr ? 'Çalışma Alanı Klavye Kısayolları' : 'Workbench Keyboard Shortcuts'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setShortcutsOpen(false)}
                        className="text-[11px] text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                      >
                        {ui.common.close}
                      </button>
                    </div>
                    <div className="space-y-1.5 text-xs">
                      {(isTr
                        ? [
                            { label: 'SQL sorgusunu çalıştır', keys: '⌘/Ctrl + Enter' },
                            { label: 'Çözümü gönder ve doğrula', keys: '⌘/Ctrl + Shift + Enter' },
                            { label: 'Temayı değiştir (Açık/Koyu)', keys: '⌘/Ctrl + Shift + L' },
                            { label: 'SQL otomatik tamamlama', keys: 'Ctrl + Space' },
                            { label: 'SQL sorgusunu biçimlendir', keys: '⌘/Ctrl + Shift + F' },
                            { label: 'İpuçları panelini aç/kapat', keys: '⌘/Ctrl + Shift + H' },
                            { label: 'Pro İpuçları danışmanını aç/kapat', keys: '⌘/Ctrl + Shift + P' },
                            { label: 'Kalıp Kütüphanesini aç/kapat', keys: '⌘/Ctrl + Shift + K' },
                            { label: 'Yürütme görselleştiriciyi aç/kapat', keys: '⌘/Ctrl + Shift + E' },
                            { label: 'Şema gezginini aç/kapat', keys: '⌘/Ctrl + Shift + S' },
                            { label: 'Başlangıç kodunu sıfırla', keys: '⌘/Ctrl + Shift + R' },
                          ]
                        : [
                            { label: 'Execute SQL query', keys: '⌘/Ctrl + Enter' },
                            { label: 'Submit solution', keys: '⌘/Ctrl + Shift + Enter' },
                            { label: 'Toggle Light/Dark theme', keys: '⌘/Ctrl + Shift + L' },
                            { label: 'Trigger SQL autocomplete', keys: 'Ctrl + Space' },
                            { label: 'Format SQL query', keys: '⌘/Ctrl + Shift + F' },
                            { label: 'Toggle hints panel', keys: '⌘/Ctrl + Shift + H' },
                            { label: 'Toggle Pro Tips advisor', keys: '⌘/Ctrl + Shift + P' },
                            { label: 'Toggle Snippet Library', keys: '⌘/Ctrl + Shift + K' },
                            { label: 'Toggle execution visualizer', keys: '⌘/Ctrl + Shift + E' },
                            { label: 'Toggle schema explorer', keys: '⌘/Ctrl + Shift + S' },
                            { label: 'Reset starter code', keys: '⌘/Ctrl + Shift + R' },
                          ]
                      ).map((s) => (
                        <div key={s.label} className="flex items-center justify-between gap-2">
                          <span className="text-slate-600 dark:text-slate-300">{s.label}</span>
                          <kbd className="px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-[10px] text-slate-700 dark:text-slate-200 whitespace-nowrap">
                            {s.keys}
                          </kbd>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  {mode.type !== 'ticket' && (
                    <button
                      type="button"
                      onClick={() => setSnippetDrawerOpen(true)}
                      title={
                        isTr
                          ? 'SQL Kalıp Kütüphanesini aç (Cmd/Ctrl + Shift + K)'
                          : 'Open SQL Snippet Library drawer (Cmd/Ctrl + Shift + K)'
                      }
                      className="px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                    >
                      <BookMarked className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                      {ui.workbench.snippetsBtn}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setHistoryOpen(true)}
                    title={isTr ? 'Son çalıştırılan sorgular' : 'View recent executed queries'}
                    className="px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Clock className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                    {isTr ? 'Geçmiş' : 'History'}
                  </button>
                  <button
                    type="button"
                    onClick={handleFormatQuery}
                    title={
                      isTr
                        ? 'SQL girinti ve büyük/küçük harflerini düzenle (Cmd/Ctrl + Shift + F)'
                        : 'Prettify SQL indentation and keyword casing (Cmd/Ctrl + Shift + F)'
                    }
                    className="px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Wand2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                    {ui.workbench.formatBtn}
                  </button>
                  <button
                    type="button"
                    onClick={handleResetEditor}
                    title={
                      isTr
                        ? 'Başlangıç SQL kodunu sıfırla (Cmd/Ctrl + Shift + R)'
                        : 'Reset starter SQL (Cmd/Ctrl + Shift + R)'
                    }
                    className="px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    {isTr ? 'Kodu Sıfırla' : 'Reset Code'}
                  </button>
                  <button
                    type="button"
                    onClick={handleResetDb}
                    title={isTr ? 'Temiz başlangıç veritabanını geri yükle' : 'Restore fresh seed database'}
                    className="px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3 h-3" />
                    {ui.common.resetDb}
                  </button>
                  <button
                    type="button"
                    onClick={handleRunQuery}
                    disabled={isRunning}
                    title={
                      isTr
                        ? 'SQL sorgusunu çalıştır (Cmd/Ctrl + Enter)'
                        : 'Execute SQL query (Cmd/Ctrl + Enter)'
                    }
                    className="px-3.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Play className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                    {ui.common.runSql}
                    <kbd className="hidden xl:inline text-[10px] font-mono text-slate-400 dark:text-slate-500">
                      ⌘↵
                    </kbd>
                  </button>
                  {mode.type !== 'sandbox' && (
                    <button
                      type="button"
                      onClick={handleSubmitSolution}
                      disabled={isRunning}
                      title={
                        isTr
                          ? 'Çözümü doğrula ve gönder (Cmd/Ctrl + Shift + Enter)'
                          : 'Verify and submit solution (Cmd/Ctrl + Shift + Enter)'
                      }
                      className="px-4 py-1.5 rounded-md bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                    >
                      <ListChecks className="w-3.5 h-3.5" />
                      {ui.workbench.verifyBtn}
                    </button>
                  )}
                </div>
              </div>

              {/* Quick SQL Snippets Bar */}
              {mode.type !== 'ticket' && (
                <div className="px-4 py-1.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex items-center gap-1.5 overflow-x-auto">
                  <span className="text-[11px] text-slate-400 shrink-0 mr-1">{ui.common.insert}:</span>
                  {SQL_SNIPPETS.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => insertTokenAtCursor(s.text)}
                      className="px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-sky-400 dark:hover:border-sky-600 font-mono text-[11px] text-slate-700 dark:text-slate-300 whitespace-nowrap shrink-0 transition-colors"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Syntax-Highlighted, Autocompleted & Real-Time Linted SQL Editor */}
              <SqlCodeEditor
                value={sqlCode}
                onChange={setSqlCode}
                onKeyDown={handleEditorKeyDown}
                textareaRef={editorRef}
                diagnostics={lintIssues}
                dataset={activeDataset}
                containerClassName="h-[min(var(--wb-editor-h,200px),44vh)] min-h-[100px]"
                onOpenLesson={onOpenLessonById}
                onInspectSchema={handleInspectSchema}
              />

              {/* Real-Time SQL Linter Strip */}
              <div className="px-4 py-1.5 max-h-20 overflow-y-auto overscroll-contain bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                {lintIssues.length === 0 ? (
                  <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      SQL Linter ({SQL_DIALECTS[dialect].name}):{' '}
                      {isTr
                        ? 'Sözdizimi veya sorgu verimliliği sorunu tespit edilmedi'
                        : 'No syntax or query-efficiency issues detected'}
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-col gap-1 w-full">
                    {lintIssues.slice(0, 4).map((issue) => {
                      const catLabel =
                        issue.category === 'efficiency'
                          ? isTr
                            ? 'Verimlilik'
                            : 'Efficiency'
                          : issue.category === 'correctness'
                          ? isTr
                            ? 'Doğruluk'
                            : 'Safety'
                          : isTr
                          ? 'Sözdizimi'
                          : 'Syntax';
                      return (
                        <div
                          key={issue.id}
                          className={`flex items-start justify-between gap-3 ${
                            issue.severity === 'error'
                              ? 'text-red-700 dark:text-red-400'
                              : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => jumpToLintIssue(issue)}
                            className="text-left flex items-start gap-1.5 hover:underline min-w-0"
                          >
                            <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                            <span className="font-mono shrink-0">
                              {isTr ? 'St' : 'Ln'} {issue.line}:{issue.column}
                            </span>
                            <span className="font-medium shrink-0">· {catLabel}</span>
                            <span>· {issue.message}</span>
                          </button>
                          {issue.quickFix && (
                            <button
                              type="button"
                              onClick={() => applyLintQuickFix(issue)}
                              className="shrink-0 font-medium text-sky-700 dark:text-sky-400 hover:underline whitespace-nowrap"
                            >
                              {isTr ? issue.quickFix.labelTr : issue.quickFix.label}
                            </button>
                          )}
                        </div>
                      );
                    })}
                    {lintIssues.length > 4 && (
                      <span className="text-slate-500 dark:text-slate-400">
                        {isTr
                          ? `+${lintIssues.length - 4} ek denetim bildirimi`
                          : `+${lintIssues.length - 4} more lint notice(s)`}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {dialectHints.length > 0 && (
                <div className="px-4 py-2 bg-amber-50/80 dark:bg-amber-950/30 border-b border-amber-200 dark:border-amber-900/70 text-xs text-amber-900 dark:text-amber-300 space-y-0.5">
                  {dialectHints.map((hint, idx) => (
                    <div key={idx}>{hint}</div>
                  ))}
                </div>
              )}

              {dbStatusMsg && (
                <div className="px-4 py-2 bg-sky-50 dark:bg-sky-950/40 border-b border-sky-200 dark:border-sky-800 text-xs text-sky-800 dark:text-sky-300">
                  {dbStatusMsg}
                </div>
              )}
              {/* Horizontal Resizer (SQL Editor vs Output/Visualizer/Schema Pane) */}
              <div
                role="separator"
                aria-orientation="horizontal"
                aria-label={
                  isTr
                    ? 'SQL editörü ile çıktı panelini boyutlandır (sıfırlamak için çift tıkla)'
                    : 'Resize SQL editor and output pane (double-click to reset)'
                }
                tabIndex={0}
                onPointerDown={startEditorHeightDrag}
                onDoubleClick={() => setEditorHeightPx(200)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setEditorHeightPx((h) => Math.max(110, h - 24));
                  } else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setEditorHeightPx((h) => Math.min(460, h + 24));
                  }
                }}
                title={
                  isTr
                    ? 'Editör yüksekliğini sürükleyerek boyutlandır · Sıfırlamak için çift tıkla'
                    : 'Drag to resize editor height · Double-click to reset'
                }
                className={`h-1.5 shrink-0 cursor-row-resize flex items-center justify-center border-b border-slate-200 dark:border-slate-800 transition-colors touch-none group ${
                  draggingAxis === 'y'
                    ? 'bg-sky-500/25 border-sky-500'
                    : 'bg-slate-100 dark:bg-slate-900 hover:bg-sky-500/15'
                }`}
              >
                <div
                  className={`h-0.5 w-12 rounded-full transition-colors ${
                    draggingAxis === 'y'
                      ? 'bg-sky-600 dark:bg-sky-400'
                      : 'bg-slate-300 dark:bg-slate-700 group-hover:bg-sky-500'
                  }`}
                />
              </div>
            </div>

            {/* Output, Execution Visualizer & Schema Tabs (Independently Scrollable Bottom Split) */}
            <div className="flex-1 min-h-[260px] md:min-h-0 flex flex-col bg-white dark:bg-slate-900 overflow-hidden">
              <div className="shrink-0 px-4 pt-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
                <div className="flex items-center gap-5 overflow-x-auto">
                  <button
                    type="button"
                    onClick={() => setOutputTab('results')}
                    className={`pb-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                      outputTab === 'results'
                        ? 'border-sky-600 text-sky-700 dark:border-sky-400 dark:text-sky-400'
                        : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    <TableProperties className="w-3.5 h-3.5" />
                    {ui.workbench.outputResultsTab}
                    {queryResult && !queryResult.error && (
                      <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                        ({queryResult.rowCount})
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setOutputTab('visualizer')}
                    className={`pb-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                      outputTab === 'visualizer'
                        ? 'border-sky-600 text-sky-700 dark:border-sky-400 dark:text-sky-400'
                        : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    <GitBranch className="w-3.5 h-3.5" />
                    {ui.workbench.outputVisualizerTab} (D3)
                    {analysis && analysis.stages.length > 0 && (
                      <span className="font-mono tabular-nums text-[11px] text-sky-600 dark:text-sky-400">
                        ({analysis.stages.length} {isTr ? 'adım' : 'steps'})
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setOutputTab('schema')}
                    title={
                      isTr
                        ? 'Şema gezginini aç/kapat (Cmd/Ctrl + Shift + S)'
                        : 'Toggle schema explorer (Cmd/Ctrl + Shift + S)'
                    }
                    className={`pb-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                      outputTab === 'schema'
                        ? 'border-sky-600 text-sky-700 dark:border-sky-400 dark:text-sky-400'
                        : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    <Database className="w-3.5 h-3.5" />
                    {ui.workbench.tabSchema} ({activeDataset.tables.length})
                  </button>
                </div>

                <div className="flex items-center gap-2 pb-2">
                  {outputTab === 'results' && queryResult && !queryResult.error && queryResult.rows.length > 0 && (
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={handleExportCsv}
                        title={isTr ? 'Sonucu CSV olarak indir' : 'Download result as CSV'}
                        className="px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 text-[10px] font-mono font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1 transition-colors"
                      >
                        <Download className="w-2.5 h-2.5" />
                        CSV
                      </button>
                      <button
                        type="button"
                        onClick={handleExportJson}
                        title={isTr ? 'Sonucu JSON olarak indir' : 'Download result as JSON'}
                        className="px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 text-[10px] font-mono font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1 transition-colors"
                      >
                        <Download className="w-2.5 h-2.5" />
                        JSON
                      </button>
                      <button
                        type="button"
                        onClick={handleCopyMarkdown}
                        title={isTr ? 'Markdown tablosu olarak kopyala' : 'Copy result as Markdown table'}
                        className="px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 text-[10px] font-mono font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1 transition-colors"
                      >
                        {copiedMd ? <Check className="w-2.5 h-2.5 text-emerald-500" /> : null}
                        {copiedMd ? (isTr ? 'Kopyalandı' : 'Copied') : 'MD'}
                      </button>
                    </div>
                  )}
                  {outputTab === 'results' && analysis && analysis.stages.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setOutputTab('visualizer')}
                      className="text-[11px] font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
                    >
                      {isTr ? 'Sorgu Planı Ağacını İncele →' : 'Inspect Query Plan Tree →'}
                    </button>
                  )}
                  {queryResult && (
                    <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {queryResult.dialectUsed ?? SQL_DIALECTS[dialect].name} · {queryResult.executionMs}{' '}
                      {ui.common.ms}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
                {outputTab === 'results' ? (
                  <div className="p-4 space-y-4">
                    {/* Verification Feedback Banner */}
                    {verification && (
                      <div
                        className={`rounded-lg border p-3.5 space-y-2 ${
                          verification.passed
                            ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/80 dark:bg-emerald-950/30'
                            : 'border-amber-300 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/30'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            {verification.passed ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            ) : (
                              <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                            )}
                            <span
                              className={`text-xs font-semibold ${
                                mode.type === 'ticket' ? 'font-mono ' : ''
                              }${
                                verification.passed
                                  ? 'text-emerald-800 dark:text-emerald-300'
                                  : 'text-amber-900 dark:text-amber-300'
                              }`}
                            >
                              {verification.summary}
                            </span>
                          </div>

                          {verification.passed &&
                            mode.type === 'challenge' &&
                            currentChallengeIdx < CHALLENGES.length - 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  onSelectChallenge(
                                    CHALLENGES[currentChallengeIdx + 1].id,
                                    mode.activePack
                                  )
                                }
                                className="px-3 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                              >
                                {isTr ? 'Sonraki Görev' : 'Next Challenge'}
                                <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                            )}

                          {verification.passed &&
                            mode.type === 'ticket' &&
                            nextOpenTicketId &&
                            onSelectTicket && (
                              <button
                                type="button"
                                onClick={() => onSelectTicket(nextOpenTicketId)}
                                className="px-3 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                              >
                                {ui.workbench.nextOpenTicketBtn}
                                <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                        </div>

                        {verification.diagnostics.length > 0 && (
                          <ul
                            className={`space-y-1 text-xs text-slate-700 dark:text-slate-300 ${
                              mode.type === 'ticket' ? 'font-mono' : ''
                            }`}
                          >
                            {verification.diagnostics.map((d, idx) => (
                              <li key={idx}>· {d}</li>
                            ))}
                          </ul>
                        )}

                        {rewardBanner && (rewardBanner.xp > 0 || rewardBanner.badges.length > 0) && (
                          <div className="pt-2 border-t border-emerald-200 dark:border-emerald-800/70 flex flex-wrap items-center gap-3 text-xs font-medium text-emerald-800 dark:text-emerald-300">
                            {rewardBanner.xp > 0 && (
                              <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                                <Sparkles className="w-3.5 h-3.5" />+{rewardBanner.xp}{' '}
                                {isTr ? 'XP Kazanıldı' : 'XP Earned'}
                              </span>
                            )}
                            {rewardBanner.badges.map((bId) => {
                              const rawBadge = BADGES.find((b) => b.id === bId);
                              const badge = rawBadge ? getLocalizedBadge(rawBadge, locale) : null;
                              return (
                                <span key={bId} className="inline-flex items-center gap-1">
                                  · {isTr ? 'Rozet Açıldı:' : 'Badge Unlocked:'} {badge?.name ?? bId}
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}

                    {/* SQL Result Table or Error */}
                    {!queryResult ? (
                      <div className="py-10 text-center">
                        <Terminal className="w-8 h-8 mx-auto text-slate-400 dark:text-slate-600 mb-2" />
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                          {isTr ? 'SQL çalıştırmaya hazır' : 'Ready to execute SQL'}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                          {ui.workbench.runPromptPlaceholder}
                        </p>
                      </div>
                    ) : queryResult.error ? (
                      <div className="rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/30 p-4 space-y-1.5">
                        <div className="flex items-center gap-2 text-xs font-semibold text-red-700 dark:text-red-300">
                          <AlertCircle className="w-4 h-4" />
                          {queryResult.dialectUsed ?? SQL_DIALECTS[dialect].name}{' '}
                          {isTr ? 'Yürütme Hatası' : 'Execution Error'}
                        </div>
                        <p className="font-mono text-xs text-red-800 dark:text-red-200">
                          {queryResult.error}
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {queryResult.translatedNotes && queryResult.translatedNotes.length > 0 && (
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {queryResult.dialectUsed} {isTr ? 'modu · Dönüştürüldü:' : 'mode · Transpiled'}{' '}
                            {queryResult.translatedNotes.join(' · ')}
                          </div>
                        )}
                        {queryResult.rows.length > 100 && (
                          <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                            {isTr
                              ? `${queryResult.rowCount.toLocaleString()} satırın ilk 100’ü gösteriliyor. Çıktıyı daraltmak için LIMIT veya kümeleme kullanın.`
                              : `Showing first 100 of ${queryResult.rowCount.toLocaleString()} rows. Use LIMIT or aggregations to narrow output.`}
                          </div>
                        )}
                        <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                          <table className="w-full text-left text-xs font-mono tabular-nums">
                            <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300">
                              <tr>
                                {queryResult.columns.map((col, idx) => (
                                  <th
                                    key={`${col}_${idx}`}
                                    className="px-3.5 py-2.5 font-medium whitespace-nowrap border-b border-slate-200 dark:border-slate-800"
                                  >
                                    {col}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                              {queryResult.rows.length === 0 ? (
                                <tr>
                                  <td
                                    colSpan={Math.max(1, queryResult.columns.length)}
                                    className="px-4 py-6 text-center font-sans text-slate-500 dark:text-slate-400"
                                  >
                                    {ui.workbench.emptyResultBanner}
                                  </td>
                                </tr>
                              ) : (
                                queryResult.rows.slice(0, 100).map((row, rIdx) => (
                                  <tr
                                    key={rIdx}
                                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                                  >
                                    {row.map((cell, cIdx) => (
                                      <td
                                        key={cIdx}
                                        className="px-3.5 py-2 whitespace-nowrap text-slate-800 dark:text-slate-200"
                                      >
                                        {cell === null ? (
                                          <span className="italic text-slate-400 dark:text-slate-500">
                                            NULL
                                          </span>
                                        ) : (
                                          String(cell)
                                        )}
                                      </td>
                                    ))}
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                ) : outputTab === 'visualizer' ? (
                  <ExecutionVisualizer analysis={analysis} isLoading={isAnalyzing} />
                ) : (
                  <div className="p-4">
                    <SchemaExplorer
                      dataset={activeDataset}
                      onInsertToken={insertTokenAtCursor}
                      layout="grid"
                      highlightedTarget={highlightedSchemaTarget}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {historyOpen && (
        <QueryHistoryDrawer
          entries={queryHistory}
          onSelectQuery={(entry) => {
            setSqlCode(entry.sql);
          }}
          onClearHistory={() => {
            clearQueryHistory();
            setQueryHistory([]);
          }}
          onClose={() => setHistoryOpen(false)}
        />
      )}

      <SnippetLibraryDrawer
        isOpen={snippetDrawerOpen}
        dataset={activeDataset}
        activeDialect={dialect}
        canRunDirectly={mode.type === 'sandbox'}
        onClose={() => setSnippetDrawerOpen(false)}
        onInsertAtCursor={insertTokenAtCursor}
        onLoadAndRun={(sql) => {
          setSqlCode(sql);
          if (mode.type === 'sandbox') {
            void runSqlText(sql);
          }
        }}
      />
    </div>
  );
}
