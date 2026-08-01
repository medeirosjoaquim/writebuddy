'use client';

import { useI18n } from '@/hooks/useI18n';

type Props = { hint?: string };

/** Displays the current stroke's child-facing hint, or a gentle fallback. */
export function HintCaption({ hint }: Props) {
  const { th, t } = useI18n();
  return (
    <p
      className="min-h-[1.5em] max-w-[min(92vw,78dvh)] text-center text-2xl font-semibold text-[var(--text)]"
      aria-live="polite"
    >
      {th(hint) ?? t('hint.fallback')}
    </p>
  );
}
