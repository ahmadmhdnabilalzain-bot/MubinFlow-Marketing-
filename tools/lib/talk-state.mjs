// What a talk's state means, apart from the engine that moves it: it
// loads no code, so a tool that only asks this needs no TypeScript.
// imported, not read: a bundled app has no org folder beside this file
import talkChannels from '../../org/talk-channels.json' with { type: 'json' };
import talkLifts from '../../org/talk-lifts.json' with { type: 'json' };

// `app`: roads outside the walk whose "stands" is asked all the same
const { roads, app } = talkLifts;
// the channels of the app's own engines: they set no lift mark
const APP_ONLY = new Set(talkChannels.channels
    .filter((c) => c.road === 'app' && !roads[c.id] && !app.includes(c.id))
  .map((c) => c.id));

/** Confirmed, ruled "does not stand", and neither acted on nor stopped. */
export const waits = (t) => t.state === 'confirmed' && t.stands === false
  && !t.acted && !t.stopped;

/** Ruled, and a side has not confirmed: silent, or short of its points.
 * The engine's note of that is no refusal, so held() does not see it. */
export const owedYes = (t) => t.state !== 'confirmed'
  && t.ruler !== undefined && t.turns.some((x) => x.kind === 'ruling');

/** Ruled "stands" and nothing lifted (lift-ask.mjs): the piece is held,
 * whatever road asks. */
export const unlifted = (t) => t.state === 'confirmed' && t.lifted === false
  && !t.answered;

/** Released after a "stands" lifted nothing and not yet met: the refused
 * piece waits for one that puts it right, and a new piece replaces it. */
export const sentBack = (t) => t.back === true && !t.acted;

/** Ruled "stands" and not yet looked at: filed before lifting was asked,
 * or its seats not reached. Asked at its next run; it passes nothing
 * meanwhile. */
export const unasked = (t) => t.state === 'confirmed' && t.stands === true
  && t.ruler !== undefined && t.lifted === undefined
  && !APP_ONLY.has(t.channel);

/** May the work go on? Only on a talk both sides confirmed, whose ruling
 * does not say no; a "no" since met with new work says it no longer. */
export const goesOn = (t) => t.state === 'confirmed' && !waits(t)
  && !unlifted(t) && !unasked(t)
  && !(t.stands === false && t.stopped);


/** Closed because its work was replaced: nobody has judged what stands. */
export const replaced = (t) => Boolean(t.replacedBy);

/** Still this matter's talk: replaced, not confirmed, or ruled and not
 * acted on. A replaced one is never taken up again: a newer talk is. */
export const unsettled = (t) => replaced(t) || t.state !== 'confirmed'
  || waits(t)
  || unlifted(t) || unasked(t);

const piece = (id) => String(id).split('#')[0];

/** True where `t`, replaced, has been judged since: its new work passed
 * (`judged`), or a settled talk opened after it is about it, by the id that
 * replaced it, or on its piece with other bytes. Never by list position. */
export const succeeded = (t, talks) => replaced(t) && Boolean(t.judged
  || talks.some((s) => !unsettled(s) && (
    piece(s.id) === piece(t.replacedBy)
    || (t.piece === undefined ? piece(s.id) === piece(t.id)
      : s.piece === t.piece && s.content !== t.content))
    && String(s.askedAt ?? '') >= String(t.stopped ?? '')));

/** The talks of `talks` that still hold their matter. */
export const stillHolds = (talks) => (talks ?? [])
  .filter((t) => unsettled(t) && !succeeded(t, talks));

/** True where a talk of `talks` went to a manager and is still unsettled:
 * nothing is filed or counted on the matter it was about. */
export const openRuled = (talks) => stillHolds(talks)
  .some((t) => t.ruler);

/** A judge's verdict a gate may exit 0 on: a pass whose talk with the
 * maker, where it has one, holds nothing. */
export const passes = (v) => v.outcome === 'pass'
  && (v.talk === undefined || !unsettled(v.talk));

/** The event filed where a manager takes a decision back. */
// the engine's own words: only these let "stands" lift a ruling
export const TOOK_BACK = 'the manager took the earlier decision back';

/** Every word of the manager's in force, the answers to questions among
 * them. What was taken back, and the taking back, are left out once
 * something is ruled after them. */
export function ruledText(t) {
  const lifted = t.turns.findLastIndex((x) => x.kind === 'event'
    && x.text === TOOK_BACK);
  const rulings = t.turns.slice(lifted + 1).filter((x) => x.kind === 'ruling');
  const force = lifted >= 0 && rulings.length > 1 ? rulings.slice(1) : rulings;
  return [...new Set(force.map((x) => x.text))].join('\n');
}

/** The asker's own readable "no" to ruled work: it sends the work back
 * and holds nothing by itself. Silence is filed as an event, and holds. */
export const askerNo = (t, x) => x.refusal === true && x.kind === 'again'
  && (x.by === t.asker || x.takes === true);
