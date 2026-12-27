// A refusal for age never stops an order: the scene is written again
// with adults, else without people, else as an empty place, and each
// step is recorded with its reason.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { fileHeldIn } from './held-file.mjs';
import { AgeRefused, youngWord } from './people-age.mjs';

export const EMPTY = 'A tidy, well-used counter of a UAE business in soft '
  + 'window light, the tools of the trade at rest. Nobody is there.';

/** For a test's stand-in doors: the word net alone. */
export const wordsRead = async (words) => {
  const word = youngWord(words);
  return { people: true, under21: word !== undefined,
    why: word === undefined ? '' : `"${word}" asks for someone young` };
};

/** Where each refusal and the way taken instead are written. */
export function recordRefusal(dir, entry) {
  if (!dir) return;
  fs.mkdirSync(path.join(dir, 'age'), { recursive: true });
  fs.appendFileSync(path.join(dir, 'age', 'refusals.jsonl'),
    `${JSON.stringify({ at: new Date().toISOString(), ...entry })}\n`);
}

/** A held row under `matter` in the folder `dir`; a released one is
 * gone, whatever line about it is left. */
const openRow = (dir, matter) => ['order.json', 'held.json'].some((f) => {
  const at = path.join(dir, f);
  if (!fs.existsSync(at)) return false;
  const x = JSON.parse(fs.readFileSync(at, 'utf8'));
  return (Array.isArray(x) ? x : x.approvals ?? [])
    .some((r) => r.kind === 'held' && r.matter === matter);
});

/** The piece refused every way it was tried: one held row, where `at`
 * says ({ dir, order, piece }: the order's folder, which the host reads)
 * or in the job's folder. The job's folder keeps a mark, written before the
 * last way is bought: after it, a release buys one try, never the ways
 * again. */
function stopped(dir, place, at) {
  if (!dir) return {};
  const id = createHash('sha256').update(place).digest('hex').slice(0, 12);
  const mark = path.join(dir, 'age', `stopped-${id}.json`);
  const matter = at ? `${at.piece}/age-${id}` : `age:${id}`;
  const rows = at?.dir ?? dir;
  const before = fs.existsSync(mark);
  const say = (state) => { fs.mkdirSync(path.dirname(mark),
    { recursive: true }); writeAtomic(mark, JSON.stringify({ state })); };
  const hold = () => { fileHeldIn(rows, { order: at?.order
    ?? path.basename(dir), matter, seat: 'account-manager',
  why: 'every picture of one scene was refused for age: nothing more is '
    + 'bought until a release' }); say('held'); };
  // 'armed' with no row is a death before the row, never a release
  const cut = () => before
    && JSON.parse(fs.readFileSync(mark, 'utf8')).state === 'armed';
  return { before, cut, hold,
    open: () => openRow(rows, matter),
    arm: () => say('armed'),
    heal: () => say('held'),
    lift: () => fs.rmSync(mark, { force: true }) };
}

/** `shot(words, people)` makes the picture or throws AgeRefused. `people`
 * is whether the order shows its person in this scene at all. */
export async function adultShot({ scene, people, read, rewrite, dir,
  piece, at, shot }) {
  let words = scene;
  let shown = people;
  // held by the piece, whatever words its scene is written in today
  const hold = stopped(dir, piece ?? scene, at);
  const open = hold.open?.();
  if (open || hold.cut?.()) {
    if (open) hold.heal(); else hold.hold();
    throw new AgeRefused('held: the picture was refused for age every time');
  }
  // after a release, one try and no other way round
  const ways = hold.before ? [null] : ['adults', 'nobody', 'empty', null];
  for (const next of ways) {
    try {
      const got = await read(words);
      if (got.under21) throw new AgeRefused(got.why);
      if (!next && !hold.before) hold.arm?.();
      const made = await shot(words, shown && got.people);
      hold.lift?.();
      return made;
    } catch (e) {
      if (e.underAge && !next) hold.hold?.();
      // no refusal: the last way was not used up
      if (!e.underAge && !hold.before) hold.lift?.();
      if (!e.underAge || !next) throw e;
      recordRefusal(dir, { scene: words, reason: e.message, then: next });
      shown = next === 'adults' && shown;
      words = next === 'empty' ? EMPTY
        : (await rewrite?.(words, next)) || EMPTY;
    }
  }
}
