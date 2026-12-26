// Faults the creative director still held on the picked direction when
// the owner chose it: the build is told to mend them, and the order does
// not pass while one stands. Their words stay under private/.
import fs from 'node:fs';
import path from 'node:path';
import { jsonOf } from '../gen-loop-record.mjs';
import { dirOf, lastOf, load } from './order.mjs';
import { DIRECTOR, MAKER } from './seat.mjs';
import { mendTalk, talksUnder } from '../talk-seats.mjs';
import { goesOn } from '../talk-state.mjs';
import { asked, passed } from './held-talk.mjs';
import { confirmedBy } from './review.mjs';

const privately = (file, ...p) => path.join(dirOf(file), 'private', ...p);

export function keepHeld(file, faults) {
  fs.mkdirSync(privately(file), { recursive: true });
  fs.writeFileSync(privately(file, 'open-faults.json'),
    JSON.stringify(faults, null, 1));
}

/** An order made before the faults were kept: the last review's answer. */
function fromReview(file, id) {
  const dir = privately(file, 'answers');
  const last = (fs.existsSync(dir) ? fs.readdirSync(dir) : [])
    .map((f) => [Number(/^app-directions-review-(\d+)-\w+\.txt$/
      .exec(f)?.[1]), f]).filter(([n]) => n).sort((a, b) => a[0] - b[0])
    .at(-1);
  return last ? jsonOf(fs.readFileSync(path.join(dir, last[1]), 'utf8'),
    'the last review').faults?.[id] : [];
}

/** The picked direction's open faults; [] when the director held none. */
export function heldFaults(file) {
  const order = load(file);
  const id = lastOf(order, 'app-pick')?.pick;
  const open = lastOf(order, 'app-directions')?.points
    ?.some((p) => p.id === id && p.status !== 'closed');
  if (!open) return [];
  const kept = privately(file, 'open-faults.json');
  const list = fs.existsSync(kept)
    ? JSON.parse(fs.readFileSync(kept, 'utf8'))[id] : fromReview(file, id);
  if (!list?.length) {
    throw new Error(`direction ${id} has open faults on record and their `
      + 'words are not here: run where the directions were made');
  }
  return list.map(String);
}

/** No talk was needed: the director is asked, and its no sends the
 * held faults back to their maker. */
const askDirector = (up, held) => up.reread({ asker: DIRECTOR,
  channel: 'app-look', question: held.join('; '), turns: [] });

/** `look(held)` says which still stand; `remake(list)` sends them back,
 * in a talk (app-look) only the director ends. The points to record once
 * none stands; else, after the manager's ruling, the order stops. A point
 * closes with the director's own words. */
export async function clearCarried(held, { id, look, remake, talks, save,
  up, row }) {
  if (!held.length) return [];
  await asked({ matter: id, talks, save, up, row });
  let left = await look(held);
  const had = talksUnder(talks, id).at(-1);
  const open = Boolean(had) && !goesOn(had);
  let words = confirmedBy(had);
  if (!left.length && !open && words === undefined) {
    const said = await askDirector(up, held);
    if (said.settled) words = said.words;
    else left = [said.words];
  }
  if (left.length || open) {
    const talk = await mendTalk(talks, { id, channel: 'app-look',
      opener: DIRECTOR, answerer: MAKER, remake, up, save,
      material: () => `The work of ${id} still stands with: ${
        left.join('; ')}`,
      points: left.length ? left : held, look: async () => {
        left = await look(held);
        return left;
      } });
    const o = { matter: id, talks, save, up, row };
    words = confirmedBy(await passed(o, talk));
  }
  if (left.length) {
    throw new Error(`a fault held on the picked direction still stands: ${
      left.join('; ')}`);
  }
  return held.map((_, i) => ({ id: `held-${i + 1}`, kind: 'blocking',
    status: 'closed', raisedBy: DIRECTOR, closedBy: DIRECTOR,
    answer: words }));
}
