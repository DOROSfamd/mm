import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { DICTIONARY, type Translations } from '@/src/i18n/translations';
import type { SupportedLocale } from '@/src/types';

const LOCALE_STORAGE_KEY = 'mijmary_locale';

interface LanguageContextValue {
  locale: SupportedLocale;
  setLocale: (next: SupportedLocale) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function getInitialLocale(): SupportedLocale {
  try {
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved === 'ru' || saved === 'tj' || saved === 'en') {
      return saved;
    }
  } catch {
    // Ignore unavailable storage
  }
  return 'ru';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<SupportedLocale>(getInitialLocale);

  const setLocale = (next: SupportedLocale) => {
    setLocaleState(next);
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // Ignore unavailable storage
    }
  };

  useEffect(() => {
    document.documentElement.lang = locale === 'tj' ? 'tg' : locale;
  }, [locale]);

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t: DICTIONARY[locale] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
