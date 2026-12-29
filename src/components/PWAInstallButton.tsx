import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  Globe,
  Laptop,
  Share,
  Smartphone,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWA';
import { useLocale } from '../i18n/LocaleContext';

interface BinaryStatusResponse {
  available: boolean;
  source: 'local_file' | 'external_url' | 'unbuilt';
  downloadUrl: string;
  filename: string;
  fileSizeBytes?: number;
  reason?: string;
}

export default function PWAInstallButton() {
  const { isTr, ui } = useLocale();
  const { canPromptNative, canShowIOSHelp, isStandalone, promptInstall } = usePWAInstall();
  const [modalOpen, setModalOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<'apk' | 'exe' | 'setup' | null>(null);
  const [apkStatus, setApkStatus] = useState<BinaryStatusResponse | null>(null);
  const [exeStatus, setExeStatus] = useState<BinaryStatusResponse | null>(null);
  const [installerStatus, setInstallerStatus] = useState<BinaryStatusResponse | null>(null);
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!modalOpen) return;
    let active = true;

    const probeStaticBinary = async (
      downloadUrl: string,
      filename: string
    ): Promise<BinaryStatusResponse> => {
      try {
        const res = await fetch(downloadUrl, { method: 'HEAD' });
        const contentType = res.headers.get('content-type') || '';
        const contentLength = Number(res.headers.get('content-length') || '0');
        const isHtmlFallback = contentType.includes('text/html');
        if (res.ok && !isHtmlFallback) {
          return {
            available: true,
            source: 'local_file',
            downloadUrl,
            filename,
            fileSizeBytes: contentLength > 0 ? contentLength : undefined,
          };
        }
      } catch {
        // ignore network errors when offline
      }
      return {
        available: false,
        source: 'unbuilt',
        downloadUrl,
        filename,
      };
    };

    Promise.all([
      probeStaticBinary('/querycraft-android.apk', 'querycraft-android.apk'),
      probeStaticBinary('/querycraft-windows.exe', 'querycraft-windows.exe'),
      probeStaticBinary('/querycraft-windows-setup.exe', 'querycraft-windows-setup.exe'),
    ]).then(([apkData, exeData, installerData]) => {
      if (!active) return;
      setApkStatus(apkData);
      setExeStatus(exeData);
      setInstallerStatus(installerData);
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      active = false;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [modalOpen]);

  const isPackagedRuntime =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'appassets.androidplatform.net' ||
      (window.location.hostname === '127.0.0.1' &&
        Number(window.location.port) >= 43127 &&
        Number(window.location.port) <= 43135));

  if (isStandalone || isPackagedRuntime) {
    return null;
  }

  const apkHref = apkStatus?.downloadUrl || '/querycraft-android.apk';
  const exeHref = exeStatus?.downloadUrl || '/querycraft-windows.exe';
  const setupHref = installerStatus?.downloadUrl || '/querycraft-windows-setup.exe';
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const fullApkUrl = origin ? `${origin}${apkHref}` : apkHref;
  const fullExeUrl = origin ? `${origin}${exeHref}` : exeHref;
  const fullSetupUrl = origin ? `${origin}${setupHref}` : setupHref;

  const handleCopy = async (kind: 'apk' | 'exe' | 'setup', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(kind);
      window.setTimeout(() => setCopiedKey((prev) => (prev === kind ? null : prev)), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  const formatSizeMb = (bytes?: number) => {
    if (!bytes) return null;
    return `${(bytes / (1024 * 1024)).toFixed(2)} ${ui.pwaModal.sizeUnitMb}`;
  };

  const modalNode =
    modalOpen && typeof document !== 'undefined'
      ? createPortal(
          <div
            className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={
              isTr
                ? 'QueryCraft Uygulamasını Android, Windows ve Tarayıcı İçin İndir'
                : 'Download QueryCraft App for Android, Windows, and Browser'
            }
            onClick={(e) => {
              if (e.target === e.currentTarget) setModalOpen(false);
            }}
          >
            <div className="w-full max-w-2xl rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    {isTr ? 'QueryCraft Çevrimdışı Uygulamasını İndir' : 'Get QueryCraft Offline App'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {isTr
                      ? 'Aşağıdan platformunuzu seçin. Her indirme paketi 10 Ünite / 36 SQL dersini, 36 görevi, 150 mühendislik ticketını, 6 çok tablolu veri setini ve yerel SQLite yürütme motorunu içerir.'
                      : 'Choose your platform below. Every download includes all 10 Units / 36 SQL lessons, 36 challenges, 150 engineering tickets, 6 multi-table datasets, and local SQLite execution.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
                  aria-label={ui.common.close}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {downloadNotice && (
                <div className="rounded-md border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-3 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                  <span>{downloadNotice}</span>
                </div>
              )}

              {/* 3-card platform download grid: Android .apk, Windows Setup Wizard .exe, Windows Portable .exe */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* 1. Android (.apk) */}
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                        <Smartphone className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                        <span>Android (.apk)</span>
                      </div>
                      <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                        {formatSizeMb(apkStatus?.fileSizeBytes) ?? '0.95 MB'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                      {isTr
                        ? 'Telefonlar ve tabletler için imzalı çevrimdışı Android yükleyicisi (Android 6.0+). Tüm 36 ders, 36 görev, 150 ticket ve Hızlı Başvuru dahildir.'
                        : 'Signed offline Android installer for phones & tablets (Android 6.0+). Includes all 36 lessons, 36 challenges, 150 tickets & Cheat Sheet.'}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <a
                      href={apkHref}
                      download="querycraft-android.apk"
                      onClick={(e) => {
                        if (apkStatus && !apkStatus.available) {
                          e.preventDefault();
                          setDownloadNotice(
                            apkStatus.reason || ui.pwaModal.androidMissingDesc
                          );
                        } else {
                          setDownloadNotice(null);
                        }
                      }}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                    >
                      <Download className="w-4 h-4 shrink-0" />
                      {isTr ? 'Android İndir (.apk)' : 'Download Android (.apk)'}
                    </a>

                    <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5 flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300 truncate">
                        {apkHref}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy('apk', fullApkUrl)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
                      >
                        {copiedKey === 'apk' ? (
                          <>
                            <Check className="w-3 h-3" />
                            {ui.common.copied}
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            {ui.common.copy}
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* 2. Windows Installer Wizard (Setup .exe) */}
                <div className="rounded-lg border border-sky-300 dark:border-sky-800 bg-sky-50/40 dark:bg-sky-950/25 p-4 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                        <Laptop className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                        <span>
                          {isTr ? 'Windows Kurulum Sihirbazı' : 'Windows Installer Wizard'}
                        </span>
                      </div>
                      <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                        {formatSizeMb(installerStatus?.fileSizeBytes) ?? '—'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                      {isTr
                        ? 'Edge veya tarayıcı açmadan kendi yerel Windows masaüstü penceresinde çalışan, Başlat Menüsü & Masaüstü kısayollu ve kaldırıcılı Windows 10/11 kurulum sihirbazı.'
                        : 'Native standalone Windows 10/11 desktop app installer (opens in its own native window, not Edge) with Start Menu & Desktop shortcuts and uninstaller.'}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <a
                      href={setupHref}
                      download="querycraft-windows-setup.exe"
                      onClick={(e) => {
                        if (installerStatus && !installerStatus.available) {
                          e.preventDefault();
                          setDownloadNotice(ui.pwaModal.windowsMissingDesc);
                        } else {
                          setDownloadNotice(null);
                        }
                      }}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                    >
                      <Download className="w-4 h-4 shrink-0" />
                      {isTr ? 'Kurulum Sihirbazını İndir (.exe)' : 'Download Setup Wizard (.exe)'}
                    </a>

                    <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5 flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300 truncate">
                        {setupHref}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy('setup', fullSetupUrl)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
                      >
                        {copiedKey === 'setup' ? (
                          <>
                            <Check className="w-3 h-3" />
                            {ui.common.copied}
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            {ui.common.copy}
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Portable Windows (.exe) row */}
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                    <Laptop className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                    <span>
                      {isTr ? 'Windows Taşınabilir Sürüm (.exe)' : 'Windows Portable Standalone (.exe)'}
                    </span>
                    <span className="font-mono tabular-nums text-[11px] font-normal text-slate-500 dark:text-slate-400">
                      · {formatSizeMb(exeStatus?.fileSizeBytes) ?? '2.09 MB'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                    {isTr
                      ? 'Kurulum olmadan tek dosyadan doğrudan kendi yerel Windows penceresinde açılan (Edge kullanmayan) taşınabilir Windows 10/11 x64 uygulaması.'
                      : 'Single-file portable native Windows 10/11 x64 desktop executable — opens in its own native window (not Edge) with no installer required.'}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={exeHref}
                    download="querycraft-windows.exe"
                    onClick={(e) => {
                      if (exeStatus && !exeStatus.available) {
                        e.preventDefault();
                        setDownloadNotice(ui.pwaModal.windowsMissingDesc);
                      } else {
                        setDownloadNotice(null);
                      }
                    }}
                    className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" />
                    {isTr ? 'Taşınabilir (.exe)' : 'Portable (.exe)'}
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy('exe', fullExeUrl)}
                    title={exeHref}
                    className="px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-medium text-sky-600 dark:text-sky-400 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    {copiedKey === 'exe' ? (
                      <>
                        <Check className="w-3 h-3" />
                        {ui.common.copied}
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        {ui.common.copy}
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* 3. Browser Offline App (PWA) */}
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                    <Globe className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                    <span>
                      {isTr
                        ? 'Tarayıcı Çevrimdışı Uygulaması (macOS · Linux · iOS · Chrome · Edge)'
                        : 'Browser Offline App (macOS · Linux · iOS · Chrome · Edge)'}
                    </span>
                  </div>
                  {canPromptNative && (
                    <button
                      type="button"
                      onClick={() => void promptInstall()}
                      className="px-3 py-1.5 rounded-md border border-sky-300 dark:border-sky-700 bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-900/60 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {isTr ? 'Tarayıcı Uygulamasını Kur' : 'Install Browser App'}
                    </button>
                  )}
                </div>

                {!canPromptNative && canShowIOSHelp && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {isTr ? (
                      <>
                        iOS Safari’de: <Share className="w-3.5 h-3.5 inline mx-0.5 text-sky-600 dark:text-sky-400" />{' '}
                        <strong>Paylaş</strong> → <strong>Ana Ekrana Ekle</strong> dokunun.
                      </>
                    ) : (
                      <>
                        On iOS Safari: tap <Share className="w-3.5 h-3.5 inline mx-0.5 text-sky-600 dark:text-sky-400" />{' '}
                        <strong>Share</strong> → <strong>Add to Home Screen</strong>.
                      </>
                    )}
                  </p>
                )}

                {!canPromptNative && !canShowIOSHelp && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {isTr ? (
                      <>
                        Chrome / Edge adres çubuğundaki <strong>Yükle simgesinden</strong> veya{' '}
                        <strong>Menü (⋮) → QueryCraft’ı Yükle</strong> seçeneğinden doğrudan kurabilirsiniz.
                      </>
                    ) : (
                      <>
                        Install directly from Chrome / Edge via the address bar <strong>Install icon</strong> or{' '}
                        <strong>Menu (⋮) → Install QueryCraft</strong>.
                      </>
                    )}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-full py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition-colors"
              >
                {ui.common.close}
              </button>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setDownloadNotice(null);
          setModalOpen(true);
        }}
        title={
          isTr
            ? 'Android .apk, Windows .exe veya çevrimdışı tarayıcı uygulamasını indirin'
            : 'Download Android .apk, Windows .exe, or install offline browser app'
        }
        className="px-2.5 py-1.5 rounded-lg border border-sky-300 dark:border-sky-700 bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-900/60 text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>{ui.pwaModal.getAppBtn}</span>
      </button>
      {modalNode}
    </>
  );
}
