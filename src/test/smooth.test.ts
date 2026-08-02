import { describe, expect, it } from 'vitest';
import {
  correctPolyline,
  nearestOnPolyline,
  smoothPolyline,
} from '@/lib/geometry/smooth';
import type { Pt } from '@/lib/types';

describe('smoothPolyline', () => {
  it('returns short polylines untouched', () => {
    const pts: Pt[] = [{ x: 0, y: 0 }, { x: 5, y: 5 }];
    expect(smoothPolyline(pts)).toBe(pts);
  });

  it('pins the endpoints so the stroke keeps its length', () => {
    const pts: Pt[] = [
      { x: 0, y: 0 },
      { x: 10, y: 10 },
      { x: 20, y: 0 },
      { x: 30, y: 10 },
      { x: 40, y: 0 },
    ];
    const out = smoothPolyline(pts, 1, 1);
    expect(out[0]).toEqual(pts[0]);
    expect(out[out.length - 1]).toEqual(pts[pts.length - 1]);
  });

  it('averages each interior point with its neighbours', () => {
    const pts: Pt[] = [
      { x: 0, y: 0 },
      { x: 10, y: 10 },
      { x: 20, y: 0 },
      { x: 30, y: 10 },
      { x: 40, y: 0 },
    ];
    const out = smoothPolyline(pts, 1, 1);
    // Middle point (20,0) -> mean of (10,10),(20,0),(30,10) = (20, 20/3).
    expect(out[2]).toEqual({ x: 20, y: 20 / 3 });
  });
});

describe('nearestOnPolyline', () => {
  it('projects onto the nearest segment', () => {
    const guide: Pt[] = [{ x: 0, y: 0 }, { x: 100, y: 0 }];
    expect(nearestOnPolyline({ x: 50, y: 20 }, guide)).toEqual({ x: 50, y: 0 });
  });

  it('clamps to the nearer endpoint past the ends', () => {
    const guide: Pt[] = [{ x: 0, y: 0 }, { x: 100, y: 0 }];
    expect(nearestOnPolyline({ x: 150, y: 40 }, guide)).toEqual({ x: 100, y: 0 });
  });
});

describe('correctPolyline', () => {
  const guide: Pt[] = [{ x: 0, y: 0 }, { x: 100, y: 0 }];

  it('locks onto the guide at snap = 1', () => {
    const pts: Pt[] = [
      { x: 0, y: 0 },
      { x: 25, y: 20 },
      { x: 50, y: -15 },
      { x: 75, y: 12 },
      { x: 100, y: 0 },
    ];
    const out = correctPolyline(pts, guide, { snap: 1, radius: 1, passes: 1 });
    for (const p of out) expect(p.y).toBeCloseTo(0, 5);
  });

  it('pulls halfway at snap = 0.5', () => {
    // pts = (0,0),(50,40),(100,0). After radius-1 smoothing the interior point
    // becomes the mean (50, 40/3 ≈ 13.33); a 0.5 snap toward (50,0) halves it.
    const pts: Pt[] = [
      { x: 0, y: 0 },
      { x: 50, y: 40 },
      { x: 100, y: 0 },
    ];
    const out = correctPolyline(pts, guide, { snap: 0.5, radius: 1, passes: 1 });
    expect(out[1].x).toBeCloseTo(50, 5);
    expect(out[1].y).toBeCloseTo(20 / 3, 5); // (40/3) * 0.5
  });

  it('does not snap when snap <= 0 (smoothing only)', () => {
    const pts: Pt[] = [
      { x: 0, y: 0 },
      { x: 50, y: 40 },
      { x: 100, y: 0 },
    ];
    const smoothed = smoothPolyline(pts, 1, 1);
    const out = correctPolyline(pts, guide, { snap: 0, radius: 1, passes: 1 });
    expect(out).toEqual(smoothed);
  });
});
