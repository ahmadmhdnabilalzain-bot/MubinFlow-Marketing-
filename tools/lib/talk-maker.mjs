// A ruling against a maker who answers in words, in the shared form:
// `confirmed` false is a refusal. The work is the file or record the talk
// is about, changed; for a pure question, words the talk never held. Only
// the one who asked passes either (LEDGER 5dp).
import { askerCheck, TalkHeld } from './talk-seat.mjs';
import { onNewWork } from './talk-ruling.mjs';
import { changed, markOf } from './really-changed.mjs';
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
  .some((x) => x && (!changed(x, words) || x.includes(`\n${words.trim()}`)));

/** The `act` of talk `id` in `talks`. `first` is what the maker had given
* before the talk held words of its own; `ask(task, t)` asks the maker
* and `check(task, t)` the one who asked, counted by `save`. `work()`: the
* file or record the talk is about. Without one the talk is a pure
* question, and new words are the work. */
export function newWords({ first, ask, check, save, work }) {
  const answer = async (order, t) => {
    const h = haveOf(await ask(`${RULED}\nThe ruling: ${order}\n${HAVE_ASK}`,
      t));
    if (!h.confirmed) {
      throw new Error(`${t.to} does not confirm: ${h.words}`);
    }
    return h.words || undefined;
  };
  if (work) return realWork(work, answer, check, save);
  let made = null;
  return onNewWork(() => made, async (order, t) => {
    const words = await answer(order, t);
    if (!words || saidBefore(t, first, words)) return undefined;
    if (!await askerCheck(t, (task) => check(task, t), { work: words },
      save)) return undefined;
    made = words;
    return made;
  }, { free: true });
}

// what was ruled on, filed on the talk before the maker's turn, so that
// a later run compares with it and not with what it finds
const MARK = /^The work ruled on: ([0-9a-f]{16})\.$/;
const markedOn = (t) => t.turns
  .slice(t.turns.findLastIndex((x) => x.kind === 'ruling') + 1)
  .map((x) => MARK.exec(x.text ?? '')?.[1]).find(Boolean);
const short = async (work) => markOf(await work()).slice(0, 16);

async function ruledMark(t, work) {
  const had = markedOn(t);
  if (had) return had;
  const mark = await short(work);
  t.turns.push({ by: t.to, kind: 'event', at: new Date().toISOString(),
    text: `The work ruled on: ${mark}.` });
  return mark;
}

/** An act met only by a real change the one who asked then takes.
 * `work()`: the file or record the talk is about; `make(order, t)`: the
 * maker's turn, giving its words or LATER; `check(task, t)`: the asker. */
export function realWork(work, make, check, save) {
  let passed = 0;
  return onNewWork(() => passed, async (order, t) => {
    const ruled = await ruledMark(t, work);
    const words = await make(order, t);
    if (words === LATER) return LATER;
    if (await short(work) === ruled) return undefined;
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
