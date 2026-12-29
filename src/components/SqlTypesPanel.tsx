import { useState } from 'react';
import { ArrowUpRight, Database, Layers } from 'lucide-react';
import {
  SQL_DATA_TYPE_MATRIX,
  SQL_DIALECTS,
  SQL_STATEMENT_CATEGORIES,
  type SqlDialectId,
} from '../data/sqlTypes';
import {
  getLocalizedDataTypeRow,
  getLocalizedDialectInfo,
  getLocalizedStatementCategory,
} from '../i18n/catalogTr';
import { useLocale } from '../i18n/LocaleContext';
import SqlHighlightedBlock from './SqlHighlightedBlock';

interface SqlTypesPanelProps {
  activeDialect: SqlDialectId;
  onChangeDialect: (dialect: SqlDialectId) => void;
  onInsertSnippet?: (sql: string) => void;
}

export default function SqlTypesPanel({
  activeDialect,
  onChangeDialect,
  onInsertSnippet,
}: SqlTypesPanelProps) {
  const { locale, ui } = useLocale();
  const [section, setSection] = useState<'statements' | 'datatypes' | 'dialects'>('statements');
  const dialect = getLocalizedDialectInfo(SQL_DIALECTS[activeDialect], locale);

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
          <Layers className="w-4 h-4 text-sky-600 dark:text-sky-400" />
          {ui.sqlTypes.title}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          {ui.sqlTypes.subtitle}
        </p>
      </div>

      {/* Section Switcher */}
      <div className="flex items-center gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-3 overflow-x-auto">
        {[
          { id: 'statements', label: ui.sqlTypes.tabStatements },
          { id: 'datatypes', label: ui.sqlTypes.tabDatatypes },
          { id: 'dialects', label: ui.sqlTypes.tabDialects },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSection(item.id as typeof section)}
            className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              section === item.id
                ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {section === 'statements' && (
        <div className="space-y-3">
          {SQL_STATEMENT_CATEGORIES.map((rawCat) => {
            const cat = getLocalizedStatementCategory(rawCat, locale);
            return (
              <div
                key={cat.code}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-sky-700 dark:text-sky-400">
                      {cat.code}
                    </span>
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {cat.name}
                    </span>
                  </div>
                  {onInsertSnippet && cat.code !== 'DCL' && (
                    <button
                      type="button"
                      onClick={() => onInsertSnippet(cat.example)}
                      className="text-[11px] font-medium text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-0.5 shrink-0"
                    >
                      {ui.common.insert}
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  )}
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {cat.purpose}
                </p>

                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  {ui.sqlTypes.commandsLabel} {cat.commands.join(' · ')}
                </div>

                <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5">
                  <SqlHighlightedBlock code={cat.example} className="text-[11px]" />
                </div>

                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {cat.sandboxSupport}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {section === 'datatypes' && (
        <div className="space-y-3">
          {SQL_DATA_TYPE_MATRIX.map((rawRow) => {
            const row = getLocalizedDataTypeRow(rawRow, locale);
            return (
              <div
                key={rawRow.concept}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-2"
              >
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                  {row.concept}
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="rounded bg-slate-50 dark:bg-slate-950/60 px-2.5 py-1.5">
                    <div className="text-slate-400 dark:text-slate-500">SQLite</div>
                    <div className="font-mono font-medium text-teal-700 dark:text-teal-300">
                      {row.sqlite}
                    </div>
                  </div>
                  <div className="rounded bg-slate-50 dark:bg-slate-950/60 px-2.5 py-1.5">
                    <div className="text-slate-400 dark:text-slate-500">PostgreSQL</div>
                    <div className="font-mono font-medium text-teal-700 dark:text-teal-300">
                      {row.postgresql}
                    </div>
                  </div>
                  <div className="rounded bg-slate-50 dark:bg-slate-950/60 px-2.5 py-1.5">
                    <div className="text-slate-400 dark:text-slate-500">MySQL</div>
                    <div className="font-mono font-medium text-teal-700 dark:text-teal-300">
                      {row.mysql}
                    </div>
                  </div>
                  <div className="rounded bg-slate-50 dark:bg-slate-950/60 px-2.5 py-1.5">
                    <div className="text-slate-400 dark:text-slate-500">SQL Server</div>
                    <div className="font-mono font-medium text-teal-700 dark:text-teal-300">
                      {row.tsql}
                    </div>
                  </div>
                  <div className="rounded bg-slate-50 dark:bg-slate-950/60 px-2.5 py-1.5 col-span-2">
                    <div className="text-slate-400 dark:text-slate-500">Oracle SQL</div>
                    <div className="font-mono font-medium text-teal-700 dark:text-teal-300">
                      {row.oracle}
                    </div>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  {row.guidance}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {section === 'dialects' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(SQL_DIALECTS) as SqlDialectId[]).map((id) => {
              const info = getLocalizedDialectInfo(SQL_DIALECTS[id], locale);
              const isSelected = id === activeDialect;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChangeDialect(id)}
                  className={`text-left rounded-lg border p-2.5 transition-colors ${
                    isSelected
                      ? 'border-sky-500 bg-sky-50/70 dark:bg-sky-950/30 dark:border-sky-500'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {info.name}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {info.engineLabel}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-3">
            <div>
              <div className="text-xs font-semibold text-slate-900 dark:text-white">
                {dialect.name} {ui.sqlTypes.syntaxProfileSuffix}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                {dialect.summary}
              </p>
            </div>

            <dl className="space-y-2 text-xs">
              {[
                { label: ui.sqlTypes.rowLimit, val: dialect.limitSyntax },
                { label: ui.sqlTypes.autoIncrementId, val: dialect.autoIncrementType },
                { label: ui.sqlTypes.stringConcat, val: dialect.stringConcat },
                { label: ui.sqlTypes.dateTruncation, val: dialect.dateTrunc },
                { label: ui.sqlTypes.booleanType, val: dialect.booleanType },
                { label: ui.sqlTypes.nullFallback, val: dialect.nullFallback },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 border-t border-slate-100 dark:border-slate-800/70 pt-1.5"
                >
                  <dt className="text-slate-500 dark:text-slate-400">{row.label}</dt>
                  <dd className="font-mono text-[11px] text-slate-800 dark:text-slate-200">
                    {row.val}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {ui.sqlTypes.dialectExampleLabel}
                </span>
                {onInsertSnippet && (
                  <button
                    type="button"
                    onClick={() => onInsertSnippet(dialect.sampleSnippet)}
                    className="text-[11px] font-medium text-sky-600 dark:text-sky-400 hover:underline"
                  >
                    {ui.sqlTypes.loadExample}
                  </button>
                )}
              </div>
              <div className="rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5">
                <SqlHighlightedBlock code={dialect.sampleSnippet} className="text-[11px]" />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
