// What a talk's state means, apart from the engine that moves it: it
// loads nothing, so a tool that only asks this needs no TypeScript.

/** Confirmed, ruled "does not stand" and not yet acted on. */
export const waits = (t) => t.state === 'confirmed' && t.stands === false
  && !t.acted;

/** Still this matter's talk: not confirmed, or ruled and not acted on.
 * Nothing new opens on the matter while it is. */
export const unsettled = (t) => t.state !== 'confirmed' || waits(t);
