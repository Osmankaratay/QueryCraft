import { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Circle,
  Code2,
  FileCode2,
  Play,
  RotateCcw,
  Terminal,
  Ticket,
  Timer,
} from 'lucide-react';
import { CHALLENGES } from '../data/curriculum';
import { SQL_CHEAT_SHEET_ITEMS } from '../data/cheatSheet';
import { LESSONS } from '../data/lessons';
import {
  computeStudyPlanProgress,
  type StudyPlanModule,
} from '../data/studyPlan';
import { DATASETS } from '../data/datasets';
import { SQL_TICKETS, TICKETS_BY_ID, getLocalizedTicket } from '../data/tickets';
import { CURRICULUM_UNITS } from '../data/units';
import { useLocale } from '../i18n/LocaleContext';
import { getLocalizedChallenge } from '../i18n/challengesTr';
import { getLocalizedDataset } from '../i18n/catalogTr';
import { getLocalizedLesson } from '../i18n/lessonsTr';
import { getTaskAidState } from '../lib/xpScoring';
import type { DatasetId } from '../types';

interface StudyPlanViewProps {
  completedLessonIds: string[];
  solvedChallengeIds: string[];
  solvedTicketIds?: string[];
  onOpenLesson: (lessonId: string) => void;
  onOpenChallenge: (challengeId: string) => void;
  onOpenTicket?: (ticketId: string) => void;
  onOpenTicketQueue?: (unitId?: string) => void;
  onOpenSandbox: (datasetId: DatasetId, initialSql?: string) => void;
  onOpenCheatSheet: (initialSearch?: string) => void;
  onOpenMockInterview?: () => void;
}

