'use client';

import type { TraceMode } from '@/lib/types';

type Props = { mode: TraceMode };

/**
 * Small adult-facing label showing whether a letter is tracing its true
 * writing strokes (`centerline`) or just its outline (`outline` fallback).
 * Intended for the adult UI only — children never see the distinction.
 */
export function ModeBadge({ mode }: Props) {
  const isCenter = mode === 'centerline';
  return (
    <span
      title={
        isCenter
          ? 'Tracing the hand movement (authored strokes).'
          : 'No authored strokes — tracing the glyph outline as a fallback.'
      }
      className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${
        isCenter
          ? 'bg-[#e6f6ec] text-[#15803d]'
          : 'bg-[var(--ghost)] text-[var(--rule-strong)]'
      }`}
    >
      {mode}
    </span>
  );
}
