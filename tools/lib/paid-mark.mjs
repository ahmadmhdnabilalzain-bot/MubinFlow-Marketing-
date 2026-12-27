// The mark that a paid send is going out is the very last write before the
// call itself: a run that dies before it has sent nothing, and one that
// dies after it may have. The gate (usage.mjs) and the doors say when.
import { AsyncLocalStorage } from 'node:async_hooks';

const at = new AsyncLocalStorage();

/** Runs `send` with `mark` to be written as its call goes out, and `keep`
 * to be given the job's id the moment an answer names one. Resolves to
 * { got, marked }. */
export async function marking(mark, send, keep) {
  const slot = { mark, keep, marked: false };
  const got = await at.run(slot, send);
  return { got, marked: slot.marked };
}

const noting = new AsyncLocalStorage();

/** Runs `fn`, `note()` called as each of its paid sends has been marked. */
export const notingSends = (note, fn) => noting.run(note, fn);

/** The call is about to leave: the mark is written, once. */
export function sending() {
  const slot = at.getStore();
  if (slot && !slot.marked) {
    slot.mark();
    slot.marked = true;
    // after the mark: a death between is read at the door as sent
    noting.getStore()?.();
  }
}

/** The sender says how an answer to its send names the job: `read(status,
 * text)` -> what is needed to ask again, or nothing. */
export function namedBy(read) {
  const slot = at.getStore();
  if (slot) slot.read = read;
}

/** The gate has the answer: a job it names is kept before anything else
 * is written, so a death from here on loses no id that was given. `owed`
 * gives the call's log line, not written yet: it is kept with the id, so
 * that who collects the job can book it. */
export function answered(status, text, owed) {
  const slot = at.getStore();
  let job;
  try { job = slot?.read?.(status, text); } catch { return; }
  if (job) slot.keep?.(job, owed?.());
}

/** `send` as it marks its own call: a gate marks itself, any other is
 * marked here. */
export const marked = (send) => (send.marks ? send : (...a) => {
  sending();
  return send(...a);
});
