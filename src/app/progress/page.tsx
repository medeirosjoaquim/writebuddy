'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ensureDefaultProfile,
  isMastered,
  practiceCount,
  type Profile,
} from '@/lib/storage/progress';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

/**
 * Adult-facing progress summary: how many times each letter has been practiced
 * and whether it's mastered (3 clean completions at ≥80% accuracy).
 */
export default function ProgressPage() {
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    void ensureDefaultProfile().then(setProfile);
  }, []);

  const mastered = profile ? LETTERS.filter((l) => isMastered(profile, l)).length : 0;
  const practiced = profile ? LETTERS.filter((l) => practiceCount(profile, l) > 0).length : 0;

  return (
    <main className="mx-auto flex min-h-dvh max-w-4xl flex-col gap-6 p-6">
      <header className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Progress</h1>
          <p className="mt-1 text-[var(--rule-strong)]">
            {profile ? `Profile: ${profile.avatar} ${profile.name}` : 'Loading…'}
          </p>
        </div>
        <Link href="/" className="rounded-xl px-4 py-2 font-semibold text-[var(--ink)] hover:underline">
          ← Back
        </Link>
      </header>

      <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Letters practiced" value={`${practiced} / 26`} />
        <Stat label="Mastered" value={`${mastered} / 26`} />
        <Stat
          label="Total attempts"
          value={`${profile?.attempts.length ?? 0}`}
        />
        <Stat
          label="Avg accuracy"
          value={
            profile && profile.attempts.length
              ? `${Math.round(
                  (profile.attempts.reduce((s, a) => s + a.accuracy, 0) /
                    profile.attempts.length) *
                    100,
                )}%`
              : '—'
          }
        />
      </section>

      <section className="grid grid-cols-4 gap-2 sm:grid-cols-8">
        {LETTERS.map((l) => {
          const count = profile ? practiceCount(profile, l) : 0;
          const done = profile ? isMastered(profile, l) : false;
          return (
            <div
              key={l}
              className={`rounded-xl p-2 text-center ${
                done
                  ? 'bg-[var(--hit)] text-white'
                  : count > 0
                    ? 'bg-[var(--ink)] text-white'
                    : 'bg-[var(--surface)] text-[var(--text)]'
              }`}
            >
              <div className="text-2xl font-bold">{l}</div>
              <div className="text-xs opacity-90">
                {done ? '⭐ mastered' : count > 0 ? `${count}×` : '—'}
              </div>
            </div>
          );
        })}
      </section>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-[var(--surface)] p-4 shadow">
      <div className="text-sm text-[var(--rule-strong)]">{label}</div>
      <div className="text-2xl font-bold">{value}</div>
    </div>
  );
}
