// A manager's ruling to go on, over a build the comparing seat did not
// pass once no further build was to be made (org/talk-channels.json).
import { keptRefused } from './lift-gate.mjs';

const list = (v) => (Array.isArray(v) ? v : []);

export const ready = (kind, stamp) => `Build ${stamp} is ready to compare for `
  + `${kind}.`;

/** The last build handed over on the talk. */
export const handed = (t) => list(t.turns).findLast((x) => x.kind === 'event'
  && x.text.startsWith('Build '))?.text;

/** True where every talk of this comparison over this build is over and
 * the manager ruled that the order goes on. */
/** A ruling carries the print of the build it was given on. */
export const markRuled = (talk, print) => {
  const bare = (talk?.turns ?? []).filter((x) => x.kind === 'ruling'
    && !x.print);
  bare.forEach((x) => { x.print = print; });
  return bare.length > 0;
};

const onBytes = (talk, print) => !print
  || talk.turns.findLast((x) => x.kind === 'ruling').print === print;

/** True where the manager ruled that the build of `stamp` stands; with
 * `print`, only where the ruling was given on those bytes. */
export function ruledOn(order, kind, stamp, print) {
  const mine = list(order.talks).filter((t) => t.channel === 'build-compare'
    && t.id.startsWith(`${kind}/`) && handed(t) === ready(kind, stamp));
  const rulings = mine.filter((t) => t.turns.some((x) =>
    x.kind === 'ruling'));
  return rulings.length > 0 && mine.every((t) => t.state === 'confirmed')
    // no two marks: build-talk.mjs files the row
    && rulings.every((t) => t.stands === true && onBytes(t, print)
      && !keptRefused(t));
}
