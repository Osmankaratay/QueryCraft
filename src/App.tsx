import { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  Code2,
  Compass,
  FileCode2,
  Keyboard,
  Lightbulb,
  Moon,
  Sun,
  Terminal,
  Ticket,
  Timer,
  User,
} from 'lucide-react';
import AcademyWorkbench, {
  type WorkbenchLeftTab,
  type WorkbenchMode,
} from './components/AcademyWorkbench';
import AuthModal from './components/AuthModal';
import CheatSheetView from './components/CheatSheetView';
import DatasetsView from './components/DatasetsView';
import KeyboardShortcutsModal from './components/KeyboardShortcutsModal';
import LessonsView from './components/LessonsView';
import MockInterviewView from './components/MockInterviewView';
import ProgressView from './components/ProgressView';
import PWAInstallButton from './components/PWAInstallButton';
import ScenariosView from './components/ScenariosView';
import StudyPlanView from './components/StudyPlanView';
import TicketQueueView from './components/TicketQueueView';
import { CHALLENGES } from './data/curriculum';
import { LESSONS } from './data/lessons';
import { SQL_TICKETS } from './data/tickets';
import { getCanonicalLessonIdForChallenge } from './data/studyPlan';
import { useLocale } from './i18n/LocaleContext';
import {
  completeLesson,
  createCustomScenario,
  deleteCustomScenario,
  fetchCustomScenarios,
  fetchOrCreateProfile,
  recordDatasetExplored,
  recordFailedAttempt,
  recordSolve,
  resetUserProgress,
  updateProfileDetails,
} from './lib/api';
import {
  getLastActiveChallengeId,
  getLastActiveTicketId,
  saveLastActiveChallengeId,
  saveLastActiveTicketId,
} from './lib/xpScoring';
import type {
  CareerScenarioPack,
  CustomScenario,
  DatasetId,
  SkillTier,
  UserProfile,
} from './types';

type ActiveTab = 'academy' | 'datasets' | 'scenarios' | 'progress';
type AcademySection =
  | 'plan'
  | 'lessons'
  | 'tickets'
  | 'ticket_workbench'
  | 'challenges'
  | 'sandbox'
  | 'mock_interview'
  | 'protips'
  | 'cheatsheet';

