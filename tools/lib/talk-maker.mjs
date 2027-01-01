// A ruling against a maker who answers in words, in the shared form:
// `confirmed` false is a refusal. The work is the file or record the talk
// is about, changed; for a pure question, words the talk never held. Only
// the one who asked passes either (LEDGER 5dp).
import { aloneOf }
  from './strict-answer.mjs';
import { askerCheck, asTry, checked, TalkHeld }
  from './talk-seat.mjs';
import { Asked, onNewWork } from './talk-ruling.mjs';
import { later } from './talk-outcome.mjs';
import { changed, markOf } from './really-changed.mjs';
import { holds } from './talk-content.mjs';
import { HAVE_ASK, haveOf, LATER, talkProblems, unsettled }
  from './talks.mjs';

const RULED = 'Do what the manager ruled and give the new work as your '
  + 'words. The ruling stands; where one thing is unclear, answer '
  + 'confirmed false and put that one question in your words.';

// a pure question has no record to compare: the asker judges by meaning,
// point by point (the lead's ruling), and code reads no words
const POINTS = 'Above are the ruling, the old answer and the new one. '
  + 'First state, for each point the ruling named, what the new answer SAYS '
  + 'about it, then yes or no. A point it says nothing on is a no. Answer '
  + 'one JSON object: {"points":[{"point":"…","says":"…, or empty"}],'
  + `"settled":true|false,"words":"…"}. ${
    holds('approval', 'change')}`;

/** The asker's `reply`; a no where a point has nothing said on it, and
 * unread where it went through no points. */
function pointed(reply) {
  let got;
  got = aloneOf(reply);
  if (!Array.isArray(got?.points) || !got.points.length) return '';
  const open = got.points.filter((p) => !String(p?.says ?? '').trim());
  // the point goes back in the asker's own words
  return open.length ? JSON.stringify({ settled: false,
    words: open[0]?.point }) : reply;
}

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
    // unreadable or empty is no answer; a readable no is a question
    if (h.unread || !h.words) throw new Error(`${t.to} gave no answer`);
    if (!h.confirmed) throw new Asked(h.words);
    return h.words;
  };
  if (work) return realWork(work, answer, check, save);
  let made = null;
  return checked(onNewWork(() => made, async (order, t) => {
    const words = await answer(order, t);
    if (!words || saidBefore(t, first, words)) return undefined;
    made = words;
    return made;
  }, { free: true }), async (t, words) => {
    const answers = { ruling: t.turns.findLast((x) => x.kind === 'ruling')
      ?.text, old: lastSaid(t) ?? first, new: words };
    const yes = await askerCheck(t, async (task) => pointed(await check(
      `${task}\n${POINTS}`, t)), answers, save);
    if (!yes) made = null;
    return yes;
  }, asTry);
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
export function realWork(work, make, check, save, by, taken) {
  let changed = 0;
  const act = checked(onNewWork(() => changed, async (order, t) => {
    const ruled = await ruledMark(t, work);
    const words = await make(order, t);
    if (words === LATER) return LATER;
    if (await short(work) === ruled) return undefined;
    changed += 1;
    return words;
  }, { free: true }), async (t) => taken?.(t) || askerCheck(t,
    (task) => check(task, t), { work: await work() }, save, by), asTry);
  // a check not due is 'later', which counts no try
  return Object.assign(async (order, t) => await act(order, t) ?? later(),
    act);
}

/** `talk` of a site that runs it itself: where it still holds the work,
 * the work stops, saying why. */
export function cleared(talk) {
  if (unsettled(talk)) throw new TalkHeld(talk, talkProblems([talk])[0]);
  return talk;
}
