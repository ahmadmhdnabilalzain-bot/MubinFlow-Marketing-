// A refusal for age never stops an order: the scene is written again
// with adults, else without people, else as an empty place, and each
// step is recorded with its reason.
import fs from 'node:fs';
import path from 'node:path';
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

/** `shot(words, people)` makes the picture or throws AgeRefused. `people`
 * is whether the order shows its person in this scene at all. */
export async function adultShot({ scene, people, read, rewrite, dir,
  shot }) {
  let words = scene;
  let shown = people;
  for (const next of ['adults', 'nobody', 'empty', null]) {
    try {
      const got = await read(words);
      if (got.under21) throw new AgeRefused(got.why);
      return await shot(words, shown && got.people);
    } catch (e) {
      if (!e.underAge || !next) throw e;
      recordRefusal(dir, { scene: words, reason: e.message, then: next });
      shown = next === 'adults' && shown;
      words = next === 'empty' ? EMPTY
        : (await rewrite?.(words, next)) || EMPTY;
    }
  }
}
