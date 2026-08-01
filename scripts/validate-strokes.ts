/**
 * CI validation for the hand-authored stroke data.
 *
 *   npx tsx scripts/validate-strokes.ts
 *
 * Exits non-zero if any authored stroke is malformed: lowercase command,
 * stroke shorter than 150 units, coordinate outside [0,1000], or a missing
 * character in A-Z a-z 0-9. Pen-lift start-point gaps are warnings only.
 */
import { LATIN_PRINT } from '../src/lib/strokes/latin-print';
import { validateStrokeSet } from '../src/lib/strokes/validate';
import type { StrokeSet } from '../src/lib/types';

const issues = validateStrokeSet(LATIN_PRINT as StrokeSet);
const errors = issues.filter((i) => i.level === 'error');
const warns = issues.filter((i) => i.level === 'warn');

for (const w of warns) console.log(`  warn  ${w.char}: ${w.message}`);
for (const e of errors) console.error(`  ERROR ${e.char}: ${e.message}`);

if (errors.length > 0) {
  console.error(`\nStroke validation failed: ${errors.length} error(s).`);
  process.exit(1);
}
console.log(`Stroke validation passed (${warns.length} warning(s)).`);
