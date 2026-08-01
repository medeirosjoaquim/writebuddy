'use client';

import { useEffect, useRef, useState } from 'react';
import { DEMO_SPEED, DEMO_STROKE_PAUSE } from '@/lib/constants';
import { pathLength, pointAt } from '@/lib/geometry/sample';
import type { Pt, Track } from '@/lib/types';

export type DemoState = {
  strokeIndex: number;
  /** Pen tip position, or null when idle/finished. */
  pen: Pt | null;
  /** Length drawn so far within the current stroke. */
  drawn: number;
  playing: boolean;
};

const IDLE: DemoState = { strokeIndex: 0, pen: null, drawn: 0, playing: false };

export function useDemoPlayer(tracks: Track[], enabled: boolean): DemoState {
  const [state, setState] = useState<DemoState>(IDLE);
  const raf = useRef<number | null>(null);

  useEffect(() => {
    const stop = () => {
      if (raf.current !== null) cancelAnimationFrame(raf.current);
      raf.current = null;
    };

    if (!enabled || tracks.length === 0) {
      stop();
      setState(IDLE);
      return stop;
    }

    const reduced =
      typeof matchMedia === 'function' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches;
    const speed = reduced ? DEMO_SPEED * 0.55 : DEMO_SPEED;

    const lengths = tracks.map((t) => pathLength(t.d));
    let index = 0;
    let travelled = 0;
    let pausedUntil = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;

      if (now < pausedUntil) {
        raf.current = requestAnimationFrame(tick);
        return;
      }

      travelled += dt * speed;
      const len = lengths[index];

      if (travelled >= len) {
        index += 1;
        if (index >= tracks.length) {
          setState({
            strokeIndex: tracks.length - 1,
            pen: null,
            drawn: 0,
            playing: false,
          });
          return;
        }
        travelled = 0;
        pausedUntil = now + DEMO_STROKE_PAUSE;
        setState({ strokeIndex: index, pen: null, drawn: 0, playing: true });
        raf.current = requestAnimationFrame(tick);
        return;
      }

      setState({
        strokeIndex: index,
        pen: pointAt(tracks[index].d, travelled),
        drawn: travelled,
        playing: true,
      });
      raf.current = requestAnimationFrame(tick);
    };

    raf.current = requestAnimationFrame(tick);
    return stop;
  }, [enabled, tracks]);

  return state;
}
