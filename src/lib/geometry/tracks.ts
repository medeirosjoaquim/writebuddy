import { DOT_SPACING } from '@/lib/constants';
import type { Track } from '@/lib/types';
import { samplePath, splitSubpaths } from './sample';

const CLOSED = /[Zz]\s*$/;

export function trackFromPath(d: string, hint?: string): Track {
  const closed = CLOSED.test(d);
  const pts = samplePath(d, DOT_SPACING, closed);
  return {
    d,
    closed,
    hint,
    dots: pts.map((p, index) => ({ ...p, index })),
  };
}

/** Outline mode. Works with any font, no authored data required. */
export function tracksFromGlyphOutline(glyphD: string): Track[] {
  return splitSubpaths(glyphD)
    .map((sub) => trackFromPath(sub))
    .filter((t) => t.dots.length >= 3)
    // Largest contour first, so the child traces the body before the counter.
    .sort((a, b) => b.dots.length - a.dots.length);
}
