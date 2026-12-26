// A seat that says nothing, or whose call breaks, has not answered: that
// is filed on the talk and the seat is asked again by the clock. A refusal
// of ours (the spend gate, a wrong model) is no silence.
import { LoopRefusal } from './gen-loop-config.mjs';
import { askUntil } from './talk-ask.mjs';
import { silentHeld } from './talk-ruling.mjs';
import { LATER } from './talks.mjs';
import { UsageRefusal } from './usage.mjs';

/** `ask()`, or no words where the call broke. */
export const quiet = async (ask) => {
  try {
    return await ask();
  } catch (e) {
    if (e instanceof LoopRefusal || e instanceof UsageRefusal) throw e;
    return '';
  }
};

/** `read` of `who`'s answer, or LATER: held for its silence already, or
 * silent in every asking and now filed so. `read` gives undefined for an
 * answer that cannot be read. */
export async function answerOrFile(t, who, ask, read, save) {
  if (silentHeld(t)) return LATER;
  const got = await askUntil(t, who, () => quiet(ask), read, save);
  if (got !== undefined) return got;
  t.turns.push({ by: who, kind: 'event', text: `${who} gave no confirmation.`,
    at: new Date().toISOString(), refusal: true, silent: true });
  await save?.();
  return LATER;
}
