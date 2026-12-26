// Two marks the paid door reads (paid-answers.mjs), in a module with no
// imports of ours so that any talk module can set them.
import { AsyncLocalStorage } from 'node:async_hooks';

const talk = new AsyncLocalStorage();
const scope = new AsyncLocalStorage();
const process0 = { held: false };

/** `fn` asks a talk's own question: nothing it is answered is kept, since
 * a talk asked again after silence must reach the seat. The talk road
 * declares it; no word of a task or a step name says so. */
export const asTalk = (fn) => talk.run(true, fn);
export const inTalk = () => talk.getStore() === true;

/** One command's own flag: did it file a held row? A held command keeps
 * what it was sold, since the clock runs it again. */
export const heldScope = (fn) => scope.run({ held: false }, fn);
export const noteHeld = () => { (scope.getStore() ?? process0).held = true; };
export const sawHeld = () => (scope.getStore() ?? process0).held;
