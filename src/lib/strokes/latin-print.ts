import type { StrokeSet } from '@/lib/types';

/**
 * Hand-authored centerline strokes for the bundled print alphabet.
 *
 * Coordinate system: 1000x1000 viewBox, baseline 780, cap height 200,
 * x-height 420, descender 940. Glyphs sit in the band x ∈ [320, 680].
 *
 * Authoring rules (see spec §10):
 *  1. Absolute commands only (M, L, C, Q, Z).
 *  2. One StrokeDef = one pen-down-to-pen-up movement.
 *  3. Order: top before bottom, left before right, verticals before
 *     horizontals, the body before crossbars and dots.
 *  4. Direction: the path start is where the child begins. Verticals go
 *     top→bottom. Round letters start near 1 o'clock and travel CCW.
 *  5. Close with Z only when the pen genuinely returns to its start.
 *  6. Hints ≤ 6 words, lowercase, plain verbs.
 *  7. Every stroke is ≥ 150 units (small dots are drawn as tiny traceable
 *     circles so they still sample ≥ 3 dots).
 *  8. All coordinates within [0, 1000].
 *
 * Style: simple US ball-and-stick print (single-storey a/g). This answers
 * spec §24 open question #1 for the v1 seed data.
 */

// A tiny traceable "dot" (tittle) for i and j: a closed circle, radius ~26,
// circumference ~163 units so it clears the 150-unit minimum and yields ≥3 dots.
const DOT = (cx: number, cy: number) =>
  `M ${cx} ${cy - 26} ` +
  `C ${cx + 14} ${cy - 26} ${cx + 26} ${cy - 14} ${cx + 26} ${cy} ` +
  `C ${cx + 26} ${cy + 14} ${cx + 14} ${cy + 26} ${cx} ${cy + 26} ` +
  `C ${cx - 14} ${cy + 26} ${cx - 26} ${cy + 14} ${cx - 26} ${cy} ` +
  `C ${cx - 26} ${cy - 14} ${cx - 14} ${cy - 26} ${cx} ${cy - 26} Z`;

