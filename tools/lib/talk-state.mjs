// What a talk's state means, apart from the engine that moves it: it
// loads nothing, so a tool that only asks this needs no TypeScript.

/** Confirmed, ruled "does not stand", and neither acted on nor stopped. */
export const waits = (t) => t.state === 'confirmed' && t.stands === false
  && !t.acted && !t.stopped;

/** Over with nothing to hold: confirmed and it stands, or new work met
 * the ruling. A stopped ruling is not this. */
export const endedWell = (t) => t.state === 'confirmed'
  && (t.stands !== false || (!!t.acted && t.stopped === undefined));

/** May the work go on? Only on a talk both sides confirmed, whose ruling
 * does not say no; a "no" since met with new work says it no longer. */
export const goesOn = (t) => t.state === 'confirmed' && !waits(t)
  && !(t.stands === false && t.stopped);

/** Still this matter's talk: not confirmed, or ruled and not acted on.
 * Nothing new opens on the matter while it is. */
export const unsettled = (t) => t.state !== 'confirmed' || waits(t);

/** True where a talk of `talks` went to a manager and is still unsettled:
 * nothing is filed or counted on the matter it was about. */
export const openRuled = (talks) => (talks ?? [])
  .some((t) => t.ruler && unsettled(t));

/** A judge's verdict a gate may exit 0 on: a pass whose talk with the
 * maker, where it has one, holds nothing. */
export const passes = (v) => v.outcome === 'pass'
  && (v.talk === undefined || !unsettled(v.talk));

/** Every word the manager ruled, the answers to questions among them. */
export const ruledText = (t) => [...new Set(t.turns
  .filter((x) => x.kind === 'ruling').map((x) => x.text))].join('\n');

/** The asker's own readable "no" to ruled work: it sends the work back
 * and holds nothing by itself. Silence is filed as an event, and holds. */
export const askerNo = (t, x) => x.refusal === true && x.kind === 'again'
  && x.by === t.asker;
