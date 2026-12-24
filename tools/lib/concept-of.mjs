// Which concept of the filed document an order builds. A leaf of its own,
// so the site's facts do not load the makers, which load the build.
import fs from 'node:fs';
import { orderCardLines, withAddedActions }
  from './concept-card-lines.mjs';
import { pickedIdOf } from './concept-set.mjs';

const list = (v) => (Array.isArray(v) ? v : []);

/** The products an amendment added that are live. */
const addedLive = (order) => list(order.amendments).flatMap((a) =>
  list(a.changes)).filter((c) => c.kind === 'product' && c.action === 'add'
  && c.status === 'live').map((c) => c.name);

/** A product added after the concept was filed (5bi) joins its live list,
 * and code adds its closing line; the filed lines and file stay as is. */
function withAdded(order, c) {
  const live = list(c?.suite?.live);
  const added = addedLive(order).filter((n) => !live.includes(n));
  if (!live.length || !added.length) return c;
  return { ...c, suite: { ...c.suite, live: [...live, ...added] },
    layout: withAddedActions(c.layout, orderCardLines(order), added) };
}

/** The picked concept (or the first) of the filed concept document. */
export function conceptOf(order, read = (f) => JSON.parse(
  fs.readFileSync(f, 'utf8'))) {
  const rec = list(order.records).findLast((r) =>
    r.artifact === 'website-concept');
  const doc = rec?.files?.[0] ? read(rec.files[0]) : null;
  const all = list(doc?.body?.landingConcepts);
  // card path (4yg): the picked card or nothing, never another one
  const card = pickedIdOf(order);
  if (card) return withAdded(order, all.find((c) => c.id === card));
  // the client's pick is recorded as `pick` (visual-flow-moves `pick`)
  const last = list(order.picks).at(-1);
  const id = last?.pick ?? last?.concept ?? last;
  return withAdded(order, all.find((c) => c.id === id) ?? all[0]);
}
