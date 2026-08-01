'use client';

import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_LOCALE,
  LOCALE_HTML_LANG,
  LOCALE_STORAGE_KEY,
  MESSAGES,
  type Locale,
} from '@/lib/i18n/messages';
import { localizeHint } from '@/lib/i18n/hints';
import { setPhonemeLocale } from '@/lib/audio/phonics';

type I18nContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  /** Translate a UI key, replacing {token} placeholders. */
  t: (key: string, vars?: Record<string, string | number>) => string;
  /** Localize an authored stroke hint (falls back to English). */
  th: (enHint?: string) => string | undefined;
};

export const I18nContext = createContext<I18nContextValue | null>(null);

function detectInitialLocale(): Locale {
  if (typeof localStorage === 'undefined') return DEFAULT_LOCALE;
  const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
  if (stored === 'en' || stored === 'pt-BR') return stored;
  // Fall back to the browser language.
  const nav = typeof navigator !== 'undefined' ? navigator.language : '';
  return nav.toLowerCase().startsWith('pt') ? 'pt-BR' : DEFAULT_LOCALE;
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);

  // Hydrate the saved locale on mount (avoids SSR/CSR mismatch).
  useEffect(() => {
    const initial = detectInitialLocale();
    setLocaleState(initial);
  }, []);

  // Keep <html lang>, the phoneme locale, and storage in sync.
  useEffect(() => {
    if (typeof document !== 'undefined') document.documentElement.lang = LOCALE_HTML_LANG[locale];
    setPhonemeLocale(locale);
    if (typeof localStorage !== 'undefined') localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  }, [locale]);

  const setLocale = useCallback((next: Locale) => setLocaleState(next), []);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => {
      let str = MESSAGES[locale][key] ?? MESSAGES[DEFAULT_LOCALE][key] ?? key;
      if (vars) {
        for (const [k, v] of Object.entries(vars)) {
          str = str.replace(`{${k}}`, String(v));
        }
      }
      return str;
    },
    [locale],
  );

  const th = useCallback((enHint?: string) => localizeHint(enHint, locale), [locale]);

  const value = useMemo<I18nContextValue>(
    () => ({ locale, setLocale, t, th }),
    [locale, setLocale, t, th],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
