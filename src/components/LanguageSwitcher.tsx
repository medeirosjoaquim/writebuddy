'use client';

import { useI18n } from '@/hooks/useI18n';
import { LOCALES, LOCALE_LABELS, type Locale } from '@/lib/i18n/messages';

/**
 * Persistent, always-visible language toggle (en / pt-BR). Floats top-right
 * beside the sound toggle.
 */
export function LanguageSwitcher() {
  const { locale, setLocale, t } = useI18n();

  const cycle = () => {
    const idx = LOCALES.indexOf(locale);
    setLocale(LOCALES[(idx + 1) % LOCALES.length] as Locale);
  };

  const short: Record<Locale, string> = { en: 'EN', 'pt-BR': 'PT' };

  return (
    <button
      type="button"
      onClick={cycle}
      aria-label={`${t('lang.title')}: ${LOCALE_LABELS[locale]}`}
      title={`${t('lang.title')}: ${LOCALE_LABELS[locale]}`}
      className="fixed right-16 top-3 z-50 grid h-12 min-w-12 place-items-center rounded-full bg-[var(--surface)] px-3 text-base font-bold text-[var(--text)] shadow-lg focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
    >
      {short[locale]}
    </button>
  );
}
