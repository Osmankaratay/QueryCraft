import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Locale } from './types';
import { UI_TRANSLATIONS, type UiTranslations } from './uiTranslations';

const LOCALE_STORAGE_KEY = 'querycraft_locale';

function detectInitialLocale(): Locale {
  try {
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved === 'en' || saved === 'tr') return saved;
    if (typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('tr')) {
      return 'tr';
    }
  } catch {
    // ignore storage access errors
  }
  return 'en';
}

interface LocaleContextValue {
  locale: Locale;
  isTr: boolean;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  ui: UiTranslations;
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: 'en',
  isTr: false,
  setLocale: () => {},
  toggleLocale: () => {},
  ui: UI_TRANSLATIONS.en,
});

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(detectInitialLocale);

  useEffect(() => {
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // ignore
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => (prev === 'en' ? 'tr' : 'en'));
  }, []);

  return (
    <LocaleContext.Provider
      value={{
        locale,
        isTr: locale === 'tr',
        setLocale,
        toggleLocale,
        ui: UI_TRANSLATIONS[locale],
      }}
    >
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  return useContext(LocaleContext);
}
