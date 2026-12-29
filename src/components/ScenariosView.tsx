import { useState } from 'react';
import { Briefcase, CheckCircle2, Compass, Play, Plus, Trash2, X } from 'lucide-react';
import { CAREER_SCENARIO_PACKS } from '../data/curriculum';
import { DATASETS } from '../data/datasets';
import { generateTailoredScenario, LEARNING_GOALS } from '../data/practiceTemplates';
import { useLocale } from '../i18n/LocaleContext';
import {
  getLocalizedCareerPack,
  getLocalizedDataset,
  getLocalizedTailoredScenario,
  localizeDifficulty,
  localizeLearningGoal,
} from '../i18n/catalogTr';
import { executeSql } from '../lib/sqlEngine';
import type {
  CareerScenarioPack,
  CustomScenario,
  DatasetId,
  LearningGoal,
  QueryResult,
} from '../types';

interface ScenariosViewProps {
  customScenarios: CustomScenario[];
  solvedCustomIds: string[];
  solvedChallengeIds: string[];
  currentUserId: string;
  currentUserName: string;
  onLaunchPack: (pack: CareerScenarioPack) => void;
  onLaunchCustomScenario: (scenario: CustomScenario) => void;
  onCreateScenario: (payload: {
    title: string;
    datasetId: DatasetId;
    goalCategory: string;
    difficulty: CustomScenario['difficulty'];
    prompt: string;
    starterSql: string;
    solutionSql: string;
    hint: string;
  }) => Promise<void>;
  onDeleteScenario: (id: string) => Promise<void>;
}

