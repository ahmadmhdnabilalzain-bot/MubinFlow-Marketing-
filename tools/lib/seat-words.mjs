// A seat that says nothing is asked twice more, then the step stops
// loudly: nothing is said in its place.
import { readAnswer } from './gen-loop-answer.mjs';
import { LoopRefusal } from './gen-loop-config.mjs';

/** `read(text)` of the first answer of `call(task)` that has words. */
export const spoken = (call, task, read = (text) => text) =>
  readAnswer(call, task, (text) => {
    if (!String(text ?? '').trim()) throw new LoopRefusal('no words given');
    try { return read(text); } catch (e) {
      throw e instanceof LoopRefusal ? e : new LoopRefusal(e.message);
    }
  });
