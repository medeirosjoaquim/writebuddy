'use client';

import { use, useEffect, useMemo, useState } from 'react';
import { Celebration } from '@/components/Celebration';
import { HintCaption } from '@/components/HintCaption';
import { LetterControls } from '@/components/LetterControls';
import { TraceStage } from '@/components/TraceStage';
import { useDemoPlayer } from '@/hooks/useDemoPlayer';
import { useTracing } from '@/hooks/useTracing';
import { playPhoneme } from '@/lib/audio/phonics';
import { loadFontFromUrl, type Font } from '@/lib/font/loadFont';
import { ensureDefaultProfile, recordAttempt } from '@/lib/storage/progress';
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
  const [demoOn, setDemoOn] = useState(true);
  const [replayKey, setReplayKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    // Bootstrap the implicit profile so attempts have somewhere to land.
    void ensureDefaultProfile();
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
  const demo = useDemoPlayer(tracks, demoOn, replayKey);

  // Reset and replay the demo whenever the letter changes.
  useEffect(() => {
    setDemoOn(true);
    setReplayKey((k) => k + 1);
    trace.reset();
  }, [char, trace.reset]);

  // The demo stops the instant the child begins to draw.
  useEffect(() => {
    if (trace.state.status === 'drawing' && demoOn) setDemoOn(false);
  }, [trace.state.status, demoOn]);

  // On completion: play the phoneme and record a durable attempt.
  useEffect(() => {
    if (trace.state.status !== 'letter-done') return;
    playPhoneme(char);
    void recordAttempt({
      char,
      at: Date.now(),
      accuracy: trace.accuracy,
      completed: true,
      restarts: trace.state.restarts,
      durationMs: trace.state.startedAt ? performance.now() - trace.state.startedAt : 0,
    });
  }, [trace.state.status, trace.accuracy, trace.state.restarts, trace.state.startedAt, char]);

  const watchAgain = () => {
    trace.reset();
    setDemoOn(true);
    setReplayKey((k) => k + 1);
  };
  const tryAgain = () => {
    trace.reset();
    setDemoOn(false);
  };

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
    <main className="flex h-dvh flex-col items-center justify-center gap-5 bg-[var(--bg)] p-4">
      <div className="w-full max-w-[min(92vw,78dvh)]">
        <div className="mb-3 flex items-center justify-between px-1">
          <span className="text-lg font-semibold uppercase tracking-wide text-[var(--text)]">
            {char}
          </span>
          <span className="rounded-full bg-[var(--ghost)] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[var(--rule-strong)]">
            {glyph.mode}
          </span>
        </div>

        <div className="aspect-square w-full rounded-[2rem] bg-[var(--surface)] shadow-lg">
          <TraceStage
            svgRef={trace.svgRef}
            glyphD={glyph.glyphD}
            guides={glyph.guides}
            tracks={tracks}
            state={trace.state}
            demo={demoOn ? demo : null}
            onPointerDown={trace.onPointerDown}
            onPointerMove={trace.onPointerMove}
            onPointerUp={trace.onPointerUp}
          />
        </div>
      </div>

      <HintCaption hint={tracks[trace.state.strokeIndex]?.hint} />

      <LetterControls char={char} onWatch={watchAgain} onRetry={tryAgain} />

      {trace.state.status === 'letter-done' && <Celebration char={char} />}
    </main>
  );
}
