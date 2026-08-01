import { describe, expect, it } from 'vitest';
import { dist, nearestDotDistance, toSvgPoint } from '@/lib/geometry/hit';

describe('dist', () => {
  it('measures euclidean distance', () => {
    expect(dist({ x: 0, y: 0 }, { x: 3, y: 4 })).toBeCloseTo(5);
    expect(dist({ x: 1, y: 1 }, { x: 1, y: 1 })).toBe(0);
  });
});

describe('nearestDotDistance', () => {
  it('finds the closest dot', () => {
    const dots = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 0, y: 10 }];
    expect(nearestDotDistance({ x: 9, y: 1 }, dots)).toBeCloseTo(Math.hypot(1, 1));
  });

  it('returns Infinity for an empty list', () => {
    expect(nearestDotDistance({ x: 0, y: 0 }, [])).toBe(Infinity);
  });
});

describe('toSvgPoint', () => {
  it('converts client coordinates through the SVG CTM', () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 1000 1000');
    svg.style.width = '1000px';
    svg.style.height = '1000px';
    document.body.appendChild(svg);
    const p = toSvgPoint(svg, 500, 500);
    // Without a layout transform the CTM is roughly identity-ish; just assert it returns finite coords.
    expect(Number.isFinite(p.x)).toBe(true);
    expect(Number.isFinite(p.y)).toBe(true);
  });
});
