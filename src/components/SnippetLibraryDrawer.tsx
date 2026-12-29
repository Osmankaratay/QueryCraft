import { useEffect, useMemo, useState } from 'react';
import {
  BookMarked,
  Check,
  Copy,
  CornerDownLeft,
  Play,
  Search,
  X,
} from 'lucide-react';
import {
  SNIPPET_CATEGORIES,
  SQL_SNIPPETS_LIBRARY,
  type SnippetCategory,
} from '../data/sqlSnippets';
import { SQL_DIALECTS, type SqlDialectId } from '../data/sqlTypes';
import {
  getLocalizedDataset,
  getLocalizedSnippetTemplate,
  localizeSnippetCategory,
} from '../i18n/catalogTr';
import { useLocale } from '../i18n/LocaleContext';
import type { DatasetDefinition } from '../types';
import SqlHighlightedBlock from './SqlHighlightedBlock';

interface SnippetLibraryDrawerProps {
  isOpen: boolean;
  dataset: DatasetDefinition;
  activeDialect: SqlDialectId;
  canRunDirectly: boolean;
  onClose: () => void;
  onInsertAtCursor: (sql: string) => void;
  onLoadAndRun: (sql: string) => void;
}

export default function SnippetLibraryDrawer({
  isOpen,
  dataset,
  activeDialect,
  canRunDirectly,
  onClose,
  onInsertAtCursor,
  onLoadAndRun,
}: SnippetLibraryDrawerProps) {
  const { locale, ui } = useLocale();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | SnippetCategory>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const localizedDataset = useMemo(
    () => getLocalizedDataset(dataset, locale),
    [dataset, locale]
  );

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const resolvedSnippets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SQL_SNIPPETS_LIBRARY.map((raw) => {
      const item = getLocalizedSnippetTemplate(raw, locale);
      return {
        ...item,
        localizedCategory: localizeSnippetCategory(item.category, locale),
        sql: item.buildSql(dataset, activeDialect),
      };
    }).filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.localizedCategory.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.sql.toLowerCase().includes(q)
      );
    });
  }, [dataset, activeDialect, search, selectedCategory, locale]);

  if (!isOpen) return null;

  const handleCopy = async (id: string, sql: string) => {
    try {
      await navigator.clipboard.writeText(sql);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={ui.snippets.drawerAria}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="w-full max-w-xl h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col">
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <BookMarked className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
              <span>{SQL_DIALECTS[activeDialect].name}</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">
                {localizedDataset.name} {ui.snippets.schemaSuffix}
              </span>
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
              {ui.snippets.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={ui.snippets.closeAria}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Category Controls */}
        <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 space-y-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={ui.snippets.searchPlaceholder}
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {SNIPPET_CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {localizeSnippetCategory(cat, locale)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Snippet List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {resolvedSnippets.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
              {ui.snippets.emptyMatch.replace('{search}', search)}
            </div>
          ) : (
            resolvedSnippets.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
              >
                <div className="space-y-1">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <span>{item.localizedCategory}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {localizedDataset.name} {ui.snippets.schemaSuffix}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.summary}
                  </p>
                  {item.gotcha && (
                    <p className="text-[11px] text-amber-700 dark:text-amber-300 leading-relaxed">
                      {ui.snippets.tipPrefix} {item.gotcha}
                    </p>
                  )}
                </div>

                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 overflow-x-auto">
                  <SqlHighlightedBlock code={item.sql} className="text-[11px]" />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(item.id, item.sql)}
                    className="px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    {copiedId === item.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        {ui.common.copied}
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        {ui.common.copySql}
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onInsertAtCursor(item.sql);
                      onClose();
                    }}
                    className="px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    <CornerDownLeft className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                    {ui.snippets.insertAtCursor}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onLoadAndRun(item.sql);
                      onClose();
                    }}
                    className="px-3 py-1.5 rounded-md bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Play className="w-3.5 h-3.5" />
                    {canRunDirectly ? ui.snippets.loadAndRun : ui.snippets.replaceEditor}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
