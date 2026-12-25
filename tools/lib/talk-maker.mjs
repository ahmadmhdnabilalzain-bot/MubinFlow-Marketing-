// A maker whose work is its own words, ruled against. It answers in the
// shared form: `confirmed` false is a refusal. New words are ones the talk
// never held from it, and the one who asked then takes them or does not.
import { askerCheck, TalkHeld } from './talk-seat.mjs';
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

/** The `act` of talk `id` in `talks`. `first` is what the maker had given
 * before the talk held words of its own; `ask(task, t)` asks the maker
 * and `check(task, t)` the one who asked, counted by `save`. No `check`
 * where the caller's talk asks that itself (`received`). */
export function newWords(talks, id, first, ask, check, save) {
  let made = null;
  return onNewWork(() => made, async (order, t) => {
    const h = haveOf(await ask(`${RULED}\nThe ruling: ${order}\n${HAVE_ASK}`,
      t));
    if (!h.confirmed) {
      throw new Error(`${t.to} does not confirm: ${h.words}`);
    }
    if (!h.words || saidBefore(t, first, h.words)) return undefined;
    if (check && !await askerCheck(t, (task) => check(task, t),
      { work: h.words }, save)) return undefined;
    made = h.words;
    return made;
  }, { free: true });
}

/** `talk` of a site that runs it itself: where it still holds the work,
 * the work stops, saying why. */
export function cleared(talk) {
  if (unsettled(talk)) throw new TalkHeld(talk, talkProblems([talk])[0]);
  return talk;
}
