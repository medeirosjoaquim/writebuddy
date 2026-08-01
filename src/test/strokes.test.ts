import { describe, expect, it } from 'vitest';
import { LATIN_PRINT } from '@/lib/strokes/latin-print';
import { validateStrokeSet } from '@/lib/strokes/validate';
import type { StrokeSet } from '@/lib/types';

const EXPECTED = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'.split('');

describe('LATIN_PRINT coverage', () => {
  it('contains all 62 glyphs A-Z a-z 0-9', () => {
    for (const ch of EXPECTED) {
      expect(LATIN_PRINT[ch], `missing ${ch}`).toBeDefined();
      expect(LATIN_PRINT[ch].strokes.length, `${ch} has no strokes`).toBeGreaterThan(0);
    }
  });
});

describe('LATIN_PRINT geometry validation', () => {
  const issues = validateStrokeSet(LATIN_PRINT as StrokeSet);
  const errors = issues.filter((i) => i.level === 'error');

  it('has no hard errors', () => {
    expect(errors, errors.map((e) => `${e.char}: ${e.message}`).join('\n')).toEqual([]);
  });

  it('O is a single stroke', () => {
    expect(LATIN_PRINT.O.strokes).toHaveLength(1);
  });

  it('lowercase o is a single stroke', () => {
    expect(LATIN_PRINT.o.strokes).toHaveLength(1);
  });

  it('t has the crossbar after the stem', () => {
    expect(LATIN_PRINT.t.strokes.length).toBe(2);
    expect(LATIN_PRINT.t.strokes[0].d.startsWith('M 500')).toBe(true);
    expect(LATIN_PRINT.t.strokes[1].d.startsWith('M 420 680')).toBe(true);
  });
});
