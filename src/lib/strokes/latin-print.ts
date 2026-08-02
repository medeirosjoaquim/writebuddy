import type { StrokeSet } from '@/lib/types';

/**
 * Hand-authored centerline strokes for the bundled `school-print.ttf`.
 *
 * Coordinates were measured directly from the font's rendered glyphs (centered
 * in the 1000×1000 viewBox, GLYPH_SIZE 700, baseline 780) so the dotted trace
 * path sits on the true centerline of the visible "ghost" letter.
 *
 * Metric lines (measured from school-print.ttf OS/2 table):
 *   baseline 780 · cap-height ≈ 281 (flat) / ≈ 276 (round overshoot)
 *   x-height ≈ 425 · descender ≈ 940
 * Stroke width ≈ 65 (caps) / 63 (lowercase), so centerlines are the glyph
 * outline inset by ~32 units.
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
      { d: 'M 500 281 L 312 780', hint: 'down to the left' },
      { d: 'M 500 281 L 688 780', hint: 'down to the right' },
      { d: 'M 382 590 L 618 590', hint: 'across the middle' },
    ],
  },
  B: {
    char: 'B',
    strokes: [
      { d: 'M 370 281 L 370 780', hint: 'straight down' },
      { d: 'M 370 303 C 670 303 670 530 370 530', hint: 'around the top' },
      { d: 'M 370 549 C 658 549 658 780 370 780', hint: 'around the bottom' },
    ],
  },
  C: {
    char: 'C',
    strokes: [
      { d: 'M 642 312 C 540 250 340 300 340 530 C 340 760 540 808 642 748', hint: 'start at the top, curve around' },
    ],
  },
  D: {
    char: 'D',
    strokes: [
      { d: 'M 340 281 L 340 780', hint: 'straight down' },
      { d: 'M 340 303 C 752 303 752 758 340 758', hint: 'around the bump' },
    ],
  },
  E: {
    char: 'E',
    strokes: [
      { d: 'M 387 281 L 387 780', hint: 'straight down' },
      { d: 'M 387 281 L 618 281', hint: 'across the top' },
      { d: 'M 387 530 L 590 530', hint: 'across the middle' },
      { d: 'M 387 780 L 618 780', hint: 'across the bottom' },
    ],
  },
  F: {
    char: 'F',
    strokes: [
      { d: 'M 389 281 L 389 780', hint: 'straight down' },
      { d: 'M 389 281 L 617 281', hint: 'across the top' },
      { d: 'M 389 530 L 590 530', hint: 'across the middle' },
    ],
  },
  G: {
    char: 'G',
    strokes: [
      { d: 'M 672 312 C 540 250 332 300 332 530 C 332 760 540 808 672 748 L 672 580 L 540 580', hint: 'curve around, then across' },
    ],
  },
  H: {
    char: 'H',
    strokes: [
      { d: 'M 339 281 L 339 780', hint: 'down the left' },
      { d: 'M 661 281 L 661 780', hint: 'down the right' },
      { d: 'M 339 530 L 661 530', hint: 'across the middle' },
    ],
  },
  I: {
    char: 'I',
    strokes: [
      { d: 'M 385 281 L 615 281', hint: 'across the top' },
      { d: 'M 500 281 L 500 780', hint: 'straight down' },
      { d: 'M 385 780 L 615 780', hint: 'across the bottom' },
    ],
  },
  J: {
    char: 'J',
    strokes: [
      { d: 'M 595 281 L 595 600 C 595 700 530 772 460 772 C 410 772 380 745 398 712', hint: 'down and hook left' },
    ],
  },
  K: {
    char: 'K',
    strokes: [
      { d: 'M 355 281 L 355 780', hint: 'straight down' },
      { d: 'M 615 303 L 355 500', hint: 'down to the middle' },
      { d: 'M 650 780 L 355 500', hint: 'up to the corner' },
    ],
  },
  L: {
    char: 'L',
    strokes: [
      { d: 'M 389 281 L 389 780', hint: 'straight down' },
      { d: 'M 389 780 L 616 780', hint: 'across the bottom' },
    ],
  },
  M: {
    char: 'M',
    strokes: [
      { d: 'M 320 780 L 320 281 L 500 660 L 680 281 L 680 780', hint: 'down, up, down, up, down' },
    ],
  },
  N: {
    char: 'N',
    strokes: [
      { d: 'M 336 780 L 336 281 L 665 780 L 665 281', hint: 'down, across, down' },
    ],
  },
  O: {
    char: 'O',
    strokes: [
      {
        d: 'M 500 304 C 600 304 681 405 681 530 C 681 655 600 757 500 757 '
          + 'C 400 757 319 655 319 530 C 319 405 400 304 500 304 Z',
        hint: 'start at the top and go around',
      },
    ],
  },
  P: {
    char: 'P',
    strokes: [
      { d: 'M 374 780 L 374 281', hint: 'straight down' },
      { d: 'M 374 303 C 702 303 702 540 374 540', hint: 'around the top' },
    ],
  },
  Q: {
    char: 'Q',
    strokes: [
      {
        d: 'M 500 304 C 610 304 700 404 700 527 C 700 650 610 750 500 750 '
          + 'C 390 750 300 650 300 527 C 300 404 390 304 500 304 Z',
        hint: 'start at the top and go around',
      },
      { d: 'M 595 695 L 700 845', hint: 'add the tail' },
    ],
  },
  R: {
    char: 'R',
    strokes: [
      { d: 'M 352 780 L 352 281', hint: 'straight down' },
      { d: 'M 352 303 C 682 303 682 480 352 480', hint: 'around the top' },
      { d: 'M 405 470 L 665 780', hint: 'down the leg' },
    ],
  },
  S: {
    char: 'S',
    strokes: [
      { d: 'M 635 308 C 635 285 366 285 366 360 C 366 470 635 500 635 640 C 635 767 365 767 365 695', hint: 'curve top, curve bottom' },
    ],
  },
  T: {
    char: 'T',
    strokes: [
      { d: 'M 303 281 L 697 281', hint: 'across the top' },
      { d: 'M 500 281 L 500 780', hint: 'straight down' },
    ],
  },
  U: {
    char: 'U',
    strokes: [
      { d: 'M 345 281 L 345 620 C 345 780 655 780 655 620 L 655 281', hint: 'down, around, up' },
    ],
  },
  V: {
    char: 'V',
    strokes: [{ d: 'M 312 281 L 500 780 L 688 281', hint: 'down and up' }],
  },
  W: {
    char: 'W',
    strokes: [{ d: 'M 192 281 L 280 780 L 500 500 L 720 780 L 808 281', hint: 'down, up, down, up, down' }],
  },
  X: {
    char: 'X',
    strokes: [
      { d: 'M 322 281 L 678 780', hint: 'down to the right' },
      { d: 'M 678 281 L 322 780', hint: 'down to the left' },
    ],
  },
  Y: {
    char: 'Y',
    strokes: [
      { d: 'M 320 281 L 500 470 L 680 281', hint: 'down to the middle and up' },
      { d: 'M 500 470 L 500 780', hint: 'straight down' },
    ],
  },
  Z: {
    char: 'Z',
    strokes: [{ d: 'M 319 281 L 681 281 L 319 780 L 681 780', hint: 'across, down, across' }],
  },

  // ---------------- Lowercase ----------------
  a: {
    char: 'a',
    strokes: [
      { d: 'M 630 468 C 510 415 370 460 370 600 C 370 760 510 790 630 745 L 630 425', hint: 'around, then up' },
    ],
  },
  b: {
    char: 'b',
    strokes: [
      { d: 'M 378 281 L 378 780', hint: 'straight down' },
      { d: 'M 378 450 C 701 450 701 780 378 780', hint: 'around the bump' },
    ],
  },
  c: {
    char: 'c',
    strokes: [
      { d: 'M 610 468 C 555 415 400 420 390 580 C 380 730 540 795 615 730', hint: 'start at the top, curve around, stop' },
    ],
  },
  d: {
    char: 'd',
    strokes: [
      { d: 'M 639 281 L 639 780', hint: 'straight down' },
      { d: 'M 639 450 C 289 450 289 780 639 780', hint: 'around the bump' },
    ],
  },
  e: {
    char: 'e',
    strokes: [
      { d: 'M 621 600 C 621 470 400 455 378 590 C 358 750 560 790 633 710', hint: 'across, around the bottom' },
    ],
  },
  f: {
    char: 'f',
    strokes: [
      { d: 'M 599 300 C 599 255 510 245 484 300 L 484 780', hint: 'hook, then down' },
      { d: 'M 430 465 L 580 465', hint: 'across the middle' },
    ],
  },
  g: {
    char: 'g',
    strokes: [
      { d: 'M 627 468 C 510 420 380 460 380 600 C 380 750 510 790 627 745 L 627 860 C 627 920 565 940 500 910', hint: 'around, then down and tail' },
    ],
  },
  h: {
    char: 'h',
    strokes: [
      { d: 'M 381 281 L 381 780', hint: 'straight down' },
      { d: 'M 381 500 C 381 442 545 442 585 500 C 605 600 605 700 605 780', hint: 'up and around' },
    ],
  },
  i: {
    char: 'i',
    strokes: [
      { d: 'M 500 425 L 500 780', hint: 'straight down' },
      { d: DOT(500, 300), hint: 'add the dot' },
    ],
  },
  j: {
    char: 'j',
    strokes: [
      { d: 'M 500 425 L 500 860 C 500 920 420 940 380 900', hint: 'down and hook' },
      { d: DOT(500, 300), hint: 'add the dot' },
    ],
  },
  k: {
    char: 'k',
    strokes: [
      { d: 'M 386 281 L 386 780', hint: 'straight down' },
      { d: 'M 540 425 L 386 580', hint: 'down to the middle' },
      { d: 'M 540 780 L 386 580', hint: 'up to the corner' },
    ],
  },
  l: {
    char: 'l',
    strokes: [{ d: 'M 500 281 L 500 780', hint: 'straight down' }],
  },
  m: {
    char: 'm',
    strokes: [
      { d: 'M 309 780 L 309 510 C 309 442 409 442 429 500 C 449 442 549 442 549 600 L 549 780', hint: 'up, around, around, down' },
    ],
  },
  n: {
    char: 'n',
    strokes: [
      { d: 'M 387 780 L 387 510 C 387 442 545 442 585 500 C 605 600 605 700 605 780', hint: 'up and around' },
    ],
  },
  o: {
    char: 'o',
    strokes: [
      {
        d: 'M 500 455 C 572 455 631 523 631 606 C 631 689 572 757 500 757 '
          + 'C 428 757 369 689 369 606 C 369 523 428 455 500 455 Z',
        hint: 'go around like a circle',
      },
    ],
  },
  p: {
    char: 'p',
    strokes: [
      { d: 'M 383 425 L 383 940', hint: 'straight down' },
      { d: 'M 383 450 C 690 450 690 780 383 780', hint: 'around the bump' },
    ],
  },
  q: {
    char: 'q',
    strokes: [
      { d: 'M 622 425 L 622 940', hint: 'straight down' },
      { d: 'M 622 450 C 315 450 315 780 622 780', hint: 'around the bump' },
    ],
  },
  r: {
    char: 'r',
    strokes: [
      { d: 'M 416 425 L 416 780', hint: 'straight down' },
      { d: 'M 416 510 C 416 442 530 442 570 480', hint: 'up and over a little' },
    ],
  },
  s: {
    char: 's',
    strokes: [
      { d: 'M 600 468 C 600 425 420 425 420 490 C 420 560 600 580 600 660 C 600 770 400 770 400 710', hint: 'curve top, curve bottom' },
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
      { d: 'M 340 425 L 340 640 C 340 780 631 780 631 640 L 631 425', hint: 'down, around, up' },
    ],
  },
  v: {
    char: 'v',
    strokes: [{ d: 'M 355 425 L 500 780 L 645 425', hint: 'down and up' }],
  },
  w: {
    char: 'w',
    strokes: [{ d: 'M 281 425 L 360 780 L 500 500 L 640 780 L 719 425', hint: 'down, up, down, up, down' }],
  },
  x: {
    char: 'x',
    strokes: [
      { d: 'M 362 425 L 638 780', hint: 'down to the right' },
      { d: 'M 638 425 L 362 780', hint: 'down to the left' },
    ],
  },
  y: {
    char: 'y',
    strokes: [
      { d: 'M 350 425 L 500 760', hint: 'down to the middle' },
      { d: 'M 650 425 L 500 760 C 500 860 470 940 410 940', hint: 'down and tail' },
    ],
  },
  z: {
    char: 'z',
    strokes: [{ d: 'M 387 425 L 613 425 L 387 780 L 613 780', hint: 'across, down, across' }],
  },

  // ---------------- Digits ----------------
  '0': {
    char: '0',
    strokes: [
      {
        d: 'M 500 304 C 578 304 642 405 642 530 C 642 655 578 757 500 757 '
          + 'C 422 757 358 655 358 530 C 358 405 422 304 500 304 Z',
        hint: 'start at the top and go around',
      },
    ],
  },
  '1': {
    char: '1',
    strokes: [
      { d: 'M 420 300 L 500 276 L 500 780', hint: 'up, then straight down' },
      { d: 'M 400 780 L 600 780', hint: 'across the bottom' },
    ],
  },
  '2': {
    char: '2',
    strokes: [
      { d: 'M 380 320 C 380 290 620 290 620 360 C 620 470 380 620 360 780 L 640 780', hint: 'around the top, down and across' },
    ],
  },
  '3': {
    char: '3',
    strokes: [
      { d: 'M 380 268 C 380 250 620 250 620 370 C 620 480 430 490 400 490 C 430 490 620 500 620 610 C 620 790 380 790 380 700', hint: 'around the top, around the bottom' },
    ],
  },
  '4': {
    char: '4',
    strokes: [
      { d: 'M 369 600 L 580 300 L 580 780', hint: 'down, up, down' },
      { d: 'M 369 600 L 640 600', hint: 'across the middle' },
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
        d: 'M 580 625 C 580 750 420 750 420 605 C 420 500 560 500 560 380 C 560 305 440 305 440 380 C 440 480 580 500 580 625 Z',
        hint: 'around the bottom, around the top',
      },
    ],
  },
  '9': {
    char: '9',
    strokes: [
      { d: 'M 476 305 C 538 305 584 361 584 430 C 584 499 538 555 476 555 C 414 555 368 499 368 430 C 368 361 414 305 476 305 Z', hint: 'around the top loop' },
      { d: 'M 584 500 C 598 562 570 622 540 662 C 512 694 492 712 500 728 C 508 748 458 752 430 740', hint: 'down and curl the tail' },
    ],
  },
};
