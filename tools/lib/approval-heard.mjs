// A seat's answer in an approval talk. One that cannot be read whole is
// unusable: asked again saying why, counted on the talk, never a verdict.
import { askUntil, heldSilent } from './talk-ask.mjs';
import { rulerAsks } from './talk-manager.mjs';

/** `who`'s answer in a talk, or '' where it cannot be read whole: never
 * a yes or a no. A later asking says why. */
export async function heard(run, t, who, input) {
  const now = run.open(t.id) ?? t;
  const again = (now.asks?.[who] ?? 0) > 1
    || (who === now.ruler && rulerAsks(now) > 0);
  try {
    return await run.ask(again ? { ...input, unreadable: true } : input);
  } catch (e) {
    if (!e.unusable) throw e;
    return '';
  }
}

/** What `read` takes from `who`'s answer to `input`. No words are silence:
 * asked three times in all, counted on the talk, then the talk is held.
 * Code never gives a seat a view. */
export async function spoken(run, t, who, input, read) {
  const got = await askUntil(t, who, () => heard(run, t, who, input),
    (reply) => read(reply) || undefined, run.save);
  return got !== undefined ? got : heldSilent(t, who, run.save);
}
