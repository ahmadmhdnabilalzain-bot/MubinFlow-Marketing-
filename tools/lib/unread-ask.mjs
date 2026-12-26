// A judge whose answer cannot be read has not answered. It is asked up to
// three times; then one held row on the order's clock (10 minutes, 1, 6
// hours ...) tells the Account Manager, and each waking asks once more.
// Nothing is passed or filed meanwhile.
import path from 'node:path';
import { heldError } from './held-row.mjs';
import { rowGoneIn } from './held-file.mjs';
import { tellHeld } from './people-takes.mjs';
import { ASKINGS, askUntil } from './talk-ask.mjs';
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
 * `order`: its job number; `matter`: what is judged; `seat`: who is asked. */
export async function askRead({ root, order, matter, seat, ask, read }) {
  const file = path.join(root, 'people', 'unread.json');
  const t = readKept(file, {})[matter] ?? {};
  // every asking is used: a waking, or the command run again, has one
  if ((t.asks?.[seat] ?? 0) >= ASKINGS) t.asks[seat] = ASKINGS - 1;
  const save = () => keepJson(file, { ...readKept(file, {}), [matter]: t });
  let why = 'no answer';
  const asking = async () => {
    try { return { answer: await ask() }; } catch (e) {
      if (!(e instanceof Unreadable)) throw e;
      why = e.message;
      return {};
    }
  };
  const got = await askUntil(t, seat, asking, ({ answer }) => {
    if (answer === undefined) return undefined;
    try { return readable(read(answer)); } catch (e) {
      if (!(e instanceof Unreadable)) throw e;
      why = e.message;
      return undefined;
    }
  }, save);
  if (got !== undefined) {
    if (t.held) rowGoneIn(path.join(root, 'people'), matter);
    delete t.held;
    save();
    return got;
  }
  t.held = true;
  save();
  const row = tellHeld(root, matter, `${matter} has no verdict: ${seat} `
    + `gave no readable answer (${why})`, order, seat, { clock: true });
  throw heldError(row);
}
