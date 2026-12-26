// A judge whose answer cannot be read has not answered. It is asked up to
// three times; then one held row on the order's clock (10 minutes, 1, 6
// hours ...) tells the Account Manager, and each waking asks once more.
// Nothing is passed or filed meanwhile.
import path from 'node:path';
import { heldError } from './held-row.mjs';
import { rowGoneIn } from './held-file.mjs';
import { tellHeld } from './people-takes.mjs';
import { ASKINGS } from './talk-ask.mjs';
import { withFile } from './file-lock.mjs';
import { keepJson, readKept } from './talks.mjs';

/** A judge's answer that the strict reading refuses. */
export class Unreadable extends Error {}

/** `got` where it is a verdict; else a throw with why it is none. */
export function readable(got) {
  if (got.kind === 'unreadable') throw new Unreadable(got.why);
  return got;
}

/** `ask()`'s answer as `read(answer)` takes it (strict-answer.mjs), or a
 * held run. `ask` may itself throw Unreadable. `root`: the job folder;
 * `order`: its job number; `matter`: what is judged; `seat`: who is asked.
 * The count is kept for the matter over runs and processes; a matter
 * answered at once leaves nothing on disk. */
export async function askRead({ root, order, matter, seat, ask, read }) {
  const file = path.join(root, 'people', 'unread.json');
  // read and written under the one lock, never held round an asking
  const change = (fn) => withFile(file, () => {
    const all = readKept(file, {});
    const t = all[matter] ?? { asks: 0 };
    const got = fn(t);
    keepJson(file, { ...all, [matter]: t });
    return got;
  });
  let first = true;
  // one asking is claimed before it is made; once the row is told, a run
  // (the clock's wake, or the command again) has one
  const claim = () => change((t) => {
    const woken = first && t.told;
    first = false;
    if (t.asks >= ASKINGS && !woken) return false;
    t.asks += 1;
    return true;
  });
  let why = 'no readable answer';
  // the first asking of a matter nobody has missed yet is counted only
  // once it has failed
  let fresh = readKept(file, {})[matter] === undefined;
  while (fresh || claim()) {
    let got;
    try { got = readable(read(await ask())); } catch (e) {
      if (!(e instanceof Unreadable)) throw e;
      why = e.message;
      if (fresh) {
        change((t) => { t.asks += 1; });
        fresh = first = false;
      }
      continue;
    }
    if (fresh) return got;
    const told = change((t) => {
      const was = t.told;
      Object.assign(t, { asks: 0, told: false });
      return was;
    });
    if (told) {
      const people = path.join(root, 'people');
      withFile(path.join(people, 'held.json'),
        () => rowGoneIn(people, matter));
    }
    return got;
  }
  change((t) => { t.told = true; });
  const row = tellHeld(root, matter, `${matter} has no verdict: ${seat} `
    + `gave no readable answer (${why})`, order, seat,
    undefined, { clock: true });
  throw heldError(row);
}
