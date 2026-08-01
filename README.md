# WriteBuddy

A web app that teaches young children (ages 3–7) to write letters by tracing
them with a finger or stylus, and to associate each letter with its sound.
Tablet-first, works offline.

Built with **Next.js 16 (App Router) + React 19 + TypeScript**. The tracing
engine is fully client-side — fonts are parsed with `opentype.js`, glyphs are
sampled into dots at runtime, and ink follows the finger via Pointer Events.

## Core ideas

- Letters are traced along their **writing centerline** (hand-authored stroke
  order + direction), not around the glyph outline. The bundled
  `src/lib/strokes/latin-print.ts` covers `A–Z a–z 0–9`.
- When a letter has no authored strokes (an uploaded font), the app falls back
  to **outline mode**, tracing the glyph contour as a live fallback.
- Everything — glyphs, dots, ink — lives in one fixed `1000 × 1000` viewBox.

## Develop

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # Vitest, browser environment (needs chromium)
npm run validate   # validate the authored stroke data (CI gate)
npm run build
```

## Scripts

### `npm run validate`

Runs `scripts/validate-strokes.ts` and fails if any authored stroke uses a
lowercase command, is shorter than 150 units, has a coordinate outside
`[0, 1000]`, or is missing from `A–Z a–z 0–9`. Pen-lift gaps between strokes are
warnings only.

### `scripts/skeletonize.py` — offline authoring aid

Produces a **rough first draft** of centerline strokes from any TTF, as a
starting point for hand-authoring new alphabets (e.g. cursive, other scripts).
Its output **always requires human review** — it cannot infer stroke order or
direction from a filled glyph outline.

```bash
pip install pillow numpy scikit-image
python scripts/skeletonize.py path/to/font.ttf --chars ABCabc -o strokes.json
```

Paste the result into `src/lib/strokes/latin-print.ts`, fix the stroke order
and direction by hand, then run `npm run validate`.

> Expected quality: clean for monoline / geometric sans fonts; spurious spurs
> on serif or high-contrast fonts.

## Audio

`public/audio/phonics/{locale}/{char}.mp3` currently contains **placeholder
tones** per letter, in two locale folders (`en`, `pt-br`). These must be
replaced with real phoneme recordings (/b/, /k/, …) — **not** letter names
("bee", "see") and **not** `speechSynthesis` (which says letter names). See
spec §15 and §24 open question #2.

## Languages

The UI is localized for **English (US)** and **Português (BR)**; an always-visible
toggle (top-right) switches and persists the choice (`writebuddy.locale`).

- UI strings: `src/lib/i18n/messages.ts`
- Authored stroke hints: `src/lib/i18n/hints.ts` (keyed by the English source
  string, with pt-BR translations)
- Phoneme audio is locale-keyed (`/audio/phonics/{en|pt-br}/…`) so each
  language can ship its own recordings.

Adding a locale: add it to `LOCALES`/`MESSAGES` in `messages.ts`, translate the
hints in `hints.ts`, and drop recordings into
`public/audio/phonics/<locale>/`. The `<html lang>` attribute and phoneme path
update automatically.

## Layout

```
src/
  app/            routes: /, /trace/[letter], /fonts
  components/     TraceStage, AlphabetGrid, FontUploader, Celebration, …
  hooks/          useTracing, useDemoPlayer, useActiveFont
  lib/
    font/         opentype.js loading + glyph rendering
    geometry/     path sampling, track building, hit testing
    strokes/      latin-print.ts (authored), resolve.ts, validate.ts
    storage/      progress.ts, fonts.ts  (IndexedDB via idb-keyval)
    audio/        phonics.ts
scripts/          validate-strokes.ts, skeletonize.py
```

## Status

- ✅ Phase 1–4 — tracing engine, teaching layer, authored centerlines, font upload
- ✅ Localization (en / pt-BR) with a persistent language toggle
- ✅ Offline PWA + persistent sound toggle + /progress
- ✅ /read letter→sound drill + CVC word blending
- ⬜ Remaining (Phase 6): multiple child profiles, left-handed mode, adult
  lock, optional cursive `StrokeSet`, Playwright E2E
