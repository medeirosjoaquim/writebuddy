'use client';

import Link from 'next/link';
import { useState } from 'react';
import { playPhoneme } from '@/lib/audio/phonics';
import { useI18n } from '@/hooks/useI18n';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const WORDS = ['cat', 'dog', 'sun', 'hat', 'pig', 'bus'];

/**
 * Reading drill (spec §5). Tap a letter to hear its sound; tap a word's
 * letters in turn to sound them out, then hear the whole word played through.
 */
export default function ReadPage() {
  const { t } = useI18n();
  const [big, setBig] = useState<string>('A');
  const [saying, setSaying] = useState<string | null>(null);

  // Play a sequence of phonemes to "blend" a word.
  const sayWord = (word: string) => {
    setSaying(word);
    let i = 0;
    const step = () => {
      if (i >= word.length) {
        setSaying(null);
        return;
      }
      playPhoneme(word[i]);
      setBig(word[i].toUpperCase());
      i++;
      setTimeout(step, 600);
    };
    step();
  };

  const pick = (l: string) => {
    setBig(l);
    playPhoneme(l);
  };

  return (
    <main className="mx-auto flex min-h-dvh max-w-4xl flex-col gap-6 p-6">
      <header className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t('read.title')}</h1>
          <p className="mt-1 text-[var(--rule-strong)]">{t('read.subtitle')}</p>
        </div>
        <Link href="/" className="rounded-xl px-4 py-2 font-semibold text-[var(--ink)] hover:underline">
          ← {t('nav.back')}
        </Link>
      </header>

      <section className="grid place-items-center rounded-3xl bg-[var(--surface)] p-8 shadow">
        <div className="text-[12rem] font-bold leading-none text-[var(--ink)]">{big}</div>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-semibold">{t('read.letters')}</h2>
        <div className="grid grid-cols-6 gap-2 sm:grid-cols-9">
          {LETTERS.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => pick(l)}
              className="grid min-h-[64px] place-items-center rounded-xl bg-[var(--surface)] text-2xl font-bold text-[var(--text)] shadow transition hover:scale-105 hover:bg-[var(--ghost)] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
            >
              {l}
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-semibold">{t('read.words')}</h2>
        <div className="flex flex-wrap gap-3">
          {WORDS.map((w) => (
            <div
              key={w}
              className={`flex items-center gap-1 rounded-2xl p-3 shadow ${
                saying === w ? 'bg-[#eaf6fd]' : 'bg-[var(--surface)]'
              }`}
            >
              {w.split('').map((c, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setBig(c.toUpperCase());
                    playPhoneme(c);
                  }}
                  className="grid h-16 w-14 place-items-center rounded-xl bg-[var(--bg)] text-3xl font-bold text-[var(--ink)] hover:bg-[var(--ghost)]"
                >
                  {c}
                </button>
              ))}
              <button
                type="button"
                onClick={() => sayWord(w)}
                className="ml-1 rounded-xl bg-[var(--hit)] px-3 py-2 font-semibold text-white hover:opacity-90"
              >
                ▶ {t('read.sayIt')}
              </button>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
