import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  GitBranch,
  Info,
  Network,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { useLocale } from '../i18n/LocaleContext';
import type { PhysicalPlanNode, QueryAnalysisResult } from '../types';
import D3QueryPlanGraph from './D3QueryPlanGraph';

interface ExecutionVisualizerProps {
  analysis: QueryAnalysisResult | null;
  isLoading: boolean;
}

function PlanTreeNode({ node, depth = 0 }: { node: PhysicalPlanNode; depth?: number }) {
  const { ui } = useLocale();
  const statusStyles =
    node.efficiency === 'optimal'
      ? {
          border: 'border-emerald-300 dark:border-emerald-800/70',
          bg: 'bg-emerald-50/70 dark:bg-emerald-950/30',
          badge: 'text-emerald-700 dark:text-emerald-300',
          label: ui.execution.statusOptimalIndexed,
          icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />,
        }
      : node.efficiency === 'heavy'
      ? {
          border: 'border-amber-300 dark:border-amber-800/70',
          bg: 'bg-amber-50/70 dark:bg-amber-950/30',
          badge: 'text-amber-800 dark:text-amber-300',
          label: ui.execution.statusHeavyScan,
          icon: <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />,
        }
      : {
          border: 'border-sky-300 dark:border-sky-800/70',
          bg: 'bg-sky-50/70 dark:bg-sky-950/30',
          badge: 'text-sky-800 dark:text-sky-300',
          label: ui.execution.statusModerateBuffer,
          icon: <Info className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />,
        };

  return (
    <div className={depth > 0 ? 'ml-6 mt-2.5 pl-4 border-l border-slate-200 dark:border-slate-800' : ''}>
      <div className={`rounded-lg border p-3 ${statusStyles.border} ${statusStyles.bg}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {statusStyles.icon}
            <span className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100 break-all">
              {node.detail}
            </span>
          </div>
          <span className={`text-xs font-medium whitespace-nowrap shrink-0 ${statusStyles.badge}`}>
            {statusStyles.label}
          </span>
        </div>
        <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          {node.explanation}
        </p>
      </div>
      {node.children.length > 0 && (
        <div>
          {node.children.map((child) => (
            <PlanTreeNode key={child.id} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ExecutionVisualizer({ analysis, isLoading }: ExecutionVisualizerProps) {
  const { ui } = useLocale();
  const [subTab, setSubTab] = useState<'graph' | 'logical' | 'physical'>('graph');
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const stages = analysis?.stages ?? [];

  useEffect(() => {
    setActiveStageIdx(0);
    setIsPlaying(false);
  }, [analysis]);

  useEffect(() => {
    if (!isPlaying || stages.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveStageIdx((prev) => {
        if (prev + 1 >= stages.length) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1500);
    return () => window.clearInterval(timer);
  }, [isPlaying, stages.length]);

  if (isLoading) {
    return (
      <div className="p-6 text-sm text-slate-500 dark:text-slate-400">
        {ui.execution.loading}
      </div>
    );
  }

  if (!analysis || stages.length === 0) {
    return (
      <div className="p-6 text-center">
        <GitBranch className="w-8 h-8 mx-auto text-slate-400 dark:text-slate-500 mb-2" />
        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
          {ui.execution.emptyTitle}
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
          {ui.execution.emptyBody}
        </p>
      </div>
    );
  }

  const currentStage = stages[Math.min(activeStageIdx, stages.length - 1)];
  const maxRowCount = Math.max(1, ...stages.map((s) => s.rowCount ?? 0));

  return (
    <div className="p-4 space-y-4">
      {/* Mode Switcher & Playback Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg overflow-x-auto">
          <button
            type="button"
            onClick={() => setSubTab('graph')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
              subTab === 'graph'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Network className="w-3.5 h-3.5" />
            {ui.execution.tabGraph}
          </button>
          <button
            type="button"
            onClick={() => setSubTab('logical')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
              subTab === 'logical'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5" />
            {ui.execution.tabLogical} ({stages.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('physical')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
              subTab === 'physical'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            {ui.execution.tabPhysical}
          </button>
        </div>

        {subTab === 'logical' && stages.length > 1 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setActiveStageIdx(0);
              }}
              title={ui.execution.resetToStep1}
              className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setActiveStageIdx((i) => Math.max(0, i - 1));
              }}
              disabled={activeStageIdx === 0}
              title={ui.execution.prevStep}
              className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (activeStageIdx >= stages.length - 1) {
                  setActiveStageIdx(0);
                }
                setIsPlaying((p) => !p);
              }}
              className="px-3 py-1.5 rounded-md bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isPlaying ? ui.execution.pause : ui.execution.stepPlay}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setActiveStageIdx((i) => Math.min(stages.length - 1, i + 1));
              }}
              disabled={activeStageIdx === stages.length - 1}
              title={ui.execution.nextStep}
              className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {subTab === 'graph' ? (
        <D3QueryPlanGraph analysis={analysis} />
      ) : subTab === 'logical' ? (
        <div className="space-y-4">
          {/* Interactive Pipeline Nodes */}
          <div className="flex items-stretch gap-2 overflow-x-auto pb-2">
            {stages.map((stage, idx) => {
              const isActive = idx === activeStageIdx;
              const isPast = idx < activeStageIdx;
              const widthPct =
                stage.rowCount !== null ? Math.max(10, Math.round((stage.rowCount / maxRowCount) * 100)) : 50;

              return (
                <div key={stage.id} className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setActiveStageIdx(idx);
                    }}
                    className={`w-40 text-left rounded-lg border p-2.5 transition-all ${
                      isActive
                        ? 'border-sky-500 bg-sky-50/90 dark:bg-sky-950/50 ring-1 ring-sky-500/40'
                        : isPast
                        ? 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 opacity-80 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-xs">
                      <span className="font-mono font-semibold text-sky-700 dark:text-sky-400">
                        {stage.order}. {stage.clause}
                      </span>
                      {stage.rowCount !== null && (
                        <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300 font-medium">
                          {stage.rowCount}r
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                      {stage.title}
                    </div>
                    {/* Row volume retention bar */}
                    <div className="mt-2 h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isActive ? 'bg-sky-600 dark:bg-sky-400' : 'bg-slate-400 dark:bg-slate-600'
                        }`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                    {stage.deltaFromPrev !== null && stage.deltaFromPrev !== 0 && (
                      <div
                        className={`mt-1.5 text-[11px] font-mono tabular-nums ${
                          stage.deltaFromPrev < 0
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {stage.deltaFromPrev > 0
                          ? `+${stage.deltaFromPrev} ${ui.execution.rowsLabel}`
                          : `${stage.deltaFromPrev} ${ui.execution.rowsLabel}`}
                      </div>
                    )}
                  </button>
                  {idx < stages.length - 1 && (
                    <ArrowRight className="w-4 h-4 text-slate-400 dark:text-slate-600 shrink-0" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Active Stage Details + Live Intermediate Row Snapshot */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {ui.execution.stageOf
                    .replace('{order}', String(currentStage.order))
                    .replace('{total}', String(stages.length))}{' '}
                  · {ui.execution.logicalOrder}
                </div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {currentStage.clause} — {currentStage.title}
                </h4>
              </div>
              {currentStage.rowCount !== null && (
                <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
                  {ui.execution.activeSet}{' '}
                  <strong className="text-slate-900 dark:text-white">{currentStage.rowCount}</strong>{' '}
                  {ui.execution.rowsLabel}
                </div>
              )}
            </div>

            <div className="rounded-md bg-slate-100 dark:bg-slate-950 px-3 py-2 font-mono text-xs text-slate-800 dark:text-slate-200 overflow-x-auto">
              {currentStage.expression}
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {currentStage.explanation}
            </p>

            {currentStage.isLiveSnapshot && currentStage.previewColumns.length > 0 && (
              <div className="pt-2">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                  {ui.execution.liveSnapshotTitle}
                </div>
                <div className="overflow-x-auto rounded-md border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-left text-xs font-mono tabular-nums">
                    <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300">
                      <tr>
                        {currentStage.previewColumns.map((col, idx) => (
                          <th key={`${col}_${idx}`} className="px-3 py-2 font-medium whitespace-nowrap border-b border-slate-200 dark:border-slate-800">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {currentStage.previewRows.length === 0 ? (
                        <tr>
                          <td
                            colSpan={currentStage.previewColumns.length}
                            className="px-3 py-3 text-slate-500 dark:text-slate-400 text-center font-sans"
                          >
                            {ui.execution.zeroRowsSurvive}
                          </td>
                        </tr>
                      ) : (
                        currentStage.previewRows.map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className="px-3 py-1.5 whitespace-nowrap text-slate-800 dark:text-slate-200"
                              >
                                {cell === null ? (
                                  <span className="italic text-slate-400 dark:text-slate-500">NULL</span>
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
        </div>
      ) : (
        <div className="space-y-4">
          {/* Physical Query Plan Tree */}
          <div className="space-y-2">
            {analysis.physicalPlan.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {ui.execution.noPhysicalPlan}
              </p>
            ) : (
              analysis.physicalPlan.map((rootNode) => (
                <PlanTreeNode key={rootNode.id} node={rootNode} />
              ))
            )}
          </div>

          {/* Optimization Insights */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3.5 space-y-2">
            <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              {ui.execution.diagnosticsTitle}
            </h4>
            <ul className="space-y-1.5">
              {analysis.optimizationTips.map((tip, idx) => (
                <li key={idx} className="text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2">
                  <span className="text-sky-600 dark:text-sky-400 font-bold">·</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
