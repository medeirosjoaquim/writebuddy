'use client';

import { CANVAS, DOT_RADIUS } from '@/lib/constants';
import { correctPolyline } from '@/lib/geometry/smooth';
import type { DemoState } from '@/hooks/useDemoPlayer';
import type { TracingState } from '@/hooks/useTracing';
import { useI18n } from '@/hooks/useI18n';
import type { GuideLines, Pt, Track } from '@/lib/types';

type Props = {
  svgRef: React.RefObject<SVGSVGElement | null>;
  glyphD: string;
  guides: GuideLines;
  tracks: Track[];
  state: TracingState;
  demo: DemoState | null;
  onPointerDown: (e: React.PointerEvent<SVGSVGElement>) => void;
  onPointerMove: (e: React.PointerEvent<SVGSVGElement>) => void;
  onPointerUp: (e: React.PointerEvent<SVGSVGElement>) => void;
};

const polyline = (pts: Pt[]) => pts.map((p) => `${p.x},${p.y}`).join(' ');

export function TraceStage({
  svgRef,
  glyphD,
  guides,
  tracks,
  state,
  demo,
  onPointerDown,
  onPointerMove,
  onPointerUp,
}: Props) {
  const { t } = useI18n();
  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${CANVAS} ${CANVAS}`}
      className="h-full w-full select-none"
      style={{ touchAction: 'none' }}
      role="application"
      aria-label={t('traceStage.aria', { n: state.strokeIndex + 1 })}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onPointerLeave={onPointerUp}
    >
      <g stroke="var(--rule)" fill="none">
        <line
          x1={40}
          x2={CANVAS - 40}
          y1={guides.ascender}
          y2={guides.ascender}
          strokeWidth={3}
          strokeDasharray="14 18"
        />
        <line
          x1={40}
          x2={CANVAS - 40}
          y1={guides.xHeight}
          y2={guides.xHeight}
          strokeWidth={3}
          strokeDasharray="14 18"
        />
        <line
          x1={40}
          x2={CANVAS - 40}
          y1={guides.baseline}
          y2={guides.baseline}
          strokeWidth={6}
          stroke="var(--rule-strong)"
        />
        <line
          x1={40}
          x2={CANVAS - 40}
          y1={guides.descender}
          y2={guides.descender}
          strokeWidth={3}
          strokeDasharray="14 18"
        />
      </g>

      <path d={glyphD} fill="var(--ghost)" />

      {demo && (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {tracks.slice(0, demo.strokeIndex).map((t, i) => (
            <path
              key={i}
              d={t.d}
              stroke="var(--demo)"
              strokeWidth={20}
              opacity={0.25}
            />
          ))}
          {demo.playing && tracks[demo.strokeIndex] && (
            <path
              d={tracks[demo.strokeIndex].d}
              stroke="var(--demo)"
              strokeWidth={22}
              strokeDasharray={`${demo.drawn} 999999`}
            />
          )}
          {demo.pen && (
            <circle cx={demo.pen.x} cy={demo.pen.y} r={26} fill="var(--demo)" />
          )}
        </g>
      )}

      {tracks.map((track, ti) => {
        const active = ti === state.strokeIndex;
        const done = ti < state.strokeIndex;
        return (
          <g key={ti} opacity={done ? 0.2 : active ? 1 : 0.4}>
            {track.dots.map((dot) => {
              const hit = active && dot.index < state.dotIndex;
              const next = active && dot.index === state.dotIndex;
              return (
                <circle
                  key={dot.index}
                  cx={dot.x}
                  cy={dot.y}
                  r={next ? DOT_RADIUS * 1.5 : DOT_RADIUS}
                  fill={hit ? 'var(--hit)' : next ? 'var(--next)' : 'var(--dot)'}
                  className={next ? 'dot-pulse' : undefined}
                />
              );
            })}
          </g>
        );
      })}

      <g fill="none" strokeWidth={26} strokeLinecap="round" strokeLinejoin="round">
        {state.ink.map((pts, i) => (
          <polyline
            key={i}
            points={polyline(correctPolyline(pts, tracks[i]?.dots ?? []))}
            stroke="var(--ink)"
          />
        ))}
        {state.current.length > 1 && (
          <polyline
            points={polyline(
              correctPolyline(state.current, tracks[state.strokeIndex]?.dots ?? []),
            )}
            stroke={state.offPath ? 'var(--warn)' : 'var(--ink)'}
          />
        )}
      </g>
    </svg>
  );
}
