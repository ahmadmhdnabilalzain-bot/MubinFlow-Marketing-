// An answer of the loop in a shape we cannot read goes back to the seat
// with the reason, twice at most (22 December: a review in the wrong
// shape threw a paid picture away). What still cannot be read is
// refused as before, and nothing in it is guessed.
import { LoopRefusal } from "./gen-loop-config.mjs";

export const ANSWER_REPAIRS = 2;

/** `read(text)` of the first answer that can be read. `ask(task)` calls
 * the seat; a refusal of another kind is not caught here. */
export async function readAnswer(ask, task, read) {
  let now = task;
  for (let n = 0; ; n += 1) {
    const text = await ask(now);
    try { return read(text); } catch (e) {
      if (!(e instanceof LoopRefusal) || n === ANSWER_REPAIRS) throw e;
      now = `${task}\n\n--- your last answer ---\n${text}\n\n--- it `
        + `cannot be used ---\n${e.message}\nAnswer again, whole: the one `
        + "JSON object only, no words around it, every quote and line "
        + "break inside a string escaped.";
    }
  }
}
