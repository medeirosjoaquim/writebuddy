'use client';

import { useI18n } from '@/hooks/useI18n';
import type { TraceMode } from '@/lib/types';

type Props = { mode: TraceMode };

/**
 * Small adult-facing label showing whether a letter is tracing its true
 * writing strokes (`centerline`) or just its outline (`outline` fallback).
 * Intended for the adult UI only — children never see the distinction.
 */
export function ModeBadge({ mode }: Props) {
  const { t } = useI18n();
  const isCenter = mode === 'centerline';
  const label = isCenter ? t('mode.centerline') : t('mode.outline');
  return (
    <span
      title={isCenter ? t('mode.centerlineTip') : t('mode.outlineTip')}
      className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${
        isCenter ? 'bg-[#e6f6ec] text-[#15803d]' : 'bg-[var(--ghost)] text-[var(--rule-strong)]'
      }`}
    >
      {label}
    </span>
  );
}
