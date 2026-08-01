'use client';

import { useEffect, useState } from 'react';
import { playCue } from '@/lib/audio/phonics';
import { useI18n } from '@/hooks/useI18n';

type Props = { char: string };

/**
 * Star burst on letter completion. Generous but short (under 2s). Respects
 * prefers-reduced-motion by fading instead of animating.
 */
export function Celebration({ char }: Props) {
  const { t } = useI18n();
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(
      typeof matchMedia === 'function' &&
        matchMedia('(prefers-reduced-motion: reduce)').matches,
    );
    playCue('star');
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-0 grid place-items-center"
    >
      <div
        className={reduced ? 'celebrate-fade' : 'celebrate-pop'}
        style={{ animation: reduced ? undefined : undefined }}
      >
        <div className="text-center">
          <div className="text-8xl drop-shadow-lg" aria-hidden>
            ⭐
          </div>
          <div className="mt-2 text-4xl font-bold text-[var(--hit)]">
            {t('celebration.great', { char })}
          </div>
        </div>
      </div>

      {!reduced && (
        <>
          <span className="confetti c1" aria-hidden>✨</span>
          <span className="confetti c2" aria-hidden>🎉</span>
          <span className="confetti c3" aria-hidden>⭐</span>
          <span className="confetti c4" aria-hidden>✨</span>
          <span className="confetti c5" aria-hidden>🎉</span>
        </>
      )}
    </div>
  );
}
