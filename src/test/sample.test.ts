import { describe, expect, it } from 'vitest';
import { pathLength, pointAt, samplePath, splitSubpaths } from '@/lib/geometry/sample';

describe('samplePath', () => {
  it('places evenly spaced points landing exactly on both endpoints', () => {
    const pts = samplePath('M 0 0 L 100 0', 25);
    expect(pts).toHaveLength(5);
    expect(pts[0]).toEqual({ x: 0, y: 0 });
    expect(pts[pts.length - 1]).toEqual({ x: 100, y: 0 });
  });

  it('returns at least two points even for very short spacing on a line', () => {
    const pts = samplePath('M 0 0 L 100 0', 5);
    expect(pts.length).toBeGreaterThanOrEqual(2);
    expect(pts[0]).toEqual({ x: 0, y: 0 });
  });

  it('omits the duplicate final point on a closed path', () => {
    // A 400-unit perimeter square closed with Z.
    const d = 'M 0 0 L 100 0 L 100 100 L 0 100 Z';
    const pts = samplePath(d, 25, true);
    // segments = round(400/25) = 16; closed => count = segments, so no duplicate.
    expect(pts).toHaveLength(16);
    expect(pts[pts.length - 1]).not.toEqual(pts[0]);
  });

  it('returns [] for a zero-length path', () => {
    expect(samplePath('M 5 5', 25)).toEqual([]);
  });
});

describe('splitSubpaths', () => {
  it('splits a two-contour path into two subpaths', () => {
    const two = 'M 0 0 L 100 0 L 100 100 Z M 40 40 L 60 40 L 60 60 Z';
    const subs = splitSubpaths(two);
    expect(subs).toHaveLength(2);
    expect(subs[0].startsWith('M')).toBe(true);
    expect(subs[1].startsWith('M')).toBe(true);
  });

  it('returns a single subpath for a one-contour path', () => {
    expect(splitSubpaths('M 0 0 L 100 0')).toHaveLength(1);
  });
});

describe('pointAt / pathLength', () => {
  it('reports the length of a straight segment', () => {
    expect(pathLength('M 0 0 L 100 0')).toBeCloseTo(100, 5);
  });

  it('returns the endpoint at full length', () => {
    expect(pointAt('M 0 0 L 100 0', 100)).toEqual({ x: 100, y: 0 });
  });
});
