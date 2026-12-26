// What a talk's state means, apart from the engine that moves it: it
// loads nothing, so a tool that only asks this needs no TypeScript.

/** Confirmed, ruled "does not stand" and not yet acted on. */
export const waits = (t) => t.state === 'confirmed' && t.stands === false
  && !t.acted;

/** Still this matter's talk: not confirmed, or ruled and not acted on.
 * Nothing new opens on the matter while it is. */
export const unsettled = (t) => t.state !== 'confirmed' || waits(t);

/** True where the latest talk of a judged piece holds its win. */
export const pairHeld = (talks) => !!talks?.length
  && unsettled(talks.at(-1));

/** A judge's verdict a gate may exit 0 on: a pass whose talk with the
 * maker, where it has one, holds nothing. */
export const passes = (v) => v.outcome === 'pass'
  && (v.talk === undefined || !unsettled(v.talk));
