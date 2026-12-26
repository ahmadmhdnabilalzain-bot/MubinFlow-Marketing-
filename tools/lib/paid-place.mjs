// The place and take a paid ask is for (the order is the paid record's own
// scope): the same take asked again is collected, the next take is a new
// buy, whatever their words. Named by whoever counts the takes.
import { AsyncLocalStorage } from 'node:async_hooks';

const at = new AsyncLocalStorage();

/** Runs `fn` with its paid asks named `place`, within any place it is
 * already in. */
export const atPlace = (place, fn) => at.run(at.getStore()
  ? `${at.getStore()}/${place}` : place, fn);

export const placeNow = () => at.getStore();