export default function StudyPlanView({
  completedLessonIds,
  solvedChallengeIds,
  solvedTicketIds = [],
  onOpenLesson,
  onOpenChallenge,
  onOpenTicket,
  onOpenTicketQueue,
  onOpenSandbox,
  onOpenCheatSheet,
  onOpenMockInterview,
}: StudyPlanViewProps) {
  const { locale, isTr, ui } = useLocale();
  const sp = ui.studyPlan;

  const progress = useMemo(
    () => computeStudyPlanProgress(completedLessonIds, solvedChallengeIds),
    [completedLessonIds, solvedChallengeIds]
  );

  const lessonsById = useMemo(() => {
    const map = new Map<string, ReturnType<typeof getLocalizedLesson>>();
    for (const raw of LESSONS) {
      map.set(raw.id, getLocalizedLesson(raw, locale));
    }
    return map;
  }, [locale]);

  const challengesById = useMemo(() => {
    const map = new Map<string, ReturnType<typeof getLocalizedChallenge>>();
    for (const raw of CHALLENGES) {
      map.set(raw.id, getLocalizedChallenge(raw, locale));
    }
    return map;
  }, [locale]);

  const cheatSheetById = useMemo(() => {
    const map = new Map(SQL_CHEAT_SHEET_ITEMS.map((item) => [item.id, item]));
    return map;
  }, []);

  const nextLesson = lessonsById.get(progress.nextUp.lessonId) ?? lessonsById.get(LESSONS[0].id)!;
  const nextChallenge =
    progress.nextUp.kind === 'challenge'
      ? challengesById.get(progress.nextUp.challengeId)
      : undefined;

  const dailyChallenge = useMemo(() => {
    const todayKey = new Date().toISOString().slice(0, 10);
    let hash = 0;
    for (let i = 0; i < todayKey.length; i++) {
      hash = (hash * 31 + todayKey.charCodeAt(i)) >>> 0;
    }
    const raw = CHALLENGES[hash % CHALLENGES.length];
    return challengesById.get(raw.id) ?? getLocalizedChallenge(raw, locale);
  }, [challengesById, locale]);

  const isDailySolved = solvedChallengeIds.includes(dailyChallenge.id);

  const reviewChallenges = useMemo(() => {
    const assistedSolved = CHALLENGES.filter((c) => {
      if (!solvedChallengeIds.includes(c.id)) return false;
      const aid = getTaskAidState(c.id);
      return aid.hintsUsed > 0 || aid.unlockedExplanations.length > 0;
    });
    return assistedSolved.slice(0, 3).map((c) => challengesById.get(c.id)!);
  }, [solvedChallengeIds, challengesById]);

  const getDatasetName = (datasetId: DatasetId) =>
    getLocalizedDataset(DATASETS[datasetId], locale).name;

  const renderStatusText = (status: 'completed' | 'in_progress' | 'upcoming') => {
    if (status === 'completed') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          {sp.statusCompleted}
        </span>
      );
    }
    if (status === 'in_progress') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-sky-400">
          <Play className="w-3.5 h-3.5 shrink-0" />
          {sp.statusInProgress}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
        <Circle className="w-3.5 h-3.5 shrink-0" />
        {sp.statusUpcoming}
      </span>
    );
  };

  const handleLaunchLabFromModule = (mod: StudyPlanModule) => {
    const rawLesson = LESSONS.find((l) => l.id === mod.lessonId) ?? LESSONS[0];
    const firstSql =
      rawLesson.stepByStepWalkthrough?.[0]?.sqlSoFar ?? rawLesson.examples?.[0]?.sql;
    onOpenSandbox(mod.recommendedDatasetId, firstSql);
  };

  return (
    <div className="flex-1 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Daily Challenge, Spaced Repetition & Timed Mock Interview Strip */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Daily SQL Challenge */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                <span className="inline-flex items-center gap-1.5 text-sky-700 dark:text-sky-400">
                  <Calendar className="w-3.5 h-3.5" />
                  {isTr ? 'Günün SQL Görevi' : 'Daily SQL Challenge'}
                </span>
                {isDailySolved && (
                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {isTr ? 'Tamamlandı' : 'Done'}
                  </span>
                )}
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">
                #{dailyChallenge.number}. {dailyChallenge.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {dailyChallenge.topic} · {getDatasetName(dailyChallenge.datasetId)} ·{' '}
                <span className="font-mono">+{dailyChallenge.xp} XP</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenChallenge(dailyChallenge.id)}
              className="w-full px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              {isDailySolved
                ? isTr
                  ? 'Tekrar Çöz'
                  : 'Practice Again'
                : isTr
                ? 'Günün Görevini Çöz'
                : 'Solve Today’s Challenge'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Timed Mock Interview */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                <Timer className="w-3.5 h-3.5" />
                {isTr ? 'Süreli Teknik Mülakat' : 'Timed Mock Interview'}
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {isTr ? 'İpucusuz Süreli SQL Sınavı' : 'No-Hints Timed SQL Assessment'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isTr
                  ? '15–30 dk süreli, rastgele görevlerle gerçek mülakat hazırlığı ve puan raporu.'
                  : '15–30 min timed session with randomized challenges and a readiness report.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenMockInterview?.()}
              className="w-full px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-opacity"
            >
              <Play className="w-3.5 h-3.5" />
              {isTr ? 'Deneme Mülakatını Aç' : 'Launch Mock Interview'}
            </button>
          </div>

          {/* Spaced-Repetition Review Queue */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between gap-2.5">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                <RotateCcw className="w-3.5 h-3.5" />
                {isTr ? 'Tekrar Gerektirenler' : 'Review Weak Spots'}
              </div>
              {reviewChallenges.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {isTr
                    ? 'İpucu veya açıklama kullanarak çözdüğünüz görevler ipucusuz tekrar için burada listelenir.'
                    : 'Challenges you previously solved with hints or guides will appear here for hint-free review.'}
                </p>
              ) : (
                <div className="space-y-1.5 pt-0.5">
                  {reviewChallenges.map((rc) => (
                    <button
                      key={rc.id}
                      type="button"
                      onClick={() => onOpenChallenge(rc.id)}
                      className="w-full text-left px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-800 hover:border-sky-400 text-xs flex items-center justify-between gap-2 transition-colors"
                    >
                      <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                        #{rc.number}. {rc.title}
                      </span>
                      <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Header & Direct Progress Summary */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <div className="text-xs font-medium text-sky-700 dark:text-sky-400">
                {sp.eyebrow}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
                {sp.title}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {sp.subtitle}
              </p>
            </div>

            {/* Tabular Progress Summary */}
            <div className="w-full lg:w-72 shrink-0 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 p-4 space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  {sp.overallProgressLabel}
                </span>
                <span className="font-mono tabular-nums text-base font-bold text-slate-900 dark:text-white">
                  {progress.percentComplete}%
                </span>
              </div>

              <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-sky-600 dark:bg-sky-500 transition-all duration-300"
                  style={{ width: `${progress.percentComplete}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400 font-mono tabular-nums pt-0.5">
                <span>
                  {progress.completedMilestones}/{progress.totalMilestones} {sp.milestonesLabel}
                </span>
                <span>
                  {sp.lessonsStat}: {progress.completedLessonsCount}/{LESSONS.length} ·{' '}
                  {sp.challengesStat}: {progress.solvedChallengesCount}/{CHALLENGES.length} ·{' '}
                  {isTr ? 'Ticketlar' : 'Tickets'}: {solvedTicketIds.length}/{SQL_TICKETS.length}
                </span>
              </div>
            </div>
          </div>

          {/* Focal "Next Up" Action Band */}
          <div className="pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-sky-700 dark:text-sky-400">
                  {sp.nextUpKicker}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {sp.modulePrefix} {String(progress.nextUp.module.order).padStart(2, '0')}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {progress.nextUp.kind === 'lesson'
                    ? sp.nextUpLessonType
                    : progress.nextUp.kind === 'challenge'
                    ? sp.nextUpChallengeType
                    : sp.statusCompleted}
                </span>
              </div>

              {progress.nextUp.kind === 'lesson' && (
                <>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {String(nextLesson.number).padStart(2, '0')}. {nextLesson.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
                    {nextLesson.summary}
                  </p>
                </>
              )}

              {progress.nextUp.kind === 'challenge' && nextChallenge && (
                <>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    #{nextChallenge.number}. {nextChallenge.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
                    {nextChallenge.topic} · {getDatasetName(nextChallenge.datasetId)} ·{' '}
                    <span className="font-mono tabular-nums">+{nextChallenge.xp} XP</span>
                  </p>
                </>
              )}

              {progress.nextUp.kind === 'complete' && (
                <>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {sp.nextUpCompleteTitle}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
                    {sp.nextUpCompleteDesc}
                  </p>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {progress.nextUp.kind === 'lesson' && (
                <button
                  type="button"
                  onClick={() => onOpenLesson(progress.nextUp.lessonId)}
                  className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  {sp.startNextLessonBtn}
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              )}

              {progress.nextUp.kind === 'challenge' && nextChallenge && (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenLesson(progress.nextUp.lessonId)}
                    className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-400 dark:hover:border-sky-600 text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    <BookOpen className="w-3.5 h-3.5 shrink-0" />
                    {sp.reviewLessonBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenChallenge(nextChallenge.id)}
                    className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Code2 className="w-4 h-4 shrink-0" />
                    {sp.startNextChallengeBtn}
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                </>
              )}

              {progress.nextUp.kind === 'complete' && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenTicketQueue ? onOpenTicketQueue() : onOpenSandbox('ecommerce')
                  }
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
                >
                  <Ticket className="w-4 h-4 shrink-0" />
                  {sp.reviewCapstoneBtn}
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              )}
            </div>
          </div>
        </section>

        {/* 10-Unit · 36-Module Linear Progression List */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {sp.allModulesHeading}
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              {progress.modules.filter((m) => m.isComplete).length} / {progress.modules.length}{' '}
              {isTr ? 'modül tamamlandı' : 'modules complete'}
            </span>
          </div>

          <div className="space-y-3">
            {progress.modules.map((summary) => {
              const { module: mod } = summary;
              const lesson = lessonsById.get(mod.lessonId);
              if (!lesson) return null;

              const isNextModule = progress.nextUp.module.id === mod.id && progress.nextUp.kind !== 'complete';
              const unit = CURRICULUM_UNITS.find((u) => u.id === mod.unitId);
              const pairedChallenges = mod.challengeIds
                .map((id) => challengesById.get(id))
                .filter((c): c is NonNullable<typeof c> => Boolean(c));
              const pairedTickets = mod.ticketIds
                .map((id) => TICKETS_BY_ID[id])
                .filter((t): t is NonNullable<typeof t> => Boolean(t))
                .map((t) => getLocalizedTicket(t, locale));
              const cheatItems = mod.cheatSheetIds
                .map((id) => cheatSheetById.get(id))
                .filter((item): item is NonNullable<typeof item> => Boolean(item));

              return (
                <article
                  key={mod.id}
                  className={`rounded-xl border bg-white dark:bg-slate-900 p-5 space-y-4 transition-colors ${
                    isNextModule
                      ? 'border-sky-400 dark:border-sky-600'
                      : summary.isComplete
                      ? 'border-emerald-300/80 dark:border-emerald-900'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {/* Module Header Row */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                          {sp.modulePrefix} {String(mod.order).padStart(2, '0')}
                        </span>
                        {unit && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-sky-700 dark:text-sky-400 font-medium">
                              {isTr
                                ? `Ünite ${String(unit.number).padStart(2, '0')}: ${unit.titleTr}`
                                : `Unit ${String(unit.number).padStart(2, '0')}: ${unit.title}`}
                            </span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>
                          {ui.common.tier} {mod.tier}: {lesson.tierLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{getDatasetName(mod.recommendedDatasetId)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {summary.completedMilestones}/{summary.totalMilestones} {sp.milestonesLabel}
                        </span>
                      </div>

                      <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                        {lesson.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {isTr ? mod.focusTr : mod.focusEn}
                      </p>
                    </div>

                    <div className="shrink-0 pt-0.5">{renderStatusText(summary.status)}</div>
                  </div>

                  {/* Two-Step Progression Row: Lesson + Paired Challenges */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                    {/* Step 1: Lesson */}
                    <div className="lg:col-span-5 flex flex-col justify-between gap-3">
                      <div className="space-y-1">
                        <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          {sp.stepLessonLabel}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {lesson.durationMinutes} {isTr ? 'dk çalışma' : 'min study'} ·{' '}
                          {lesson.stepByStepWalkthrough?.length ?? 0}{' '}
                          {isTr ? 'adım' : 'walkthrough steps'} ·{' '}
                          {lesson.knowledgeCheck?.length ?? 0}{' '}
                          {isTr ? 'bilgi sorusu' : 'quiz checks'}
                        </div>
                      </div>

                      <div>
                        <button
                          type="button"
                          onClick={() => onOpenLesson(lesson.id)}
                          className={`px-3.5 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                            summary.lessonCompleted
                              ? 'border border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30'
                              : isNextModule && progress.nextUp.kind === 'lesson'
                              ? 'bg-sky-600 hover:bg-sky-700 text-white'
                              : 'border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-sky-400 dark:hover:border-sky-600'
                          }`}
                        >
                          {summary.lessonCompleted ? (
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          ) : (
                            <BookOpen className="w-3.5 h-3.5 shrink-0" />
                          )}
                          {summary.lessonCompleted ? sp.reviewLessonBtn : sp.openLessonBtn}
                          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                        </button>
                      </div>
                    </div>

                    {/* Step 2: Paired Challenges or Walkthrough Lab */}
                    <div className="lg:col-span-7 flex flex-col justify-between gap-3">
                      <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {pairedChallenges.length > 0 ? sp.stepChallengeLabel : sp.stepLabOnlyLabel}
                      </div>

                      {pairedChallenges.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {pairedChallenges.map((c) => {
                            const solved = solvedChallengeIds.includes(c.id);
                            const isHighlightedNext =
                              progress.nextUp.kind === 'challenge' &&
                              progress.nextUp.challengeId === c.id;
                            return (
                              <button
                                key={c.id}
                                type="button"
                                onClick={() => onOpenChallenge(c.id)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-2 transition-colors text-left ${
                                  solved
                                    ? 'border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300 hover:border-emerald-500'
                                    : isHighlightedNext
                                    ? 'bg-sky-600 hover:bg-sky-700 text-white'
                                    : 'border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/50 text-slate-800 dark:text-slate-200 hover:border-sky-400 dark:hover:border-sky-600'
                                }`}
                              >
                                {solved ? (
                                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                ) : (
                                  <Code2 className="w-3.5 h-3.5 shrink-0 opacity-80" />
                                )}
                                <span className="font-mono tabular-nums">#{c.number}</span>
                                <span className="truncate max-w-[200px] sm:max-w-[240px]">
                                  {c.title}
                                </span>
                                <span className="font-mono tabular-nums opacity-75">
                                  +{c.xp}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <p className="text-xs text-slate-600 dark:text-slate-400">
                            {isTr
                              ? 'Bu modül uygulamalı adım adım SQLite laboratuvarı, bilgi kontrolü ve eşleşen mühendislik ticketları içerir.'
                              : 'This module pairs an interactive step-by-step SQLite lab and quiz with live engineering tickets.'}
                          </p>
                          <button
                            type="button"
                            onClick={() => handleLaunchLabFromModule(mod)}
                            className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-sky-400 dark:hover:border-sky-600 text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                          >
                            <Terminal className="w-3.5 h-3.5 shrink-0" />
                            {sp.openSandboxLabBtn}
                            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                          </button>
                        </div>
                      )}

                      {pairedTickets.length > 0 && onOpenTicket && (
                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-slate-700 dark:text-slate-300 inline-flex items-center gap-1.5">
                              <Ticket className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                              {isTr
                                ? `Modül Ticketları (${pairedTickets.filter((t) => solvedTicketIds.includes(t.id)).length}/${pairedTickets.length})`
                                : `Paired Engineering Tickets (${pairedTickets.filter((t) => solvedTicketIds.includes(t.id)).length}/${pairedTickets.length})`}
                            </span>
                            {onOpenTicketQueue && unit && (
                              <button
                                type="button"
                                onClick={() => onOpenTicketQueue(unit.id)}
                                className="text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline inline-flex items-center gap-1"
                              >
                                {isTr ? 'Ünite Kuyruğunu Aç' : 'Open Unit Queue'}
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {pairedTickets.slice(0, 3).map((t) => {
                              const resolved = solvedTicketIds.includes(t.id);
                              return (
                                <button
                                  key={t.id}
                                  type="button"
                                  onClick={() => onOpenTicket(t.id)}
                                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                                    resolved
                                      ? 'border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300'
                                      : 'border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/50 text-slate-800 dark:text-slate-200 hover:border-sky-400 dark:hover:border-sky-600'
                                  }`}
                                >
                                  {resolved ? (
                                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                  ) : (
                                    <Ticket className="w-3.5 h-3.5 shrink-0 text-sky-600 dark:text-sky-400" />
                                  )}
                                  <span className="font-mono">{t.code}</span>
                                  <span className="truncate max-w-[160px]">{t.title}</span>
                                  <span className="font-mono tabular-nums opacity-75">+{t.xp}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Quick Reference Cheat Sheet Links */}
                  {cheatItems.length > 0 && (
                    <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <div className="flex flex-wrap items-center gap-2 min-w-0">
                        <span>{sp.cheatSheetFocusLabel}</span>
                        {cheatItems.map((item, idx) => (
                          <span key={item.id} className="inline-flex items-center gap-2">
                            {idx > 0 && <span aria-hidden="true">·</span>}
                            <button
                              type="button"
                              onClick={() => onOpenCheatSheet(item.command.split('/')[0].trim())}
                              className="font-mono text-slate-700 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 hover:underline transition-colors"
                            >
                              {item.command}
                            </button>
                          </span>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onOpenCheatSheet(cheatItems[0].command.split('/')[0].trim())
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
                      >
                        <FileCode2 className="w-3.5 h-3.5 shrink-0" />
                        {sp.openCheatSheetBtn}
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
