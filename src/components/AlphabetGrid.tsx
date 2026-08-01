'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useI18n } from '@/hooks/useI18n';
import { isMastered, practiceCount, loadProfiles, type Profile } from '@/lib/storage/progress';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

type LetterState = 'untouched' | 'practiced' | 'mastered';

function letterState(profile: Profile | null, char: string): LetterState {
  if (!profile) return 'untouched';
  if (isMastered(profile, char)) return 'mastered';
  if (practiceCount(profile, char) > 0) return 'practiced';
  return 'untouched';
}

const TILE_STYLES: Record<LetterState, string> = {
  untouched: 'bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--ghost)]',
  practiced: 'bg-[var(--ink)] text-white hover:opacity-90',
  mastered: 'bg-[var(--hit)] text-white hover:opacity-90',
};

/**
 * Letter picker. Shows mastery state per letter. Minimum tap target 88x88px,
 * fully keyboard navigable (it is a grid of native links).
 */
export function AlphabetGrid() {
  const { t } = useI18n();
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadProfiles().then((profiles) => {
      if (!cancelled && profiles.length > 0) setProfile(profiles[0]);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div
      className="grid grid-cols-4 gap-3 sm:grid-cols-6 md:grid-cols-8"
      role="list"
    >
      {LETTERS.map((l) => {
        const state = letterState(profile, l);
        return (
          <Link
            key={l}
            href={`/trace/${l}`}
            role="listitem"
            aria-label={t('alphabet.traceLetter', { letter: l }) + (
              state === 'mastered' ? t('alphabet.mastered') : state === 'practiced' ? t('alphabet.practiced') : ''
            )}
            className={`grid min-h-[88px] aspect-square place-items-center rounded-2xl text-4xl font-bold shadow transition hover:scale-105 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)] ${TILE_STYLES[state]}`}
          >
            <span className="relative">
              {l}
              {state === 'mastered' && (
                <span className="absolute -right-3 -top-3 text-xl" aria-hidden>
                  ⭐
                </span>
              )}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
