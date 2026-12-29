import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Download, HardDrive, Upload, UserCheck, X } from 'lucide-react';
import { useLocale } from '../i18n/LocaleContext';
import { exportProgressBackup, importProgressBackup } from '../lib/api';
import type { CustomScenario, UserProfile } from '../types';

interface AuthModalProps {
  profile: UserProfile;
  onClose: () => void;
  onUpdateProfile: (details: { displayName: string; handle: string; roleGoal: string }) => Promise<void>;
  onImportBackup: (data: { profile: UserProfile; customScenarios: CustomScenario[] }) => void;
}

const ROLE_OPTIONS = [
  { value: 'Analytics Engineer', tr: 'Analitik Mühendisi' },
  { value: 'Data Scientist', tr: 'Veri Bilimcisi' },
  { value: 'Backend Engineer', tr: 'Backend Mühendisi' },
  { value: 'Product Analyst', tr: 'Ürün Analisti' },
  { value: 'Data Architect', tr: 'Veri Mimarı' },
  { value: 'Business Intelligence Lead', tr: 'İş Zekâsı Lideri' },
];

export default function AuthModal({
  profile,
  onClose,
  onUpdateProfile,
  onImportBackup,
}: AuthModalProps) {
  const { isTr, ui } = useLocale();
  const [tab, setTab] = useState<'profile' | 'backup'>('profile');
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [handle, setHandle] = useState(profile.handle.replace(/^@/, ''));
  const [roleGoal, setRoleGoal] = useState(profile.roleGoal);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      await onUpdateProfile({
        displayName: displayName.trim() || profile.displayName,
        handle: handle.trim() || profile.handle,
        roleGoal,
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isTr
          ? 'Profil kaydedilemedi'
          : 'Unable to save profile'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleExport = () => {
    setError(null);
    try {
      const json = exportProgressBackup();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const dateSlug = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `querycraft-backup-${dateSlug}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setSuccessMsg(
        isTr
          ? 'İlerleme yedeği (.json) indirildi.'
          : 'Progress backup (.json) downloaded.'
      );
    } catch {
      setError(
        isTr ? 'Yedek dosyası oluşturulamadı.' : 'Failed to create backup file.'
      );
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setSuccessMsg(null);
    try {
      const text = await file.text();
      const restored = importProgressBackup(text);
      onImportBackup(restored);
      setDisplayName(restored.profile.displayName);
      setHandle(restored.profile.handle.replace(/^@/, ''));
      setRoleGoal(restored.profile.roleGoal);
      setSuccessMsg(
        isTr
          ? `Yedek geri yüklendi (${restored.profile.xp} XP, ${restored.profile.solvedChallengeIds.length} görev).`
          : `Backup restored (${restored.profile.xp} XP, ${restored.profile.solvedChallengeIds.length} challenges).`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isTr
          ? 'Geçersiz yedek dosyası.'
          : 'Invalid backup file.'
      );
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              {isTr ? 'Yerel Profil ve Yedekleme' : 'Local Profile & Backup'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isTr
                ? 'Tüm ilerlemeniz yalnızca bu cihazda yerel olarak saklanır.'
                : 'All progress is stored locally on this device — no server account needed.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label={ui.common.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="mt-4 flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          <button
            type="button"
            onClick={() => {
              setTab('profile');
              setError(null);
              setSuccessMsg(null);
            }}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors inline-flex items-center justify-center gap-1.5 ${
              tab === 'profile'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            {isTr ? 'Profil' : 'Profile'}
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('backup');
              setError(null);
              setSuccessMsg(null);
            }}
            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors inline-flex items-center justify-center gap-1.5 ${
              tab === 'backup'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <HardDrive className="w-3.5 h-3.5" />
            {isTr ? 'Yedekle / Geri Yükle' : 'Backup & Restore'}
          </button>
        </div>

        {tab === 'profile' ? (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {ui.authModal.displayNameLabel}
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder={ui.authModal.displayNamePlaceholder}
                maxLength={40}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isTr ? 'Kullanıcı Adı' : 'Handle'}
              </label>
              <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3">
                <span className="text-sm text-slate-400 font-mono">@</span>
                <input
                  type="text"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  maxLength={24}
                  className="w-full bg-transparent py-2 pl-1 text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {isTr ? 'Hedef Kariyer Rolü' : 'Target Career Goal'}
              </label>
              <select
                value={roleGoal}
                onChange={(e) => setRoleGoal(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                {ROLE_OPTIONS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {isTr ? r.tr : r.value}
                  </option>
                ))}
              </select>
            </div>

            {error && (
              <p className="text-xs font-medium text-red-600 dark:text-red-400">{error}</p>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                {ui.common.cancel}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium disabled:opacity-50 transition-colors"
              >
                {submitting
                  ? isTr
                    ? 'Kaydediliyor...'
                    : 'Saving...'
                  : isTr
                  ? 'Profili Kaydet'
                  : 'Save Profile'}
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3.5 text-xs text-slate-600 dark:text-slate-300 space-y-1">
              <div className="font-semibold text-slate-900 dark:text-white">
                {isTr ? 'Cihazlar Arası Taşınabilir Yedek' : 'Portable Local Backup'}
              </div>
              <p className="leading-relaxed">
                {isTr
                  ? 'XP puanlarınızı, rozetlerinizi, tamamlanan ders/ticket kayıtlarınızı ve özel senaryolarınızı tek bir JSON dosyası olarak dışa aktarın veya başka bir cihazda geri yükleyin.'
                  : 'Export your XP, badges, completed lessons/tickets, and custom scenarios as a single JSON file, or restore a previous backup on any device.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleExport}
                className="px-4 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Download className="w-4 h-4" />
                {isTr ? 'Yedeği İndir (.json)' : 'Export Backup (.json)'}
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Upload className="w-4 h-4" />
                {isTr ? 'Yedekten Geri Yükle' : 'Import Backup (.json)'}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>

            {successMsg && (
              <div className="rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-2 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {error && (
              <p className="text-xs font-medium text-red-600 dark:text-red-400">{error}</p>
            )}

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                {ui.common.close}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
