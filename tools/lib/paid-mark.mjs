// The mark that a paid send is going out is the very last write before the
// call itself: a run that dies before it has sent nothing, and one that
// dies after it may have. The gate (usage.mjs) and the doors say when.
import { AsyncLocalStorage } from 'node:async_hooks';

const at = new AsyncLocalStorage();

/** Runs `send` with `mark` to be written as its call goes out. Resolves to
 * { got, marked, settle }: the caller saves what came back, then settles
 * what waited for that save. */
export async function marking(mark, send) {
  const slot = { mark, marked: false, waiting: [] };
  const settle = () => slot.waiting.splice(0).forEach((f) => f());
  try {
    const got = await at.run(slot, send);
    return { got, marked: slot.marked, settle };
  } catch (e) {
    settle();
    throw e;
  }
}

/** `fn` writes about a call. Once a send has left, the first write is the
 * job's id or the finished answer: `fn` runs after it. */
export function afterSave(fn) {
  const slot = at.getStore();
  if (slot?.marked) slot.waiting.push(AsyncLocalStorage.bind(fn));
  else fn();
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

/** `send` as it marks its own call: a gate marks itself, any other is
 * marked here. */
export const marked = (send) => (send.marks ? send : (...a) => {
  sending();
  return send(...a);
});
