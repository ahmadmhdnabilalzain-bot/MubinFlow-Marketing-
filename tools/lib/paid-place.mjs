// The place and take a paid ask is for (the order is the paid record's own
// scope): the same take asked again is collected, the next take is a new
// buy, whatever their words. Named by whoever counts the takes.
import { AsyncLocalStorage } from 'node:async_hooks';

const at = new AsyncLocalStorage();

/** Runs `fn` with its paid asks named `place`, within any place it is
 * already in. */
export const atPlace = (place, fn, collect = collecting()) => {
  const outer = at.getStore()?.name;
  return at.run({ name: outer ? `${outer}/${place}` : place, asked: 0,
    collect }, fn);
};

/** As `atPlace`, for a piece that has one name whichever road asks for it:
 * the place it is already in is not put in front. */
export const atPiece = (place, fn, collect = false) => at.run(
  { name: place, asked: 0, under: placeUnder(), collect }, fn);

/** A piece bought and not filed, asked for again in other words. */
export const collecting = () => Boolean(at.getStore()?.collect);

/** The place whoever counts the takes is in: what a record is found by,
 * whatever label its ask goes under. */
export const placeUnder = () => at.getStore()?.under ?? at.getStore()?.name;

export const placeNow = () => at.getStore()?.name;

/** The name of this ask within the place: the second ask of one make is
 * not the first one's, and a rerun numbers them the same way. */
export function nextSlot() {
  const here = at.getStore();
  if (!here) return undefined;
  here.asked += 1;
  return `${here.name}#${here.asked}`;
}

export { notingSends } from './paid-mark.mjs';

const looking = new AsyncLocalStorage();

/** Runs `fn` with its paid asks only looked up: what is saved is served and
 * a job already sent is collected, and nothing is ever sent. `found.none`
 * is set where the door had nothing of an ask. */
export const onlyKept = (found, fn) => looking.run(found, fn);

/** The look the ask is inside, where it is one. */
export const lookingOnly = () => looking.getStore();
