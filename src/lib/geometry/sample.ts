import type { Pt } from '@/lib/types';

const SVG_NS = 'http://www.w3.org/2000/svg';
let scratch: SVGPathElement | null = null;

/**
 * A single hidden, reused <path> element acts as our measuring device.
 * Creating a new SVG element per call is the #1 performance mistake here —
 * the demo player would drop frames — so we never do it.
 */
function scratchPath(): SVGPathElement {
  if (scratch) return scratch;
  if (typeof document === 'undefined') {
    throw new Error('Path sampling requires a DOM. Call this from a client component.');
  }
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.cssText = 'position:absolute;opacity:0;pointer-events:none;';
  const path = document.createElementNS(SVG_NS, 'path');
  svg.appendChild(path);
  document.body.appendChild(svg);
  scratch = path;
  return path;
}

/**
 * Split a multi-contour path into independent subpaths.
 * Safe because both opentype.js and our authored data emit only ABSOLUTE
 * commands, so 'M' is always a subpath start and never appears inside a
 * command's arguments.
 */
export function splitSubpaths(d: string): string[] {
  return d
    .split(/(?=M)/)
    .map((s) => s.trim())
    .filter((s) => s.length > 1);
}

export function pathLength(d: string): number {
  const p = scratchPath();
  p.setAttribute('d', d);
  return p.getTotalLength();
}

export function pointAt(d: string, len: number): Pt {
  const p = scratchPath();
  p.setAttribute('d', d);
  const dp = p.getPointAtLength(len);
  return { x: dp.x, y: dp.y };
}

/** Tangent direction at a length, as a unit vector. Used to orient the demo pen. */
export function tangentAt(d: string, len: number, total: number): Pt {
  const e = Math.min(2, total / 100);
  const a = pointAt(d, Math.max(0, len - e));
  const b = pointAt(d, Math.min(total, len + e));
  const mag = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  return { x: (b.x - a.x) / mag, y: (b.y - a.y) / mag };
}

/**
 * Place evenly spaced points along a path.
 * Spacing is adjusted so points land exactly on both endpoints.
 * For closed paths the final point is omitted (it coincides with the first).
 */
export function samplePath(d: string, spacing: number, closed = false): Pt[] {
  const p = scratchPath();
  p.setAttribute('d', d);
  const total = p.getTotalLength();
  if (total === 0) return [];

  const segments = Math.max(2, Math.round(total / spacing));
  const step = total / segments;
  const count = closed ? segments : segments + 1;

  const out: Pt[] = [];
  for (let i = 0; i < count; i++) {
    const dp = p.getPointAtLength(i * step);
    out.push({ x: dp.x, y: dp.y });
  }
  return out;
}
