'use client';

import { use, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { TraceStage } from '@/components/TraceStage';
import { useTracing } from '@/hooks/useTracing';
import { loadFontFromUrl, type Font } from '@/lib/font/loadFont';
import { resolveGlyph } from '@/lib/strokes/resolve';

export default function TracePage({
  params,
}: {
  params: Promise<{ letter: string }>;
}) {
  const { letter } = use(params);
  const char = decodeURIComponent(letter).slice(0, 1) || 'A';

  const [font, setFont] = useState<Font | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadFontFromUrl('/fonts/school-print.ttf')
      .then((f) => {
        if (!cancelled) setFont(f);
      })
      .catch((e) => {
        if (!cancelled) setErr(e instanceof Error ? e.message : String(e));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const glyph = useMemo(
    () => (font ? resolveGlyph(font, char, null) : null),
    [font, char],
  );
  const tracks = glyph?.tracks ?? [];

  const trace = useTracing(tracks);

  // Reset whenever the letter changes. `trace` is a new object each render, so
  // we must NOT depend on it here (only on the stable `reset` callback).
  useEffect(() => {
    trace.reset();
  }, [char, trace.reset]);

  if (err) {
    return (
      <main className="grid h-dvh place-items-center p-6 text-center text-xl text-red-600">
        Could not load the teaching font: {err}
      </main>
    );
  }

  if (!glyph) {
    return (
      <main className="grid h-dvh place-items-center text-2xl">Loading…</main>
    );
  }

  return (
    <main className="flex h-dvh flex-col items-center justify-center gap-4 bg-[var(--bg)] p-4">
      <div className="w-full max-w-[min(92vw,78dvh)]">
        <div className="mb-3 flex items-center justify-between px-1">
          <Link
            href="/"
            className="rounded-xl px-4 py-2 text-lg font-semibold text-[var(--ink)] hover:underline"
          >
            ← Letters
          </Link>
          <span className="text-lg font-semibold uppercase tracking-wide text-[var(--text)]">
            {char}{' '}
            <span className="text-sm font-normal text-[var(--rule-strong)]">
              ({glyph.mode})
            </span>
          </span>
          <button
            type="button"
            onClick={trace.reset}
            className="rounded-xl bg-[var(--ink)] px-5 py-2 text-lg font-semibold text-white shadow"
          >
            Try again
          </button>
        </div>

        <div className="aspect-square w-full rounded-[2rem] bg-[var(--surface)] shadow-lg">
          <TraceStage
            svgRef={trace.svgRef}
            glyphD={glyph.glyphD}
            guides={glyph.guides}
            tracks={tracks}
            state={trace.state}
            demo={null}
            onPointerDown={trace.onPointerDown}
            onPointerMove={trace.onPointerMove}
            onPointerUp={trace.onPointerUp}
          />
        </div>
      </div>

      {trace.state.status === 'letter-done' && (
        <p className="text-3xl font-bold text-[var(--hit)]">⭐ You did it!</p>
      )}
    </main>
  );
}
