import { useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Columns3,
  Compass,
  Database,
  Flame,
  GitMerge,
  Layers,
  Lock,
  LogIn,
  RotateCcw,
  Sparkles,
  Terminal,
  Ticket,
  Trophy,
  UserCheck,
  Workflow,
  Zap,
} from 'lucide-react';
import { CHALLENGES, TIER_META } from '../data/curriculum';
import { BADGES, getRankForXp } from '../data/gamification';
import { LESSONS } from '../data/lessons';
import { SQL_TICKETS } from '../data/tickets';
import { useLocale } from '../i18n/LocaleContext';
import {
  getLocalizedBadge,
  getLocalizedRankTier,
  localizeBadgeCategory,
  localizeTierMeta,
} from '../i18n/catalogTr';
import type { UserProfile } from '../types';

interface ProgressViewProps {
  profile: UserProfile;
  onResetProgress: () => Promise<void>;
  onOpenAuth: () => void;
}

const BADGE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Terminal,
  Database,
  Layers,
  BarChart3,
  BookOpen,
  GitMerge,
  Workflow,
  Award,
  Sparkles,
  Columns3,
  Zap,
  Compass,
  Flame,
  Ticket,
  Trophy,
};

const ROLE_TR: Record<string, string> = {
  'Analytics Engineer': 'Analitik Mühendisi',
  'Data Analyst': 'Veri Analisti',
  'Backend Engineer': 'Backend Mühendisi',
  'Data Engineer': 'Veri Mühendisi',
  'Product Analyst': 'Ürün Analisti',
  'Student / Researcher': 'Öğrenci / Araştırmacı',
};

