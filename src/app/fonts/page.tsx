'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { FontUploader } from '@/components/FontUploader';
import { useActiveFont } from '@/hooks/useActiveFont';
import { useI18n } from '@/hooks/useI18n';
import {
  deleteUploadedFont,
  listUploadedFonts,
  type StoredFont,
} from '@/lib/storage/fonts';

export default function FontsPage() {
  const { t } = useI18n();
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
          <h1 className="text-3xl font-bold tracking-tight">{t('fonts.title')}</h1>
          <p className="mt-1 text-[var(--rule-strong)]">{t('fonts.subtitle')}</p>
        </div>
        <Link href="/" className="rounded-xl px-4 py-2 font-semibold text-[var(--ink)] hover:underline">
          ← {t('nav.back')}
        </Link>
      </header>

      <section className="rounded-2xl bg-[var(--surface)] p-5 shadow">
        <h2 className="mb-2 text-lg font-semibold">{t('fonts.active')}</h2>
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
            {active.isBundled ? '✅ ' : ''}{t('fonts.bundled')}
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
                {active.name === f.name ? '✅ ' : ''}{t('fonts.uploadedOutline', { name: f.name })}
              </button>
              <button
                type="button"
                aria-label={t('fonts.deleteAria', { name: f.name })}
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
        {active.loading && <p className="mt-2 text-sm text-[var(--rule-strong)]">{t('fonts.loading')}</p>}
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
