import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Database, ExternalLink } from 'lucide-react';
import { useLocale } from '../i18n/LocaleContext';
import {
  getSqlAutocompleteSuggestions,
  type SqlAutocompleteItem,
  type SqlAutocompleteKind,
  type SqlAutocompleteSchemaTarget,
} from '../lib/sqlAutocomplete';
import { SQL_TOKEN_CLASSES, tokenizeSqlHighlight, type SqlTokenKind } from '../lib/sqlHighlight';
import type { SqlLintIssue } from '../lib/sqlLinter';
import type { DatasetDefinition } from '../types';

interface SqlCodeEditorProps {
  value: string;
  onChange: (next: string) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  textareaRef?: React.RefObject<HTMLTextAreaElement | null>;
  ariaLabel?: string;
  minLines?: number;
  containerClassName?: string;
  diagnostics?: SqlLintIssue[];
  dataset?: DatasetDefinition;
  onOpenLesson?: (lessonId: string) => void;
  onInspectSchema?: (target: SqlAutocompleteSchemaTarget) => void;
}

interface HighlightSegment {
  text: string;
  kind: SqlTokenKind;
  severity: 'error' | 'warning' | null;
}

function buildSegments(
  value: string,
  diagnostics: SqlLintIssue[]
): HighlightSegment[] {
  const tokens = tokenizeSqlHighlight(value);
  if (diagnostics.length === 0) {
    return tokens.map((t) => ({ text: t.text, kind: t.kind, severity: null }));
  }

  const segments: HighlightSegment[] = [];
  let offset = 0;

  for (const tok of tokens) {
    const tokStart = offset;
    const tokEnd = offset + tok.text.length;
    offset = tokEnd;

    const overlapping = diagnostics.filter(
      (d) => d.start < tokEnd && d.end > tokStart
    );

    if (overlapping.length === 0 || tok.text === '\n') {
      segments.push({ text: tok.text, kind: tok.kind, severity: null });
      continue;
    }

    const cuts = new Set<number>([tokStart, tokEnd]);
    for (const d of overlapping) {
      if (d.start > tokStart && d.start < tokEnd) cuts.add(d.start);
      if (d.end > tokStart && d.end < tokEnd) cuts.add(d.end);
    }

    const sortedCuts = Array.from(cuts).sort((a, b) => a - b);
    for (let i = 0; i < sortedCuts.length - 1; i++) {
      const segStart = sortedCuts[i];
      const segEnd = sortedCuts[i + 1];
      const slice = tok.text.slice(segStart - tokStart, segEnd - tokStart);
      if (!slice) continue;

      if (slice.includes('\n')) {
        segments.push({ text: slice, kind: tok.kind, severity: null });
        continue;
      }

      const active = overlapping.filter(
        (d) => d.start < segEnd && d.end > segStart
      );
      const severity = active.some((d) => d.severity === 'error')
        ? 'error'
        : active.length > 0
        ? 'warning'
        : null;

      segments.push({ text: slice, kind: tok.kind, severity });
    }
  }

  return segments;
}

const KIND_STYLES: Record<SqlAutocompleteKind, { tag: string; cls: string }> = {
  table: { tag: 'TBL', cls: 'text-sky-700 dark:text-sky-400' },
  column: { tag: 'COL', cls: 'text-emerald-700 dark:text-emerald-400' },
  alias: { tag: 'ALS', cls: 'text-teal-700 dark:text-teal-400' },
  cte: { tag: 'CTE', cls: 'text-indigo-700 dark:text-indigo-400' },
  function: { tag: 'FN', cls: 'text-violet-700 dark:text-violet-400' },
  keyword: { tag: 'KW', cls: 'text-amber-700 dark:text-amber-400' },
};

function measureMonospaceWidth(text: string, textarea: HTMLTextAreaElement): number {
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const style = window.getComputedStyle(textarea);
      ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      return ctx.measureText(text).width;
    }
  } catch {
    // fallback below
  }
  return text.length * 7.8;
}

