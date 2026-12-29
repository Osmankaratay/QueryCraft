import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Clock,
  Database,
  Play,
  RotateCcw,
  ShieldCheck,
  Timer,
  Trophy,
} from 'lucide-react';
import { CHALLENGES } from '../data/curriculum';
import { DATASETS } from '../data/datasets';
import { useLocale } from '../i18n/LocaleContext';
import { getLocalizedChallenge } from '../i18n/challengesTr';
import { executeSql, verifyQueryResult } from '../lib/sqlEngine';
import type { Challenge, QueryResult, SkillTier, VerificationResult } from '../types';
import SchemaExplorer from './SchemaExplorer';
import SqlCodeEditor from './SqlCodeEditor';

type InterviewTrack = 'foundations' | 'analyst' | 'senior';

interface ExamQuestionState {
  challenge: Challenge;
  sql: string;
  passed: boolean;
  attempts: number;
  lastResult: QueryResult | null;
  lastVerification: VerificationResult | null;
}

const TRACK_TIERS: Record<InterviewTrack, SkillTier[]> = {
  foundations: [1, 2],
  analyst: [2, 3, 4],
  senior: [1, 2, 3, 4, 5],
};

function pickRandomChallenges(track: InterviewTrack, count: number): Challenge[] {
  const allowed = new Set(TRACK_TIERS[track]);
  const pool = [...CHALLENGES.filter((c) => allowed.has(c.tier))];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(count, pool.length));
}

