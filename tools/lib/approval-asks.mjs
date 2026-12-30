// The asking of an approval seat (LEDGER 4rd). A verdict with no reason is
// nobody's words: the seat is asked once more (two chances in all, 4k), and
// then the matter is held.
import { openOf } from './approval-talks.mjs';

const ASKINGS = 2;
const VERDICTS = ['approve', 'return', 'doubt', 'consult'];
export const STANCES = ['approve', 'return'];

/** A seat that gave no reason in any asking. */
export class Unclear extends Error {
  constructor(seat, why) {
    super(`${seat} ${why ?? `gave no words of its own in ${ASKINGS} askings`}`);
    this.seat = seat;
    // no words at all is silence; words that decide nothing are not
    if (why === undefined) this.noAnswer = true;
  }
}

const said = (a) => Boolean((a.reasons ?? []).join('').trim());

export async function clearly(run, input, clear) {
  let why = {};
  for (let n = 1; n <= ASKINGS; n += 1) {
    let a;
    try {
      a = await run.ask({ ...input, ...why });
    } catch (e) {
      if (!e.unusable) throw e;
      why = { unclear: true, unreadable: true };
      continue;
    }
    if (clear(a)) return a;
    why = { unclear: true };
  }
  throw new Unclear(input.seat);
}

export const askConsult = (run, seat, want) => clearly(run, {
  kind: 'consult', seat: want.seat, asker: seat, artifact: run.artifact,
  question: want.question, positions: run.records }, (a) => {
  if (!STANCES.includes(a.stance)) {
    throw new Error(`approval: consult stance "${a.stance}" is not allowed`);
  }
  return said(a);
});

/** Any agent may ask any other; the matter's list only says who usually
 * knows. Oneself, a person or a name that is no agent is no colleague. */
const colleague = (run, seat, name) => name !== seat && run.agents.has(name);

function colleagues(run, seat) {
  const usual = run.matrix.matters[run.matter].consult ?? [];
  return { usual, others: [...run.agents].filter((a) => a !== seat
    && !usual.includes(a)) };
}

const STRANGERS = 3;

/** One reading. A consult's words are its question; a seat that turns from
 * one colleague to another says why it has what it needs. A question to no
 * colleague comes back to the seat, the second time to decide itself. */
export async function askReview(run, seat, more) {
  for (let n = 0, back = {}; n < STRANGERS; n += 1) {
    const r = await clearly(run, { kind: 'review', seat,
      artifact: run.artifact, positions: run.records,
      consults: run.consults, ...colleagues(run, seat), ...back, ...more },
    (a) => {
      if (!VERDICTS.includes(a.verdict)) {
        throw new Error(`approval: verdict "${a.verdict}" is not allowed`);
      }
      if (a.verdict !== 'consult') return said(a);
      const t = openOf(run, 'approval-consult', seat);
      return Boolean(a.consult?.question?.trim())
        && (!t || t.to === a.consult.seat || said(a));
    });
    if (r.verdict !== 'consult' || colleague(run, seat, r.consult.seat)) {
      return r;
    }
    back = { notColleague: String(r.consult.seat ?? ''), alone: n > 0 };
  }
  throw new Unclear(seat, 'named no colleague and did not decide');
}
