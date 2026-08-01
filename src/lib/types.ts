/** A point in the 1000x1000 viewBox space. */
export type Pt = { x: number; y: number };

/** A dot the child must touch, in order. */
export type Dot = Pt & { index: number };

/**
 * One continuous pen movement (one "stroke"): the path to follow,
 * the dots sampled along it, and whether it closes on itself.
 */
export type Track = {
  d: string;
  dots: Dot[];
  closed: boolean;
  hint?: string;
};

export type TraceMode = 'centerline' | 'outline';

export type GuideLines = {
  ascender: number;
  capHeight: number;
  xHeight: number;
  baseline: number;
  descender: number;
};

/** Everything the stage needs to render and score one letter. */
export type ResolvedGlyph = {
  char: string;
  /** Filled glyph outline, drawn as the grey "ghost" letter. */
  glyphD: string;
  guides: GuideLines;
  mode: TraceMode;
  tracks: Track[];
};

/** Hand-authored stroke definition. */
export type StrokeDef = {
  /** Absolute SVG path data in the 1000x1000 space. Absolute commands only. */
  d: string;
  /** Short child-facing cue, e.g. "start at the top". */
  hint?: string;
};

export type LetterStrokes = {
  char: string;
  strokes: StrokeDef[];
};

/** Keyed by the character itself: { "A": {...}, "a": {...} } */
export type StrokeSet = Record<string, LetterStrokes>;
