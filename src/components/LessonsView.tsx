import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Code2,
  Compass,
  GitBranch,
  GraduationCap,
  HelpCircle,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Terminal,
  Ticket,
  Wand2,
} from 'lucide-react';
import { CHALLENGES } from '../data/curriculum';
import { DATASETS } from '../data/datasets';
import { BADGES } from '../data/gamification';
import { LESSONS } from '../data/lessons';
import { SQL_DIALECTS, type SqlDialectId } from '../data/sqlTypes';
import { TICKETS_BY_ID, getLocalizedTicket } from '../data/tickets';
import { CURRICULUM_UNITS } from '../data/units';
import { useLocale } from '../i18n/LocaleContext';
import { getLocalizedChallenge } from '../i18n/challengesTr';
import { getLocalizedBadge, getLocalizedDataset } from '../i18n/catalogTr';
import { getLocalizedLesson } from '../i18n/lessonsTr';
import { executeSql } from '../lib/sqlEngine';
import { formatSql } from '../lib/sqlFormatter';
import { lintSqlSync } from '../lib/sqlLinter';
import type { DatasetId, QueryResult } from '../types';
import SqlCodeEditor from './SqlCodeEditor';
import SqlHighlightedBlock from './SqlHighlightedBlock';
import SqlTypesPanel from './SqlTypesPanel';

interface LessonsViewProps {
  selectedLessonId: string;
  completedLessonIds: string[];
  solvedChallengeIds: string[];
  solvedTicketIds?: string[];
  onSelectLesson: (lessonId: string) => void;
  onCompleteLesson: (
    lessonId: string,
    lessonTitle: string
  ) => Promise<{ awardedXp: number; newlyUnlockedBadges: string[] }>;
  onOpenChallenge: (challengeId: string) => void;
  onOpenTicket?: (ticketId: string) => void;
  onOpenInVisualizer: (datasetId: DatasetId, sql: string) => void;
}

