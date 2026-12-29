import { useEffect, useRef, useState } from 'react';
import { GitFork, Key, Link2, List, Table2 } from 'lucide-react';
import { getLocalizedDataset } from '../i18n/catalogTr';
import { useLocale } from '../i18n/LocaleContext';
import type { DatasetDefinition } from '../types';
import ErDiagramView from './ErDiagramView';

export interface SchemaHighlightTarget {
  tableName: string;
  columnName?: string;
  nonce?: number;
}

interface SchemaExplorerProps {
  dataset: DatasetDefinition;
  onInsertToken?: (token: string) => void;
  layout?: 'stack' | 'grid';
  highlightedTarget?: SchemaHighlightTarget | null;
}

export default function SchemaExplorer({
  dataset,
  onInsertToken,
  layout = 'stack',
  highlightedTarget = null,
}: SchemaExplorerProps) {
  const { locale, isTr, ui } = useLocale();
  const localizedDataset = getLocalizedDataset(dataset, locale);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'er'>('list');

  useEffect(() => {
    if (!highlightedTarget || !rootRef.current) return;
    const targetSelector = highlightedTarget.columnName
      ? `[data-schema-col="${highlightedTarget.tableName}.${highlightedTarget.columnName}"]`
      : `[data-schema-table="${highlightedTarget.tableName}"]`;
    const el =
      rootRef.current.querySelector(targetSelector) ??
      rootRef.current.querySelector(`[data-schema-table="${highlightedTarget.tableName}"]`);
    if (el instanceof HTMLElement) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [highlightedTarget]);

  const fkLinks = localizedDataset.tables.flatMap((t) =>
    t.columns
      .filter((c) => c.foreignKey)
      .map((c) => ({
        fromTable: t.name,
        fromCol: c.name,
        toTable: c.foreignKey!.table,
        toCol: c.foreignKey!.column,
      }))
  );

  return (
    <div ref={rootRef} className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <span className="text-xs text-slate-500 dark:text-slate-400">{localizedDataset.domain}</span>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
            {localizedDataset.name} {ui.schema.schemaSuffix}
          </h3>
        </div>
        <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 p-0.5 shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-medium inline-flex items-center gap-1 transition-colors ${
              viewMode === 'list'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <List className="w-3 h-3" />
            {isTr ? 'Liste' : 'List'}
          </button>
          <button
            type="button"
            onClick={() => setViewMode('er')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-medium inline-flex items-center gap-1 transition-colors ${
              viewMode === 'er'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <GitFork className="w-3 h-3" />
            {isTr ? 'ER Diyagramı' : 'ER Diagram'}
          </button>
        </div>
      </div>

      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
        {localizedDataset.summary}
      </p>

      {viewMode === 'er' ? (
        <ErDiagramView
          dataset={localizedDataset}
          onInsertToken={onInsertToken}
          highlightedTable={highlightedTarget?.tableName}
        />
      ) : (
        <>

      {/* Relationships summary */}
      {fkLinks.length > 0 && (
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
            <Link2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
            {ui.schema.foreignKeyPaths}
          </div>
          <div className={layout === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1' : 'space-y-1'}>
            {fkLinks.map((fk, idx) => (
              <div key={idx} className="text-xs font-mono text-slate-600 dark:text-slate-300 flex items-center gap-1.5 flex-wrap">
                <span>{fk.fromTable}.{fk.fromCol}</span>
                <span className="text-slate-400">→</span>
                <span className="text-sky-700 dark:text-sky-400">{fk.toTable}.{fk.toCol}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Table definitions */}
      <div className={layout === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 gap-3 items-start' : 'space-y-3'}>
        {localizedDataset.tables.map((table) => {
          const isTableHighlighted = highlightedTarget?.tableName === table.name;
          return (
            <div
              key={table.name}
              data-schema-table={table.name}
              className={`rounded-lg border bg-white dark:bg-slate-900 overflow-hidden transition-all ${
                isTableHighlighted
                  ? 'border-sky-500 ring-2 ring-sky-500/35 dark:border-sky-400'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div
                className={`px-3 py-2 border-b flex items-center justify-between gap-2 ${
                  isTableHighlighted
                    ? 'bg-sky-50 dark:bg-sky-950/50 border-sky-200 dark:border-sky-800'
                    : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-800'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onInsertToken?.(table.name)}
                  title={ui.schema.insertTableTooltip}
                  className="flex items-center gap-1.5 font-mono text-xs font-semibold text-slate-900 dark:text-slate-100 hover:text-sky-600 dark:hover:text-sky-400 transition-colors"
                >
                  <Table2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  {table.name}
                </button>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {table.columns.length} {ui.schema.colsSuffix}
                </span>
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {table.columns.map((col) => {
                  const isColHighlighted =
                    isTableHighlighted && highlightedTarget?.columnName === col.name;
                  return (
                    <div
                      key={col.name}
                      data-schema-col={`${table.name}.${col.name}`}
                      className={`px-3 py-1.5 flex items-center justify-between gap-2 text-xs transition-colors ${
                        isColHighlighted
                          ? 'bg-sky-50/90 dark:bg-sky-950/60 font-medium'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/30'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onInsertToken?.(col.name)}
                        title={col.description}
                        className="flex items-center gap-1.5 font-mono text-slate-800 dark:text-slate-200 hover:text-sky-600 dark:hover:text-sky-400 truncate"
                      >
                        {col.isPrimaryKey && (
                          <Key className="w-3 h-3 text-amber-500 shrink-0" aria-label={ui.common.primaryKey} />
                        )}
                        {col.foreignKey && !col.isPrimaryKey && (
                          <Link2 className="w-3 h-3 text-sky-500 shrink-0" aria-label={ui.common.foreignKey} />
                        )}
                        <span className="truncate">{col.name}</span>
                      </button>
                      <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                        {col.type}
                        {col.nullable ? '?' : ''}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
        </>
      )}
    </div>
  );
}
