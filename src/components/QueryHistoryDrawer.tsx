import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, CheckCircle2, Clock, Search, Trash2, X } from 'lucide-react';
import { DATASETS } from '../data/datasets';
import { useLocale } from '../i18n/LocaleContext';
import type { QueryHistoryEntry } from '../lib/sandboxDataTools';

interface QueryHistoryDrawerProps {
  entries: QueryHistoryEntry[];
  onSelectQuery: (entry: QueryHistoryEntry) => void;
  onClearHistory: () => void;
  onClose: () => void;
}

export default function QueryHistoryDrawer({
  entries,
  onSelectQuery,
  onClearHistory,
  onClose,
}: QueryHistoryDrawerProps) {
  const { isTr, ui } = useLocale();
  const [search, setSearch] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (e) =>
        e.sql.toLowerCase().includes(q) ||
        e.datasetId.toLowerCase().includes(q) ||
        e.dialect.toLowerCase().includes(q)
    );
  }, [entries, search]);

  const drawer = (
    <div
      className="fixed inset-0 z-50 flex items-center justify-end bg-slate-950/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                {isTr ? 'Sorgu Geçmişi' : 'Query History'} ({entries.length})
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isTr
                  ? 'Son 50 yerel çalıştırma · Editöre yüklemek için tıklayın'
                  : 'Last 50 local runs · Click any entry to load into editor'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {entries.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 inline-flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" />
                {isTr ? 'Temizle' : 'Clear'}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={ui.common.close}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isTr ? 'Sorgu veya veri seti ara...' : 'Filter by SQL or dataset...'}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-xs text-slate-500 dark:text-slate-400">
              {entries.length === 0
                ? isTr
                  ? 'Henüz çalıştırılmış sorgu yok. Bir sorgu çalıştırdığınızda burada görünecektir.'
                  : 'No queries executed yet. Run a query and it will appear here.'
                : isTr
                ? 'Aramanızla eşleşen sorgu bulunamadı.'
                : 'No matching queries found.'}
            </div>
          ) : (
            filtered.map((item) => {
              const dsName = DATASETS[item.datasetId]?.name ?? item.datasetId;
              const timeStr = new Date(item.timestamp).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              });
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectQuery(item);
                    onClose();
                  }}
                  className="w-full text-left rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 hover:border-sky-400 dark:hover:border-sky-600 p-3 space-y-2 transition-colors"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div className="flex items-center gap-1.5">
                      {item.error ? (
                        <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      )}
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {dsName}
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="font-mono text-slate-500 dark:text-slate-400">
                        {item.error
                          ? isTr
                            ? 'Hata'
                            : 'Error'
                          : `${item.rowCount} ${isTr ? 'satır' : 'rows'} · ${item.executionMs}ms`}
                      </span>
                    </div>
                    <span className="font-mono text-slate-400">{timeStr}</span>
                  </div>
                  <pre className="text-[11px] font-mono text-slate-700 dark:text-slate-300 whitespace-pre-wrap line-clamp-3 overflow-hidden">
                    {item.sql}
                  </pre>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(drawer, document.body) : drawer;
}