export default function ProgressView({
  profile,
  onResetProgress,
  onOpenAuth,
}: ProgressViewProps) {
  const { locale, isTr, ui } = useLocale();
  const [confirmReset, setConfirmReset] = useState(false);
  const rank = getLocalizedRankTier(getRankForXp(profile.xp), locale);
  const localizedRoleGoal = isTr ? ROLE_TR[profile.roleGoal] ?? profile.roleGoal : profile.roleGoal;

  const accuracy =
    profile.totalAttempts > 0
      ? Math.min(100, Math.round((profile.successfulSolves / profile.totalAttempts) * 100))
      : 100;

  const rankProgressPct = rank.nextXp
    ? Math.min(100, Math.round(((profile.xp - rank.minXp) / (rank.nextXp - rank.minXp)) * 100))
    : 100;

  const solveEvents = [...profile.activityLog].filter((a) => a.xpDelta > 0).reverse();

  const xpPoints: { label: string; cumulativeXp: number }[] = [
    { label: isTr ? 'Başlangıç' : 'Start', cumulativeXp: 0 },
  ];
  let running = 0;
  for (const ev of solveEvents) {
    running += ev.xpDelta;
    xpPoints.push({ label: ev.label.replace(/^Solved\s+/, '').slice(0, 18), cumulativeXp: running });
  }
  if (xpPoints.length === 1 && profile.xp > 0) {
    xpPoints.push({ label: isTr ? 'Mevcut' : 'Current', cumulativeXp: profile.xp });
  }

  const maxChartXp = Math.max(100, ...xpPoints.map((p) => p.cumulativeXp));
  const svgW = 560;
  const svgH = 140;
  const padX = 16;
  const padY = 16;

  const polylinePoints = xpPoints
    .map((pt, idx) => {
      const x =
        xpPoints.length === 1
          ? padX
          : padX + (idx / (xpPoints.length - 1)) * (svgW - padX * 2);
      const y = svgH - padY - (pt.cumulativeXp / maxChartXp) * (svgH - padY * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* User Profile Account Banner */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
              <UserCheck className="w-3.5 h-3.5" />
              {isTr ? 'Yerel Profil' : 'Local Profile'}
            </span>
            <span>·</span>
            <span>{profile.handle}</span>
            <span>·</span>
            <span>{localizedRoleGoal}</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {profile.displayName} — {isTr ? 'Öğrenci Paneli' : 'Learner Dashboard'}
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {isTr
              ? 'Tüm tamamlanan dersler, çözümler, XP ve rozetler cihazınızda yerel olarak saklanır. Başka cihaza taşımak için JSON yedeği alabilirsiniz.'
              : 'All completed lessons, solves, XP, and badges are saved locally on this device. Export a JSON backup anytime to move across devices.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenAuth}
            className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <LogIn className="w-3.5 h-3.5" />
            {isTr ? 'Profil ve Yedekleme' : 'Profile & Backup'}
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {isTr ? 'İlerlemeyi Sıfırla' : 'Reset Progress'}
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  await onResetProgress();
                  setConfirmReset(false);
                }}
                className="px-3 py-1.5 rounded-md bg-red-600 hover:bg-red-700 text-white text-xs font-medium"
              >
                {isTr ? 'Sıfırlamayı Onayla' : 'Confirm Reset'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                {ui.common.cancel}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Top KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {isTr ? 'Rütbe ve Puan' : 'Rank & Points'}
          </div>
          <div className="text-lg font-semibold text-slate-900 dark:text-white mt-1">{rank.name}</div>
          <div className="mt-2 h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-sky-600 dark:bg-sky-400 rounded-full" style={{ width: `${rankProgressPct}%` }} />
          </div>
          <div className="mt-1.5 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {rank.nextXp
              ? `${profile.xp} / ${rank.nextXp} XP`
              : `${profile.xp} XP · ${isTr ? 'Maksimum Rütbe' : 'Max Rank'}`}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {isTr ? 'Görevler ve Ticketlar' : 'Challenges & Tickets'}
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
            {profile.solvedChallengeIds.length}/{CHALLENGES.length}{' '}
            <span className="text-base font-semibold text-sky-600 dark:text-sky-400">
              · {profile.solvedTicketIds?.length ?? 0}/{SQL_TICKETS.length}
            </span>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
            +{profile.solvedCustomScenarioIds.length}{' '}
            {isTr ? 'özel alıştırma çözüldü' : 'custom drills solved'}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {ui.progressView.lessonsCompleted}
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
            {profile.completedLessonIds?.length ?? 0} / {LESSONS.length}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
            {isTr ? 'Doğruluk' : 'Accuracy'}: {accuracy}% · {profile.hintFreeSolves}{' '}
            {isTr ? 'ipucusuz' : 'hint-free'}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {isTr ? 'Veri Setleri ve Rozetler' : 'Datasets & Badges'}
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
            {profile.exploredDatasets?.length ?? 0} / 6
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
            {isTr ? 'Seri' : 'Streak'}: {profile.streak} · {profile.unlockedBadgeIds.length}/{BADGES.length}{' '}
            {isTr ? 'rozet' : 'badges'}
          </div>
        </div>
      </div>

      {/* XP Growth Trajectory + Tier Mastery */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                {isTr ? 'Oturumlara Göre XP Artışı' : 'XP Velocity Over Sessions'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isTr
                  ? 'Doğrulanmış SQL gönderimlerinden kazanılan birikimli puanlar'
                  : 'Cumulative points earned across verified SQL submissions'}
              </p>
            </div>
            <span className="font-mono tabular-nums text-sm font-semibold text-sky-600 dark:text-sky-400">
              {profile.xp} XP
            </span>
          </div>

          <div className="w-full overflow-hidden">
            <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-36">
              <line x1={padX} y1={svgH - padY} x2={svgW - padX} y2={svgH - padY} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeWidth="1" />
              <line x1={padX} y1={svgH / 2} x2={svgW - padX} y2={svgH / 2} stroke="currentColor" className="text-slate-100 dark:text-slate-800/60" strokeDasharray="4 4" strokeWidth="1" />
              {xpPoints.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#0284C7"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={polylinePoints}
                />
              )}
              {xpPoints.map((pt, idx) => {
                const x =
                  xpPoints.length === 1
                    ? padX
                    : padX + (idx / (xpPoints.length - 1)) * (svgW - padX * 2);
                const y = svgH - padY - (pt.cumulativeXp / maxChartXp) * (svgH - padY * 2);
                return (
                  <circle
                    key={idx}
                    cx={x}
                    cy={y}
                    r="4"
                    className="fill-sky-600 dark:fill-sky-400"
                  />
                );
              })}
            </svg>
          </div>
        </div>

        {/* 5-Tier Mastery Breakdown */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              {isTr ? 'Modül Ustalık Dağılımı' : 'Module Mastery Breakdown'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {ui.progressView.tierBreakdownSubtitle}
            </p>
          </div>
          <div className="space-y-3">
            {TIER_META.map((rawTier) => {
              const t = localizeTierMeta(rawTier, locale);
              const tierChallenges = CHALLENGES.filter((c) => c.tier === t.tier);
              const solvedCount = tierChallenges.filter((c) =>
                profile.solvedChallengeIds.includes(c.id)
              ).length;
              const pct = Math.round((solvedCount / tierChallenges.length) * 100);
              return (
                <div key={t.tier} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {ui.common.tier} {t.tier} · {t.label}
                    </span>
                    <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                      {solvedCount}/{tierChallenges.length} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-sky-600 dark:bg-sky-500 rounded-full transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Achievement Badges Gallery */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          {ui.progressView.badgesSectionTitle} ({profile.unlockedBadgeIds.length}/{BADGES.length})
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BADGES.map((rawBadge) => {
            const badge = getLocalizedBadge(rawBadge, locale);
            const unlocked = profile.unlockedBadgeIds.includes(badge.id);
            const IconComp = BADGE_ICONS[badge.iconName] || Award;
            return (
              <div
                key={badge.id}
                className={`rounded-xl border p-4 transition-colors ${
                  unlocked
                    ? 'border-sky-300 dark:border-sky-800/80 bg-white dark:bg-slate-900'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 opacity-70'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                      unlocked
                        ? 'bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-400'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <IconComp className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {unlocked ? ui.progressView.unlockedStatus : ui.progressView.lockedStatus}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-3 flex items-center gap-1.5">
                  {badge.name}
                  {!unlocked && <Lock className="w-3 h-3 text-slate-400" />}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                  {badge.description}
                </p>
                <div className="mt-2.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {localizeBadgeCategory(badge.category, locale)} · {badge.criteriaText}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Activity Log */}
      {profile.activityLog.length > 0 && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {isTr ? 'Son Gönderim ve Rozet Geçmişi' : 'Recent Submission & Badge Log'}
          </h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {profile.activityLog.slice(0, 8).map((ev) => (
              <div key={ev.id} className="py-2.5 flex items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{ev.label}</span>
                </div>
                <div className="font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                  {ev.xpDelta > 0 ? `+${ev.xpDelta} XP` : isTr ? 'Rozet' : 'Badge'}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

