'use client';

import { use, useEffect, useMemo, useState } from 'react';
import { Celebration } from '@/components/Celebration';
import { HintCaption } from '@/components/HintCaption';
import { LetterControls } from '@/components/LetterControls';
import { ModeBadge } from '@/components/ModeBadge';
import { TraceStage } from '@/components/TraceStage';
import { useActiveFont } from '@/hooks/useActiveFont';
import { useDemoPlayer } from '@/hooks/useDemoPlayer';
import { useTracing } from '@/hooks/useTracing';
import { useI18n } from '@/hooks/useI18n';
import { playPhoneme } from '@/lib/audio/phonics';
import { ensureDefaultProfile, recordAttempt } from '@/lib/storage/progress';
import { LATIN_PRINT } from '@/lib/strokes/latin-print';
import { resolveGlyph } from '@/lib/strokes/resolve';

export default function TracePage({
  params,
}: {
  params: Promise<{ letter: string }>;
}) {
  const { letter } = use(params);
  const char = decodeURIComponent(letter).slice(0, 1) || 'A';

  const active = useActiveFont();
  const font = active.font;
  const err = active.error;
  const { t } = useI18n();
  const [demoOn, setDemoOn] = useState(true);
  const [replayKey, setReplayKey] = useState(0);

  // Bootstrap the implicit profile so attempts have somewhere to land.
  useEffect(() => {
    void ensureDefaultProfile();
  }, []);

  // Uploaded fonts have no authored centerlines that match their shapes, so
  // they fall back to outline tracing; the bundled font uses LATIN_PRINT.
  const glyph = useMemo(
    () => (font ? resolveGlyph(font, char, active.isBundled ? LATIN_PRINT : null) : null),
    [font, char, active.isBundled],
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
        {t('trace.fontError', { error: err })}
      </main>
    );
  }

  if (!glyph) {
    return (
      <main className="grid h-dvh place-items-center text-2xl">{t('trace.loading')}</main>
    );
  }

  return (
    <main className="flex h-dvh flex-col items-center justify-center gap-5 bg-[var(--bg)] p-4">
      <div className="w-full max-w-[min(92vw,78dvh)]">
        <div className="mb-3 flex items-center justify-between px-1">
          <span className="text-lg font-semibold uppercase tracking-wide text-[var(--text)]">
            {char}
          </span>
          <ModeBadge mode={glyph.mode} />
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
