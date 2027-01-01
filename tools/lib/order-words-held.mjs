// The order in hand for a ruling, held for the run. No heavy import: the
// web app takes this in, and ruling-case.mjs reads what is held here.
import { AsyncLocalStorage } from 'node:async_hooks';

// one for the process, however this module was loaded
const HELD = Symbol.for('mf.order-words');
globalThis[HELD] ??= { order: new AsyncLocalStorage(),
  said: new AsyncLocalStorage(), strict: false };
export const held = globalThis[HELD];

/** `work()` on one client's order: `read()` gives that order's
 * { brief, words } right before each ruling in it. */
export const withOrderWords = (of, read, work) =>
  held.order.run({ ...of, read }, work);

/** The app's switch: a ruling with no order in hand stops. */
export const requireOrderWords = () => { held.strict = true; };

/** Who is told of a ruling stopped for want of an order. */
export const onLostRuling = (tell, found) => {
  Object.assign(held, { lost: tell, found });
};
