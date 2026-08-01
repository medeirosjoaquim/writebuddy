'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import {
  HIT_TOLERANCE,
  MAX_DEVIATION,
  MAX_DOT_SKIP,
  START_TOLERANCE_FACTOR,
} from '@/lib/constants';
import { dist, nearestDotDistance, toSvgPoint } from '@/lib/geometry/hit';
import type { Pt, Track } from '@/lib/types';

export type TraceStatus = 'idle' | 'drawing' | 'stroke-done' | 'letter-done';

export type TracingState = {
  /** Index of the stroke currently being traced. */
  strokeIndex: number;
  /** Index of the next dot to hit within the current stroke. */
  dotIndex: number;
  /** Completed user strokes. */
  ink: Pt[][];
  /** Stroke in progress. */
  current: Pt[];
  status: TraceStatus;
  /** True while the finger is further than MAX_DEVIATION from the path. */
  offPath: boolean;
  /** 0..1 across the whole letter. */
  progress: number;
  /** Sample counters used to compute accuracy. */
  samples: number;
  offSamples: number;
  /** How many times the child released mid-stroke and had to restart. */
  restarts: number;
  startedAt: number | null;
};

const INITIAL: TracingState = {
  strokeIndex: 0,
  dotIndex: 0,
  ink: [],
  current: [],
  status: 'idle',
  offPath: false,
  progress: 0,
  samples: 0,
  offSamples: 0,
  restarts: 0,
  startedAt: null,
};

export type TracingApi = {
  svgRef: React.RefObject<SVGSVGElement | null>;
  state: TracingState;
  totalDots: number;
  accuracy: number;
  reset: () => void;
  onPointerDown: (e: React.PointerEvent<SVGSVGElement>) => void;
  onPointerMove: (e: React.PointerEvent<SVGSVGElement>) => void;
  onPointerUp: (e: React.PointerEvent<SVGSVGElement>) => void;
};

export function useTracing(tracks: Track[]): TracingApi {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const activePointer = useRef<number | null>(null);
  // Once a stylus is seen this session, ignore touch so a resting palm or
  // palm-touch can't hijack the trace (spec §19, non-negotiable).
  const seenPen = useRef(false);
  const [state, setState] = useState<TracingState>(INITIAL);

  const totalDots = useMemo(
    () => tracks.reduce((n, t) => n + t.dots.length, 0),
    [tracks],
  );

  const dotsBefore = useMemo(() => {
    const acc: number[] = [];
    let sum = 0;
    for (const t of tracks) {
      acc.push(sum);
      sum += t.dots.length;
    }
    return acc;
  }, [tracks]);

  const reset = useCallback(() => {
    activePointer.current = null;
    setState(INITIAL);
  }, []);

  const onPointerDown = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      const svg = svgRef.current;
      if (!svg) return;
      // Pen priority: after a stylus is used, touch (palm/finger) is ignored.
      if (e.pointerType === 'pen') seenPen.current = true;
      if (seenPen.current && e.pointerType !== 'pen') return;
      // Palm rejection: only one pointer drives the trace at a time.
      if (activePointer.current !== null) return;
      const p = toSvgPoint(svg, e.clientX, e.clientY);

      setState((s) => {
        if (s.status === 'letter-done') return s;
        const track = tracks[s.strokeIndex];
        const target = track?.dots[s.dotIndex];
        if (!target) return s;
        // Must start on (or very near) the highlighted dot.
        if (dist(p, target) > HIT_TOLERANCE * START_TOLERANCE_FACTOR) return s;

        activePointer.current = e.pointerId;
        try {
          svg.setPointerCapture(e.pointerId);
        } catch {
          /* pointer not capturable (e.g. synthetic events) — tracing still works */
        }

        return {
          ...s,
          status: 'drawing',
          current: [p],
          offPath: false,
          startedAt: s.startedAt ?? performance.now(),
        };
      });
    },
    [tracks],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      const svg = svgRef.current;
      if (!svg || activePointer.current !== e.pointerId) return;

      const p = toSvgPoint(svg, e.clientX, e.clientY);

      setState((s) => {
        if (s.status !== 'drawing') return s;
        const track = tracks[s.strokeIndex];
        if (!track) return s;

        // Advance past every dot now within tolerance, up to MAX_DOT_SKIP,
        // so a fast swipe doesn't leave dots behind.
        let dotIndex = s.dotIndex;
        for (let k = 0; k < MAX_DOT_SKIP; k++) {
          const next = track.dots[dotIndex];
          if (next && dist(p, next) <= HIT_TOLERANCE) dotIndex++;
          else break;
        }

        const off = nearestDotDistance(p, track.dots) > MAX_DEVIATION;
        const samples = s.samples + 1;
        const offSamples = s.offSamples + (off ? 1 : 0);
        const strokeComplete = dotIndex >= track.dots.length;
        const hitTotal =
          dotsBefore[s.strokeIndex] + Math.min(dotIndex, track.dots.length);
        const progress = hitTotal / Math.max(1, totalDots);

        if (strokeComplete) {
          const isLast = s.strokeIndex >= tracks.length - 1;
          activePointer.current = null;
          try {
            svg.releasePointerCapture(e.pointerId);
          } catch {
            /* pointer already released */
          }
          return {
            ...s,
            strokeIndex: isLast ? s.strokeIndex : s.strokeIndex + 1,
            dotIndex: 0,
            ink: [...s.ink, [...s.current, p]],
            current: [],
            status: isLast ? 'letter-done' : 'stroke-done',
            offPath: false,
            progress: isLast ? 1 : progress,
            samples,
            offSamples,
          };
        }

        return {
          ...s,
          dotIndex,
          current: [...s.current, p],
          offPath: off,
          progress,
          samples,
          offSamples,
        };
      });
    },
    [tracks, dotsBefore, totalDots],
  );

  const onPointerUp = useCallback((e: React.PointerEvent<SVGSVGElement>) => {
    if (activePointer.current !== e.pointerId) return;
    activePointer.current = null;

    setState((s) => {
      if (s.status !== 'drawing') return s;
      // Released mid-stroke: silently discard the attempt and restart this stroke.
      return {
        ...s,
        current: [],
        dotIndex: 0,
        status: 'idle',
        offPath: false,
        restarts: s.restarts + 1,
      };
    });
  }, []);

  const accuracy =
    state.samples === 0 ? 1 : 1 - state.offSamples / state.samples;

  return {
    svgRef,
    state,
    totalDots,
    accuracy,
    reset,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
