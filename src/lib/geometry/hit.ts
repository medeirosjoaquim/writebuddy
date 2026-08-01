import type { Pt } from '@/lib/types';

export function dist(a: Pt, b: Pt): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** Convert a client-space pointer event to viewBox coordinates. */
export function toSvgPoint(svg: SVGSVGElement, clientX: number, clientY: number): Pt {
  const ctm = svg.getScreenCTM();
  if (!ctm) return { x: 0, y: 0 };
  const p = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
  return { x: p.x, y: p.y };
}

/** Shortest distance from p to any dot in the list. */
export function nearestDotDistance(p: Pt, dots: Pt[]): number {
  let best = Infinity;
  for (const d of dots) {
    const v = dist(p, d);
    if (v < best) best = v;
  }
  return best;
}