export default function SqlCodeEditor({
  value,
  onChange,
  onKeyDown,
  textareaRef,
  ariaLabel,
  minLines = 8,
  containerClassName = 'min-h-[210px] max-h-[280px]',
  diagnostics = [],
  dataset,
  onOpenLesson,
  onInspectSchema,
}: SqlCodeEditorProps) {
  const { isTr } = useLocale();
  const resolvedAriaLabel = ariaLabel ?? (isTr ? 'SQL Sorgu Editörü' : 'SQL Query Editor');
  const internalRef = useRef<HTMLTextAreaElement | null>(null);
  const activeRef = textareaRef ?? internalRef;
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const preRef = useRef<HTMLPreElement | null>(null);
  const gutterRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const [acState, setAcState] = useState<{
    items: SqlAutocompleteItem[];
    replaceStart: number;
    replaceEnd: number;
    selectedIndex: number;
    top: number;
    left: number;
  } | null>(null);

  const segments = useMemo(
    () => buildSegments(value, diagnostics),
    [value, diagnostics]
  );
  const lineCount = Math.max(minLines, value.split('\n').length);

  const errorLines = useMemo(() => {
    const map = new Map<number, 'error' | 'warning'>();
    for (const d of diagnostics) {
      const prev = map.get(d.line);
      if (prev !== 'error') {
        map.set(d.line, d.severity);
      }
    }
    return map;
  }, [diagnostics]);

  const computePopupCoords = useCallback(
    (sqlText: string, cursorPos: number): { top: number; left: number } => {
      const ta = activeRef.current;
      const wrapper = wrapperRef.current;
      const before = sqlText.slice(0, cursorPos);
      const lines = before.split('\n');
      const lineIdx = lines.length - 1;
      const lineText = lines[lineIdx] ?? '';
      const lineHeight = 24;
      const paddingTop = 12;
      const paddingLeft = 12;
      const gutterWidth = 40;
      const scrollTop = ta?.scrollTop ?? 0;
      const scrollLeft = ta?.scrollLeft ?? 0;

      const textWidth = ta ? measureMonospaceWidth(lineText, ta) : lineText.length * 7.8;
      const rawLeft = gutterWidth + paddingLeft + textWidth - scrollLeft;
      const rawTop = paddingTop + (lineIdx + 1) * lineHeight - scrollTop + 2;

      const maxWidth = wrapper?.clientWidth ?? 560;
      const popupWidth = 280;
      const clampedLeft = Math.max(gutterWidth + 4, Math.min(rawLeft, Math.max(gutterWidth + 4, maxWidth - popupWidth - 8)));
      const maxTop = (wrapper?.clientHeight ?? 240) - 4;
      const clampedTop = Math.max(28, Math.min(rawTop, maxTop));

      return { top: clampedTop, left: clampedLeft };
    },
    [activeRef]
  );

  const updateAutocomplete = useCallback(
    (nextSql: string, cursorPos: number, force = false) => {
      const res = getSqlAutocompleteSuggestions(nextSql, cursorPos, dataset, force);
      if (!res || res.items.length === 0) {
        setAcState(null);
        return;
      }
      const coords = computePopupCoords(nextSql, cursorPos);
      setAcState({
        items: res.items,
        replaceStart: res.replaceStart,
        replaceEnd: res.replaceEnd,
        selectedIndex: 0,
        top: coords.top,
        left: coords.left,
      });
    },
    [dataset, computePopupCoords]
  );

  const acceptAutocomplete = useCallback(
    (item: SqlAutocompleteItem) => {
      if (!acState) return;
      const nextValue =
        value.slice(0, acState.replaceStart) +
        item.insertText +
        value.slice(acState.replaceEnd);
      const nextCursor =
        acState.replaceStart + (item.cursorOffset ?? item.insertText.length);

      onChange(nextValue);

      window.requestAnimationFrame(() => {
        const ta = activeRef.current;
        if (ta) {
          ta.focus();
          ta.setSelectionRange(nextCursor, nextCursor);
        }
        // If user accepted an alias like "o.", immediately suggest its columns!
        if (item.kind === 'alias' && item.insertText.endsWith('.')) {
          updateAutocomplete(nextValue, nextCursor, false);
        } else {
          setAcState(null);
        }
      });
    },
    [acState, value, onChange, activeRef, updateAutocomplete]
  );

  useEffect(() => {
    setAcState(null);
  }, [dataset?.id]);

  useEffect(() => {
    if (!acState || !listRef.current) return;
    const activeEl = listRef.current.children[acState.selectedIndex] as HTMLElement | undefined;
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [acState?.selectedIndex]);

  const handleScroll = () => {
    const ta = activeRef.current;
    if (!ta) return;
    if (preRef.current) {
      preRef.current.scrollTop = ta.scrollTop;
      preRef.current.scrollLeft = ta.scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = ta.scrollTop;
    }
    if (acState) {
      const coords = computePopupCoords(value, ta.selectionStart ?? value.length);
      setAcState((prev) => (prev ? { ...prev, top: coords.top, left: coords.left } : null));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const nextVal = e.target.value;
    const cursorPos = e.target.selectionStart ?? nextVal.length;
    onChange(nextVal);
    updateAutocomplete(nextVal, cursorPos, false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Ctrl + Space triggers autocomplete manually
    if (e.ctrlKey && e.code === 'Space') {
      e.preventDefault();
      const cursorPos = e.currentTarget.selectionStart ?? value.length;
      updateAutocomplete(value, cursorPos, true);
      return;
    }

    if (acState && acState.items.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setAcState((prev) =>
          prev
            ? { ...prev, selectedIndex: (prev.selectedIndex + 1) % prev.items.length }
            : null
        );
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setAcState((prev) =>
          prev
            ? {
                ...prev,
                selectedIndex:
                  (prev.selectedIndex - 1 + prev.items.length) % prev.items.length,
              }
            : null
        );
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setAcState(null);
        return;
      }
      if (
        (e.key === 'Tab' || e.key === 'Enter') &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.shiftKey &&
        !e.altKey
      ) {
        e.preventDefault();
        e.stopPropagation();
        const item = acState.items[acState.selectedIndex];
        if (item) acceptAutocomplete(item);
        return;
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        setAcState(null);
      }
    }

    onKeyDown?.(e);
  };

  return (
    <div
      ref={wrapperRef}
      className={`relative flex border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 ${containerClassName}`}
    >
      {/* Synced Line Number Gutter with Lint Line Indicators */}
      <div
        ref={gutterRef}
        aria-hidden="true"
        className="w-10 py-3 pr-2 text-right font-mono text-xs leading-6 text-slate-400 dark:text-slate-600 select-none bg-slate-50 dark:bg-slate-900/50 border-r border-slate-200 dark:border-slate-800 overflow-hidden shrink-0"
      >
        {Array.from({ length: lineCount }, (_, i) => {
          const lineNum = i + 1;
          const lineSev = errorLines.get(lineNum);
          return (
            <div
              key={i}
              className={
                lineSev === 'error'
                  ? 'text-red-600 dark:text-red-400 font-semibold'
                  : lineSev === 'warning'
                  ? 'text-amber-600 dark:text-amber-400 font-semibold'
                  : ''
              }
            >
              {lineNum}
            </div>
          );
        })}
      </div>

      {/* Layered Highlight + Wavy Lint Backdrop + Transparent Native Textarea */}
      <div className="relative flex-1 min-w-0 overflow-hidden">
        <pre
          ref={preRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 m-0 p-3 font-mono text-xs sm:text-[13px] leading-6 whitespace-pre overflow-hidden select-none"
        >
          {segments.map((seg, idx) => {
            const colorCls =
              seg.kind === 'whitespace' ? '' : SQL_TOKEN_CLASSES[seg.kind];
            const lintCls =
              seg.severity === 'error'
                ? 'underline decoration-wavy decoration-red-500 dark:decoration-red-400 decoration-from-font underline-offset-4 bg-red-500/10 rounded-[2px]'
                : seg.severity === 'warning'
                ? 'underline decoration-wavy decoration-amber-500 dark:decoration-amber-400 decoration-from-font underline-offset-4'
                : '';

            if (!colorCls && !lintCls) {
              return <React.Fragment key={idx}>{seg.text}</React.Fragment>;
            }
            return (
              <span key={idx} className={`${colorCls} ${lintCls}`.trim()}>
                {seg.text}
              </span>
            );
          })}
          {value.endsWith('\n') ? ' ' : ''}
        </pre>

        <textarea
          ref={activeRef}
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onScroll={handleScroll}
          onClick={() => setAcState(null)}
          onBlur={() => setAcState(null)}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          wrap="off"
          aria-label={resolvedAriaLabel}
          className="sql-editor relative z-10 w-full h-full resize-none bg-transparent p-3 font-mono text-xs sm:text-[13px] leading-6 whitespace-pre overflow-auto text-transparent caret-slate-900 dark:caret-slate-100 selection:bg-sky-500/25 focus:outline-none"
        />
      </div>

      {/* Context-Aware SQL Autocomplete Popover */}
      {acState && acState.items.length > 0 && (
        <div
          role="listbox"
          aria-label={isTr ? 'SQL Otomatik Tamamlama' : 'SQL Autocomplete'}
          style={{ top: acState.top, left: acState.left }}
          className="absolute z-40 w-[348px] max-w-[calc(100%-36px)] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl overflow-hidden"
        >
          <div ref={listRef} className="max-h-56 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/70">
            {acState.items.map((item, idx) => {
              const isSelected = idx === acState.selectedIndex;
              const kindStyle = KIND_STYLES[item.kind];
              const canInspectSchema = Boolean(item.schemaTarget && onInspectSchema);
              const canOpenLesson = Boolean(!canInspectSchema && item.lessonId && onOpenLesson);
              return (
                <div
                  key={item.id}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() =>
                    setAcState((prev) => (prev ? { ...prev, selectedIndex: idx } : null))
                  }
                  className={`w-full px-2.5 py-1.5 flex items-center justify-between gap-2 text-xs transition-colors ${
                    isSelected
                      ? 'bg-sky-50 dark:bg-sky-950/60 text-slate-900 dark:text-white'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      acceptAutocomplete(item);
                    }}
                    className="flex-1 min-w-0 text-left flex items-center justify-between gap-2"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className={`font-mono text-[10px] font-semibold w-7 shrink-0 ${kindStyle.cls}`}>
                        {kindStyle.tag}
                      </span>
                      <span className="font-mono font-medium truncate">{item.label}</span>
                    </span>
                    {item.detail && (
                      <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500 truncate max-w-[105px] shrink-0">
                        {item.detail}
                      </span>
                    )}
                  </button>

                  {canInspectSchema && item.schemaTarget && (
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setAcState(null);
                        onInspectSchema?.(item.schemaTarget!);
                      }}
                      title={
                        isTr
                          ? `Şemada göster: ${item.schemaTarget.tableName}${item.schemaTarget.columnName ? `.${item.schemaTarget.columnName}` : ''}`
                          : `Show in Schema: ${item.schemaTarget.tableName}${item.schemaTarget.columnName ? `.${item.schemaTarget.columnName}` : ''}`
                      }
                      className="inline-flex items-center gap-1 text-[10px] font-medium text-sky-700 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0 pl-1 border-l border-slate-200 dark:border-slate-700"
                    >
                      <Database className="w-2.5 h-2.5 shrink-0" />
                      <span>{isTr ? 'Şema' : 'Schema'}</span>
                      <ExternalLink className="w-2.5 h-2.5 shrink-0 opacity-75" />
                    </button>
                  )}

                  {canOpenLesson && item.lessonId && (
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setAcState(null);
                        onOpenLesson?.(item.lessonId!);
                      }}
                      title={
                        isTr
                          ? `İlgili dersi aç (${item.label})`
                          : `Open related lesson (${item.label})`
                      }
                      className="inline-flex items-center gap-1 text-[10px] font-medium text-violet-700 dark:text-violet-400 hover:underline whitespace-nowrap shrink-0 pl-1 border-l border-slate-200 dark:border-slate-700"
                    >
                      <BookOpen className="w-2.5 h-2.5 shrink-0" />
                      <span>{isTr ? 'Ders' : 'Lesson'}</span>
                      <ExternalLink className="w-2.5 h-2.5 shrink-0 opacity-75" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          <div className="px-2.5 py-1 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[10px] font-mono text-slate-400 dark:text-slate-500">
            <span>{isTr ? 'Otomatik Doldurma · Şema/Ders Bağlantılı' : 'Autocomplete · Linked to Schema & Lessons'}</span>
            <span>↑↓ · Tab/↵ · Esc</span>
          </div>
        </div>
      )}
    </div>
  );
}
