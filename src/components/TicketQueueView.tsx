import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  Filter,
  Search,
  Ticket,
  X,
} from 'lucide-react';
import { DATASETS } from '../data/datasets';
import { SQL_TICKETS, getLocalizedTicket } from '../data/tickets';
import { CURRICULUM_UNITS } from '../data/units';
import { getLocalizedDataset } from '../i18n/catalogTr';
import { useLocale } from '../i18n/LocaleContext';
import {
  computeNetXpBreakdown,
  getInProgressTicketIds,
  getTaskAidState,
} from '../lib/xpScoring';
import type { DatasetId, TaskRank, TicketPriority, TicketStatus } from '../types';

interface TicketQueueViewProps {
  solvedTicketIds: string[];
  initialUnitFilter?: string;
  lastTicketId?: string | null;
  onOpenTicket: (ticketId: string) => void;
  onOpenLesson?: (lessonId: string) => void;
}

export default function TicketQueueView({
  solvedTicketIds,
  initialUnitFilter = 'all',
  lastTicketId = null,
  onOpenTicket,
}: TicketQueueViewProps) {
  const { locale, isTr, ui } = useLocale();
  const tq = ui.ticketQueue;

  const [search, setSearch] = useState('');
  const [datasetFilter, setDatasetFilter] = useState<'all' | DatasetId>('all');
  const [unitFilter, setUnitFilter] = useState<string>(initialUnitFilter);
  const [priorityFilter, setPriorityFilter] = useState<'all' | TicketPriority>('all');
  const [rankFilter, setRankFilter] = useState<'all' | TaskRank>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | TicketStatus>('all');

  useEffect(() => {
    setUnitFilter(initialUnitFilter);
  }, [initialUnitFilter]);

  const solvedSet = useMemo(() => new Set(solvedTicketIds), [solvedTicketIds]);
  const inProgressSet = useMemo(() => getInProgressTicketIds(), [solvedTicketIds]);

  const localizedTickets = useMemo(
    () =>
      SQL_TICKETS.map((raw) => {
        const ticket = getLocalizedTicket(raw, locale);
        const status: TicketStatus = solvedSet.has(ticket.id)
          ? 'resolved'
          : inProgressSet.has(ticket.id)
          ? 'in_progress'
          : 'open';
        const aidState = getTaskAidState(ticket.id);
        const breakdown = computeNetXpBreakdown({
          baseXp: ticket.xp,
          hintsUsed: aidState.hintsUsed,
          explanationsUsed: aidState.unlockedExplanations.length,
          isCustomScenario: false,
        });
        return { ticket, status, breakdown, aidState };
      }),
    [locale, solvedSet, inProgressSet]
  );

  const stats = useMemo(() => {
    let resolved = 0;
    let inProgress = 0;
    let open = 0;
    for (const item of localizedTickets) {
      if (item.status === 'resolved') resolved += 1;
      else if (item.status === 'in_progress') inProgress += 1;
      else open += 1;
    }
    return { resolved, inProgress, open, total: localizedTickets.length };
  }, [localizedTickets]);

  const filteredTickets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return localizedTickets.filter(({ ticket, status }) => {
      if (datasetFilter !== 'all' && ticket.datasetId !== datasetFilter) return false;
      if (unitFilter !== 'all' && ticket.unitId !== unitFilter) return false;
      if (priorityFilter !== 'all' && ticket.priority !== priorityFilter) return false;
      if (rankFilter !== 'all' && ticket.rank !== rankFilter) return false;
      if (statusFilter !== 'all' && status !== statusFilter) return false;
      if (q) {
        const hay = `${ticket.code} ${ticket.title} ${ticket.requesterTeam} ${ticket.businessBrief}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [localizedTickets, datasetFilter, unitFilter, priorityFilter, rankFilter, statusFilter, search]);

  const nextOpenTicket = useMemo(() => {
    return (
      filteredTickets.find((t) => t.status === 'in_progress') ??
      filteredTickets.find((t) => t.status === 'open') ??
      localizedTickets.find((t) => t.status !== 'resolved') ??
      localizedTickets[0]
    );
  }, [filteredTickets, localizedTickets]);

  const lastActiveTicket = useMemo(
    () =>
      lastTicketId
        ? localizedTickets.find((t) => t.ticket.id === lastTicketId) ?? null
        : null,
    [lastTicketId, localizedTickets]
  );

  const primaryCtaTicket = lastActiveTicket ?? nextOpenTicket;

  const hasActiveFilters =
    Boolean(search.trim()) ||
    datasetFilter !== 'all' ||
    unitFilter !== 'all' ||
    priorityFilter !== 'all' ||
    rankFilter !== 'all' ||
    statusFilter !== 'all';

  const resetFilters = () => {
    setSearch('');
    setDatasetFilter('all');
    setUnitFilter('all');
    setPriorityFilter('all');
    setRankFilter('all');
    setStatusFilter('all');
  };

  const unitsById = useMemo(
    () => new Map(CURRICULUM_UNITS.map((u) => [u.id, u])),
    []
  );

  const unitTaskIndexMap = useMemo(() => {
    const map = new Map<string, { taskIdx: number; unitTotal: number }>();
    const grouped: Record<string, string[]> = {};
    for (const t of SQL_TICKETS) {
      if (!grouped[t.unitId]) grouped[t.unitId] = [];
      grouped[t.unitId].push(t.id);
    }
    for (const ids of Object.values(grouped)) {
      ids.forEach((id, idx) => {
        map.set(id, { taskIdx: idx + 1, unitTotal: ids.length });
      });
    }
    return map;
  }, []);

  return (
    <div className="flex-1 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Header & Queue Metrics */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
            <div className="space-y-1.5 max-w-3xl">
              <div className="text-xs font-medium text-sky-700 dark:text-sky-400">
                {tq.eyebrow}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                {tq.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {tq.subtitle}
              </p>
            </div>

            {primaryCtaTicket && (
              <button
                type="button"
                onClick={() => onOpenTicket(primaryCtaTicket.ticket.id)}
                className="px-4 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 self-start"
              >
                <Ticket className="w-4 h-4 shrink-0" />
                {lastActiveTicket
                  ? isTr
                    ? `Son Ticket'a Devam Et (${primaryCtaTicket.ticket.code})`
                    : `Resume Last Ticket (${primaryCtaTicket.ticket.code})`
                  : `${tq.claimNextBtn} (${primaryCtaTicket.ticket.code})`}
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            )}
          </div>

          {/* Metrics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 px-3.5 py-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">{tq.resolvedStat}</div>
              <div className="text-lg font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                {stats.resolved} / {stats.total}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 px-3.5 py-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">{tq.inProgressStat}</div>
              <div className="text-lg font-bold font-mono tabular-nums text-amber-700 dark:text-amber-400">
                {stats.inProgress}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 px-3.5 py-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">{tq.openStat}</div>
              <div className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {stats.open}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 px-3.5 py-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isTr ? 'Temiz Çözüm Bonusu' : 'Clean Solve Bonus'}
              </div>
              <div className="text-lg font-bold font-mono tabular-nums text-sky-700 dark:text-sky-400">
                +25 XP
              </div>
            </div>
          </div>
        </section>

        {/* Filter Bar */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={tq.searchPlaceholder}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={datasetFilter}
                onChange={(e) => setDatasetFilter(e.target.value as 'all' | DatasetId)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-2 text-xs text-slate-800 dark:text-slate-200"
              >
                <option value="all">{tq.filterAllDatasets}</option>
                {Object.values(DATASETS).map((ds) => (
                  <option key={ds.id} value={ds.id}>
                    {getLocalizedDataset(ds, locale).name}
                  </option>
                ))}
              </select>

              <select
                value={unitFilter}
                onChange={(e) => setUnitFilter(e.target.value)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-2 text-xs text-slate-800 dark:text-slate-200 max-w-[220px]"
              >
                <option value="all">{tq.filterAllUnits}</option>
                {CURRICULUM_UNITS.map((u) => (
                  <option key={u.id} value={u.id}>
                    {tq.unitPrefix} {u.number}: {isTr ? u.titleTr : u.title}
                  </option>
                ))}
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value as 'all' | TicketPriority)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-2 text-xs text-slate-800 dark:text-slate-200"
              >
                <option value="all">{tq.filterAllPriorities}</option>
                <option value="P1">P1</option>
                <option value="P2">P2</option>
                <option value="P3">P3</option>
              </select>

              <select
                value={rankFilter}
                onChange={(e) => setRankFilter(e.target.value as 'all' | TaskRank)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-2 text-xs text-slate-800 dark:text-slate-200"
              >
                <option value="all">{tq.filterAllRanks}</option>
                <option value="easy">{ui.common.rankEasy}</option>
                <option value="normal">{ui.common.rankNormal}</option>
                <option value="expert">{ui.common.rankExpert}</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | TicketStatus)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-2 text-xs text-slate-800 dark:text-slate-200"
              >
                <option value="all">{tq.filterAllStatuses}</option>
                <option value="open">{tq.statusOpen}</option>
                <option value="in_progress">{tq.statusInProgress}</option>
                <option value="resolved">{tq.statusResolved}</option>
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" />
                  {isTr ? 'Temizle' : 'Clear'}
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5" />
              {isTr
                ? `${filteredTickets.length} / ${SQL_TICKETS.length} ticket gösteriliyor`
                : `Showing ${filteredTickets.length} of ${SQL_TICKETS.length} tickets`}
            </span>
          </div>
        </section>

        {/* Ticket List */}
        {filteredTickets.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-3">
            <p className="text-sm text-slate-600 dark:text-slate-400">{tq.emptyState}</p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium"
              >
                {isTr ? 'Filtreleri Sıfırla' : 'Reset Filters'}
              </button>
            )}
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
            {filteredTickets.map(({ ticket, status, breakdown }) => {
              const dsName = getLocalizedDataset(DATASETS[ticket.datasetId], locale).name;
              const unit = unitsById.get(ticket.unitId);
              const priorityTextClass =
                ticket.priority === 'P1'
                  ? 'text-red-700 dark:text-red-400 font-semibold'
                  : ticket.priority === 'P2'
                  ? 'text-amber-700 dark:text-amber-400 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 font-medium';
              const rankLabel =
                ticket.rank === 'easy'
                  ? ui.common.rankEasy
                  : ticket.rank === 'normal'
                  ? ui.common.rankNormal
                  : ui.common.rankExpert;
              const rankTextClass =
                ticket.rank === 'easy'
                  ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                  : ticket.rank === 'normal'
                  ? 'text-amber-700 dark:text-amber-400 font-medium'
                  : 'text-rose-700 dark:text-rose-400 font-medium';

              return (
                <div
                  key={ticket.id}
                  className="p-4 sm:px-5 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-slate-800 dark:text-slate-200">
                        {status === 'resolved' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        ) : status === 'in_progress' ? (
                          <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                        ) : (
                          <Circle className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        )}
                        {ticket.code}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className={`font-mono ${priorityTextClass}`}>{ticket.priority}</span>
                      <span aria-hidden="true">·</span>
                      <span className={rankTextClass}>{rankLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{dsName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{ticket.requesterTeam}</span>
                      {unit && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono">
                            {tq.unitPrefix} {String(unit.number).padStart(2, '0')} ·{' '}
                            {isTr ? 'Görev' : 'Task'}{' '}
                            {String(unitTaskIndexMap.get(ticket.id)?.taskIdx ?? 1).padStart(2, '0')}/
                            {unitTaskIndexMap.get(ticket.id)?.unitTotal ?? 15}
                          </span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400 font-medium">
                        {status === 'resolved'
                          ? tq.statusResolved
                          : breakdown.totalDeduction > 0
                          ? `${breakdown.netXp} XP (${isTr ? 'Temel' : 'Base'} ${ticket.xp} − ${breakdown.totalDeduction})`
                          : `+${ticket.xp} XP (+25 ${isTr ? 'temiz' : 'clean'})`}
                      </span>
                    </div>

                    <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-snug">
                      {ticket.title}
                    </h3>

                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {ticket.businessBrief}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenTicket(ticket.id)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                        status === 'resolved'
                          ? 'border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 hover:border-emerald-500'
                          : status === 'in_progress'
                          ? 'bg-amber-600 hover:bg-amber-700 text-white'
                          : 'bg-sky-600 hover:bg-sky-700 text-white'
                      }`}
                    >
                      {status === 'resolved'
                        ? tq.reviewTicketBtn
                        : status === 'in_progress'
                        ? tq.continueTicketBtn
                        : tq.openTicketBtn}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
