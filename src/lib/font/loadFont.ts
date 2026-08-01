import * as opentype from 'opentype.js';

export type Font = opentype.Font;

export class FontError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'FontError';
  }
}

export function parseFont(buf: ArrayBuffer): Font {
  try {
    return opentype.parse(buf);
  } catch (cause) {
    throw new FontError('This font file could not be read. Try a different .ttf or .otf file.', { cause });
  }
}

export async function loadFontFromUrl(url: string): Promise<Font> {
  const res = await fetch(url);
  if (!res.ok) throw new FontError(`Font not found at ${url} (${res.status}).`);
  return parseFont(await res.arrayBuffer());
}

const REJECTED = /\.woff2$/i;

export async function loadFontFromFile(file: File): Promise<Font> {
  if (REJECTED.test(file.name)) {
    throw new FontError(
      'WOFF2 fonts are not supported. Use a .ttf, .otf, or .woff file.',
    );
  }
  return parseFont(await file.arrayBuffer());
}

/** True if the font actually contains a glyph for this character. */
export function hasGlyph(font: Font, char: string): boolean {
  const glyph = font.charToGlyph(char);
  return glyph.index !== 0 && (glyph.advanceWidth ?? 0) > 0;
}
