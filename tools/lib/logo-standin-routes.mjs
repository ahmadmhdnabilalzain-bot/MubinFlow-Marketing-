// The stand-in designer of the dry logo order (no paid call): five
// routes of library marks. What a real designer records with a route (a
// Pantone reference for each colour and the optical cut) is stated here
// as a stand-in, so the gates have it to read. `quarter-split`, a mark
// every gate passes, is the third of the second set: the one the dry
// client picks.
import { cleanMarks } from './logo-ban-cliche.mjs';
import { OFFERED } from './logo-routes.mjs';
import { markColours } from './logo-pantone.mjs';

export const PICKED_MARK = 'quarter-split';
const IDEAS = ['saffron dawn over the dunes', 'coffee cup as a lighthouse',
  'woven palm leaf craft heritage', 'bold monogram for a busy corner',
  'quiet geometric tile garden'];
const HUES = ['#d62828', '#3a0ca3', '#2a9d8f', '#e9c46a', '#6a994e'];
const FACES = ['inter', 'dm-serif', 'bebas', 'script', 'archivo'];
const CUT = { kind: 'optical-cut',
  note: 'stand-in record for the dry run: no agent drew a cut' };

/** The five marks: one per family first; the picked mark is kept for the
 * second set and put third in it. */
function five(sector, taken) {
  const pool = cleanMarks(OFFERED, sector)
    .filter((l) => !taken.includes(l.id) && l.id !== PICKED_MARK);
  const seen = new Set();
  const first = pool.filter((l) => !seen.has(l.family) && seen.add(l.family));
  const ms = [...first, ...pool.filter((l) => !first.includes(l))].slice(0, 5);
  const picked = OFFERED.find((l) => l.id === PICKED_MARK);
  if (taken.length && !taken.includes(PICKED_MARK)) ms.splice(2, 1, picked);
  return ms;
}

/** A stand-in reference for each colour the drawn mark uses. */
export const standInSpec = (route) => Object.fromEntries(markColours(route)
  .map((h, i) => [h, { pantone: `PANTONE STAND-IN ${i + 1} C` }]));

export function standInRoutes(sector, taken = []) {
  return { routes: five(sector, taken).map((l, i) => {
    const r = { name: `Route ${i}`, idea: IDEAS[i],
      story: `${IDEAS[i]} told in a way ${i}`, mark: l.id, font: FACES[i],
      layout: 'side', cut: CUT,
      palette: { ground: '#ffffff', ink: '#111111', primary: HUES[i],
        secondary: '#888888', accent: '#cccccc' },
      headline: { en: `Head ${i}`, ar: `عنوان ${i}` } };
    return { ...r, spec: standInSpec(r) };
  }) };
}
