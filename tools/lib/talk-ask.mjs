// The one loop that asks a seat until its answer can be read, each asking
// counted on the talk before it is made.
import { asTalk } from './paid-held.mjs';
import { LATER } from './talks.mjs';
import { ASKINGS } from './talk-hollow.mjs';
import { isSilence } from './seat-silence.mjs';
import { Unpointed } from './talk-door.mjs';

export { ASKINGS };

const askedOf = (t, who) => t.asks?.[who] ?? 0;
const count = (t, who, n) => {
  const { [who]: _, ...rest } = t.asks ?? {};
  t.asks = n ? { ...rest, [who]: n } : rest;
};

/** An ask whose call broke: no other follows it before the clock. */
export const BROKE = Symbol('the call broke');

/** `read` of `who`'s answer to `ask()`. Each asking is counted on the talk
 * and filed by `save` before it is made, so a run that dies has used it;
 * a readable answer clears the count. `read` gives undefined for one that
 * is not readable. Undefined once ASKINGS are used; LATER takes none. */
export async function askUntil(t, who, ask, read, save) {
  while (askedOf(t, who) < ASKINGS) {
    const was = askedOf(t, who);
    count(t, who, was + 1);
    await save?.();
    let reply;
    try { reply = await asTalk(ask, t); } catch (e) {
      // silence is no try: the count is as it was; a failure keeps it
      if (isSilence(e) || e instanceof Unpointed) {
        count(t, who, was);
        await save?.();
      }
      throw e;
    }
    if (reply === LATER) {
      count(t, who, was);
      await save?.();
      return LATER;
    }
    // one ask a time on the clock: a broken call is not tried in a row
    if (reply === BROKE) return undefined;
    const got = read(reply);
    if (got === undefined) continue;
    count(t, who, 0);
    return got;
  }
  return undefined;
}

/** `askUntil` for a move of the talk: a reply that fails, says nothing or
 * cannot be read is an unanswered ask. After the last one the silence is
 * filed as a fact and LATER answered, so the talk is held and the clock
 * asks it again. */
export async function askOrSilent(t, who, ask, read, save) {
  const got = await askUntil(t, who, async () => {
    try { return await ask(); } catch (e) {
      if (e instanceof Unpointed) throw e;
      return '';
    }
  }, read, save);
  return got !== undefined ? got : heldSilent(t, who, save);
}

/** Files `who`'s silence as a fact, so the talk is held: LATER. */
export async function heldSilent(t, who, save) {
  t.turns.push({ by: who, kind: 'event', text: `${who} gave no words.`,
    at: new Date().toISOString(), refusal: true, silent: true });
  await save?.();
  return LATER;
}
