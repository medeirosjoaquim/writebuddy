'use client';

type Props = { hint?: string };

/** Displays the current stroke's child-facing hint, or a gentle fallback. */
export function HintCaption({ hint }: Props) {
  return (
    <p
      className="min-h-[1.5em] max-w-[min(92vw,78dvh)] text-center text-2xl font-semibold text-[var(--text)]"
      aria-live="polite"
    >
      {hint ?? 'Follow the dots!'}
    </p>
  );
}
