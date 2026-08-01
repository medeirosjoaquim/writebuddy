'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { FontUploader } from '@/components/FontUploader';
import { useActiveFont } from '@/hooks/useActiveFont';
import {
  deleteUploadedFont,
  listUploadedFonts,
  type StoredFont,
} from '@/lib/storage/fonts';

export default function FontsPage() {
  const active = useActiveFont();
  const [fonts, setFonts] = useState<StoredFont[]>([]);

  const reload = useCallback(async () => {
    setFonts(await listUploadedFonts());
  }, []);

  useEffect(() => {
    void reload();
  }, [reload, active.name]);

  return (
    <main className="mx-auto flex min-h-dvh max-w-4xl flex-col gap-6 p-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Fonts</h1>
          <p className="mt-1 text-[var(--rule-strong)]">
            Add your own font for outline tracing.
          </p>
        </div>
        <Link href="/" className="rounded-xl px-4 py-2 font-semibold text-[var(--ink)] hover:underline">
          ← Back
        </Link>
      </header>

      <section className="rounded-2xl bg-[var(--surface)] p-5 shadow">
        <h2 className="mb-2 text-lg font-semibold">Active font</h2>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={active.useBundled}
            className={`rounded-xl px-4 py-2 font-semibold ${
              active.isBundled
                ? 'bg-[var(--hit)] text-white'
                : 'bg-[var(--bg)] text-[var(--text)]'
            }`}
          >
            {active.isBundled ? '✅ ' : ''}School print (bundled) — centerline tracing
          </button>
          {fonts.map((f) => (
            <div key={f.name} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => active.useUploaded(f.name)}
                className={`rounded-xl px-4 py-2 font-semibold ${
                  active.name === f.name
                    ? 'bg-[var(--ink)] text-white'
                    : 'bg-[var(--bg)] text-[var(--text)]'
                }`}
              >
                {active.name === f.name ? '✅ ' : ''}{f.name} — outline
              </button>
              <button
                type="button"
                aria-label={`delete ${f.name}`}
                onClick={async () => {
                  await deleteUploadedFont(f.name);
                  active.refresh();
                  void reload();
                }}
                className="rounded-xl px-2 py-2 text-[var(--rule-strong)] hover:text-red-600"
              >
                🗑️
              </button>
            </div>
          ))}
        </div>
        {active.loading && <p className="mt-2 text-sm text-[var(--rule-strong)]">Loading…</p>}
        {active.error && <p className="mt-2 text-sm text-red-600">{active.error}</p>}
      </section>

      <FontUploader
        onSaved={async (name) => {
          await active.useUploaded(name);
          void reload();
        }}
      />
    </main>
  );
}
