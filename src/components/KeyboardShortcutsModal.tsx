import { useEffect } from 'react';
import { Keyboard, X } from 'lucide-react';
import { useLocale } from '../i18n/LocaleContext';

interface KeyboardShortcutsModalProps {
  onClose: () => void;
}

export default function KeyboardShortcutsModal({ onClose }: KeyboardShortcutsModalProps) {
  const { isTr, ui } = useLocale();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const shortcuts = [
    {
      keys: ['Ctrl / ⌘', 'Enter'],
      desc: isTr ? 'Çalışma alanında SQL sorgusunu çalıştır' : 'Run SQL query in Workbench',
    },
    {
      keys: ['Ctrl / ⌘', 'Shift', 'Enter'],
      desc: isTr ? 'Görev veya ticket çözümünü gönder' : 'Submit challenge or ticket solution',
    },
    {
      keys: ['Ctrl / ⌘', 'Shift', 'L'],
      desc: isTr ? 'Açık / Koyu temayı değiştir' : 'Toggle Light / Dark theme',
    },
    {
      keys: ['?'],
      desc: isTr ? 'Klavye kısayolları penceresini aç' : 'Open keyboard shortcuts guide',
    },
    {
      keys: ['Esc'],
      desc: isTr ? 'Açık pencereleri veya önerileri kapat' : 'Close open dialogs or autocomplete',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Keyboard className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              {isTr ? 'Klavye Kısayolları' : 'Keyboard Shortcuts'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={ui.common.close}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {shortcuts.map((item, idx) => (
            <div key={idx} className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-xs text-slate-700 dark:text-slate-300">{item.desc}</span>
              <div className="flex items-center gap-1 shrink-0">
                {item.keys.map((k, kIdx) => (
                  <kbd
                    key={kIdx}
                    className="px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[11px] font-mono font-semibold text-slate-700 dark:text-slate-200"
                  >
                    {k}
                  </kbd>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
