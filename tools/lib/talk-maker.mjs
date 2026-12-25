// A maker whose work is its own words, ruled against. It answers in the
// shared form: `confirmed` false is a refusal. New words are ones the talk
// never held from it, and the one who asked then takes them or does not.
import { askerCheck } from './talk-seat.mjs';
import { onNewWork } from './talk-ruling.mjs';
import { HAVE_ASK, haveOf, talkProblems, unsettled } from './talks.mjs';

const RULED = 'Do what the manager ruled and give the new work as your '
  + 'words; answer confirmed false if you will not.';

/** The maker's words as they stand on `talk`, or undefined. */
export const lastSaid = (talk) => talk?.turns
  .findLast((x) => x.kind === 'answer' && x.by === talk.to)?.text;

const saidBefore = (t, first, words) => [first, ...t.turns
  .filter((x) => x.kind === 'answer' && x.by === t.to).map((x) => x.text)]
  // handed-over notes hold each earlier answer on a line of its own
  .some((x) => x === words || x?.includes(`\n${words}`));

/** Throws where the one who asked has already refused the ruled work. */
export function notRefused(t) {
  const from = t.turns.findLastIndex((x) => x.kind === 'ruling');
  if (t.turns.slice(from + 1).some((x) => x.kind === 'again'
    && x.by === t.asker)) {
    throw new Error(`${t.asker} did not take the work on the ruling`);
  }
}

/** The `act` of talk `id` in `talks`. `first` is what the maker had given
 * before the talk held words of its own; `ask(task, t)` asks the maker
 * and `check(task, t)` the one who asked. */
export function newWords(talks, id, first, ask, check) {
  let made = null;
  return onNewWork(() => made, async (order, seen) => {
    // the talk as filed: the asker's verdict is written on it
    const t = seen ?? talks.find((x) => x.id === id);
    notRefused(t);
    const h = haveOf(await ask(`${RULED}\nThe ruling: ${order}\n${HAVE_ASK}`,
      t));
    if (!h.confirmed) {
      throw new Error(`${t.to} does not confirm: ${h.words}`);
    }
    if (!h.words || saidBefore(t, first, h.words)) return undefined;
    if (!await askerCheck(t, (task) => check(task, t), { work: h.words })) {
      notRefused(t);
      return undefined;
    }
    made = h.words;
    return made;
  });
}

/** The talk, where it holds nothing back; else the work stops, saying
 * why. */
export function cleared(talk) {
  if (unsettled(talk)) throw new Error(talkProblems([talk]).join('; '));
  return talk;
}
