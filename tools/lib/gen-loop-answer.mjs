// An answer of the loop in a shape we cannot read goes back to the seat
// with the reason, twice at most, and so does one whose words broke a
// rule: the draft and the review already paid for are kept (22 December:
// each threw paid work away). What still cannot be used is refused as
// before, and nothing in it is guessed.
import { LoopRefusal } from "./gen-loop-config.mjs";
import { refused } from "./paid-answers.mjs";
import { asking } from "./paid-held.mjs";

export const ANSWER_REPAIRS = 2;

/** An answer the door refused for its words, with the answer itself. */
const broke = (e) => Array.isArray(e?.faults) && Boolean(e.text);
const rewordTask = (task, e) => `${task}\n\n--- your last answer ---\n`
  + `${e.text}\n\n--- it broke a rule ---\n${e.faults.join("\n")}\nAnswer `
  + "again, whole and in the same form: change only the words that break "
  + "the rule.";

/** `read(text)` of the first answer that can be read. `ask(task)` calls
 * the seat; a refusal of another kind is not caught here. */
export async function readAnswer(ask, task, read) {
  let now = task;
  for (let n = 0; ; n += 1) {
    let text;
    // what a reader refuses is never kept at the paid door
    const got = [];
    try { text = await asking(got, () => ask(now)); } catch (e) {
      refused(got);
      if (!broke(e) || n === ANSWER_REPAIRS) throw e;
      now = rewordTask(task, e);
      continue;
    }
    try { return read(text); } catch (e) {
      refused(got);
      if (!(e instanceof LoopRefusal) || n === ANSWER_REPAIRS) throw e;
      now = `${task}\n\n--- your last answer ---\n${text}\n\n--- it `
        + `cannot be used ---\n${e.message}\nAnswer again, whole: the one `
        + "JSON object only, no words around it, every quote and line "
        + "break inside a string escaped.";
    }
  }
}
