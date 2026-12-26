// Faults the creative director still held on the picked direction when
// the owner chose it: the build is told to mend them, and the order does
// not pass while one stands. Their words stay under private/.
import fs from 'node:fs';
import path from 'node:path';
import { jsonOf } from '../gen-loop-record.mjs';
import { dirOf, lastOf, load } from './order.mjs';
import { DIRECTOR, MAKER } from './seat.mjs';
import { mendTalk, talksUnder } from '../talk-seats.mjs';
import { TalkHeld } from '../talk-seat.mjs';
import { goesOn } from '../talk-state.mjs';
import { unfinished } from '../talk-unfinished.mjs';
import { talkProblems } from '../talks.mjs';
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

/** The matter's talk is asked for the confirmation it still misses, and
 * its held row filed or taken away: TalkHeld while it holds. `row` names
 * the order file and job of that row. */
const asked = ({ id, talks, save, up, row }) => row && unfinished({ talks,
  save, ...row, matter: id, of: (t) => talksUnder([t], id).length > 0,
  rule: up.rule, have: up.have });

/** Goes on only by the shared rule, whatever the mend itself did. */
async function passed(o, { id }) {
  await asked(o);
  // the ask may have closed it: read it as it is on file now
  const t = talksUnder(o.talks, id).at(-1);
  if (goesOn(t)) return confirmedBy(t);
  throw new TalkHeld(t, talkProblems([t])[0]
    ?? `talk ${t.id}: the ruling says no`);
}

/** `look(held)` says which still stand; `remake(list)` sends them back,
 * in a talk (app-look) only the director ends. The points to record once
 * none stands; else, after the manager's ruling, the order stops. A point
 * closes with the director's own words. */
export async function clearCarried(held, { id, look, remake, talks, save,
  up, row }) {
  if (!held.length) return [];
  await asked({ id, talks, save, up, row });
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
    words = await passed({ id, talks, save, up, row }, talk);
  }
  if (left.length) {
    throw new Error(`a fault held on the picked direction still stands: ${
      left.join('; ')}`);
  }
  return held.map((_, i) => ({ id: `held-${i + 1}`, kind: 'blocking',
    status: 'closed', raisedBy: DIRECTOR, closedBy: DIRECTOR,
    answer: words }));
}
