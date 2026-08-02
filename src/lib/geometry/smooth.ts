import { INK_SMOOTH_PASSES, INK_SMOOTH_RADIUS, INK_SNAP } from '@/lib/constants';
import type { Pt } from '@/lib/types';

/**
 * Display correction for the child's traced ink.
 *
 * The raw pointer samples are drawn verbatim in TraceStage, so every tiny hand
 * tremor shows up as waviness. We clean them up for *display* in two steps:
 *
 *   1. Box-blur the samples (a couple of passes of a small kernel ≈ Gaussian)
 *      to kill high-frequency jitter.
 *   2. Gently pull each point toward the nearest point on the guide
 *      centerline (the authored stroke path), so a stroke that bows off the
 *      path renders as a clean, straight-looking line.
 *
 * This is display-only. {@link useTracing} keeps the raw samples for dot
 * hit-testing and accuracy scoring, so smoothing the rendered ink can never
 * turn a missed stroke into a hit.
 */

/**
 * Smooth a polyline by averaging each point with its neighbours, repeated
 * `passes` times. Endpoints are pinned so the stroke keeps its full length.
 */
export function smoothPolyline(
  pts: Pt[],
  radius = INK_SMOOTH_RADIUS,
  passes = INK_SMOOTH_PASSES,
): Pt[] {
  if (pts.length < 3) return pts;
  let src = pts;
  for (let p = 0; p < passes; p++) {
    const out: Pt[] = new Array(src.length);
    for (let i = 0; i < src.length; i++) {
      if (i === 0 || i === src.length - 1) {
        out[i] = src[i];
        continue;
      }
      let sx = 0;
      let sy = 0;
      let n = 0;
      const lo = Math.max(0, i - radius);
      const hi = Math.min(src.length - 1, i + radius);
      for (let j = lo; j <= hi; j++) {
        sx += src[j].x;
        sy += src[j].y;
        n++;
      }
      out[i] = { x: sx / n, y: sy / n };
    }
    src = out;
  }
  return src;
}

/** Closest point on a polyline `guide` to `p` (segment projection). */
export function nearestOnPolyline(p: Pt, guide: Pt[]): Pt {
  if (guide.length === 0) return p;
  if (guide.length === 1) return guide[0];
  let bx = guide[0].x;
  let by = guide[0].y;
  let bd = Infinity;
  for (let i = 0; i < guide.length - 1; i++) {
    const a = guide[i];
    const b = guide[i + 1];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len2 = dx * dx + dy * dy || 1;
    let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
    const cx = a.x + t * dx;
    const cy = a.y + t * dy;
    const d = (p.x - cx) ** 2 + (p.y - cy) ** 2;
    if (d < bd) {
      bd = d;
      bx = cx;
      by = cy;
    }
  }
  return { x: bx, y: by };
}

/**
 * Smooth then snap a traced stroke toward its guide centerline for display.
 * `guide` is the authored path sampled as points (a Track's `dots`).
 */
export function correctPolyline(
  pts: Pt[],
  guide: Pt[],
  opts: { radius?: number; passes?: number; snap?: number } = {},
): Pt[] {
  const { radius = INK_SMOOTH_RADIUS, passes = INK_SMOOTH_PASSES, snap = INK_SNAP } = opts;
  if (pts.length < 3) return pts;
  const sm = smoothPolyline(pts, radius, passes);
  if (guide.length < 2 || snap <= 0) return sm;
  return sm.map((p) => {
    const g = nearestOnPolyline(p, guide);
    return { x: p.x + (g.x - p.x) * snap, y: p.y + (g.y - p.y) * snap };
  });
}
