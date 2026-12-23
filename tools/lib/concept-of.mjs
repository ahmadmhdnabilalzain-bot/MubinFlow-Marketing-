// Which concept of the filed document an order builds. A leaf of its own,
// so the site's facts do not load the makers, which load the build.
import fs from 'node:fs';
import { pickedIdOf } from './concept-set.mjs';

const list = (v) => (Array.isArray(v) ? v : []);

/** The picked concept (or the first) of the filed concept document. */
export function conceptOf(order, read = (f) => JSON.parse(
  fs.readFileSync(f, 'utf8'))) {
  const rec = list(order.records).findLast((r) =>
    r.artifact === 'website-concept');
  const doc = rec?.files?.[0] ? read(rec.files[0]) : null;
  const all = list(doc?.body?.landingConcepts);
  // card path (4yg): the picked card or nothing, never another one
  const card = pickedIdOf(order);
  if (card) return all.find((c) => c.id === card);
  // the client's pick is recorded as `pick` (visual-flow-moves `pick`)
  const last = list(order.picks).at(-1);
  const id = last?.pick ?? last?.concept ?? last;
  return all.find((c) => c.id === id) ?? all[0];
}
