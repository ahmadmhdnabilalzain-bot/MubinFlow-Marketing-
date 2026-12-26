import { AsyncLocalStorage } from 'node:async_hooks';

// Whether this command filed a held row: a held command keeps what it was
// sold (paid-answers.mjs), since the clock runs it again.
let held = false;
export const noteHeld = () => { held = true; };
export const sawHeld = () => held;

/** The opening words of a talk's own asks. The paid door keeps no answer
 * to them: a talk asked again after silence must reach the seat. */
export const TALK_ASKS = [];
export const talkAsks = (...openings) => { TALK_ASKS.push(...openings); };

// What was bought while one answer was asked for, so that the reader can
// refuse it. Kept here, not in the door, so that the talk modules the
// door's own imports reach can use it.
const bought = new AsyncLocalStorage();
let drop = () => {};
export const onRefused = (fn) => { drop = fn; };
export const noteBought = (file) => {
  for (const list of bought.getStore() ?? []) list.push(file);
};

/** Runs `fn`; every answer it buys or reads back is noted in `files`, and
 * in the list of every `asking` around it. */
export const asking = (files, fn) => bought
  .run([...bought.getStore() ?? [], files], fn);

/** `fn` asks and reads. Where it throws, or `ok` says no to what it gives,
 * every answer bought or read back in it is refused; a held stop refuses
 * nothing. Every caller that can refuse an answer goes through here. */
export async function heard(fn, ok = () => true) {
  const got = [];
  try {
    const out = await asking(got, fn);
    if (!ok(out)) drop(got);
    return out;
  } catch (e) {
    if (!e?.held) drop(got);
    throw e;
  }
}