export const LATIN_PRINT: StrokeSet = {
  // ---------------- Uppercase ----------------
  A: {
    char: 'A',
    strokes: [
      { d: 'M 500 200 L 340 780', hint: 'down to the left' },
      { d: 'M 500 200 L 660 780', hint: 'down to the right' },
      { d: 'M 400 590 L 600 590', hint: 'across the middle' },
    ],
  },
  B: {
    char: 'B',
    strokes: [
      { d: 'M 380 200 L 380 780', hint: 'straight down' },
      { d: 'M 380 230 C 600 230 600 470 380 470', hint: 'around the top' },
      { d: 'M 380 490 C 620 490 620 780 380 780', hint: 'around the bottom' },
    ],
  },
  C: {
    char: 'C',
    strokes: [
      { d: 'M 650 290 C 520 190 350 290 350 490 C 350 690 520 790 650 690', hint: 'start at the top, curve around' },
    ],
  },
  D: {
    char: 'D',
    strokes: [
      { d: 'M 380 200 L 380 780', hint: 'straight down' },
      { d: 'M 380 220 C 640 220 640 760 380 760', hint: 'around the bump' },
    ],
  },
  E: {
    char: 'E',
    strokes: [
      { d: 'M 380 200 L 380 780', hint: 'straight down' },
      { d: 'M 380 200 L 620 200', hint: 'across the top' },
      { d: 'M 380 490 L 580 490', hint: 'across the middle' },
      { d: 'M 380 780 L 620 780', hint: 'across the bottom' },
    ],
  },
  F: {
    char: 'F',
    strokes: [
      { d: 'M 380 200 L 380 780', hint: 'straight down' },
      { d: 'M 380 200 L 620 200', hint: 'across the top' },
      { d: 'M 380 490 L 580 490', hint: 'across the middle' },
    ],
  },
  G: {
    char: 'G',
    strokes: [
      { d: 'M 660 290 C 520 190 350 290 350 490 C 350 700 530 800 660 700 L 660 560 L 520 560', hint: 'curve around, then across' },
    ],
  },
  H: {
    char: 'H',
    strokes: [
      { d: 'M 380 200 L 380 780', hint: 'down the left' },
      { d: 'M 620 200 L 620 780', hint: 'down the right' },
      { d: 'M 380 490 L 620 490', hint: 'across the middle' },
    ],
  },
  I: {
    char: 'I',
    strokes: [
      { d: 'M 360 200 L 640 200', hint: 'across the top' },
      { d: 'M 500 200 L 500 780', hint: 'straight down' },
      { d: 'M 360 780 L 640 780', hint: 'across the bottom' },
    ],
  },
  J: {
    char: 'J',
    strokes: [
      { d: 'M 500 200 L 500 690 C 500 790 370 790 370 680', hint: 'down and hook left' },
    ],
  },
  K: {
    char: 'K',
    strokes: [
      { d: 'M 380 200 L 380 780', hint: 'straight down' },
      { d: 'M 640 200 L 380 500', hint: 'down to the middle' },
      { d: 'M 640 780 L 380 500', hint: 'up to the corner' },
    ],
  },
  L: {
    char: 'L',
    strokes: [
      { d: 'M 380 200 L 380 780', hint: 'straight down' },
      { d: 'M 380 780 L 660 780', hint: 'across the bottom' },
    ],
  },
  M: {
    char: 'M',
    strokes: [
      { d: 'M 360 780 L 360 200 L 500 470 L 640 200 L 640 780', hint: 'down, up, down, up, down' },
    ],
  },
  N: {
    char: 'N',
    strokes: [
      { d: 'M 370 780 L 370 200 L 630 780 L 630 200', hint: 'down, across, down' },
    ],
  },
  O: {
    char: 'O',
    strokes: [
      {
        d: 'M 500 200 C 400 200 340 300 340 490 C 340 680 400 780 500 780 '
          + 'C 600 780 660 680 660 490 C 660 300 600 200 500 200 Z',
        hint: 'start at the top and go around',
      },
    ],
  },
  P: {
    char: 'P',
    strokes: [
      { d: 'M 380 780 L 380 200', hint: 'straight down' },
      { d: 'M 380 220 C 620 220 620 480 380 480', hint: 'around the top' },
    ],
  },
  Q: {
    char: 'Q',
    strokes: [
      {
        d: 'M 500 200 C 400 200 340 300 340 490 C 340 680 400 780 500 780 '
          + 'C 600 780 660 680 660 490 C 660 300 600 200 500 200 Z',
        hint: 'start at the top and go around',
      },
      { d: 'M 560 660 L 660 780', hint: 'add the tail' },
    ],
  },
  R: {
    char: 'R',
    strokes: [
      { d: 'M 380 780 L 380 200', hint: 'straight down' },
      { d: 'M 380 220 C 620 220 620 480 380 480', hint: 'around the top' },
      { d: 'M 440 470 L 640 780', hint: 'down the leg' },
    ],
  },
  S: {
    char: 'S',
    strokes: [
      { d: 'M 640 300 C 640 210 380 210 380 340 C 380 460 640 500 640 640 C 640 790 360 790 360 690', hint: 'curve top, curve bottom' },
    ],
  },
  T: {
    char: 'T',
    strokes: [
      { d: 'M 320 200 L 680 200', hint: 'across the top' },
      { d: 'M 500 200 L 500 780', hint: 'straight down' },
    ],
  },
  U: {
    char: 'U',
    strokes: [
      { d: 'M 380 200 L 380 620 C 380 780 620 780 620 620 L 620 200', hint: 'down, around, up' },
    ],
  },
  V: {
    char: 'V',
    strokes: [{ d: 'M 360 200 L 500 780 L 640 200', hint: 'down and up' }],
  },
  W: {
    char: 'W',
    strokes: [{ d: 'M 340 200 L 420 780 L 500 460 L 580 780 L 660 200', hint: 'down, up, down, up, down' }],
  },
  X: {
    char: 'X',
    strokes: [
      { d: 'M 360 200 L 640 780', hint: 'down to the right' },
      { d: 'M 640 200 L 360 780', hint: 'down to the left' },
    ],
  },
  Y: {
    char: 'Y',
    strokes: [
      { d: 'M 360 200 L 500 470 L 640 200', hint: 'down to the middle and up' },
      { d: 'M 500 470 L 500 780', hint: 'straight down' },
    ],
  },
  Z: {
    char: 'Z',
    strokes: [{ d: 'M 340 200 L 660 200 L 340 780 L 660 780', hint: 'across, down, across' }],
  },

  // ---------------- Lowercase ----------------
  a: {
    char: 'a',
    strokes: [
      { d: 'M 600 470 C 480 415 360 460 360 600 C 360 760 480 790 600 745 L 600 420', hint: 'around, then up' },
    ],
  },
  b: {
    char: 'b',
    strokes: [
      { d: 'M 380 200 L 380 780', hint: 'straight down' },
      { d: 'M 380 500 C 380 420 600 420 600 590 C 600 770 380 770 380 690', hint: 'around the bump' },
    ],
  },
  c: {
    char: 'c',
    strokes: [
      { d: 'M 620 470 C 560 415 400 420 375 570 C 350 720 520 800 625 730', hint: 'start at the top, curve around, stop' },
    ],
  },
  d: {
    char: 'd',
    strokes: [
      { d: 'M 620 200 L 620 780', hint: 'straight down' },
      { d: 'M 620 500 C 620 420 400 420 400 590 C 400 770 620 770 620 690', hint: 'around the bump' },
    ],
  },
  e: {
    char: 'e',
    strokes: [
      { d: 'M 620 600 C 620 470 400 455 380 590 C 360 750 560 790 630 710', hint: 'across, around the bottom' },
    ],
  },
  f: {
    char: 'f',
    strokes: [
      { d: 'M 600 290 C 600 210 470 200 460 290 L 460 760', hint: 'hook, then down' },
      { d: 'M 410 540 L 580 540', hint: 'across the middle' },
    ],
  },
  g: {
    char: 'g',
    strokes: [
      { d: 'M 620 470 C 500 420 380 460 380 600 C 380 750 500 790 620 745 L 620 860 C 620 920 560 940 500 910', hint: 'around, then down and tail' },
    ],
  },
  h: {
    char: 'h',
    strokes: [
      { d: 'M 380 200 L 380 780', hint: 'straight down' },
      { d: 'M 380 500 C 380 430 540 420 580 500 C 600 600 600 700 600 780', hint: 'up and around' },
    ],
  },
  i: {
    char: 'i',
    strokes: [
      { d: 'M 500 420 L 500 780', hint: 'straight down' },
      { d: DOT(500, 322), hint: 'add the dot' },
    ],
  },
  j: {
    char: 'j',
    strokes: [
      { d: 'M 500 420 L 500 860 C 500 920 420 940 380 900', hint: 'down and hook' },
      { d: DOT(500, 322), hint: 'add the dot' },
    ],
  },
  k: {
    char: 'k',
    strokes: [
      { d: 'M 380 200 L 380 780', hint: 'straight down' },
      { d: 'M 540 420 L 380 580', hint: 'down to the middle' },
      { d: 'M 540 780 L 380 580', hint: 'up to the corner' },
    ],
  },
  l: {
    char: 'l',
    strokes: [{ d: 'M 500 200 L 500 780', hint: 'straight down' }],
  },
  m: {
    char: 'm',
    strokes: [
      { d: 'M 380 780 L 380 510 C 380 430 480 420 500 500 C 520 420 620 430 620 600 L 620 780', hint: 'up, around, around, down' },
    ],
  },
  n: {
    char: 'n',
    strokes: [
      { d: 'M 380 780 L 380 510 C 380 430 540 420 580 500 C 600 600 600 700 600 780', hint: 'up and around' },
    ],
  },
  o: {
    char: 'o',
    strokes: [
      {
        d: 'M 500 420 C 420 420 370 480 370 600 C 370 720 420 780 500 780 '
          + 'C 580 780 630 720 630 600 C 630 480 580 420 500 420 Z',
        hint: 'go around like a circle',
      },
    ],
  },
  p: {
    char: 'p',
    strokes: [
      { d: 'M 380 440 L 380 900', hint: 'straight down' },
      { d: 'M 380 470 C 380 420 600 420 600 590 C 600 760 380 760 380 690', hint: 'around the bump' },
    ],
  },
  q: {
    char: 'q',
    strokes: [
      { d: 'M 620 440 L 620 900', hint: 'straight down' },
      { d: 'M 620 470 C 620 420 400 420 400 590 C 400 760 620 760 620 690', hint: 'around the bump' },
    ],
  },
  r: {
    char: 'r',
    strokes: [
      { d: 'M 380 420 L 380 780', hint: 'straight down' },
      { d: 'M 380 510 C 380 430 500 420 540 480', hint: 'up and over a little' },
    ],
  },
  s: {
    char: 's',
    strokes: [
      { d: 'M 600 470 C 600 420 420 420 420 490 C 420 560 600 580 600 660 C 600 770 400 770 400 710', hint: 'curve top, curve bottom' },
    ],
  },
  t: {
    char: 't',
    strokes: [
      { d: 'M 500 340 L 500 780', hint: 'straight down' },
      { d: 'M 420 680 L 580 680', hint: 'across the middle' },
    ],
  },
  u: {
    char: 'u',
    strokes: [
      { d: 'M 380 420 L 380 640 C 380 780 620 780 620 640 L 620 420', hint: 'down, around, up' },
    ],
  },
  v: {
    char: 'v',
    strokes: [{ d: 'M 380 420 L 500 780 L 620 420', hint: 'down and up' }],
  },
  w: {
    char: 'w',
    strokes: [{ d: 'M 340 420 L 410 780 L 500 500 L 590 780 L 660 420', hint: 'down, up, down, up, down' }],
  },
  x: {
    char: 'x',
    strokes: [
      { d: 'M 380 420 L 620 780', hint: 'down to the right' },
      { d: 'M 620 420 L 380 780', hint: 'down to the left' },
    ],
  },
  y: {
    char: 'y',
    strokes: [
      { d: 'M 390 420 L 500 760', hint: 'down to the middle' },
      { d: 'M 610 420 L 500 760 C 500 860 470 940 410 940', hint: 'down and tail' },
    ],
  },
  z: {
    char: 'z',
    strokes: [{ d: 'M 380 420 L 620 420 L 380 780 L 620 780', hint: 'across, down, across' }],
  },

  // ---------------- Digits ----------------
  '0': {
    char: '0',
    strokes: [
      {
        d: 'M 500 200 C 400 200 340 300 340 490 C 340 680 400 780 500 780 '
          + 'C 600 780 660 680 660 490 C 660 300 600 200 500 200 Z',
        hint: 'start at the top and go around',
      },
    ],
  },
  '1': {
    char: '1',
    strokes: [
      { d: 'M 420 300 L 500 200 L 500 780', hint: 'up, then straight down' },
      { d: 'M 400 780 L 600 780', hint: 'across the bottom' },
    ],
  },
  '2': {
    char: '2',
    strokes: [
      { d: 'M 380 320 C 380 220 620 220 620 360 C 620 470 380 620 360 780 L 640 780', hint: 'around the top, down and across' },
    ],
  },
  '3': {
    char: '3',
    strokes: [
      { d: 'M 380 270 C 380 200 620 200 620 370 C 620 480 430 490 400 490 C 430 490 620 500 620 610 C 620 790 380 790 380 700', hint: 'around the top, around the bottom' },
    ],
  },
  '4': {
    char: '4',
    strokes: [
      { d: 'M 400 780 L 600 380 L 600 780', hint: 'down, up, down' },
      { d: 'M 420 580 L 640 580', hint: 'across the middle' },
    ],
  },
  '5': {
    char: '5',
    strokes: [
      { d: 'M 620 240 L 400 240 L 400 480 C 520 440 620 520 600 600 C 580 760 440 790 360 720', hint: 'across, down, around' },
    ],
  },
  '6': {
    char: '6',
    strokes: [
      { d: 'M 600 280 C 440 200 360 320 360 540 C 360 720 480 800 560 760 C 660 700 660 540 540 540 C 440 540 380 620 400 700', hint: 'down, then around the bottom' },
    ],
  },
  '7': {
    char: '7',
    strokes: [{ d: 'M 360 240 L 640 240 L 460 780', hint: 'across, then down' }],
  },
  '8': {
    char: '8',
    strokes: [
      {
        d: 'M 580 620 C 580 720 420 720 420 600 C 420 500 560 500 560 380 C 560 280 440 280 440 380 C 440 480 580 500 580 620 Z',
        hint: 'around the bottom, around the top',
      },
    ],
  },
  '9': {
    char: '9',
    strokes: [
      { d: 'M 420 700 C 420 580 580 580 580 460 C 580 280 460 220 420 280 C 380 340 420 420 500 420 C 580 420 600 360 580 300', hint: 'around the top, down' },
    ],
  },
};
