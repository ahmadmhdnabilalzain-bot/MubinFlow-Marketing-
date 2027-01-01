// What each declared outcome of an act does to a ruled talk
// (talk-outcome.mjs): the turns it files, and what holds.
import { arrived } from './answer-arrived.mjs';
import { dueAfter } from './talk-due.mjs';
import { later, question, sameWork } from './talk-outcome.mjs';
import { paidSent } from './usage-watch.mjs';
import { isTry, NOTHING_NEW, PAID_TRIED } from './talk-held.mjs';
import { LATER } from './talks.mjs';

/** A turn that holds the talk until `reopen`. */
export const holding = (now, at, who, text, more) => ({ ok: true, held: true,
  talk: { ...now, turns: [...now.turns, { by: who, kind: 'event', text,
    at: at(), refusal: true, ...more }] } });

export const noted = (t, text, at) => ({ ...t,
  turns: [...t.turns, { by: t.to, kind: 'event', text, at }] });

export const LOST = 'That try brought nothing back.';

/** Files that nothing came of one try, and why where the try failed; the
 * ruling stays not acted on. */
export const unmet = (t, why, at, stays, lost) => {
  const talk = noted(t, why ? `${NOTHING_NEW} ${why}` : NOTHING_NEW, at);
  return { ok: true, held: stays, talk: lost ? noted(talk, LOST, at) : talk,
    ...(why ? { stop: why } : {}) };
};

/** Held at once on what the act said; the asker is told why. */
const heldOn = (t, now, at, why, more) => holding(
  // a try is on file, so the row can say why it came to nothing
  now === t ? noted(t, PAID_TRIED, at()) : now, at, t.to,
  `${NOTHING_NEW} ${why} ${t.asker} is told.`, more);

/** What each outcome does (talk-outcome.mjs). `t` is the talk before this
 * try, `now` the talk with the try filed. */
export const BY_OUTCOME = {
  acted: ({ r, now, at, said }) => {
    if (!said.words && !said.event) {
      throw new Error(`talk ${now.id}: acted with no new piece named`);
    }
    return r.marketingTalkActed(now,
      { words: said.words, event: said.event }, at());
  },
  // nothing came yet: the try is not counted, and waits for its time
  later: async ({ t, now, at, said, file }) => {
    // a failure comes back at the clock's times, without end
    const broke = said.failed && { n: (t.broke?.n ?? 0) + (said.gate ? 0 : 1),
      since: t.broke?.since ?? at(), why: said.why };
    const due = broke ? new Date(Date.parse(broke.since)
      + dueAfter(Math.max(broke.n - 1, 0)) * 60_000).toISOString() : said.at;
    // what the make filed on the talk stays (work made is never made
    // again); the try's mark and a silence's refusal do not
    const filed = broke ? now.turns.slice(t.turns.length)
      .filter((x) => !isTry(x) && !x.refusal) : [];
    const kept = { ...t, turns: [...t.turns, ...filed],
      ...(broke ? { broke } : {}), ...(due ? { notBefore: due } : {}) };
    // a failure is said aloud to the caller, and no try is counted
    if (broke) return { ok: true, held: true, talk: kept, stop: said.why };
    if (now !== t || due) await file(kept);
    return LATER;
  },
  'cannot-say': ({ t, now, at, said }) => heldOn(t, now, at, said.why),
  'nobody-to-act': ({ t, now, at, said }) => heldOn(t, now, at,
    `Nobody can act on it: ${said.who} is missing.`,
    { row: 'account-manager' }),
  'none-left': ({ t, now, at, said }) => heldOn(t, now, at, said.why),
};

/** A maker's readable no: an answer, so a try. */
export class Refused extends Error {}

/** A maker's question over the ruled work, in its words. */
export class Asked extends Error {}

/** A counted try whose reason is also said aloud to the caller. */
const loud = (why) => ({ ...sameWork(why), loud: true });

/** What a make that threw `e` answers, by the gate lines `sent`. The
 * maker's own "I cannot", or an answer that arrived and cannot be used, is
 * a try; so is a paid make sent. Nothing arriving is asked on the clock. */
export function broken(e, sent) {
  if (e instanceof Asked) return question(e.message);
  if (e instanceof Refused || arrived(e)) return loud(e.message);
  if (paidSent(e, sent)) return { ...loud(e.message), lost: true };
  // the spend gate's refusal has its own row (make-gate): the talk files none
  return { ...later(e.message), failed: true,
    ...(e.name === 'UsageRefusal' ? { gate: true } : {}) };
}
