'use client';

import Link from 'next/link';
import { useI18n } from '@/hooks/useI18n';

type Props = {
  char: string;
  onWatch: () => void;
  onRetry: () => void;
  nextChar?: string;
};

const btn =
  'flex min-h-[72px] items-center justify-center gap-2 rounded-2xl px-6 text-xl ' +
  'font-semibold shadow transition focus-visible:outline focus-visible:outline-4 ' +
  'focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]';

/**
 * Trace controls. Every button has an icon plus a word (pre-readers rely on the
 * icon; the word builds sight vocabulary) and is at least 72px tall.
 */
export function LetterControls({ char, onWatch, onRetry, nextChar }: Props) {
  const { t } = useI18n();
  const next = nextChar ?? suggestNext(char);
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <Link
        href="/"
        className={`${btn} bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--ghost)]`}
      >
        <span aria-hidden>🏠</span> {t('ctrl.letters')}
      </Link>
      <button type="button" onClick={onWatch} className={`${btn} bg-[var(--demo)] text-white hover:opacity-90`}>
        <span aria-hidden>▶️</span> {t('ctrl.watchAgain')}
      </button>
      <button type="button" onClick={onRetry} className={`${btn} bg-[var(--ink)] text-white hover:opacity-90`}>
        <span aria-hidden>🔄</span> {t('ctrl.tryAgain')}
      </button>
      <Link
        href={`/trace/${encodeURIComponent(next)}`}
        className={`${btn} bg-[var(--hit)] text-white hover:opacity-90`}
      >
        <span aria-hidden>⏭️</span> {t('ctrl.nextLetter')}
      </Link>
    </div>
  );
}

/** A simple A→B→… suggestion, wrapping at Z. */
function suggestNext(char: string): string {
  const upper = char.toUpperCase();
  if (upper >= 'A' && upper <= 'Z') {
    return upper === 'Z' ? 'A' : String.fromCharCode(upper.charCodeAt(0) + 1);
  }
  return char;
}
