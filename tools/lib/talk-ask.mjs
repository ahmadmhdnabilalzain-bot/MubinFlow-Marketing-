// The one loop that asks a seat until its answer can be read, each asking
// counted on the talk before it is made.
import { LATER } from './talks.mjs';

/** How often a seat that answers nothing readable is asked, in all. H's
 * ASKS in the contract takes this constant's place once it is joined. */
export const ASKINGS = 3;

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
    const reply = await ask();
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
