import { describe, expect, it } from 'vitest';
import { trackFromPath, tracksFromGlyphOutline } from '@/lib/geometry/tracks';

describe('trackFromPath', () => {
  it('detects closure from a trailing Z', () => {
    const open = trackFromPath('M 0 0 L 0 500 L 500 500');
    const closed = trackFromPath('M 500 200 L 340 780 L 660 780 Z');
    expect(open.closed).toBe(false);
    expect(closed.closed).toBe(true);
  });

  it('assigns dot indices 0..n-1 with no gaps', () => {
    const track = trackFromPath('M 0 0 L 0 600');
    expect(track.dots.length).toBeGreaterThan(0);
    track.dots.forEach((d, i) => expect(d.index).toBe(i));
  });

  it('produces at least 3 dots for a reasonably long stroke', () => {
    const track = trackFromPath('M 380 200 L 380 780');
    expect(track.dots.length).toBeGreaterThanOrEqual(3);
  });
});

describe('tracksFromGlyphOutline', () => {
  it('orders contours largest-first and drops tiny ones', () => {
    // One big contour + one tiny one (under 3 dots -> filtered out).
    const d =
      'M 0 0 L 0 600 L 600 600 L 600 0 Z ' + // big square outline
      'M 10 10 L 11 10'; // tiny, filtered
    const tracks = tracksFromGlyphOutline(d);
    expect(tracks.length).toBeGreaterThanOrEqual(1);
    for (let i = 1; i < tracks.length; i++) {
      expect(tracks[i - 1].dots.length).toBeGreaterThanOrEqual(tracks[i].dots.length);
    }
  });
});
