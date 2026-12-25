// A maker whose work is its own words, ruled against: it is given the
// ruling, and only words it has not said before meet it (`onNewWork`).
import { onNewWork } from './talk-ruling.mjs';
import { talkProblems, unsettled } from './talks.mjs';

/** The maker's words as they stand on `talk`, or undefined. */
export const lastSaid = (talk) => talk?.turns
  .findLast((x) => x.kind === 'answer' && x.by === talk.to)?.text;

/** The `act` of talk `id` in `talks`. `first` is what the maker had given
 * before the talk held any words of its own; `ask(order, t)` asks it. */
export function newWords(talks, id, first, ask) {
  let made;
  const now = () => made
    ?? lastSaid(talks.find((t) => t.id === id)) ?? first;
  return onNewWork(now, async (order, t) => {
    made = String(await ask(order, t) ?? '').trim() || made;
    return made;
  });
}

/** The talk, where it holds nothing back; else the work stops, saying
 * why. */
export function cleared(talk) {
  if (unsettled(talk)) throw new Error(talkProblems([talk]).join('; '));
  return talk;
}
