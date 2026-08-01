/**
 * The single coordinate system shared by font-derived glyphs, hand-authored
 * strokes, dots and user ink. Everything lives in one fixed square viewBox.
 */
export const CANVAS = 1000;
export const BASELINE = 780;
export const GLYPH_SIZE = 700;

/** Distance along the path between consecutive dots, in viewBox units. */
export const DOT_SPACING = 62;
export const DOT_RADIUS = 16;

/** How close a finger must get to a dot to register it. Deliberately generous. */
export const HIT_TOLERANCE = 52;

/** Beyond this distance from the path, ink turns amber (a nudge, not a failure). */
export const MAX_DEVIATION = 90;

/** Multiplier on HIT_TOLERANCE for the very first dot of a stroke. */
export const START_TOLERANCE_FACTOR = 1.6;

/** How many dots a single pointermove may skip, so fast swipes don't stall. */
export const MAX_DOT_SKIP = 2;

/** Demo pen speed, viewBox units per second. */
export const DEMO_SPEED = 260;

/** Pause between demo strokes, ms. */
export const DEMO_STROKE_PAUSE = 400;

/** Accuracy at or above this counts as a clean completion. */
export const MASTERY_ACCURACY = 0.8;

/** Clean completions needed to mark a letter mastered. */
export const MASTERY_STREAK = 3;