export default function App() {
  const { locale, isTr, setLocale, ui } = useLocale();
  const [activeTab, setActiveTab] = useState<ActiveTab>('academy');
  const [academySection, setAcademySection] = useState<AcademySection>('plan');
  const [selectedLessonId, setSelectedLessonId] = useState<string>(LESSONS[0].id);
  const [ticketQueueUnitFilter, setTicketQueueUnitFilter] = useState<string>('all');
  const [cheatSheetSearch, setCheatSheetSearch] = useState<string>('');
  const [requestedLeftTab, setRequestedLeftTab] = useState<WorkbenchLeftTab | undefined>(undefined);
  const [tabRequestNonce, setTabRequestNonce] = useState(0);
  const [darkMode, setDarkMode] = useState<boolean>(() =>
    document.documentElement.classList.contains('dark')
  );

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [customScenarios, setCustomScenarios] = useState<CustomScenario[]>([]);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  const [lastChallengeId, setLastChallengeId] = useState<string>(() => {
    const saved = getLastActiveChallengeId();
    return saved && CHALLENGES.some((c) => c.id === saved) ? saved : 'c01';
  });
  const [lastChallengePack, setLastChallengePack] = useState<CareerScenarioPack | null>(null);
  const [lastTicketId, setLastTicketId] = useState<string | null>(() => {
    const saved = getLastActiveTicketId();
    return saved && SQL_TICKETS.some((t) => t.id === saved) ? saved : null;
  });

  const [workbenchMode, setWorkbenchMode] = useState<WorkbenchMode>(() => {
    const saved = getLastActiveChallengeId();
    const challengeId = saved && CHALLENGES.some((c) => c.id === saved) ? saved : 'c01';
    return {
      type: 'challenge',
      challengeId,
      activePack: null,
    };
  });

  useEffect(() => {
    async function init() {
      const [prof, scens] = await Promise.all([
        fetchOrCreateProfile(),
        fetchCustomScenarios(),
      ]);
      setProfile(prof);
      setCustomScenarios(scens);
    }
    init();
  }, []);

  const toggleTheme = useCallback(() => {
    setDarkMode((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('querycraft_theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('querycraft_theme', 'light');
      }
      return next;
    });
  }, []);

  const isWorkbenchVisible =
    activeTab === 'academy' &&
    (academySection === 'challenges' ||
      academySection === 'ticket_workbench' ||
      academySection === 'sandbox' ||
      academySection === 'protips');

  // Global developer keyboard shortcuts
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key === '?' && !isTyping) {
        e.preventDefault();
        setShortcutsOpen((prev) => !prev);
        return;
      }

      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;

      const key = e.key.toLowerCase();

      // Ctrl/Cmd + Shift + L -> Toggle Light/Dark Theme globally
      if (e.shiftKey && key === 'l') {
        e.preventDefault();
        toggleTheme();
        return;
      }

      // Ctrl/Cmd + Shift + Enter -> Submit SQL Solution in Workbench
      if (isWorkbenchVisible && e.shiftKey && e.key === 'Enter') {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('querycraft:submit-solution'));
        return;
      }

      // Ctrl/Cmd + Enter -> Execute SQL Query in Workbench
      if (isWorkbenchVisible && !e.shiftKey && e.key === 'Enter') {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('querycraft:run-query'));
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isWorkbenchVisible, toggleTheme]);

  const handleExploreDataset = useCallback(
    async (datasetId: DatasetId) => {
      if (!profile) return;
      if (profile.exploredDatasets?.includes(datasetId)) return;
      const res = await recordDatasetExplored(profile.id, datasetId);
      if (res?.profile) {
        setProfile(res.profile);
      }
    },
    [profile]
  );

  const handleChallengeSolved = async (payload: {
    challengeId: string;
    challengeTitle: string;
    baseXp: number;
    hintsUsed: number;
    explanationsUsed?: number;
    tier?: SkillTier;
    isCustomScenario?: boolean;
    isTicket?: boolean;
  }) => {
    if (!profile) return { awardedXp: 0, newlyUnlockedBadges: [] };
    const result = await recordSolve({
      userId: profile.id,
      ...payload,
    });
    setProfile(result.profile);
    if (payload.isCustomScenario) {
      const scens = await fetchCustomScenarios();
      setCustomScenarios(scens);
    }
    return {
      awardedXp: result.awardedXp,
      newlyUnlockedBadges: result.newlyUnlockedBadges,
    };
  };

  const handleAttemptFailed = async () => {
    if (!profile) return;
    const updated = await recordFailedAttempt(profile.id);
    if (updated) setProfile(updated);
  };

  const handleSaveProfile = async (details: {
    displayName: string;
    handle: string;
    roleGoal: string;
  }) => {
    if (!profile) return;
    const updated = await updateProfileDetails({
      id: profile.id,
      ...details,
    });
    setProfile(updated);
  };

  const handleImportBackup = (data: {
    profile: UserProfile;
    customScenarios: CustomScenario[];
  }) => {
    setProfile(data.profile);
    setCustomScenarios(data.customScenarios);
  };

  const handleResetProgress = async () => {
    if (!profile) return;
    const reset = await resetUserProgress(profile.id);
    setProfile(reset);
  };

  const handleCompleteLesson = async (lessonId: string, lessonTitle: string) => {
    if (!profile) return { awardedXp: 0, newlyUnlockedBadges: [] };
    const result = await completeLesson(profile.id, lessonId, lessonTitle);
    setProfile(result.profile);
    return {
      awardedXp: result.awardedXp,
      newlyUnlockedBadges: result.newlyUnlockedBadges,
    };
  };

  const handleLaunchPack = (pack: CareerScenarioPack) => {
    const firstUnsolved =
      pack.challengeIds.find((id) => !profile?.solvedChallengeIds.includes(id)) ||
      pack.challengeIds[0];
    setLastChallengeId(firstUnsolved);
    setLastChallengePack(pack);
    saveLastActiveChallengeId(firstUnsolved);
    setRequestedLeftTab(undefined);
    setWorkbenchMode({
      type: 'challenge',
      challengeId: firstUnsolved,
      activePack: pack,
    });
    setAcademySection('challenges');
    setActiveTab('academy');
  };

  const handleLaunchCustomScenario = (scenario: CustomScenario) => {
    setRequestedLeftTab(undefined);
    setWorkbenchMode({
      type: 'custom',
      scenario,
    });
    setAcademySection('challenges');
    setActiveTab('academy');
  };

  const handleOpenSandbox = (
    datasetId: DatasetId,
    initialSql?: string,
    autoVisualize = false
  ) => {
    handleExploreDataset(datasetId);
    setRequestedLeftTab(undefined);
    setWorkbenchMode({
      type: 'sandbox',
      datasetId,
      initialSql,
      autoVisualize,
    });
    setAcademySection('sandbox');
    setActiveTab('academy');
  };

  const handleOpenChallengeFromLesson = (challengeId: string) => {
    setLastChallengeId(challengeId);
    setLastChallengePack(null);
    saveLastActiveChallengeId(challengeId);
    setRequestedLeftTab(undefined);
    setWorkbenchMode({
      type: 'challenge',
      challengeId,
      activePack: null,
    });
    setAcademySection('challenges');
    setActiveTab('academy');
  };

  const handleOpenLessonById = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    setAcademySection('lessons');
    setActiveTab('academy');
  };

  const handleOpenLessonForTier = (tier: SkillTier, challengeId?: string) => {
    const lessonId = challengeId
      ? getCanonicalLessonIdForChallenge(challengeId, tier)
      : (LESSONS.find((l) => l.tier === tier) ?? LESSONS[0]).id;
    handleOpenLessonById(lessonId);
  };

  const handleOpenTicket = (ticketId: string) => {
    setLastTicketId(ticketId);
    saveLastActiveTicketId(ticketId);
    setRequestedLeftTab('tutor');
    setTabRequestNonce((n) => n + 1);
    setWorkbenchMode({
      type: 'ticket',
      ticketId,
    });
    setAcademySection('ticket_workbench');
    setActiveTab('academy');
  };

  const handleOpenTicketQueue = (unitId?: string) => {
    setTicketQueueUnitFilter(unitId ?? 'all');
    setAcademySection('tickets');
    setActiveTab('academy');
  };

  const handleOpenCheatSheet = (initialSearch?: string) => {
    setCheatSheetSearch(initialSearch ?? '');
    setAcademySection('cheatsheet');
    setActiveTab('academy');
  };

  const handleCreateScenario = async (payload: {
    title: string;
    datasetId: DatasetId;
    goalCategory: string;
    difficulty: CustomScenario['difficulty'];
    prompt: string;
    starterSql: string;
    solutionSql: string;
    hint: string;
  }) => {
    if (!profile) return;
    const res = await createCustomScenario({
      ...payload,
      creatorId: profile.id,
      creatorName: profile.displayName,
    });
    setCustomScenarios((prev) => [res.scenario, ...prev]);
    if (res.profile) {
      setProfile(res.profile);
    }
  };

  const handleDeleteScenario = async (id: string) => {
    await deleteCustomScenario(id);
    setCustomScenarios((prev) => prev.filter((s) => s.id !== id));
  };

  const navItems: { id: ActiveTab; label: string }[] = [
    { id: 'academy', label: ui.header.navAcademy },
    { id: 'datasets', label: ui.header.navDatasets },
    { id: 'scenarios', label: ui.header.navScenarios },
    { id: 'progress', label: ui.header.navProgress },
  ];

  return (
    <div
      className={`flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 ${
        isWorkbenchVisible
          ? 'min-h-screen md:min-h-0 md:h-dvh md:overflow-hidden'
          : 'min-h-screen'
      }`}
    >
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 h-16 shrink-0 px-4 sm:px-6 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            setAcademySection('plan');
            setActiveTab('academy');
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
        >
          QueryCraft
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'border-sky-600 text-slate-900 dark:border-sky-400 dark:text-white'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Language Switcher, Install, Theme + Primary Account Action */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label={ui.header.languageTooltip}
            title={ui.header.languageTooltip}
            className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 p-0.5 shrink-0"
          >
            <button
              type="button"
              onClick={() => setLocale('en')}
              aria-pressed={locale === 'en'}
              className={`px-2 py-1 rounded-md text-[11px] font-mono font-semibold transition-colors whitespace-nowrap shrink-0 ${
                locale === 'en'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLocale('tr')}
              aria-pressed={locale === 'tr'}
              className={`px-2 py-1 rounded-md text-[11px] font-mono font-semibold transition-colors whitespace-nowrap shrink-0 ${
                locale === 'tr'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              TR
            </button>
          </div>

          <PWAInstallButton />

          <button
            type="button"
            onClick={() => setShortcutsOpen(true)}
            aria-label={isTr ? 'Klavye Kısayolları' : 'Keyboard Shortcuts'}
            title={`${isTr ? 'Klavye Kısayolları' : 'Keyboard Shortcuts'} (?)`}
            className="hidden sm:inline-flex p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            <Keyboard className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={darkMode ? ui.header.switchToLight : ui.header.switchToDark}
            title={`${darkMode ? ui.header.switchToLight : ui.header.switchToDark} (Ctrl/⌘ + Shift + L)`}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white text-xs font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <User className="w-3.5 h-3.5" />
            <span className="max-w-[120px] truncate">
              {profile?.displayName ?? (isTr ? 'Yerel Profil' : 'Local Profile')}
            </span>
            {profile && (
              <span className="font-mono tabular-nums opacity-80">· {profile.xp} XP</span>
            )}
          </button>
        </div>
      </header>

      {/* Mobile Nav Strip */}
      <nav className="md:hidden shrink-0 px-3 py-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2 overflow-x-auto">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`px-3 py-1 rounded-md text-xs font-medium whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Main Content */}
      <main
        className={`flex-1 flex flex-col min-h-0 ${isWorkbenchVisible ? 'md:overflow-hidden' : ''}`}
      >
        {activeTab === 'academy' && (
          <div
            className={`flex-1 flex flex-col min-h-0 ${
              isWorkbenchVisible ? 'md:overflow-hidden' : ''
            }`}
          >
            {/* Academy Sub-Navigation Bar (Sticky on scrollable pages, flex-pinned in workbench) */}
            <div
              className={`z-30 shrink-0 px-4 sm:px-6 py-2 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm flex flex-wrap items-center justify-between gap-3 ${
                isWorkbenchVisible ? 'sticky top-16 md:static md:top-auto' : 'sticky top-16'
              }`}
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setAcademySection('plan')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                    academySection === 'plan'
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Compass className="w-3.5 h-3.5" />
                  {ui.studyPlan.tabLabel} (
                  {(profile?.completedLessonIds?.length ?? 0) +
                    (profile?.solvedChallengeIds?.length ?? 0)}
                  /{LESSONS.length + CHALLENGES.length})
                </button>

                <button
                  type="button"
                  onClick={() => setAcademySection('lessons')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                    academySection === 'lessons'
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  {isTr
                    ? `Dersler · Ne Neyi Üretir (${profile?.completedLessonIds?.length ?? 0}/${LESSONS.length})`
                    : `Lessons · What Makes What (${profile?.completedLessonIds?.length ?? 0}/${LESSONS.length})`}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (academySection === 'ticket_workbench') {
                      handleOpenTicketQueue();
                    } else if (lastTicketId) {
                      handleOpenTicket(lastTicketId);
                    } else {
                      handleOpenTicketQueue();
                    }
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                    academySection === 'tickets' || academySection === 'ticket_workbench'
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Ticket className="w-3.5 h-3.5" />
                  {ui.header.subTickets} ({profile?.solvedTicketIds?.length ?? 0}/{SQL_TICKETS.length})
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setRequestedLeftTab('tutor');
                    setTabRequestNonce((n) => n + 1);
                    if (workbenchMode.type !== 'custom') {
                      setWorkbenchMode({
                        type: 'challenge',
                        challengeId: lastChallengeId,
                        activePack: lastChallengePack,
                      });
                    }
                    setAcademySection('challenges');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                    academySection === 'challenges'
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5" />
                  {isTr
                    ? `SQL Görevleri (${profile?.solvedChallengeIds?.length ?? 0}/${CHALLENGES.length})`
                    : `SQL Challenges (${profile?.solvedChallengeIds?.length ?? 0}/${CHALLENGES.length})`}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const currentDatasetId =
                      workbenchMode.type === 'sandbox' ? workbenchMode.datasetId : 'ecommerce';
                    handleExploreDataset(currentDatasetId);
                    setRequestedLeftTab('schema');
                    setTabRequestNonce((n) => n + 1);
                    setWorkbenchMode({
                      type: 'sandbox',
                      datasetId: currentDatasetId,
                    });
                    setAcademySection('sandbox');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                    academySection === 'sandbox'
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Terminal className="w-3.5 h-3.5" />
                  {isTr ? 'Serbest Çalışma Alanı' : 'Freeform Sandbox'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAcademySection('mock_interview');
                    setActiveTab('academy');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                    academySection === 'mock_interview'
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Timer className="w-3.5 h-3.5" />
                  {isTr ? 'Deneme Mülakatı' : 'Mock Interview'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setRequestedLeftTab('protips');
                    setTabRequestNonce((n) => n + 1);
                    if (workbenchMode.type === 'ticket') {
                      setWorkbenchMode({
                        type: 'challenge',
                        challengeId: lastChallengeId,
                        activePack: null,
                      });
                    }
                    setAcademySection('protips');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                    academySection === 'protips'
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  {ui.workbench.tabProTips}
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenCheatSheet('')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                    academySection === 'cheatsheet'
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <FileCode2 className="w-3.5 h-3.5" />
                  {isTr ? 'Hızlı Başvuru (Cheat Sheet)' : 'Cheat Sheet'}
                </button>
              </div>
            </div>

            {academySection === 'plan' ? (
              <StudyPlanView
                completedLessonIds={profile?.completedLessonIds ?? []}
                solvedChallengeIds={profile?.solvedChallengeIds ?? []}
                solvedTicketIds={profile?.solvedTicketIds ?? []}
                onOpenLesson={handleOpenLessonById}
                onOpenChallenge={handleOpenChallengeFromLesson}
                onOpenTicket={handleOpenTicket}
                onOpenTicketQueue={handleOpenTicketQueue}
                onOpenSandbox={(datasetId, sql) =>
                  handleOpenSandbox(datasetId, sql, true)
                }
                onOpenCheatSheet={handleOpenCheatSheet}
                onOpenMockInterview={() => {
                  setAcademySection('mock_interview');
                  setActiveTab('academy');
                }}
              />
            ) : academySection === 'mock_interview' ? (
              <MockInterviewView />
            ) : academySection === 'lessons' ? (
              <LessonsView
                selectedLessonId={selectedLessonId}
                completedLessonIds={profile?.completedLessonIds ?? []}
                solvedChallengeIds={profile?.solvedChallengeIds ?? []}
                solvedTicketIds={profile?.solvedTicketIds ?? []}
                onSelectLesson={setSelectedLessonId}
                onCompleteLesson={handleCompleteLesson}
                onOpenChallenge={handleOpenChallengeFromLesson}
                onOpenTicket={handleOpenTicket}
                onOpenInVisualizer={(datasetId, sql) =>
                  handleOpenSandbox(datasetId, sql, true)
                }
              />
            ) : academySection === 'tickets' ? (
              <TicketQueueView
                solvedTicketIds={profile?.solvedTicketIds ?? []}
                initialUnitFilter={ticketQueueUnitFilter}
                lastTicketId={lastTicketId}
                onOpenTicket={handleOpenTicket}
                onOpenLesson={handleOpenLessonById}
              />
            ) : academySection === 'cheatsheet' ? (
              <CheatSheetView
                initialSearch={cheatSheetSearch}
                onTryInSandbox={(datasetId, sql) =>
                  handleOpenSandbox(datasetId, sql, false)
                }
                onOpenLesson={handleOpenLessonById}
              />
            ) : (
              <AcademyWorkbench
                mode={workbenchMode}
                userScore={profile?.xp ?? 0}
                solvedChallengeIds={profile?.solvedChallengeIds ?? []}
                solvedTicketIds={profile?.solvedTicketIds ?? []}
                solvedCustomIds={profile?.solvedCustomScenarioIds ?? []}
                requestedLeftTab={requestedLeftTab}
                tabRequestNonce={tabRequestNonce}
                onSelectChallenge={(challengeId, activePack) => {
                  setLastChallengeId(challengeId);
                  setLastChallengePack(activePack ?? null);
                  saveLastActiveChallengeId(challengeId);
                  setRequestedLeftTab(undefined);
                  setWorkbenchMode({ type: 'challenge', challengeId, activePack });
                  setAcademySection('challenges');
                }}
                onSelectTicket={handleOpenTicket}
                onBackToTicketQueue={() => handleOpenTicketQueue()}
                onChangeSandboxDataset={(datasetId) => {
                  handleExploreDataset(datasetId);
                  setRequestedLeftTab(undefined);
                  setWorkbenchMode({ type: 'sandbox', datasetId });
                }}
                onOpenLesson={handleOpenLessonForTier}
                onOpenLessonById={handleOpenLessonById}
                onChallengeSolved={handleChallengeSolved}
                onAttemptFailed={handleAttemptFailed}
              />
            )}
          </div>
        )}

        {activeTab === 'datasets' && (
          <DatasetsView
            exploredDatasets={profile?.exploredDatasets ?? []}
            onExploreDataset={handleExploreDataset}
            onOpenSandbox={handleOpenSandbox}
          />
        )}

        {activeTab === 'scenarios' && (
          <ScenariosView
            customScenarios={customScenarios}
            solvedCustomIds={profile?.solvedCustomScenarioIds ?? []}
            solvedChallengeIds={profile?.solvedChallengeIds ?? []}
            currentUserId={profile?.id ?? ''}
            currentUserName={profile?.displayName ?? 'Guest Learner'}
            onLaunchPack={handleLaunchPack}
            onLaunchCustomScenario={handleLaunchCustomScenario}
            onCreateScenario={handleCreateScenario}
            onDeleteScenario={handleDeleteScenario}
          />
        )}

        {activeTab === 'progress' && profile && (
          <ProgressView
            profile={profile}
            onResetProgress={handleResetProgress}
            onOpenAuth={() => setAuthModalOpen(true)}
          />
        )}
      </main>

      {authModalOpen && profile && (
        <AuthModal
          profile={profile}
          onClose={() => setAuthModalOpen(false)}
          onUpdateProfile={handleSaveProfile}
          onImportBackup={handleImportBackup}
        />
      )}

      {shortcutsOpen && (
        <KeyboardShortcutsModal onClose={() => setShortcutsOpen(false)} />
      )}
    </div>
  );
}
