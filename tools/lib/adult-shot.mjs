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

/** The scene refused every way it was tried: the job's folder keeps a
 * mark and one held row. Open, nothing is shot; released (the row gone),
 * one new try is bought. */
function stopped(dir, place) {
  if (!dir) return {};
  const id = createHash('sha256').update(place).digest('hex').slice(0, 12);
  const mark = path.join(dir, 'age', `stopped-${id}.json`);
  const matter = `age:${id}`;
  const row = () => fileHeldIn(dir, { order: path.basename(dir), matter,
    seat: 'account-manager', why: 'every picture of one scene was refused '
      + 'for age: nothing more is bought until a release' });
  // the held row itself, never a line about it that a release leaves
  const open = () => ['order.json', 'held.json'].some((f) => {
    const at = path.join(dir, f);
    if (!fs.existsSync(at)) return false;
    const x = JSON.parse(fs.readFileSync(at, 'utf8'));
    return (Array.isArray(x) ? x : x.approvals ?? [])
      .some((r) => r.kind === 'held' && r.matter === matter);
  });
  return { before: fs.existsSync(mark), open,
    // the row first: a mark says a row was there, so its absence is a
    // release
    hold: () => { row(); fs.mkdirSync(path.dirname(mark),
      { recursive: true }); writeAtomic(mark, '{}'); },
    lift: () => fs.rmSync(mark, { force: true }) };
}

/** `shot(words, people)` makes the picture or throws AgeRefused. `people`
 * is whether the order shows its person in this scene at all. */
export async function adultShot({ scene, people, read, rewrite, dir,
  piece, shot }) {
  let words = scene;
  let shown = people;
  // held by the piece, whatever words its scene is written in today
  const hold = stopped(dir, piece ?? scene);
  if (hold.open?.()) {
    throw new AgeRefused('held: the picture was refused for age every time');
  }
  // after a release, one try and no other way round
  const ways = hold.before ? [null] : ['adults', 'nobody', 'empty', null];
  for (const next of ways) {
    try {
      const got = await read(words);
      if (got.under21) throw new AgeRefused(got.why);
      const made = await shot(words, shown && got.people);
      hold.lift?.();
      return made;
    } catch (e) {
      if (e.underAge && !next) hold.hold?.();
      if (!e.underAge || !next) throw e;
      recordRefusal(dir, { scene: words, reason: e.message, then: next });
      shown = next === 'adults' && shown;
      words = next === 'empty' ? EMPTY
        : (await rewrite?.(words, next)) || EMPTY;
    }
  }
}
