import type { StrokeSet } from '@/lib/types';

/**
 * DOM-free path utilities, so stroke validation can run in plain Node (CI)
 * without a browser. Only absolute commands are supported, which matches the
 * authoring rules; a lowercase command is reported as an error.
 */

export type PathCmd = { type: string; nums: number[] };

const CMD_RE = /([MmLlCcQqZz])\s*([^MmLlCcQqZz]*)/g;

export function parsePath(d: string): PathCmd[] {
  const cmds: PathCmd[] = [];
  let m: RegExpExecArray | null;
  CMD_RE.lastIndex = 0;
  while ((m = CMD_RE.exec(d)) !== null) {
    const type = m[1];
    const raw = m[2].trim();
    const nums = raw.length === 0 ? [] : raw.split(/[\s,]+/).map(Number);
    cmds.push({ type, nums });
  }
  return cmds;
}

/** Flatten an absolute path into a polyline, subdividing curves ~24x. */
export function flatten(d: string): { x: number; y: number }[] {
  const cmds = parsePath(d);
  const pts: { x: number; y: number }[] = [];
  let cur = { x: 0, y: 0 };
  let start = { x: 0, y: 0 };
  const N = 24;
  for (const c of cmds) {
    const [a, b] = [c.nums[0], c.nums[1]];
    switch (c.type) {
      case 'M':
        cur = { x: a, y: b };
        start = { x: a, y: b };
        pts.push({ ...cur });
        break;
      case 'L':
        cur = { x: a, y: b };
        pts.push({ ...cur });
        break;
      case 'C': {
        const p0 = cur, p1 = { x: a, y: b }, p2 = { x: c.nums[2], y: c.nums[3] }, p3 = { x: c.nums[4], y: c.nums[5] };
        for (let i = 1; i <= N; i++) {
          const t = i / N, u = 1 - t;
          pts.push({
            x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
            y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
          });
        }
        cur = p3;
        break;
      }
      case 'Q': {
        const p0 = cur, p1 = { x: a, y: b }, p2 = { x: c.nums[2], y: c.nums[3] };
        for (let i = 1; i <= N; i++) {
          const t = i / N, u = 1 - t;
          pts.push({
            x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
            y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
          });
        }
        cur = p2;
        break;
      }
      case 'Z':
        pts.push({ ...start });
        cur = start;
        break;
      default:
        // lowercase / unsupported command — caller reports it.
        break;
    }
  }
  return pts;
}

export function pathLengthFlat(d: string): number {
  const pts = flatten(d);
  let len = 0;
  for (let i = 1; i < pts.length; i++) {
    len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  }
  return len;
}

/** All x/y coordinates that appear in the path (command endpoints + controls). */
export function allCoords(d: string): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  for (const c of parsePath(d)) {
    for (let i = 0; i + 1 < c.nums.length; i += 2) {
      out.push({ x: c.nums[i], y: c.nums[i + 1] });
    }
  }
  return out;
}

const MIN_STROKE = 150;
const ALLOWED = new Set(['M', 'L', 'C', 'Q', 'Z']);
const EXPECTED = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'.split('');

export type ValidationIssue = { level: 'error' | 'warn'; char: string; message: string };

export function validateStrokeSet(set: StrokeSet): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  for (const ch of EXPECTED) {
    const letter = set[ch];
    if (!letter || letter.strokes.length === 0) {
      issues.push({ level: 'error', char: ch, message: 'missing character' });
      continue;
    }
    let prevStart: { x: number; y: number } | null = null;
    letter.strokes.forEach((stroke, i) => {
      const cmds = parsePath(stroke.d);
      // Lowercase / unsupported command check.
      for (const cmd of cmds) {
        if (!ALLOWED.has(cmd.type)) {
          issues.push({
            level: 'error',
            char: ch,
            message: `stroke ${i + 1}: '${cmd.type}' is not an allowed absolute command`,
          });
        }
      }
      // Length check.
      const len = pathLengthFlat(stroke.d);
      if (len < MIN_STROKE) {
        issues.push({
          level: 'error',
          char: ch,
          message: `stroke ${i + 1}: ${len.toFixed(0)} units is shorter than ${MIN_STROKE}`,
        });
      }
      // Bounds check.
      for (const p of allCoords(stroke.d)) {
        if (p.x < 0 || p.x > 1000 || p.y < 0 || p.y > 1000) {
          issues.push({
            level: 'error',
            char: ch,
            message: `stroke ${i + 1}: coordinate (${p.x.toFixed(0)}, ${p.y.toFixed(0)}) out of [0,1000]`,
          });
          break;
        }
      }
      // Start-point spacing warning (pen-lift justification only).
      const start = cmds.find((c) => c.type === 'M');
      if (start && prevStart) {
        const dx = start.nums[0] - prevStart.x;
        const dy = start.nums[1] - prevStart.y;
        if (Math.hypot(dx, dy) > 40) {
          issues.push({
            level: 'warn',
            char: ch,
            message: `stroke ${i + 1}: starts far from previous stroke (verify the pen lift is intended)`,
          });
        }
      }
      if (start) prevStart = { x: start.nums[0], y: start.nums[1] };
    });
  }

  return issues;
}
