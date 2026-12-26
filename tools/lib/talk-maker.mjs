// A maker whose work is its own words, ruled against. It answers in the
// shared form: `confirmed` false is a refusal. New words are ones the talk
// never held from it, and the one who asked then takes them or does not.
import { askerCheck, TalkHeld } from './talk-seat.mjs';
import { onNewWork } from './talk-ruling.mjs';
import { markOf } from './really-changed.mjs';
import { HAVE_ASK, haveOf, LATER, talkProblems, unsettled }
  from './talks.mjs';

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

// what was ruled on, filed with a try that changed nothing, so that a
// later run compares with it and not with what it finds
const MARK = /\[work ([0-9a-f]{16})\]$/;
const markedOn = (t) => t.turns
  .slice(t.turns.findLastIndex((x) => x.kind === 'ruling') + 1)
  .map((x) => MARK.exec(x.text ?? '')?.[1]).find(Boolean);
const short = async (work) => markOf(await work()).slice(0, 16);

/** An act met only by a real change the one who asked then takes.
 * `work()`: the file or record the talk is about; `make(order, t)`: the
 * maker's turn, giving its words or LATER; `check(task, t)`: the asker. */
export function realWork(work, make, check, save) {
  let passed = 0;
  return onNewWork(() => passed, async (order, t) => {
    const ruled = markedOn(t) ?? await short(work);
    const stays = (why) => new Error(`${why} [work ${ruled}]`);
    let words;
    try {
      words = await make(order, t);
    } catch (e) {
      throw stays(e.message);
    }
    if (words === LATER) return LATER;
    if (await short(work) === ruled) {
      throw stays(`${t.to} changed nothing of what was ruled on`);
    }
    const yes = await askerCheck(t, (task) => check(task, t),
      { work: await work() }, save);
    if (yes) passed += 1;
    return yes ? words : undefined;
  }, { free: true });
}

/** `talk` of a site that runs it itself: where it still holds the work,
 * the work stops, saying why. */
export function cleared(talk) {
  if (unsettled(talk)) throw new TalkHeld(talk, talkProblems([talk])[0]);
  return talk;
}
