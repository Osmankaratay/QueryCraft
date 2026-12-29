import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  FlaskConical,
  Lightbulb,
  Sparkles,
  Wand2,
  Zap,
} from 'lucide-react';
import { getLocalizedDataset } from '../i18n/catalogTr';
import { useLocale } from '../i18n/LocaleContext';
import {
  analyzeSqlProTips,
  getProTipDemos,
  type ProTip,
  type ProTipCategory,
} from '../lib/sqlProTips';
import type { DatasetDefinition, QueryAnalysisResult } from '../types';
import SqlHighlightedBlock from './SqlHighlightedBlock';

interface ProTipsPanelProps {
  sqlCode: string;
  dataset: DatasetDefinition;
  analysis: QueryAnalysisResult | null;
  onApplySql: (nextSql: string) => void;
  onRunWithSql?: (nextSql: string) => void;
}

const CATEGORIES: Array<'All' | ProTipCategory> = [
  'All',
  'Indexing',
  'Projection',
  'SARGability',
  'Joins & Cardinality',
  'Aggregation & Windows',
  'Query Plan',
];

export default function ProTipsPanel({
  sqlCode,
  dataset,
  analysis,
  onApplySql,
  onRunWithSql,
}: ProTipsPanelProps) {
  const { locale, isTr, ui } = useLocale();
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProTipCategory>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const localizedDataset = useMemo(
    () => getLocalizedDataset(dataset, locale),
    [dataset, locale]
  );

  const tips = useMemo(
    () => analyzeSqlProTips(sqlCode, dataset, analysis, locale),
    [sqlCode, dataset, analysis, locale]
  );

  const demos = useMemo(() => getProTipDemos(dataset, locale), [dataset, locale]);

  const counts = useMemo(() => {
    let critical = 0;
    let recommended = 0;
    let tip = 0;
    for (const t of tips) {
      if (t.id === 'empty_prompt' || t.id === 'clean_query') continue;
      if (t.severity === 'critical') critical++;
      else if (t.severity === 'recommended') recommended++;
      else tip++;
    }
    return { critical, recommended, tip, actionable: critical + recommended + tip };
  }, [tips]);

  const filteredTips = useMemo(
    () =>
      selectedCategory === 'All'
        ? tips
        : tips.filter((t) => t.category === selectedCategory),
    [tips, selectedCategory]
  );

  const localizeCategory = (cat: 'All' | ProTipCategory) => {
    switch (cat) {
      case 'All':
        return ui.proTips.catAll;
      case 'Indexing':
        return ui.proTips.catIndexing;
      case 'Projection':
        return ui.proTips.catProjection;
      case 'SARGability':
        return ui.proTips.catSargability;
      case 'Joins & Cardinality':
        return ui.proTips.catJoins;
      case 'Aggregation & Windows':
        return ui.proTips.catAggWindows;
      case 'Query Plan':
        return ui.proTips.catQueryPlan;
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  const severityBadge = (tip: ProTip) => {
    if (tip.id === 'clean_query') {
      return {
        label: ui.proTips.badgeOptimal,
        classes:
          'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300',
        icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />,
      };
    }
    if (tip.severity === 'critical') {
      return {
        label: ui.proTips.badgeHighImpact,
        classes:
          'border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300',
        icon: <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />,
      };
    }
    if (tip.severity === 'recommended') {
      return {
        label: ui.proTips.badgeRecommended,
        classes:
          'border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300',
        icon: <Zap className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />,
      };
    }
    return {
      label: ui.proTips.badgeProTip,
      classes:
        'border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300',
      icon: <Lightbulb className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400 shrink-0" />,
    };
  };

  return (
    <div className="space-y-5">
      {/* Header Summary */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 p-4 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-sky-400">
              <Sparkles className="w-3.5 h-3.5" />
              {ui.proTips.eyebrow}
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
              {ui.proTips.title}
            </h2>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums">
            {counts.critical > 0 && (
              <span className="px-2 py-0.5 rounded border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300">
                {counts.critical} {ui.proTips.highLabel}
              </span>
            )}
            {counts.recommended > 0 && (
              <span className="px-2 py-0.5 rounded border border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300">
                {counts.recommended} {ui.proTips.recLabel}
              </span>
            )}
            {counts.actionable === 0 && sqlCode.trim() && (
              <span className="px-2 py-0.5 rounded border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300">
                {ui.proTips.cleanLabel}
              </span>
            )}
          </div>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          {isTr ? (
            <>
              Canlı SQL sorgunuzu <strong>{localizedDataset.name}</strong>{' '}
              {analysis
                ? `şema kısıtları ve canlı EXPLAIN QUERY PLAN (${analysis.physicalPlan.length} plan adımı) ile analiz eder.`
                : 'şema kısıtları ve statik SARGability kurallarıyla analiz eder (canlı EXPLAIN taramaları için SQL Çalıştır’a tıklayın).'}
            </>
          ) : (
            <>
              Analyzes your live SQL against <strong>{localizedDataset.name}</strong> schema constraints and{' '}
              {analysis
                ? `live EXPLAIN QUERY PLAN (${analysis.physicalPlan.length} plan ops)`
                : 'static SARGability rules (click Run Query to include live EXPLAIN plan scans)'}
              .
            </>
          )}
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat;
          const count =
            cat === 'All' ? tips.length : tips.filter((t) => t.category === cat).length;
          if (cat !== 'All' && count === 0) return null;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                isActive
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {localizeCategory(cat)} ({count})
            </button>
          );
        })}
      </div>

      {/* Contextual Pro Tip Cards */}
      <div className="space-y-3">
        {filteredTips.map((tip) => {
          const badge = severityBadge(tip);
          const isCreateIndex = Boolean(tip.suggestedSql?.trim().startsWith('CREATE INDEX'));
          return (
            <div
              key={tip.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  {badge.icon}
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-white">
                    {tip.title}
                  </h3>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                    {localizeCategory(tip.category)}
                  </span>
                  <span className={`px-1.5 py-0.5 rounded border text-[10px] font-medium ${badge.classes}`}>
                    {badge.label}
                  </span>
                </div>
              </div>

              {tip.detectedSnippet && (
                <div className="text-[11px] font-mono text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded px-2.5 py-1 overflow-x-auto">
                  {ui.proTips.detectedLabel}{' '}
                  <span className="text-amber-700 dark:text-amber-300">{tip.detectedSnippet}</span>
                </div>
              )}

              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                {tip.summary}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                <strong className="text-slate-700 dark:text-slate-300">{ui.proTips.whyItMattersLabel}</strong>{' '}
                {tip.whyItMatters}
              </p>

              {tip.suggestedSql && (
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      {isCreateIndex ? ui.proTips.recommendedIndexDdl : ui.proTips.optimizedPattern}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(tip.id, tip.suggestedSql!)}
                      className="inline-flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400"
                    >
                      {copiedId === tip.id ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-500" />
                          {ui.common.copied}
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          {ui.common.copySql}
                        </>
                      )}
                    </button>
                  </div>
                  <SqlHighlightedBlock code={tip.suggestedSql} className="text-[11px]" />

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {tip.applySql && (
                      <button
                        type="button"
                        onClick={() => onApplySql(tip.applySql!)}
                        className="px-2.5 py-1 rounded-md bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-medium inline-flex items-center gap-1 transition-colors"
                      >
                        <Wand2 className="w-3 h-3" />
                        {tip.applyLabel || ui.proTips.applyOptimizedSql}
                      </button>
                    )}

                    {isCreateIndex && onRunWithSql && (
                      <button
                        type="button"
                        onClick={() => {
                          const combined = `${tip.suggestedSql}\n\n${sqlCode.trim()}`;
                          onApplySql(combined);
                          onRunWithSql(combined);
                        }}
                        className="px-2.5 py-1 rounded-md border border-sky-300 dark:border-sky-700 bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-900/60 text-[11px] font-medium inline-flex items-center gap-1 transition-colors"
                      >
                        <Zap className="w-3 h-3" />
                        {ui.proTips.createIndexAndReanalyze}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Interactive Optimization Lab Drills */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
          <FlaskConical className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
          {ui.proTips.labTitle} {localizedDataset.name}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {demos.map((demo) => (
            <button
              key={demo.id}
              type="button"
              onClick={() => {
                onApplySql(demo.sql);
                onRunWithSql?.(demo.sql);
              }}
              className="text-left rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 hover:border-sky-400 dark:hover:border-sky-600 p-2.5 transition-colors space-y-1"
            >
              <div className="text-[10px] font-mono text-sky-600 dark:text-sky-400">
                {demo.badge}
              </div>
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                {demo.title}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
