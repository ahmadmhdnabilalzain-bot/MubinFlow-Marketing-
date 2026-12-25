// The asking of an approval seat (LEDGER 4rd). A verdict with no reason is
// nobody's words: the seat is asked again, the house number of askings in
// all, and then the matter is held.
import { MARKETING_TALK_ROUNDS as ASKINGS }
  from '../../packages/contract/src/marketing-rounds.ts';
import { openOf } from './approval-talks.mjs';

const VERDICTS = ['approve', 'return', 'doubt', 'consult'];
export const STANCES = ['approve', 'return'];

/** A seat that gave no reason in any asking. */
export class Unclear extends Error {
  constructor(seat) {
    super(`${seat} gave no reason in ${ASKINGS} askings`);
    this.seat = seat;
  }
}

const said = (a) => Boolean((a.reasons ?? []).join('').trim());

async function clearly(run, input, clear) {
  for (let n = 1; n <= ASKINGS; n += 1) {
    const a = await run.ask(n === 1 ? input : { ...input, unclear: true });
    if (clear(a)) return a;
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

/** One reading. A consult's words are its question; a seat that turns from
 * one colleague to another says why it has what it needs. */
export const askReview = (run, seat) => clearly(run, { kind: 'review', seat,
  artifact: run.artifact, positions: run.records, consults: run.consults },
(r) => {
  if (!VERDICTS.includes(r.verdict)) {
    throw new Error(`approval: verdict "${r.verdict}" is not allowed`);
  }
  if (r.verdict !== 'consult') return said(r);
  const t = openOf(run, 'approval-consult', seat);
  return Boolean(r.consult?.question?.trim())
    && (!t || t.to === r.consult.seat || said(r));
});
