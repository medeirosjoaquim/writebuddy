import { renderGlyph } from '@/lib/font/glyphPath';
import type { Font } from '@/lib/font/loadFont';
import { trackFromPath, tracksFromGlyphOutline } from '@/lib/geometry/tracks';
import type { ResolvedGlyph, StrokeSet } from '@/lib/types';

export function resolveGlyph(
  font: Font,
  char: string,
  strokeSet: StrokeSet | null,
): ResolvedGlyph {
  const rendered = renderGlyph(font, char);
  const authored = strokeSet?.[char];

  if (authored && authored.strokes.length > 0) {
    return {
      char,
      glyphD: rendered.d,
      guides: rendered.guides,
      mode: 'centerline',
      tracks: authored.strokes.map((s) => trackFromPath(s.d, s.hint)),
    };
  }

  return {
    char,
    glyphD: rendered.d,
    guides: rendered.guides,
    mode: 'outline',
    tracks: tracksFromGlyphOutline(rendered.d),
  };
}
