// A judge whose answer cannot be read has not answered. It is asked up to
// three times; then one held row on the order's clock (10 minutes, 1, 6
// hours ...) tells the Account Manager, and each waking asks once more.
// Nothing is passed or filed meanwhile.
import path from 'node:path';
import { heldError } from './held-row.mjs';
import { rowGoneIn } from './held-file.mjs';
import { heldFor, tellHeld } from './people-takes.mjs';
import { dueAfter } from './talk-due.mjs';
import { withFile } from './file-lock.mjs';
import { keepJson, readKept } from './talks.mjs';

/** Askings made at once, before the clock: the second says the object
 * alone. */
export const AT_ONCE = 2;

/** A judge's answer that the strict reading refuses. */
export class Unreadable extends Error {}

/** `got` where it is a verdict; else a throw with why it is none. */
export function readable(got) {
  if (got.kind === 'unreadable') throw new Unreadable(got.why);
  return got;
}

/** Whether a matter already told may be asked now: its row was released,
 * or the clock has come to it (10 minutes, 1, 6 hours ...). */
const comeBack = (root, matter, t, now) => !heldFor(root, matter)
  || (Date.parse(now) - Date.parse(t.told)) / 60_000 >= dueAfter(t.wakes);

/** `ask()`'s answer as `read(answer)` takes it (strict-answer.mjs), or a
 * held run. `ask(again)` may itself throw Unreadable; `again` is true where
 * an answer was already unread. `root`: the job folder;
 * `order`: its job number; `matter`: what is judged; `seat`: who is asked;
 * `print`: what was put, where no other store keeps the answer: a good one
 * is saved as it arrives and never asked again. The count is kept for the
 * matter over runs and processes; before the row's time nobody is asked. */
export async function askRead({ root, order, matter, seat, ask, read, print,
  now = new Date().toISOString() }) {
  const file = path.join(root, 'people', 'unread.json');
  const state = () => readKept(file, {})[matter];
  // read and written under the one lock, never held round an asking
  const change = (fn) => withFile(file, () => {
    const all = readKept(file, {});
    const t = all[matter] ?? { asks: 0 };
    const got = fn(t);
    keepJson(file, { ...all, [matter]: t });
    return got;
  });
  const kept = print && state()?.kept;
  if (kept && kept.print === print) return readable(read(kept.answer));
  let woken = false;
  const claim = () => change((t) => {
    if (t.told) {
      if (woken || !comeBack(root, matter, t, now)) return false;
      woken = true;
      t.wakes += 1;
    } else if (t.asks >= AT_ONCE) return false;
    t.asks += 1;
    return true;
  });
  let why = state()?.why ?? 'no readable answer';
  while (claim()) {
    let answer;
    let got;
    try {
      answer = await ask(state().why !== undefined || Boolean(state().told));
      got = readable(read(answer));
    } catch (e) {
      if (!(e instanceof Unreadable)) throw e;
      why = e.message;
      change((t) => { t.why = why; });
      continue;
    }
    const told = change((t) => {
      const was = t.told;
      Object.assign(t, { asks: 0, told: undefined, why: undefined },
        print && { kept: { print, answer } });
      return was;
    });
    if (told) {
      const people = path.join(root, 'people');
      withFile(path.join(people, 'held.json'),
        () => rowGoneIn(people, matter));
    }
    return got;
  }
  change((t) => Object.assign(t, { why, told: t.told ?? now,
    wakes: t.wakes ?? 0 }));
  const row = tellHeld(root, matter, `${matter} has no verdict: ${seat} `
    + `gave no readable answer (${why})`, order, seat,
    undefined, { clock: true });
  throw heldError(row);
}