export default function ScenariosView({
  customScenarios,
  solvedCustomIds,
  solvedChallengeIds,
  currentUserId,
  onLaunchPack,
  onLaunchCustomScenario,
  onCreateScenario,
  onDeleteScenario,
}: ScenariosViewProps) {
  const { locale, isTr, ui } = useLocale();
  const [tailorDataset, setTailorDataset] = useState<DatasetId>('ecommerce');
  const [tailorGoal, setTailorGoal] = useState<LearningGoal>('Multi-Table Joins');

  const [showBuilder, setShowBuilder] = useState(false);
  const [title, setTitle] = useState('');
  const [datasetId, setDatasetId] = useState<DatasetId>('ecommerce');
  const [goalCategory, setGoalCategory] = useState('Joins & Revenue');
  const [difficulty, setDifficulty] = useState<CustomScenario['difficulty']>('Intermediate');
  const [prompt, setPrompt] = useState('');
  const [starterSql, setStarterSql] = useState('SELECT \nFROM \nWHERE ');
  const [solutionSql, setSolutionSql] = useState(
    'SELECT category, COUNT(*) AS sku_count\nFROM products\nGROUP BY category\nORDER BY sku_count DESC;'
  );
  const [hint, setHint] = useState('');
  const [testResult, setTestResult] = useState<QueryResult | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const previewTailored = generateTailoredScenario(tailorDataset, tailorGoal);
  const displayTailored = getLocalizedTailoredScenario(previewTailored, locale);
  const tailoredDatasetInfo = getLocalizedDataset(DATASETS[tailorDataset], locale);

  const handleTestSolution = async () => {
    setFormError(null);
    const res = await executeSql(datasetId, solutionSql, 'sqlite', locale);
    setTestResult(res);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!title.trim() || !prompt.trim() || !solutionSql.trim()) {
      setFormError(
        isTr
          ? 'Lütfen bir senaryo başlığı, görev açıklaması ve doğrulanmış çözüm SQL’i girin.'
          : 'Please provide a scenario title, problem prompt, and verified solution SQL.'
      );
      return;
    }

    const res = await executeSql(datasetId, solutionSql, 'sqlite', locale);
    if (res.error || res.columns.length === 0) {
      setTestResult(res);
      setFormError(
        isTr
          ? 'Referans Çözüm SQL’iniz kaydedilmeden önce hatasız çalışmalı ve sütun döndürmelidir.'
          : 'Your Reference Solution SQL must execute cleanly and return columns before saving.'
      );
      return;
    }

    setIsSaving(true);
    try {
      await onCreateScenario({
        title: title.trim(),
        datasetId,
        goalCategory: goalCategory.trim() || 'Custom Practice',
        difficulty,
        prompt: prompt.trim(),
        starterSql: starterSql.trim() || 'SELECT ',
        solutionSql: solutionSql.trim(),
        hint:
          hint.trim() ||
          (isTr
            ? 'Veri seti şemasını inceleyin ve Yürütme Görselleştirici ile ara ifadeleri test edin.'
            : 'Examine the dataset schema and test intermediate clauses with the Execution Visualizer.'),
      });
      setTitle('');
      setPrompt('');
      setHint('');
      setTestResult(null);
      setShowBuilder(false);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : isTr ? 'Senaryo kaydedilemedi.' : 'Unable to save scenario.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {isTr ? 'Pratik Senaryolar ve Özel Alıştırma Stüdyosu' : 'Practice Scenarios & Tailored Drill Studio'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            {isTr
              ? 'Herhangi bir veri seti ve öğrenme hedefi için kişiselleştirilmiş SQL alıştırmaları üretin, kariyer rolü paketlerine katılın veya kendi doğrulanmış senaryolarınızı oluşturun.'
              : 'Generate tailored SQL practice drills for any dataset and learning goal, step into career role tracks, or author your own verified custom scenarios.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowBuilder((v) => !v)}
          className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
        >
          {showBuilder ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showBuilder
            ? isTr
              ? 'Oluşturucuyu Kapat'
              : 'Close Builder'
            : ui.scenariosView.createCustomBtn}
        </button>
      </div>

      {/* Tailored Practice Generator */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                {isTr ? 'Hedef Odaklı Özel Pratik Üreteci' : 'Goal-Based Custom Practice Generator'}
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isTr
                ? '6 veri setinden birini belirli bir SQL becerisiyle eşleştirerek anında otomatik doğrulamalı alıştırma başlatın (çözümde +100 XP).'
                : 'Pair any of the 6 datasets with a specific SQL skill focus to launch a tailored, auto-graded drill (+100 XP on solve).'}
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
            {localizeDifficulty(previewTailored.difficulty, locale)} · {tailoredDatasetInfo.name}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-4">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              {isTr ? '1. Veri Seti Seçin' : '1. Choose Dataset'}
            </label>
            <select
              value={tailorDataset}
              onChange={(e) => setTailorDataset(e.target.value as DatasetId)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              {Object.values(DATASETS).map((rawDs) => {
                const ds = getLocalizedDataset(rawDs, locale);
                return (
                  <option key={ds.id} value={ds.id}>
                    {ds.name} ({ds.domain})
                  </option>
                );
              })}
            </select>
          </div>

          <div className="md:col-span-5">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              {isTr ? '2. Öğrenme Hedefini Seçin' : '2. Select Learning Goal'}
            </label>
            <select
              value={tailorGoal}
              onChange={(e) => setTailorGoal(e.target.value as LearningGoal)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              {LEARNING_GOALS.map((goal) => (
                <option key={goal} value={goal}>
                  {localizeLearningGoal(goal, locale)}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <button
              type="button"
              onClick={() => onLaunchCustomScenario(previewTailored)}
              className="w-full px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <Play className="w-4 h-4" />
              {isTr ? 'Alıştırmayı Başlat' : 'Launch Drill'}
            </button>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              {isTr ? 'Önizleme:' : 'Preview:'} {displayTailored.title}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
              {displayTailored.prompt}
            </p>
          </div>
          {solvedCustomIds.includes(previewTailored.id) && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {ui.common.completed}
            </span>
          )}
        </div>
      </section>

      {/* Custom Scenario Builder */}
      {showBuilder && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5"
        >
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              {ui.scenariosView.builderTitle}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isTr
                ? 'Bir veri seti seçin, gerçekçi bir iş sorusu tanımlayın ve yayınlamadan önce referans SQL’inizi doğrulayın (+40 XP & Senaryo Tasarımcısı rozeti).'
                : 'Choose a dataset, define a realistic business question, and verify your reference SQL before publishing (+40 XP & Scenario Designer badge).'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {ui.scenariosView.fieldTitle}
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={ui.scenariosView.fieldTitlePlaceholder}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {ui.scenariosView.targetDataset}
              </label>
              <select
                value={datasetId}
                onChange={(e) => setDatasetId(e.target.value as DatasetId)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                {Object.values(DATASETS).map((rawD) => {
                  const d = getLocalizedDataset(rawD, locale);
                  return (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {ui.scenariosView.fieldDifficulty}
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as CustomScenario['difficulty'])}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                <option value="Beginner">{ui.common.beginner}</option>
                <option value="Intermediate">{ui.common.intermediate}</option>
                <option value="Advanced">{ui.common.advanced}</option>
                <option value="Expert">{ui.common.expert}</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {ui.scenariosView.fieldPrompt}
              </label>
              <textarea
                rows={3}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={ui.scenariosView.fieldPromptPlaceholder}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {ui.scenariosView.fieldGoal}
              </label>
              <input
                type="text"
                value={goalCategory}
                onChange={(e) => setGoalCategory(e.target.value)}
                placeholder={isTr ? 'ör. Pencere Fonksiyonları' : 'e.g., Window Functions'}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 mb-3"
              />
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {ui.scenariosView.fieldHint}
              </label>
              <input
                type="text"
                value={hint}
                onChange={(e) => setHint(e.target.value)}
                placeholder={ui.scenariosView.fieldHintPlaceholder}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {ui.scenariosView.fieldStarterSql}
              </label>
              <textarea
                rows={5}
                value={starterSql}
                onChange={(e) => setStarterSql(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {ui.scenariosView.fieldSolutionSql}
              </label>
              <textarea
                rows={5}
                value={solutionSql}
                onChange={(e) => setSolutionSql(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>

          {testResult && (
            <div
              className={`rounded-lg border p-3 text-xs ${
                testResult.error
                  ? 'border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300'
                  : 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
              }`}
            >
              {testResult.error ? (
                <span>
                  {isTr ? 'Hata:' : 'Error:'} {testResult.error}
                </span>
              ) : (
                <span>
                  {isTr
                    ? `Hatasız doğrulandı: ${testResult.rowCount} satır × ${testResult.columns.length} sütun (${testResult.columns.join(', ')}) · ${testResult.executionMs} ms.`
                    : `Verified cleanly: ${testResult.rowCount} rows × ${testResult.columns.length} columns (${testResult.columns.join(', ')}) in ${testResult.executionMs} ms.`}
                </span>
              )}
            </div>
          )}

          {formError && (
            <p className="text-xs font-medium text-red-600 dark:text-red-400">{formError}</p>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={handleTestSolution}
              className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium transition-colors"
            >
              {isTr ? 'Çözümü Çalışma Alanında Test Et' : 'Test Solution in Sandbox'}
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium disabled:opacity-50 transition-colors"
            >
              {isSaving ? ui.scenariosView.validatingBtn : ui.scenariosView.validateAndSaveBtn}
            </button>
          </div>
        </form>
      )}

      {/* Career Role Packs */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Briefcase className="w-4 h-4 text-sky-600 dark:text-sky-400" />
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            {isTr
              ? `Kariyer Rolü Simülasyon Paketleri (${CAREER_SCENARIO_PACKS.length})`
              : `Career Role Simulation Tracks (${CAREER_SCENARIO_PACKS.length})`}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {CAREER_SCENARIO_PACKS.map((rawPack) => {
            const pack = getLocalizedCareerPack(rawPack, locale);
            const ds = getLocalizedDataset(DATASETS[pack.datasetId], locale);
            const completedCount = pack.challengeIds.filter((id) =>
              solvedChallengeIds.includes(id)
            ).length;
            return (
              <div
                key={pack.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {pack.role} · {ds.name} · {localizeDifficulty(pack.difficulty, locale)}
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-1">
                    {pack.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {pack.summary}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    {completedCount}/{pack.challengeIds.length}{' '}
                    {isTr ? 'tamamlandı' : 'completed'}
                  </div>
                  <button
                    type="button"
                    onClick={() => onLaunchPack(rawPack)}
                    className="px-3.5 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Play className="w-3.5 h-3.5" />
                    {ui.scenariosView.launchChallenge}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Custom Practice Scenarios */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          {isTr
            ? `Topluluk ve Kişisel Senaryolar (${customScenarios.length})`
            : `Community & Personal Scenarios (${customScenarios.length})`}
        </h2>

        {customScenarios.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {isTr
                ? 'Henüz özel senaryo oluşturulmadı. Belirli becerileri çalışmak için yukarıdan kendi SQL alıştırmanızı oluşturun!'
                : 'No custom scenarios created yet. Build your own SQL drill above to practice specific skills!'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {customScenarios.map((scen) => {
              const displayScen = getLocalizedTailoredScenario(scen, locale);
              const isSolved = solvedCustomIds.includes(scen.id);
              const rawDs = DATASETS[scen.datasetId];
              const ds = rawDs ? getLocalizedDataset(rawDs, locale) : null;
              const isOwner = scen.creatorId === currentUserId;
              return (
                <div
                  key={scen.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {scen.goalCategory} · {ds?.name ?? scen.datasetId} ·{' '}
                        {localizeDifficulty(scen.difficulty, locale)}
                      </span>
                      {isSolved && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {ui.common.solved}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-1">
                      {displayScen.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                      {displayScen.prompt}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {isTr
                        ? `${scen.creatorName} tarafından · ${scen.solvedByCount} çözüm`
                        : `By ${scen.creatorName} · ${scen.solvedByCount} solves`}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      {isOwner && (
                        <button
                          type="button"
                          onClick={() => onDeleteScenario(scen.id)}
                          title={isTr ? 'Özel senaryoyu sil' : 'Delete custom scenario'}
                          className="p-1.5 rounded-md text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onLaunchCustomScenario(scen)}
                        className="px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                      >
                        <Play className="w-3.5 h-3.5" />
                        {ui.scenariosView.openPractice}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

