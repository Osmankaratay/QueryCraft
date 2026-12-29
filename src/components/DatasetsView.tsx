import { useEffect, useState } from 'react';
import { ArrowUpRight, CheckCircle2, Database, Play, Table2 } from 'lucide-react';
import { DATASETS } from '../data/datasets';
import { DATASET_ROW_COUNTS } from '../data/scaleDatasets';
import { useLocale } from '../i18n/LocaleContext';
import { getLocalizedDataset } from '../i18n/catalogTr';
import { executeSql } from '../lib/sqlEngine';
import type { DatasetId, QueryResult } from '../types';

interface DatasetsViewProps {
  exploredDatasets: DatasetId[];
  onExploreDataset: (datasetId: DatasetId) => void;
  onOpenSandbox: (datasetId: DatasetId, starterSql?: string) => void;
}

export default function DatasetsView({
  exploredDatasets,
  onExploreDataset,
  onOpenSandbox,
}: DatasetsViewProps) {
  const { locale, isTr, ui } = useLocale();
  const datasetList = Object.values(DATASETS).map((ds) => getLocalizedDataset(ds, locale));
  const [selectedId, setSelectedId] = useState<DatasetId>('ecommerce');
  const [selectedTable, setSelectedTable] = useState<string>(DATASETS.ecommerce.tables[0].name);
  const [previewData, setPreviewData] = useState<QueryResult | null>(null);
  const [tableRowCount, setTableRowCount] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const activeDataset = getLocalizedDataset(DATASETS[selectedId], locale);

  useEffect(() => {
    onExploreDataset(selectedId);
  }, [selectedId, onExploreDataset]);

  useEffect(() => {
    const firstTable = DATASETS[selectedId].tables[0]?.name;
    if (firstTable) {
      setSelectedTable(firstTable);
    }
  }, [selectedId]);

  useEffect(() => {
    let cancelled = false;
    async function loadTablePreview() {
      if (!selectedTable) return;
      const [res, countRes] = await Promise.all([
        executeSql(selectedId, `SELECT * FROM ${selectedTable} LIMIT 12;`, 'sqlite', locale),
        executeSql(selectedId, `SELECT COUNT(*) AS cnt FROM ${selectedTable};`, 'sqlite', locale),
      ]);
      if (!cancelled) {
        setPreviewData(res);
        const cnt = countRes.rows?.[0]?.[0];
        setTableRowCount(typeof cnt === 'number' ? cnt : null);
      }
    }
    loadTablePreview();
    return () => {
      cancelled = true;
    };
  }, [selectedId, selectedTable, locale]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {isTr ? 'Uygulama İçi Veri Setleri ve Şema Gezgini' : 'In-App Datasets & Schema Explorer'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            {isTr
              ? 'Altı farklı gerçekçi ilişkisel veritabanını keşfedin. Canlı tablo kayıtlarını inceleyin, yabancı anahtar bağlantılarını öğrenin ve 3 veya daha fazla veri seti inceleyerek Veri Kaşifi rozetini açın.'
              : 'Explore six diverse production-style relational databases. Inspect live table records, study foreign-key links, and unlock the Data Explorer badge by inspecting 3 or more datasets.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            onOpenSandbox(
              selectedId,
              `-- ${isTr ? `${activeDataset.name} keşfi` : `Exploring ${activeDataset.name}`}\nSELECT *\nFROM ${selectedTable}\nLIMIT 10;`
            )
          }
          className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
        >
          <Play className="w-4 h-4" />
          {isTr ? `${activeDataset.name} Alanını Aç` : `Open ${activeDataset.name} Sandbox`}
        </button>
      </div>

      {/* Dataset Selector Grid (6 datasets in 3-column grid) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {datasetList.map((ds) => {
          const isSelected = ds.id === selectedId;
          const isExplored = exploredDatasets.includes(ds.id);
          const imgFailed = failedImages[ds.id];
          return (
            <button
              key={ds.id}
              type="button"
              onClick={() => setSelectedId(ds.id)}
              className={`group text-left rounded-xl border overflow-hidden transition-all flex flex-col ${
                isSelected
                  ? 'border-sky-500 ring-1 ring-sky-500/40 bg-white dark:bg-slate-900'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="aspect-[4/3] w-full bg-slate-100 dark:bg-slate-800 overflow-hidden relative">
                {!imgFailed ? (
                  <img
                    src={ds.imageUrl}
                    alt={`${ds.name} ${isTr ? 'alan görseli' : 'domain illustration'}`}
                    referrerPolicy="no-referrer"
                    onError={() => setFailedImages((prev) => ({ ...prev, [ds.id]: true }))}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 text-slate-500 dark:text-slate-400">
                    <Database className="w-8 h-8 mb-1.5" />
                    <span className="text-xs font-medium">{ds.name}</span>
                  </div>
                )}
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono tabular-nums">
                      {ds.domain} · {ds.tables.length} {isTr ? 'tablo' : 'tables'} ·{' '}
                      {DATASET_ROW_COUNTS[ds.id].totalRows.toLocaleString()}+ {ui.common.rows}
                    </span>
                    {isExplored && (
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {isTr ? 'İncelendi' : 'Explored'}
                      </span>
                    )}
                  </div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-1">
                    {ds.name}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                    {ds.summary}
                  </p>
                </div>
                <div className="text-xs font-medium text-sky-600 dark:text-sky-400 pt-1">
                  {isSelected
                    ? isTr
                      ? 'Şu anda aşağıda inceleniyor'
                      : 'Currently inspecting below'
                    : isTr
                    ? 'Şema ve canlı veriyi incele'
                    : 'Inspect schema & live data'}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Live Schema & Row Inspector */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {activeDataset.name} · {isTr ? 'Canlı SQLite Tablo Tarayıcısı' : 'Live SQLite Table Browser'}
            </div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mt-0.5">
              {isTr ? 'İncelenen Tablo:' : 'Inspecting Table:'}{' '}
              <span className="font-mono text-sky-600 dark:text-sky-400">{selectedTable}</span>
              {tableRowCount !== null && (
                <span className="ml-2 text-xs font-mono font-normal tabular-nums text-slate-500 dark:text-slate-400">
                  ({tableRowCount.toLocaleString()} {ui.common.rows})
                </span>
              )}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {activeDataset.tables.map((t) => (
              <button
                key={t.name}
                type="button"
                onClick={() => setSelectedTable(t.name)}
                className={`px-3 py-1.5 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  selectedTable === t.name
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Table2 className="w-3.5 h-3.5" />
                {t.name}
              </button>
            ))}
          </div>
        </div>

        {/* Column dictionary */}
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {activeDataset.tables
              .find((t) => t.name === selectedTable)
              ?.columns.map((col) => (
                <div
                  key={col.name}
                  className="text-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                      {col.name}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {col.type}
                      {col.isPrimaryKey ? ` · ${ui.datasetsView.pkTag}` : ''}
                      {col.foreignKey ? ` · ${ui.datasetsView.fkTag}→${col.foreignKey.table}` : ''}
                    </span>
                  </div>
                  <p className="mt-1 text-slate-600 dark:text-slate-400">{col.description}</p>
                </div>
              ))}
          </div>
        </div>

        {/* Live table preview */}
        <div className="overflow-x-auto">
          {previewData && !previewData.error ? (
            <table className="w-full text-left text-xs font-mono tabular-nums">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300">
                <tr>
                  {previewData.columns.map((col) => (
                    <th
                      key={col}
                      className="px-4 py-2.5 font-medium whitespace-nowrap border-b border-slate-200 dark:border-slate-800"
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {previewData.rows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className="px-4 py-2 whitespace-nowrap text-slate-800 dark:text-slate-200"
                      >
                        {cell === null ? (
                          <span className="italic text-slate-400 dark:text-slate-500">NULL</span>
                        ) : (
                          String(cell)
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-6 text-xs text-slate-500 dark:text-slate-400">
              {ui.datasetsView.loadingPreview}
            </div>
          )}
        </div>

        {/* Sample Exploration Prompts */}
        <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
            {isTr
              ? `${activeDataset.name} İçin Gerçek Dünya Pratik Soruları`
              : `Real-World Practice Questions for ${activeDataset.name}`}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {activeDataset.samplePrompts.map((q, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() =>
                  onOpenSandbox(
                    selectedId,
                    `-- ${isTr ? 'Hedef' : 'Goal'}: ${q}\nSELECT *\nFROM ${selectedTable}\nLIMIT 10;`
                  )
                }
                className="text-left p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-sky-400 dark:hover:border-sky-600 transition-colors flex items-start justify-between gap-2"
              >
                <span className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{q}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