function formatClock(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function MockInterviewView() {
  const { locale, isTr } = useLocale();
  const [phase, setPhase] = useState<'setup' | 'running' | 'summary'>('setup');
  const [track, setTrack] = useState<InterviewTrack>('analyst');
  const [durationMinutes, setDurationMinutes] = useState<number>(20);
  const [questionCount, setQuestionCount] = useState<number>(4);

  const [questions, setQuestions] = useState<ExamQuestionState[]>([]);
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [startedAtMs, setStartedAtMs] = useState<number>(0);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [showSchema, setShowSchema] = useState<boolean>(false);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [revealedSolutionIds, setRevealedSolutionIds] = useState<Record<string, boolean>>({});
  const editorRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (phase !== 'running') return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setElapsedSeconds(Math.round((Date.now() - startedAtMs) / 1000));
          setPhase('summary');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, startedAtMs]);

  const activeQuestion = questions[activeIdx];
  const localizedActive = useMemo(
    () => (activeQuestion ? getLocalizedChallenge(activeQuestion.challenge, locale) : null),
    [activeQuestion, locale]
  );

  const handleStartExam = () => {
    const picked = pickRandomChallenges(track, questionCount);
    setQuestions(
      picked.map((c) => ({
        challenge: c,
        sql: c.starterSql || 'SELECT ',
        passed: false,
        attempts: 0,
        lastResult: null,
        lastVerification: null,
      }))
    );
    setActiveIdx(0);
    setSecondsLeft(durationMinutes * 60);
    setStartedAtMs(Date.now());
    setElapsedSeconds(0);
    setShowSchema(false);
    setRevealedSolutionIds({});
    setPhase('running');
  };

  const handleFinishEarly = () => {
    setElapsedSeconds(Math.round((Date.now() - startedAtMs) / 1000));
    setPhase('summary');
  };

  const updateCurrentSql = (sql: string) => {
    setQuestions((prev) =>
      prev.map((q, idx) => (idx === activeIdx ? { ...q, sql } : q))
    );
  };

  const handleRunOnly = async () => {
    if (!activeQuestion) return;
    setIsRunning(true);
    try {
      const res = await executeSql(
        activeQuestion.challenge.datasetId,
        activeQuestion.sql,
        'sqlite',
        locale
      );
      setQuestions((prev) =>
        prev.map((q, idx) => (idx === activeIdx ? { ...q, lastResult: res } : q))
      );
    } finally {
      setIsRunning(false);
    }
  };

  const handleCheckAnswer = async () => {
    if (!activeQuestion) return;
    setIsRunning(true);
    try {
      const ch = activeQuestion.challenge;
      const res = await executeSql(ch.datasetId, activeQuestion.sql, 'sqlite', locale);
      const ver = await verifyQueryResult(
        ch.datasetId,
        activeQuestion.sql,
        ch.solutionSql,
        ch.expectedColumns,
        ch.requiresOrder,
        'sqlite',
        locale
      );
      setQuestions((prev) =>
        prev.map((q, idx) =>
          idx === activeIdx
            ? {
                ...q,
                attempts: q.attempts + 1,
                passed: q.passed || ver.passed,
                lastResult: res,
                lastVerification: ver,
              }
            : q
        )
      );
    } finally {
      setIsRunning(false);
    }
  };

  if (phase === 'setup') {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-sky-400">
            <Timer className="w-4 h-4" />
            {isTr ? 'Süreli SQL Teknik Mülakat Simülasyonu' : 'Timed SQL Technical Interview Simulation'}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {isTr ? 'Deneme SQL Mülakatı' : 'SQL Mock Interview'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {isTr
              ? 'Gerçek teknik mülakat koşullarını çevrimdışı olarak test edin: ipuçları ve çözümler sınav bitene kadar kilitlidir. Süre dolduğunda beceri bazlı puan raporu alırsınız.'
              : 'Practice under real technical interview conditions 100% offline: hints and reference solutions stay locked until you submit, followed by a per-topic readiness report.'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {isTr ? 'Zorluk Seviyesi' : 'Interview Level'}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(
                [
                  {
                    id: 'foundations',
                    title: isTr ? 'Temel (Seviye 1–2)' : 'Foundations (Tier 1–2)',
                    desc: isTr ? 'SELECT, WHERE, GROUP BY' : 'SELECT, WHERE, GROUP BY',
                  },
                  {
                    id: 'analyst',
                    title: isTr ? 'Analist (Seviye 2–4)' : 'Core Analyst (Tier 2–4)',
                    desc: isTr ? 'JOIN, Alt Sorgu, CTE' : 'JOINs, Subqueries, CTEs',
                  },
                  {
                    id: 'senior',
                    title: isTr ? 'Kıdemli (Seviye 1–5)' : 'Senior Full-Stack (Tier 1–5)',
                    desc: isTr ? 'Window Fonksiyonları + Optimizasyon' : 'Window Functions + Optimization',
                  },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTrack(opt.id)}
                  className={`text-left rounded-lg border p-3.5 transition-colors ${
                    track === opt.id
                      ? 'border-sky-500 bg-sky-50/70 dark:bg-sky-950/40'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">
                    {opt.title}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    {opt.desc}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {isTr ? 'Süre Limiti' : 'Time Limit'}
              </label>
              <div className="flex items-center gap-2">
                {[15, 20, 30].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setDurationMinutes(m)}
                    className={`flex-1 py-2 rounded-lg border text-xs font-mono font-semibold transition-colors ${
                      durationMinutes === m
                        ? 'border-sky-500 bg-sky-600 text-white'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {m} {isTr ? 'dk' : 'min'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {isTr ? 'Soru Sayısı' : 'Question Count'}
              </label>
              <div className="flex items-center gap-2">
                {[3, 4, 5].map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setQuestionCount(cnt)}
                    className={`flex-1 py-2 rounded-lg border text-xs font-mono font-semibold transition-colors ${
                      questionCount === cnt
                        ? 'border-sky-500 bg-sky-600 text-white'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {cnt} {isTr ? 'soru' : 'Qs'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between gap-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>
                {isTr
                  ? 'İpuçları ve çözümler sınav boyunca gizlidir'
                  : 'Hints and solutions stay locked during the exam'}
              </span>
            </div>
            <button
              type="button"
              onClick={handleStartExam}
              className="px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5" />
              {isTr ? 'Mülakatı Başlat' : 'Start Mock Interview'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'summary') {
    const passedCount = questions.filter((q) => q.passed).length;
    const scorePct = questions.length > 0 ? Math.round((passedCount / questions.length) * 100) : 0;
    const verdict =
      scorePct >= 80
        ? isTr
          ? 'Güçlü Başarı (İşe Alım Hazır)'
          : 'Strong Hire Readiness'
        : scorePct >= 50
        ? isTr
          ? 'İyi Temel — İleri Pratik Önerilir'
          : 'Solid Foundation — Keep Sharpening'
        : isTr
        ? 'Daha Fazla Pratik Gerekli'
        : 'Needs Focused Review';

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400">
              <Trophy className="w-4 h-4" />
              {isTr ? 'Mülakat Sonuç Raporu' : 'Mock Interview Report'}
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              {passedCount} / {questions.length} {isTr ? 'Soru Geçildi' : 'Passed'} ({scorePct}%)
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {verdict} · {isTr ? 'Kullanılan süre' : 'Time used'}: {formatClock(elapsedSeconds)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {isTr ? 'Yeni Mülakat Başlat' : 'Start New Interview'}
          </button>
        </div>

        <div className="space-y-3">
          {questions.map((q, idx) => {
            const loc = getLocalizedChallenge(q.challenge, locale);
            const revealed = Boolean(revealedSolutionIds[q.challenge.id]);
            return (
              <div
                key={q.challenge.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {q.passed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
                    )}
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      Q{idx + 1}. {loc.title}
                    </span>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {loc.topic}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="font-mono text-slate-500 dark:text-slate-400">
                      {q.attempts} {isTr ? 'deneme' : 'attempt(s)'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedSolutionIds((prev) => ({
                          ...prev,
                          [q.challenge.id]: !prev[q.challenge.id],
                        }))
                      }
                      className="text-sky-600 dark:text-sky-400 font-medium hover:underline"
                    >
                      {revealed
                        ? isTr
                          ? 'Çözümü Gizle'
                          : 'Hide Reference SQL'
                        : isTr
                        ? 'Referans Çözümü Gör'
                        : 'View Reference SQL'}
                    </button>
                  </div>
                </div>
                {revealed && (
                  <pre className="rounded-lg bg-slate-950 text-slate-100 p-3 text-xs font-mono overflow-x-auto">
                    {q.challenge.solutionSql}
                  </pre>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (!activeQuestion || !localizedActive) return null;
  const activeDataset = DATASETS[activeQuestion.challenge.datasetId];
  const isLowTime = secondsLeft <= 120;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 space-y-4">
      {/* Top Exam Bar */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto">
          {questions.map((q, idx) => (
            <button
              key={q.challenge.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                idx === activeIdx
                  ? 'bg-sky-600 text-white'
                  : q.passed
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              Q{idx + 1}
              {q.passed && <CheckCircle2 className="w-3 h-3" />}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-xs font-bold tabular-nums ${
              isLowTime
                ? 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            {formatClock(secondsLeft)}
          </div>
          <button
            type="button"
            onClick={handleFinishEarly}
            className="px-3.5 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 transition-opacity"
          >
            {isTr ? 'Sınavı Bitir' : 'Finish Exam'}
          </button>
        </div>
      </div>

      {/* Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Prompt & Schema */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-sky-600 dark:text-sky-400 font-semibold">
              Q{activeIdx + 1} · {localizedActive.topic}
            </span>
            <button
              type="button"
              onClick={() => setShowSchema((s) => !s)}
              className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1"
            >
              <Database className="w-3 h-3 text-sky-500" />
              {showSchema
                ? isTr
                  ? 'Soru Metni'
                  : 'Prompt'
                : isTr
                ? 'Şema / ER'
                : 'Schema / ER'}
            </button>
          </div>

          {showSchema ? (
            <SchemaExplorer dataset={activeDataset} />
          ) : (
            <div className="space-y-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {localizedActive.title}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {localizedActive.realWorldContext}
              </p>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3 text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                {localizedActive.prompt}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                <strong className="text-slate-700 dark:text-slate-300">
                  {isTr ? 'Beklenen Sütunlar:' : 'Expected Columns:'}
                </strong>{' '}
                <span className="font-mono">{activeQuestion.challenge.expectedColumns.join(', ')}</span>
              </div>
            </div>
          )}
        </div>

        {/* Right: Editor & Results */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col">
          <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              SQLite · {activeDataset.name}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRunOnly}
                disabled={isRunning}
                className="px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
              >
                <Play className="w-3 h-3 text-sky-500" />
                {isTr ? 'Çalıştır' : 'Run'}
              </button>
              <button
                type="button"
                onClick={handleCheckAnswer}
                disabled={isRunning}
                className="px-3.5 py-1.5 rounded-md bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Award className="w-3.5 h-3.5" />
                {isTr ? 'Cevabı Kontrol Et' : 'Check Answer'}
              </button>
            </div>
          </div>

          <SqlCodeEditor
            value={activeQuestion.sql}
            onChange={updateCurrentSql}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                e.preventDefault();
                void handleRunOnly();
              }
            }}
            textareaRef={editorRef}
            diagnostics={[]}
            dataset={activeDataset}
            containerClassName="h-52"
          />

          <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3 max-h-72 overflow-y-auto">
            {activeQuestion.lastVerification && (
              <div
                className={`rounded-lg border px-3 py-2 text-xs flex items-center gap-2 ${
                  activeQuestion.lastVerification.passed
                    ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                    : 'border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                }`}
              >
                {activeQuestion.lastVerification.passed ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{activeQuestion.lastVerification.summary}</span>
              </div>
            )}

            {activeQuestion.lastResult?.error ? (
              <div className="rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3 text-xs font-mono text-red-700 dark:text-red-300">
                {activeQuestion.lastResult.error}
              </div>
            ) : activeQuestion.lastResult ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs font-mono">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      {activeQuestion.lastResult.columns.map((c) => (
                        <th key={c} className="py-1.5 px-2 font-semibold">
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    {activeQuestion.lastResult.rows.slice(0, 20).map((row, rIdx) => (
                      <tr key={rIdx}>
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className="py-1.5 px-2 text-slate-800 dark:text-slate-200">
                            {cell === null ? <span className="text-slate-400">NULL</span> : String(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-slate-400">
                {isTr
                  ? 'Sorgunuzu test etmek için Çalıştır’a veya doğrulamak için Cevabı Kontrol Et’e tıklayın.'
                  : 'Click Run to preview output or Check Answer to verify your query.'}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