export default function LessonsView({
  selectedLessonId,
  completedLessonIds,
  solvedChallengeIds,
  solvedTicketIds = [],
  onSelectLesson,
  onCompleteLesson,
  onOpenChallenge,
  onOpenTicket,
  onOpenInVisualizer,
}: LessonsViewProps) {
  const { locale, isTr, ui } = useLocale();
  const activeLessonIdx = Math.max(
    0,
    LESSONS.findIndex((l) => l.id === selectedLessonId)
  );
  const rawActiveLesson = LESSONS[activeLessonIdx] ?? LESSONS[0];
  const activeLesson = useMemo(
    () => getLocalizedLesson(rawActiveLesson, locale),
    [rawActiveLesson, locale]
  );
  const localizedLessons = useMemo(
    () => LESSONS.map((l) => getLocalizedLesson(l, locale)),
    [locale]
  );

  const [unitFilter, setUnitFilter] = useState<'all' | string>('all');
  const [lessonSearch, setLessonSearch] = useState('');
  const [expandedUnits, setExpandedUnits] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const u of CURRICULUM_UNITS) {
      initial[u.id] = u.lessonIds.includes(selectedLessonId);
    }
    return initial;
  });
  const [exampleSqlMap, setExampleSqlMap] = useState<Record<number, string>>({});
  const [exampleResults, setExampleResults] = useState<Record<number, QueryResult>>({});
  const [runningIdx, setRunningIdx] = useState<number | null>(null);
  const [completing, setCompleting] = useState(false);
  const [lessonDialect, setLessonDialect] = useState<SqlDialectId>('sqlite');
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [walkthroughStepIdx, setWalkthroughStepIdx] = useState(0);
  const [walkthroughResult, setWalkthroughResult] = useState<QueryResult | null>(null);
  const [runningWalkthrough, setRunningWalkthrough] = useState(false);
  const [rewardBanner, setRewardBanner] = useState<{
    xp: number;
    badges: string[];
  } | null>(null);

  useEffect(() => {
    const initialSql: Record<number, string> = {};
    rawActiveLesson.examples.forEach((ex, idx) => {
      initialSql[idx] = ex.sql;
    });
    setExampleSqlMap(initialSql);
    setExampleResults({});
    setQuizAnswers({});
    setWalkthroughStepIdx(0);
    setWalkthroughResult(null);
    setRewardBanner(null);
    const parentUnit = CURRICULUM_UNITS.find((u) => u.lessonIds.includes(rawActiveLesson.id));
    if (parentUnit) {
      setExpandedUnits((prev) => ({ ...prev, [parentUnit.id]: true }));
    }
  }, [rawActiveLesson]);

  const filteredLessons = useMemo(() => {
    const q = lessonSearch.trim().toLowerCase();
    const selectedUnit =
      unitFilter === 'all' ? null : CURRICULUM_UNITS.find((u) => u.id === unitFilter) ?? null;
    return localizedLessons.filter((l) => {
      if (selectedUnit && l.unitId !== selectedUnit.id && !selectedUnit.lessonIds.includes(l.id)) {
        return false;
      }
      if (!q) return true;
      return (
        l.title.toLowerCase().includes(q) ||
        l.summary.toLowerCase().includes(q) ||
        (l.constructTag ?? '').toLowerCase().includes(q)
      );
    });
  }, [unitFilter, lessonSearch, localizedLessons]);

  const activeUnit = useMemo(
    () =>
      CURRICULUM_UNITS.find(
        (u) => u.id === rawActiveLesson.unitId || u.lessonIds.includes(rawActiveLesson.id)
      ) ?? CURRICULUM_UNITS[0],
    [rawActiveLesson]
  );

  const isCompleted = completedLessonIds.includes(activeLesson.id);
  const prevLesson = activeLessonIdx > 0 ? localizedLessons[activeLessonIdx - 1] : null;
  const nextLesson =
    activeLessonIdx < localizedLessons.length - 1 ? localizedLessons[activeLessonIdx + 1] : null;

  const handleRunExample = async (idx: number, datasetId: DatasetId) => {
    setRunningIdx(idx);
    try {
      const sql = exampleSqlMap[idx] ?? activeLesson.examples[idx].sql;
      const res = await executeSql(datasetId, sql, lessonDialect, locale);
      setExampleResults((prev) => ({ ...prev, [idx]: res }));
    } finally {
      setRunningIdx(null);
    }
  };

  const handleMarkComplete = async () => {
    setCompleting(true);
    try {
      const res = await onCompleteLesson(activeLesson.id, rawActiveLesson.title);
      if (res.awardedXp > 0 || res.newlyUnlockedBadges.length > 0) {
        setRewardBanner({ xp: res.awardedXp, badges: res.newlyUnlockedBadges });
      }
    } finally {
      setCompleting(false);
    }
  };

  const relatedChallenges = activeLesson.relatedChallengeIds
    .map((id) => CHALLENGES.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c))
    .map((c) => getLocalizedChallenge(c, locale));

  const relatedTickets = (rawActiveLesson.relatedTicketIds ?? [])
    .map((id) => TICKETS_BY_ID[id])
    .filter((t): t is NonNullable<typeof t> => Boolean(t))
    .map((t) => getLocalizedTicket(t, locale));

  const primaryNextChallenge =
    relatedChallenges.find((c) => !solvedChallengeIds.includes(c.id)) ??
    relatedChallenges[0] ??
    null;

  const primaryNextTicket =
    relatedTickets.find((t) => !solvedTicketIds.includes(t.id)) ??
    relatedTickets[0] ??
    null;

  const labDatasetId: DatasetId = activeLesson.walkthroughDatasetId ?? 'ecommerce';
  const labPreviewSql =
    activeLesson.stepByStepWalkthrough?.[0]?.sqlSoFar ??
    activeLesson.examples?.[0]?.sql ??
    '';

  const handleRunWalkthroughStep = async (sql: string) => {
    const dsId = activeLesson.walkthroughDatasetId ?? 'ecommerce';
    setRunningWalkthrough(true);
    try {
      const res = await executeSql(dsId, sql, lessonDialect, locale);
      setWalkthroughResult(res);
    } finally {
      setRunningWalkthrough(false);
    }
  };

  const lessonProgressPct = Math.round(
    (completedLessonIds.length / Math.max(1, LESSONS.length)) * 100
  );

  return (
    <div className="flex flex-1 min-h-[calc(100vh-7rem)] bg-slate-50 dark:bg-slate-950">
      {/* Left Lesson Rail */}
      <aside className="hidden lg:flex lg:sticky lg:top-[6.85rem] lg:h-[calc(100dvh-6.85rem)] w-84 flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              {isTr ? 'Sıfırdan Uzmanlığa SQL Rehberi' : 'Zero to Expert SQL Guide'}
            </span>
            <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
              {completedLessonIds.length}/{LESSONS.length}
            </span>
          </div>

          <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-sky-600 dark:bg-sky-400 transition-all duration-300"
              style={{ width: `${lessonProgressPct}%` }}
            />
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            {isTr
              ? 'Neden-sonuç sorgu mekanikleri, tuzaklar, sözdizimi referansı, testler ve canlı SQL laboratuvarları.'
              : 'Cause-and-effect query mechanics, pitfalls, syntax reference, quizzes, and live SQL labs.'}
          </p>

          {/* Search + Tier Filter Controls */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={lessonSearch}
              onChange={(e) => setLessonSearch(e.target.value)}
              placeholder={isTr ? 'İfade veya ders ara (örn. HAVING, CTE)...' : 'Search clause or lesson (e.g. HAVING, CTE)...'}
              className="w-full pl-8 pr-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
            />
          </div>

          <div className="grid grid-cols-6 gap-1 pt-0.5">
            <button
              type="button"
              onClick={() => setUnitFilter('all')}
              className={`col-span-2 px-2 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap text-center ${
                unitFilter === 'all'
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {ui.common.all} ({CURRICULUM_UNITS.length})
            </button>
            {CURRICULUM_UNITS.map((unit) => {
              const isSelected = unitFilter === unit.id;
              const isUnitDone =
                unit.lessonIds.length > 0 &&
                unit.lessonIds.every((id) => completedLessonIds.includes(id));
              const unitCode = `${isTr ? 'Ü' : 'U'}${String(unit.number).padStart(2, '0')}`;
              return (
                <button
                  key={unit.id}
                  type="button"
                  onClick={() => setUnitFilter(unit.id)}
                  title={`${isTr ? 'Ünite' : 'Unit'} ${String(unit.number).padStart(2, '0')}: ${
                    isTr ? unit.titleTr : unit.title
                  }`}
                  className={`px-1 py-1 text-[11px] font-mono tabular-nums font-medium rounded-md transition-colors whitespace-nowrap text-center ${
                    isSelected
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                      : isUnitDone
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {unitCode}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-200 dark:divide-slate-800">
          {CURRICULUM_UNITS.map((unit) => {
            const unitLessons = filteredLessons.filter(
              (l) => l.unitId === unit.id || unit.lessonIds.includes(l.id)
            );
            if (unitLessons.length === 0) return null;

            const allUnitLessons = localizedLessons.filter(
              (l) => l.unitId === unit.id || unit.lessonIds.includes(l.id)
            );
            const doneCount = allUnitLessons.filter((l) =>
              completedLessonIds.includes(l.id)
            ).length;
            const isSearchingOrFiltering =
              Boolean(lessonSearch.trim()) || unitFilter !== 'all';
            const isExpanded =
              isSearchingOrFiltering || Boolean(expandedUnits[unit.id]);

            return (
              <div key={unit.id} className="bg-white dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedUnits((prev) => ({
                      ...prev,
                      [unit.id]: !isExpanded,
                    }))
                  }
                  className="w-full text-left px-4 py-2.5 bg-slate-50/90 dark:bg-slate-950/60 hover:bg-slate-100/80 dark:hover:bg-slate-800/60 transition-colors flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-mono uppercase tracking-wide text-sky-700 dark:text-sky-400">
                      {isTr
                        ? `Ünite ${String(unit.number).padStart(2, '0')}`
                        : `Unit ${String(unit.number).padStart(2, '0')}`}
                    </div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {isTr ? unit.titleTr : unit.title}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {doneCount}/{allUnitLessons.length}
                    </span>
                    {isExpanded ? (
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    {unitLessons.map((lesson) => {
                      const isCurrent = lesson.id === activeLesson.id;
                      const done = completedLessonIds.includes(lesson.id);
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => onSelectLesson(lesson.id)}
                          className={`w-full text-left px-4 py-2.5 transition-colors flex items-start gap-2.5 ${
                            isCurrent
                              ? 'bg-sky-50/90 dark:bg-sky-950/40'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                          }`}
                        >
                          <div className="mt-0.5 shrink-0">
                            {done ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <span className="w-4 h-4 rounded-full border border-slate-300 dark:border-slate-700 inline-flex items-center justify-center text-[10px] font-mono tabular-nums text-slate-500">
                                {lesson.number}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-medium text-slate-900 dark:text-slate-100 leading-snug">
                              {lesson.title}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                              {lesson.constructTag ? (
                                <span className="font-mono text-sky-700 dark:text-sky-400">
                                  {lesson.constructTag}
                                </span>
                              ) : (
                                <span>
                                  {ui.lessons.tierLabel} {lesson.tier}
                                </span>
                              )}{' '}
                              · {lesson.durationMinutes} {isTr ? 'dk' : 'min'}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </aside>

      {/* Main Lesson Content */}
      <div className="flex-1 min-w-0">
        <div className="max-w-4xl mx-auto px-4 sm:px-8 py-8 space-y-9">
          {/* Mobile Lesson Selector */}
          <div className="lg:hidden">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              {isTr
                ? `Ders Seç (${completedLessonIds.length}/${LESSONS.length} tamamlandı)`
                : `Select Lesson (${completedLessonIds.length}/${LESSONS.length} completed)`}
            </label>
            <select
              value={activeLesson.id}
              onChange={(e) => onSelectLesson(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-900 dark:text-slate-100"
            >
              {localizedLessons.map((l) => (
                <option key={l.id} value={l.id}>
                  {completedLessonIds.includes(l.id) ? '✓ ' : ''}
                  {ui.lessons.lessonProgress} {String(l.number).padStart(2, '0')}: {l.title}
                </option>
              ))}
            </select>
          </div>

          {/* Lesson Header */}
          <header className="space-y-3 border-b border-slate-200 dark:border-slate-800 pb-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono font-semibold text-sky-700 dark:text-sky-400">
                  {isTr
                    ? `Ünite ${String(activeUnit.number).padStart(2, '0')}: ${activeUnit.titleTr}`
                    : `Unit ${String(activeUnit.number).padStart(2, '0')}: ${activeUnit.title}`}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {isTr
                    ? `Ders ${String(activeLesson.number).padStart(2, '0')} / ${LESSONS.length}`
                    : `Lesson ${String(activeLesson.number).padStart(2, '0')} of ${LESSONS.length}`}
                </span>
                {activeLesson.constructTag && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-slate-700 dark:text-slate-300">
                      {activeLesson.constructTag}
                    </span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span>
                  {ui.lessons.tierLabel} {activeLesson.tier}: {activeLesson.tierLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                  <Clock className="w-3.5 h-3.5" />
                  {activeLesson.durationMinutes} {isTr ? 'dk çalışma' : 'min study'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={isCompleted || completing}
                  onClick={handleMarkComplete}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                    isCompleted
                      ? 'border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 cursor-default'
                      : 'bg-sky-600 hover:bg-sky-700 text-white'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {isCompleted
                    ? ui.lessons.completedBadge
                    : completing
                    ? isTr
                      ? 'Kaydediliyor...'
                      : 'Saving...'
                    : isTr
                    ? 'Dersi Tamamlandı İşaretle (+30 XP)'
                    : 'Mark Lesson Complete (+30 XP)'}
                </button>

                {primaryNextChallenge ? (
                  <button
                    type="button"
                    onClick={() => onOpenChallenge(primaryNextChallenge.id)}
                    className="px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-sky-500 dark:hover:border-sky-500 text-slate-800 dark:text-slate-100 text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Code2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                    {ui.lessons.goToChallenges}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onOpenInVisualizer(labDatasetId, labPreviewSql)}
                    className="px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-sky-500 dark:hover:border-sky-500 text-slate-800 dark:text-slate-100 text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Terminal className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                    {ui.common.openInSandbox}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
              {activeLesson.title}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
              {activeLesson.summary}
            </p>

            {rewardBanner && (
              <div className="rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50/80 dark:bg-emerald-950/30 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs font-medium text-emerald-800 dark:text-emerald-300">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                    <Sparkles className="w-3.5 h-3.5" />+{rewardBanner.xp}{' '}
                    {isTr ? 'XP Kazanıldı' : 'XP Earned'}
                  </span>
                  {rewardBanner.badges.map((bId) => {
                    const rawBadge = BADGES.find((b) => b.id === bId);
                    const badge = rawBadge ? getLocalizedBadge(rawBadge, locale) : null;
                    return (
                      <span key={bId}>
                        · {isTr ? 'Rozet Açıldı:' : 'Badge Unlocked:'} {badge?.name ?? bId}
                      </span>
                    );
                  })}
                </div>
                {primaryNextChallenge ? (
                  <button
                    type="button"
                    onClick={() => onOpenChallenge(primaryNextChallenge.id)}
                    className="px-3 py-1 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    {isTr
                      ? `Görev #${primaryNextChallenge.number} Pratiği`
                      : `Practice Challenge #${primaryNextChallenge.number}`}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : nextLesson ? (
                  <button
                    type="button"
                    onClick={() => onSelectLesson(nextLesson.id)}
                    className="px-3 py-1 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    {ui.lessons.nextLesson}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onOpenInVisualizer(labDatasetId, labPreviewSql)}
                    className="px-3 py-1 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    {ui.common.openInSandbox}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </header>

          {/* 0. Instructor Briefing & Mental Model */}
          {activeLesson.instructorBrief && (
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-sky-50 dark:bg-sky-950/50 border border-sky-200/80 dark:border-sky-900 text-sky-700 dark:text-sky-400 shrink-0">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div className="space-y-1.5">
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                    {isTr
                      ? 'Eğitmen Brifingi: Bu Konuda Nasıl Düşünmeli?'
                      : 'Instructor Briefing: How to Think About This Topic'}
                  </h2>
                  <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {activeLesson.instructorBrief.openingPitch}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                    <Compass className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                    {ui.lessons.mentalModel}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {activeLesson.instructorBrief.mentalModel}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {isTr ? 'Eğitmen Kontrol Listesi' : 'Instructor Checklist'}
                  </div>
                  <ul className="space-y-1.5">
                    {activeLesson.instructorBrief.checklist.map((item, idx) => (
                      <li
                        key={idx}
                        className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-2 leading-relaxed"
                      >
                        <span className="font-mono tabular-nums text-[11px] text-sky-600 dark:text-sky-400 shrink-0 mt-0.5">
                          0{idx + 1}
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          )}

          {/* 0B. Guided Step-by-Step Query Construction Walkthrough */}
          {activeLesson.stepByStepWalkthrough && activeLesson.stepByStepWalkthrough.length > 0 && (() => {
            const steps = activeLesson.stepByStepWalkthrough!;
            const currentStep = steps[walkthroughStepIdx] ?? steps[0];
            const walkthroughDataset = getLocalizedDataset(
              DATASETS[activeLesson.walkthroughDatasetId ?? 'ecommerce'],
              locale
            );

            return (
              <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                      {isTr ? 'Adım Adım Eğitmen Sorgu İnşası' : 'Step-by-Step Instructor Query Build'}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {isTr
                        ? `Eğitmenin ${walkthroughDataset.name} üzerinde sorguyu ifade ifade nasıl kurduğunu izleyin — ara çıktıyı görmek için herhangi bir adımı çalıştırın.`
                        : `Watch how an instructor assembles the query clause-by-clause on ${walkthroughDataset.name} — run any step to inspect the intermediate result.`}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {steps.map((s, idx) => (
                      <button
                        key={s.stepNumber}
                        type="button"
                        onClick={() => {
                          setWalkthroughStepIdx(idx);
                          setWalkthroughResult(null);
                        }}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium font-mono tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                          idx === walkthroughStepIdx
                            ? 'bg-sky-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {ui.lessons.stepLabel} {s.stepNumber}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-5 space-y-4">
                  <div className="space-y-1.5">
                    <div className="text-xs font-mono text-sky-700 dark:text-sky-400">
                      {isTr
                        ? `Adım ${currentStep.stepNumber} / ${steps.length}`
                        : `Step ${currentStep.stepNumber} of ${steps.length}`}
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {currentStep.title}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                      {currentStep.instructorVoice}
                    </p>
                  </div>

                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 overflow-x-auto">
                    <SqlHighlightedBlock code={currentStep.sqlSoFar} className="text-xs" />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      <strong className="text-slate-700 dark:text-slate-300">
                        {isTr ? 'Neden bu adım:' : 'Why this step:'}
                      </strong>{' '}
                      {currentStep.whyThisOrder}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenInVisualizer(
                            walkthroughDataset.id,
                            currentStep.sqlSoFar
                          )
                        }
                        className="px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <GitBranch className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                        {ui.lessons.executionTab}
                      </button>
                      <button
                        type="button"
                        disabled={runningWalkthrough}
                        onClick={() => handleRunWalkthroughStep(currentStep.sqlSoFar)}
                        className="px-3.5 py-1.5 rounded-md bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <Play className="w-3.5 h-3.5" />
                        {runningWalkthrough ? ui.common.running : ui.lessons.runStep}
                      </button>
                      {walkthroughStepIdx < steps.length - 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            setWalkthroughStepIdx((i) => i + 1);
                            setWalkthroughResult(null);
                          }}
                          className="px-3 py-1.5 rounded-md bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-medium inline-flex items-center gap-1 transition-colors whitespace-nowrap"
                        >
                          {ui.execution.nextStep}
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {walkthroughResult && (
                    <div className="pt-2 space-y-2 border-t border-slate-100 dark:border-slate-800">
                      {walkthroughResult.error ? (
                        <div className="rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/30 p-3 flex items-start gap-2 text-xs text-red-700 dark:text-red-300">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          <span className="font-mono">{walkthroughResult.error}</span>
                        </div>
                      ) : (
                        <>
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                            <span className="inline-flex items-center gap-1.5">
                              <Terminal className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                              {isTr
                                ? `Adım ${currentStep.stepNumber} çıktısı · ${walkthroughResult.rowCount} satır`
                                : `Step ${currentStep.stepNumber} output · ${walkthroughResult.rowCount} row${walkthroughResult.rowCount === 1 ? '' : 's'}`}
                            </span>
                            <span>{walkthroughResult.executionMs} ms</span>
                          </div>
                          <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                            <table className="w-full text-left text-xs font-mono tabular-nums">
                              <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300">
                                <tr>
                                  {walkthroughResult.columns.map((col, cIdx) => (
                                    <th
                                      key={`${col}_${cIdx}`}
                                      className="px-3 py-2 font-medium whitespace-nowrap border-b border-slate-200 dark:border-slate-800"
                                    >
                                      {col}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                                {walkthroughResult.rows.slice(0, 8).map((row, rIdx) => (
                                  <tr key={rIdx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                                    {row.map((cell, cellIdx) => (
                                      <td
                                        key={cellIdx}
                                        className="px-3 py-1.5 whitespace-nowrap text-slate-800 dark:text-slate-200"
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
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </section>
            );
          })()}

          {/* 1. What Makes What Cause-and-Effect Flow */}
          <section className="space-y-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                {isTr
                  ? 'Neden-Sonuç Akışı: Neyin Ne Ürettiği'
                  : 'What Makes What: Cause & Effect Pipeline'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isTr
                  ? 'Her SQL mekanizmasının girdi satır akışını bir sonraki ara duruma nasıl dönüştürdüğünü izleyin.'
                  : 'Trace how each SQL mechanism transforms an input row stream into the next intermediate state.'}
              </p>
            </div>

            <div className="space-y-3">
              {activeLesson.whatMakesWhat.map((step, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 grid grid-cols-1 md:grid-cols-11 gap-3 items-center"
                >
                  <div className="md:col-span-3 space-y-0.5">
                    <div className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                      {isTr ? 'Girdi Durumu' : 'Input State'}
                    </div>
                    <div className="text-xs font-mono text-slate-800 dark:text-slate-200 leading-snug">
                      {step.input}
                    </div>
                  </div>

                  <div className="hidden md:flex md:col-span-1 justify-center text-slate-300 dark:text-slate-700">
                    <ArrowRight className="w-4 h-4" />
                  </div>

                  <div className="md:col-span-3 rounded-lg bg-sky-50/70 dark:bg-sky-950/40 border border-sky-200/80 dark:border-sky-900 px-3 py-2 space-y-0.5">
                    <div className="text-[11px] font-medium text-sky-700 dark:text-sky-400">
                      {isTr ? 'SQL Mekanizması' : 'SQL Mechanism'}
                    </div>
                    <div className="text-xs text-slate-800 dark:text-slate-200 leading-snug">
                      {step.mechanism}
                    </div>
                  </div>

                  <div className="hidden md:flex md:col-span-1 justify-center text-slate-300 dark:text-slate-700">
                    <ArrowRight className="w-4 h-4" />
                  </div>

                  <div className="md:col-span-3 space-y-0.5">
                    <div className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                      {isTr ? 'Oluşan Çıktı' : 'Resulting Output'}
                    </div>
                    <div className="text-xs font-medium text-slate-900 dark:text-slate-100 leading-snug">
                      {step.output}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 2. Deep Dive Explanations & Bad vs. Good Comparisons */}
          {activeLesson.deepDiveSections && activeLesson.deepDiveSections.length > 0 && (
            <section className="space-y-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  {isTr
                    ? 'Derinlemesine Mekanikler ve Kalıp Karşılaştırmaları'
                    : 'Deep Dive Mechanics & Pattern Comparisons'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {isTr
                    ? 'İnce SQL yapılarının perde arkasında neden farklı davrandığını kavrayın.'
                    : 'Understand why subtle SQL constructs behave differently under the hood.'}
                </p>
              </div>

              <div className="space-y-4">
                {activeLesson.deepDiveSections.map((sec, idx) => (
                  <article
                    key={idx}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
                  >
                    <div className="space-y-1.5">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                        {sec.heading}
                      </h3>
                      <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                        {sec.explanation}
                      </p>
                    </div>

                    {(sec.badSql || sec.goodSql) && (
                      <div
                        className={`grid grid-cols-1 ${
                          sec.badSql && sec.goodSql ? 'md:grid-cols-2' : ''
                        } gap-3`}
                      >
                        {sec.badSql && (
                          <div className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/40 dark:bg-red-950/20 p-3 space-y-2">
                            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-red-700 dark:text-red-400">
                              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                              {isTr ? 'Yaygın Tuzak' : 'Common Pitfall'}
                            </div>
                            <SqlHighlightedBlock code={sec.badSql} className="text-[11px]" />
                          </div>
                        )}
                        {sec.goodSql && (
                          <div className="rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 p-3 space-y-2">
                            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                              {isTr ? 'Üretim Kalıbı' : 'Production Pattern'}
                            </div>
                            <SqlHighlightedBlock code={sec.goodSql} className="text-[11px]" />
                          </div>
                        )}
                      </div>
                    )}

                    {sec.comparisonNote && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-2.5">
                        {sec.comparisonNote}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* 3. Syntax & Dialect Reference Table */}
          {activeLesson.syntaxReference && activeLesson.syntaxReference.length > 0 && (
            <section className="space-y-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  {isTr ? 'İfade ve Lehçe Hızlı Referansı' : 'Clause & Dialect Cheat Sheet'}
                </h2>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold whitespace-nowrap">
                        {isTr ? 'Sözdizimi' : 'Syntax'}
                      </th>
                      <th className="px-4 py-2.5 font-semibold">{isTr ? 'Amaç' : 'Purpose'}</th>
                      <th className="px-4 py-2.5 font-semibold">
                        {isTr ? 'Motor / Lehçe Notu' : 'Engine / Dialect Note'}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {activeLesson.syntaxReference.map((row, idx) => (
                      <tr key={idx}>
                        <td className="px-4 py-2.5 font-mono text-[11px] text-sky-700 dark:text-sky-300 whitespace-nowrap align-top">
                          {row.syntax}
                        </td>
                        <td className="px-4 py-2.5 text-slate-700 dark:text-slate-300 align-top">
                          {row.purpose}
                        </td>
                        <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400 align-top">
                          {row.dialectNote ?? (isTr ? 'Standart ANSI SQL' : 'Standard ANSI SQL')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* 4. Common Mistakes & Fixes */}
          {activeLesson.commonMistakes && activeLesson.commonMistakes.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                {ui.lessons.commonMistakesTitle}
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {activeLesson.commonMistakes.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2"
                  >
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">
                      {item.mistake}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      <strong className="text-slate-800 dark:text-slate-200">
                        {ui.lessons.whyHappensLabel}:
                      </strong>{' '}
                      {item.whyItFails}
                    </p>
                    <p className="text-xs text-emerald-700 dark:text-emerald-400 leading-relaxed">
                      <strong>{ui.lessons.fixLabel}:</strong> {item.fix}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 5. Core Rules to Remember */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              {isTr ? 'Akılda Tutulacak Temel Kurallar' : 'Core Rules to Remember'}
            </h2>
            <ul className="space-y-2">
              {activeLesson.keyTakeaways.map((point, idx) => (
                <li
                  key={idx}
                  className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 flex items-start gap-2.5 leading-relaxed"
                >
                  <span className="font-mono text-[11px] text-sky-600 dark:text-sky-400 mt-0.5 shrink-0 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </section>

          {activeLesson.showTypesPanel && (
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <SqlTypesPanel
                activeDialect={lessonDialect}
                onChangeDialect={setLessonDialect}
              />
            </section>
          )}

          {/* 6. Interactive Live Examples */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  {ui.lessons.examplesTitle}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {isTr
                    ? 'Herhangi bir örneği canlı düzenleyin veya çalıştırın, SQL lehçesi değiştirin ya da ifade ifade yürütme planını inceleyin.'
                    : 'Edit or execute any example live, switch SQL dialects, or inspect its clause-by-clause execution plan.'}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="lesson-sql-dialect"
                  className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap"
                >
                  {ui.workbench.dialectLabel}:
                </label>
                <select
                  id="lesson-sql-dialect"
                  value={lessonDialect}
                  onChange={(e) => setLessonDialect(e.target.value as SqlDialectId)}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200"
                >
                  {(Object.keys(SQL_DIALECTS) as SqlDialectId[]).map((dId) => (
                    <option key={dId} value={dId}>
                      {SQL_DIALECTS[dId].name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-5">
              {activeLesson.examples.map((ex, idx) => {
                const sqlValue = exampleSqlMap[idx] ?? ex.sql;
                const result = exampleResults[idx];
                const dataset = getLocalizedDataset(DATASETS[ex.datasetId], locale);
                const isModified = sqlValue !== ex.sql;

                return (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
                  >
                    <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="text-sm font-semibold text-slate-900 dark:text-white">
                          {ex.title}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {ui.common.dataset}: {dataset.name} · {ex.explanation}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {isModified && (
                          <button
                            type="button"
                            onClick={() =>
                              setExampleSqlMap((prev) => ({ ...prev, [idx]: ex.sql }))
                            }
                            className="px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1 whitespace-nowrap"
                          >
                            <RotateCcw className="w-3 h-3" />
                            {isTr ? 'Sıfırla' : 'Reset'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setExampleSqlMap((prev) => ({
                              ...prev,
                              [idx]: formatSql(sqlValue),
                            }))
                          }
                          className="px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1 transition-colors whitespace-nowrap"
                        >
                          <Wand2 className="w-3 h-3 text-sky-600 dark:text-sky-400" />
                          {ui.workbench.formatBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenInVisualizer(ex.datasetId, sqlValue)}
                          className="px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                        >
                          <GitBranch className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                          {ui.workbench.outputVisualizerTab}
                        </button>
                        <button
                          type="button"
                          disabled={runningIdx === idx}
                          onClick={() => handleRunExample(idx, ex.datasetId)}
                          className="px-3.5 py-1.5 rounded-md bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                        >
                          <Play className="w-3.5 h-3.5" />
                          {runningIdx === idx
                            ? ui.common.running
                            : isTr
                            ? 'Canlı Örneği Çalıştır'
                            : 'Run Live Example'}
                        </button>
                      </div>
                    </div>

                    <SqlCodeEditor
                      value={sqlValue}
                      onChange={(nextSql) =>
                        setExampleSqlMap((prev) => ({
                          ...prev,
                          [idx]: nextSql,
                        }))
                      }
                      ariaLabel={`${ex.title} SQL`}
                      minLines={4}
                      containerClassName="min-h-[120px] max-h-[240px]"
                      diagnostics={lintSqlSync(sqlValue, lessonDialect, locale)}
                      dataset={DATASETS[ex.datasetId]}
                      onOpenLesson={onSelectLesson}
                    />

                    {result && (
                      <div className="p-4 space-y-2 bg-white dark:bg-slate-900">
                        {result.error ? (
                          <div className="rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/30 p-3 flex items-start gap-2 text-xs text-red-700 dark:text-red-300">
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                            <span className="font-mono">{result.error}</span>
                          </div>
                        ) : (
                          <>
                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                              <span className="inline-flex items-center gap-1.5">
                                <Terminal className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                {isTr
                                  ? `${result.rowCount} satır döndü`
                                  : `${result.rowCount} row${result.rowCount === 1 ? '' : 's'} returned`}
                              </span>
                              <span>
                                {result.dialectUsed ?? SQL_DIALECTS[lessonDialect].name} · {result.executionMs} ms
                              </span>
                            </div>
                            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
                              <table className="w-full text-left text-xs font-mono tabular-nums">
                                <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300">
                                  <tr>
                                    {result.columns.map((col, cIdx) => (
                                      <th
                                        key={`${col}_${cIdx}`}
                                        className="px-3 py-2 font-medium whitespace-nowrap border-b border-slate-200 dark:border-slate-800"
                                      >
                                        {col}
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                                  {result.rows.slice(0, 12).map((row, rIdx) => (
                                    <tr key={rIdx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                                      {row.map((cell, cellIdx) => (
                                        <td
                                          key={cellIdx}
                                          className="px-3 py-1.5 whitespace-nowrap text-slate-800 dark:text-slate-200"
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
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* 7. Quick Comprehension Check */}
          {activeLesson.knowledgeCheck && activeLesson.knowledgeCheck.length > 0 && (
            <section className="space-y-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  {ui.lessons.knowledgeCheckTitle}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {isTr
                    ? 'Kodlama görevlerine geçmeden önce bilginizi test edin.'
                    : 'Test your understanding before jumping into coding challenges.'}
                </p>
              </div>

              <div className="space-y-3">
                {activeLesson.knowledgeCheck.map((q, qIdx) => {
                  const chosen = quizAnswers[qIdx];
                  const hasAnswered = chosen !== undefined;
                  const isCorrect = chosen === q.correctIndex;

                  return (
                    <div
                      key={qIdx}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
                    >
                      <div className="text-xs sm:text-[13px] font-medium text-slate-900 dark:text-white">
                        {qIdx + 1}. {q.question}
                      </div>

                      <div className="space-y-1.5">
                        {q.options.map((opt, oIdx) => {
                          const selected = chosen === oIdx;
                          const rightOpt = oIdx === q.correctIndex;
                          let btnClasses =
                            'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/40 text-slate-700 dark:text-slate-300 hover:border-sky-400 dark:hover:border-sky-600';

                          if (hasAnswered) {
                            if (rightOpt) {
                              btnClasses =
                                'border-emerald-400 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 font-medium';
                            } else if (selected && !rightOpt) {
                              btnClasses =
                                'border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300';
                            }
                          }

                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() =>
                                setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                              }
                              className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors flex items-center justify-between gap-2 ${btnClasses}`}
                            >
                              <span>{opt}</span>
                              {hasAnswered && rightOpt && (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                              )}
                              {hasAnswered && selected && !rightOpt && (
                                <AlertCircle className="w-3.5 h-3.5 text-red-600 dark:text-red-400 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {hasAnswered && (
                        <div
                          className={`text-xs leading-relaxed pt-1 ${
                            isCorrect
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          <strong>
                            {isCorrect
                              ? isTr
                                ? 'Doğru:'
                                : 'Correct:'
                              : isTr
                              ? 'Açıklama:'
                              : 'Explanation:'}
                          </strong>{' '}
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* 8. Practice Related Challenges & Engineering Tickets */}
          {(relatedChallenges.length > 0 || relatedTickets.length > 0) ? (
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                    {isTr
                      ? 'Pratiğe Hazır mısınız? Mühendislik Ticketları ve Görevler'
                      : 'Ready to Practice? Engineering Tickets & Challenges'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {isTr
                      ? 'Bu ifadeyi gerçek veri setleri üzerinde uygulayın. İpucu veya ekstra eğitmen açıklaması açtığınızda görev puanından kesinti uygulanır.'
                      : 'Apply this construct on live datasets. Opening optional hints or deep tutor explanations deducts points from the task reward.'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {primaryNextTicket && onOpenTicket && (
                    <button
                      type="button"
                      onClick={() => onOpenTicket(primaryNextTicket.id)}
                      className="px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Ticket className="w-3.5 h-3.5" />
                      {isTr
                        ? `Ticket Aç: ${primaryNextTicket.code}`
                        : `Claim Ticket: ${primaryNextTicket.code}`}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {primaryNextChallenge && (
                    <button
                      type="button"
                      onClick={() => onOpenChallenge(primaryNextChallenge.id)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                        primaryNextTicket && onOpenTicket
                          ? 'border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-sky-500'
                          : 'bg-sky-600 hover:bg-sky-700 text-white'
                      }`}
                    >
                      <Code2 className="w-3.5 h-3.5" />
                      {isTr
                        ? `Görev #${primaryNextChallenge.number} Başlat`
                        : `Start Challenge #${primaryNextChallenge.number}`}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {relatedTickets.length > 0 && onOpenTicket && (
                <div className="space-y-2.5">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Ticket className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                    {isTr
                      ? `Bu Dersle Eşleşen Mühendislik Ticketları (${relatedTickets.length})`
                      : `Paired Engineering Tickets for This Clause (${relatedTickets.length})`}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {relatedTickets.map((t) => {
                      const resolved = solvedTicketIds.includes(t.id);
                      const ds = getLocalizedDataset(DATASETS[t.datasetId], locale);
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => onOpenTicket(t.id)}
                          className="text-left rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 hover:border-sky-400 dark:hover:border-sky-600 p-3.5 transition-colors flex items-start justify-between gap-3"
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                              <span className="font-mono font-semibold text-sky-700 dark:text-sky-400">
                                {t.code}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono">{t.priority}</span>
                              <span aria-hidden="true">·</span>
                              <span className="truncate">{ds.name}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400">
                                +{t.xp} XP
                              </span>
                            </div>
                            <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white truncate">
                              {t.title}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {t.requesterTeam}
                            </div>
                          </div>
                          <div className="shrink-0 mt-1">
                            {resolved ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <ArrowRight className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {relatedChallenges.length > 0 && (
                <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Code2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                    {isTr
                      ? `İlgili SQL Mücadele Görevleri (${relatedChallenges.length})`
                      : `Related SQL Challenges (${relatedChallenges.length})`}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {relatedChallenges.map((c) => {
                      const solved = solvedChallengeIds.includes(c.id);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => onOpenChallenge(c.id)}
                          className="text-left rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 hover:border-sky-400 dark:hover:border-sky-600 p-4 transition-colors flex items-start justify-between gap-3"
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                              <span className="font-mono tabular-nums">#{c.number}</span>
                              <span aria-hidden="true">·</span>
                              <span>{c.topic}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400">
                                +{c.xp} XP
                              </span>
                            </div>
                            <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                              {c.title}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                              {solved
                                ? isTr
                                  ? 'Tamamlandı — incelemek veya tekrar çözmek için tıklayın'
                                  : 'Completed — click to review or retry'
                                : isTr
                                ? 'Görev Çalışma Alanında Aç'
                                : 'Open in Challenges Workbench'}
                            </div>
                          </div>
                          <div className="shrink-0 mt-1">
                            {solved ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <ArrowRight className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          ) : (
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1 max-w-2xl">
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  {isTr
                    ? 'Etkileşimli Laboratuvar Modülü Tamamlandı'
                    : 'Hands-On Sandbox Lab Module'}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {isTr
                    ? 'Bu ders doğrudan canlı adım adım sorgu inşası ve yukarıdaki bilgi kontrolü ile tamamlanır. Sorguları D3 Yürütme Planı görünümünde denemek için Serbest Çalışma Alanını açabilirsiniz.'
                    : 'This module focuses on live step-by-step SQL experimentation and the knowledge check above. Open the lab query directly in the Freeform Sandbox to inspect its D3 execution plan.'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onOpenInVisualizer(labDatasetId, labPreviewSql)}
                className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <Terminal className="w-3.5 h-3.5" />
                {ui.common.openInSandbox}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </section>
          )}

          {/* Previous / Challenges / Next Lesson Navigation */}
          <nav
            aria-label={isTr ? 'Ders gezinmesi' : 'Lesson navigation'}
            className="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3"
          >
            {prevLesson ? (
              <button
                type="button"
                onClick={() => onSelectLesson(prevLesson.id)}
                className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-sky-400 dark:hover:border-sky-600 text-xs font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-2 transition-colors min-w-0"
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate max-w-[220px]">
                  {ui.lessons.lessonProgress} {String(prevLesson.number).padStart(2, '0')}: {prevLesson.title}
                </span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex flex-wrap items-center gap-2 ml-auto">
              {primaryNextChallenge ? (
                <button
                  type="button"
                  onClick={() => onOpenChallenge(primaryNextChallenge.id)}
                  className="px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-xs font-medium text-white inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  {ui.lessons.goToChallenges}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenInVisualizer(labDatasetId, labPreviewSql)}
                  className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-sky-500 text-xs font-medium text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                >
                  <Terminal className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  {ui.common.openInSandbox}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}

              {nextLesson && (
                <button
                  type="button"
                  onClick={() => onSelectLesson(nextLesson.id)}
                  className="px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-xs font-medium text-white dark:text-slate-900 inline-flex items-center gap-2 transition-colors min-w-0"
                >
                  <span className="truncate max-w-[220px]">
                    {ui.common.next}: {String(nextLesson.number).padStart(2, '0')}. {nextLesson.title}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              )}
            </div>
          </nav>
        </div>
      </div>
    </div>
  );
}
