import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  Play,
  RotateCcw,
  Search,
  Terminal,
  X,
} from 'lucide-react';
import {
  CHEAT_SHEET_CATEGORIES,
  SQL_CHEAT_SHEET_ITEMS,
  SQL_EXECUTION_ORDER,
  type CheatSheetCategory,
  type CheatSheetItem,
} from '../data/cheatSheet';
import { useLocale } from '../i18n/LocaleContext';
import type { DatasetId } from '../types';
import SqlHighlightedBlock from './SqlHighlightedBlock';

interface CheatSheetViewProps {
  initialSearch?: string;
  onTryInSandbox: (datasetId: DatasetId, sql: string) => void;
  onOpenLesson?: (lessonId: string) => void;
}

export default function CheatSheetView({
  initialSearch = '',
  onTryInSandbox,
  onOpenLesson,
}: CheatSheetViewProps) {
  const { isTr, ui } = useLocale();
  const [search, setSearch] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState<'all' | CheatSheetCategory>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (initialSearch) {
      setSearch(initialSearch);
      setSelectedCategory('all');
    }
  }, [initialSearch]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SQL_CHEAT_SHEET_ITEMS.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        item.command,
        item.title,
        item.titleTr,
        item.description,
        item.descriptionTr,
        item.syntax,
        item.exampleSql,
        item.notes,
        item.notesTr,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [search, selectedCategory]);

  const categoryLabels = useMemo(() => {
    const map = new Map<CheatSheetCategory, string>();
    for (const c of CHEAT_SHEET_CATEGORIES) {
      if (c.id !== 'all') {
        map.set(c.id, isTr ? c.labelTr : c.labelEn);
      }
    }
    return map;
  }, [isTr]);

  const handleCopy = async (item: CheatSheetItem) => {
    try {
      await navigator.clipboard.writeText(item.exampleSql);
      setCopiedId(item.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === item.id ? null : prev));
      }, 1500);
    } catch {
      // ignore clipboard error
    }
  };

  return (
    <div className="flex-1 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Header & Search Controls */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-sky-700 dark:text-sky-400 font-semibold">
                {isTr ? 'SQL Hızlı Başvuru Kılavuzu' : 'SQL Quick-Reference Guide'}
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
                {isTr ? 'SQL Komut ve Operatör Özeti' : 'SQL Commands, Operators & Syntax Cheat Sheet'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
                {isTr
                  ? 'Yaygın SQL ifadelerini, karşılaştırma ve mantık operatörlerini, pencere fonksiyonlarını ve sözdizimi kalıplarını arayın; herhangi bir örneği tek tıkla Çalışma Alanında canlı deneyin.'
                  : 'Search common SQL clauses, comparison & logical operators, window functions, and syntax patterns—then copy or launch any example live in the Sandbox.'}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs font-mono tabular-nums text-slate-700 dark:text-slate-300">
                {filteredItems.length}/{SQL_CHEAT_SHEET_ITEMS.length}{' '}
                {isTr ? 'kayıt' : 'entries'}
              </div>
            </div>
          </div>

          {/* Search Input & Category Filters */}
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  isTr
                    ? 'Komut, operatör, sözdizimi veya anahtar kelime ara (ör. JOIN, LIKE, OVER, NULLIF, GROUP BY)...'
                    : 'Search commands, operators, syntax, or keywords (e.g. JOIN, LIKE, OVER, NULLIF, GROUP BY)...'
                }
                aria-label={isTr ? 'SQL kopya kağıdında ara' : 'Search SQL cheat sheet'}
                className="w-full pl-9 pr-9 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label={isTr ? 'Aramayı temizle' : 'Clear search'}
                  className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 absolute right-2 top-1/2 -translate-y-1/2"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CHEAT_SHEET_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {isTr ? cat.labelTr : cat.labelEn}
                </button>
              );
            })}
          </div>
        </div>

        {/* Logical SQL Execution Order Quick Strip */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xs font-semibold text-slate-900 dark:text-white">
              {isTr
                ? 'SQL Mantıksal Yürütme Sırası (Motor Sorguyu Nasıl Değerlendirir)'
                : 'Logical SQL Execution Order (How the Engine Evaluates Clauses)'}
            </h2>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {isTr
                ? 'Yazım sırası SELECT ile başlar; değerlendirme sırası FROM ile başlar.'
                : 'Written order starts with SELECT; evaluation order starts with FROM.'}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-2">
            {SQL_EXECUTION_ORDER.map((step) => (
              <div
                key={step.step}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 px-2.5 py-2 space-y-0.5"
              >
                <div className="font-mono text-[11px] font-semibold text-sky-700 dark:text-sky-400">
                  {step.step}. {step.clause}
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                  {isTr ? step.roleTr : step.roleEn}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Searchable Quick-Reference Table */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          {filteredItems.length === 0 ? (
            <div className="py-12 px-4 text-center space-y-3">
              <Terminal className="w-8 h-8 mx-auto text-slate-400 dark:text-slate-600" />
              <div className="text-sm font-medium text-slate-800 dark:text-slate-200">
                {isTr
                  ? `"${search}" ile eşleşen SQL komutu veya operatör bulunamadı.`
                  : `No SQL commands or operators match "${search}".`}
              </div>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('all');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {isTr ? 'Filtreleri Sıfırla' : 'Reset Filters'}
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 dark:bg-slate-800/70 text-[11px] font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-3 whitespace-nowrap w-56">
                      {isTr ? 'Komut / Operatör' : 'Command / Operator'}
                    </th>
                    <th className="px-4 py-3 whitespace-nowrap w-72">
                      {isTr ? 'Amaç & Sözdizimi Kalıbı' : 'Purpose & Syntax Pattern'}
                    </th>
                    <th className="px-4 py-3 whitespace-nowrap min-w-[300px]">
                      {isTr ? 'Çalıştırılabilir Örnek' : 'Runnable Example'}
                    </th>
                    <th className="px-4 py-3 whitespace-nowrap w-64">
                      {isTr ? 'Eğitmen Notu' : 'Instructor Note'}
                    </th>
                    <th className="px-4 py-3 whitespace-nowrap text-right w-40">
                      {isTr ? 'İşlemler' : 'Actions'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 align-top">
                  {filteredItems.map((item) => {
                    const isCopied = copiedId === item.id;
                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                      >
                        <td className="px-4 py-3.5 space-y-1">
                          <div className="font-mono text-xs font-bold text-sky-700 dark:text-sky-400">
                            {item.command}
                          </div>
                          <div className="text-xs font-semibold text-slate-900 dark:text-white">
                            {isTr ? item.titleTr : item.title}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {categoryLabels.get(item.category)}
                          </div>
                        </td>

                        <td className="px-4 py-3.5 space-y-2">
                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            {isTr ? item.descriptionTr : item.description}
                          </p>
                          <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 px-2.5 py-2">
                            <SqlHighlightedBlock code={item.syntax} className="text-[11px]" />
                          </div>
                        </td>

                        <td className="px-4 py-3.5">
                          <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 px-3 py-2">
                            <SqlHighlightedBlock code={item.exampleSql} className="text-[11px]" />
                          </div>
                        </td>

                        <td className="px-4 py-3.5">
                          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                            {isTr ? item.notesTr : item.notes}
                          </p>
                        </td>

                        <td className="px-4 py-3.5 text-right">
                          <div className="flex flex-col items-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => onTryInSandbox(item.datasetId, item.exampleSql)}
                              className="w-full sm:w-auto px-2.5 py-1.5 rounded-md bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                            >
                              <Play className="w-3 h-3 shrink-0" />
                              {isTr ? 'Alana Aktar' : 'Try in Sandbox'}
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleCopy(item)}
                              className="w-full sm:w-auto px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                            >
                              {isCopied ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                                  {ui.common.copied}
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  {ui.common.copySql}
                                </>
                              )}
                            </button>
                            {onOpenLesson && (
                              <button
                                type="button"
                                onClick={() => onOpenLesson(item.lessonId)}
                                className="w-full sm:w-auto px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-sky-700 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/30 text-[11px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                              >
                                <BookOpen className="w-3 h-3 shrink-0" />
                                {isTr
                                  ? `Ders ${item.lessonId.replace('l', '')}`
                                  : `Lesson ${item.lessonId.replace('l', '')}`}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Operator Precedence & NULL Behavior Reference */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
            <h2 className="text-xs font-semibold text-slate-900 dark:text-white">
              {isTr
                ? 'Operatör Öncelik Sırası (Yüksekten Düşüğe)'
                : 'Operator Precedence (Highest to Lowest)'}
            </h2>
            <ol className="space-y-1 text-xs text-slate-600 dark:text-slate-300 list-decimal list-inside">
              <li>
                <span className="font-mono font-semibold text-slate-900 dark:text-white">( ... )</span>{' '}
                — {isTr ? 'Parantezler her zaman ilk değerlendirilir' : 'Parentheses always evaluate first'}
              </li>
              <li>
                <span className="font-mono font-semibold text-slate-900 dark:text-white">*  /  %</span>{' '}
                — {isTr ? 'Çarpma, bölme, mod alma' : 'Multiplication, division, modulo'}
              </li>
              <li>
                <span className="font-mono font-semibold text-slate-900 dark:text-white">+  -  ||</span>{' '}
                — {isTr ? 'Toplama, çıkarma, metin birleştirme' : 'Addition, subtraction, concatenation'}
              </li>
              <li>
                <span className="font-mono font-semibold text-slate-900 dark:text-white">
                  =  &lt;&gt;  &lt;  &gt;  IN  BETWEEN  LIKE  IS NULL
                </span>{' '}
                — {isTr ? 'Karşılaştırma ve desen koşulları' : 'Comparisons & predicates'}
              </li>
              <li>
                <span className="font-mono font-semibold text-slate-900 dark:text-white">NOT</span> →{' '}
                <span className="font-mono font-semibold text-slate-900 dark:text-white">AND</span> →{' '}
                <span className="font-mono font-semibold text-slate-900 dark:text-white">OR</span> —{' '}
                {isTr ? 'Mantıksal bağlaçlar (AND, OR’dan önce çalışır)' : 'Logical operators (AND binds tighter than OR)'}
              </li>
            </ol>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
            <h2 className="text-xs font-semibold text-slate-900 dark:text-white">
              {isTr
                ? 'NULL Üç Değerli Mantık Kuralları'
                : 'NULL Three-Valued Logic Rules'}
            </h2>
            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
              <li>
                · <code className="font-mono text-slate-900 dark:text-white">NULL = NULL</code> →{' '}
                <span className="font-mono text-amber-700 dark:text-amber-400">UNKNOWN</span>{' '}
                ({isTr ? 'Eşitlik için IS NULL kullanın' : 'Use IS NULL instead'})
              </li>
              <li>
                · <code className="font-mono text-slate-900 dark:text-white">10 + NULL</code> →{' '}
                <span className="font-mono text-amber-700 dark:text-amber-400">NULL</span>{' '}
                ({isTr ? 'Aritmetik öncesi COALESCE(col, 0) uygulayın' : 'Wrap with COALESCE(col, 0) before math'})
              </li>
              <li>
                · <code className="font-mono text-slate-900 dark:text-white">x NOT IN (1, NULL)</code> →{' '}
                <span className="font-mono text-amber-700 dark:text-amber-400">0 {ui.common.rows}</span>{' '}
                ({isTr ? 'Güvenlik için NOT EXISTS kullanın' : 'Use NOT EXISTS for safety'})
              </li>
              <li>
                · <code className="font-mono text-slate-900 dark:text-white">COUNT(*)</code>{' '}
                {isTr ? 'NULL satırları sayar;' : 'counts NULLs;'}{' '}
                <code className="font-mono text-slate-900 dark:text-white">COUNT(col)</code>{' '}
                {isTr ? 'NULL değerleri atlar.' : 'skips NULLs.'}
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
