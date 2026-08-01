import { BASELINE, CANVAS, GLYPH_SIZE } from '@/lib/constants';
import type { GuideLines } from '@/lib/types';
import type { Font } from './loadFont';

export type GlyphRender = {
  char: string;
  /** Absolute SVG path data. opentype.js always emits absolute commands. */
  d: string;
  guides: GuideLines;
};

/**
 * Render one character into the canonical 1000x1000 space, centered
 * horizontally, sitting on the baseline.
 */
export function renderGlyph(font: Font, char: string): GlyphRender {
  const upm = font.unitsPerEm;
  const scale = GLYPH_SIZE / upm;

  const path = font.getPath(char, 0, BASELINE, GLYPH_SIZE);
  const bbox = path.getBoundingBox();
  const width = bbox.x2 - bbox.x1;
  // Guard against zero-area bounding boxes (e.g. space-like glyphs).
  const dx = width === 0 ? CANVAS / 2 : (CANVAS - width) / 2 - bbox.x1;

  // Shift every coordinate so the glyph is centered horizontally.
  for (const cmd of path.commands as Array<Record<string, number | string>>) {
    for (const key of ['x', 'x1', 'x2'] as const) {
      if (typeof cmd[key] === 'number') cmd[key] = (cmd[key] as number) + dx;
    }
  }

  const os2 = (font.tables as { os2?: { sxHeight?: number; sCapHeight?: number } })
    .os2 ?? {};
  const xHeightUnits = os2.sxHeight || upm * 0.5;
  const capHeightUnits = os2.sCapHeight || font.ascender * 0.72;

  return {
    char,
    d: path.toPathData(2),
    guides: {
      ascender: BASELINE - font.ascender * scale,
      capHeight: BASELINE - capHeightUnits * scale,
      xHeight: BASELINE - xHeightUnits * scale,
      baseline: BASELINE,
      // font.descender is negative in opentype.js, so this moves *down*.
      descender: BASELINE - font.descender * scale,
    },
  };
}
