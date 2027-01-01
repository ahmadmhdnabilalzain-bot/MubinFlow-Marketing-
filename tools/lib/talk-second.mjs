// A second ruling on ruled work (LEDGER 5dp). Silence never lifts a "does
// not stand": changed work passes on the manager's own word that what was
// asked is there, and unchanged work only where the manager expressly
// takes the ruling back. The question carries the ruling and the work.
import { changed, markOf, marksTold } from './really-changed.mjs';
import { sinceRelease } from './talk-manager.mjs';
import { TOOK_BACK } from './talk-state.mjs';
import { LATER, takeBackOf } from './talks.mjs';

const text = (v) => (typeof v === 'string' ? v : JSON.stringify(v));

/** `work` as the talk keeps it: text whole, each file by its mark. */
const kept = (work) => (work?.files ? { ...work,
  files: work.files.map((f) => ({ name: f.name, mark: markOf(f) })) }
  : work);

/** Heads the event that keeps the work a "does not stand" was given on:
 * an ordinary turn of the talk, so the talk contract reads it. */
const RULED_ON = 'The work as ruled on:\n';

/** `talk` with the work its last turn, a ruling, was given on. */
export function ruledOnWork(talk, work) {
  const ruling = talk.turns.at(-1);
  return { ...talk, turns: [...talk.turns.slice(0, -1),
    { by: ruling.by, kind: 'event', text: RULED_ON + text(kept(work)),
      at: ruling.at },
    ruling] };
}

/** The first ruling still in force, with the work it was given on. */
function first(t) {
  const i = t.turns.findIndex((x) => x.kind === 'event'
    && x.text.startsWith(RULED_ON));
  return i < 0 ? undefined
    : { text: t.turns[i + 1].text, on: t.turns[i].text.slice(RULED_ON.length) };
}

const difference = (was, now) => {
  const marks = marksTold(was, now);
  if (marks) return marks;
  const lines = (v) => text(v).split('\n');
  const only = (a, b) => lines(a).filter((x) => !lines(b).includes(x));
  return [...only(was, now).map((x) => `- ${x}`),
    ...only(now, was).map((x) => `+ ${x}`)].join('\n');
};

export const TAKE_BACK_SHAPE = 'This replaces the reply shape asked above. '
  + 'Reply with one JSON object only: {"stands": false, "takeBack": true or '
  + 'false, "words": "why"}. takeBack is true only where you take your '
  + 'earlier decision back; "stands" is not read.';

/** True where `work` is known and is not what the ruling was given on. */
export const otherWork = (t, work) => {
  const ruled = work === null || work === undefined ? undefined : first(t);
  return !!ruled && changed(ruled.on, kept(work));
};

/** `talk` with the event that its manager took the decision back. */
export const tookBack = (talk, at) => ({ ...talk, turns: [...talk.turns,
  { by: talk.ruler, kind: 'event', text: TOOK_BACK, at }] });

/** What the manager is asked about `work`: { shown, ask }, the talk with
 * the question and the question alone. Only a take-back lifts the ruling,
 * also where the work has changed. */
export function secondAsk(t, work) {
  const ruled = first(t);
  if (!ruled) {
    return put(t, `Do you take your ruling back? ${TAKE_BACK_SHAPE}`);
  }
  const head = `Your ruling: ${ruled.text}`;
  const now = kept(work);
  const ask = changed(ruled.on, now)
    ? [head, `The work you ruled on:\n${text(ruled.on)}`,
      `The work now:\n${text(now)}`,
      `What changed:\n${difference(ruled.on, now)}`,
      'By your ruling, is what was asked there? Take the ruling back only '
      + 'where it is, and your words say where.', TAKE_BACK_SHAPE]
    : [head, 'You are asked because the work has not changed since: do you '
      + 'take that ruling back, and why, point by point?', TAKE_BACK_SHAPE];
  return put(t, ask.join('\n\n'));
}

const put = (t, ask) => ({ ask,
  shown: { ...t, answer: `${t.answer}\n\n${ask}` } });

/** Head the two events that file a take-back before it is asked: the
 * question, and the "stands" given to it. No ruling since: still owed. */
const ASKED_ON = 'The take-back is asked, on the question:\n';
const ANSWERED = 'The answer given to it:\n';

/** The take-back still owed an answer on this talk, or undefined. A
 * person's release drops it, and the first ruling stays. */
export function takeBackOwed(t) {
  const now = sinceRelease(t);
  const last = now.findLastIndex((x) => x.kind === 'ruling'
    || (x.kind === 'event' && x.text.startsWith(ANSWERED)));
  if (now[last]?.kind !== 'event') return undefined;
  return { question: now[last - 1].text.slice(ASKED_ON.length),
    answer: now[last].text.slice(ANSWERED.length) };
}

/** The turn that last filed a take-back. */
export const takeBackAt = (t) => t.turns.findLastIndex((x) => x.kind
  === 'event' && x.text.startsWith(ANSWERED));

/** Files the take-back on `now` itself, which the next asking saves. */
function owe(now, question, answer, at) {
  for (const text of [ASKED_ON + question, ANSWERED + answer]) {
    now.turns.push({ by: now.ruler, kind: 'event', text, at: at() });
  }
}

const ruleOn = (r, t, words, at, stands) => r.marketingTalkRuleAnswer(t,
  t.ruler, words, at(), stands);

/** The manager asked, by `ask(shown)`, whether it takes its decision back:
 * after the decision, the question and the answer given to it. LATER, or
 * null where it says nothing. */
export async function takeBack(r, now, owed, at, ask) {
  const q = put(now, [owed.question, `You answered: ${owed.answer}`,
    'The work has not changed since you ruled. You answered "stands": do you '
    + 'take your earlier decision back?', TAKE_BACK_SHAPE].join('\n\n'));
  const back = await ask(q.shown, takeBackOf, q.ask);
  if (back === LATER) return { later: true };
  if (!back) return { silent: true };
  return ruleOn(r, back.takeBack ? tookBack(now, at()) : now,
    `${owed.answer}\n${back.words}`, at, back.takeBack);
}

/** The ruling as it is after the manager's answer `got` to a side's
 * question. "stands" there lifts no "does not stand" by itself: the manager
 * is asked once whether it takes its decision back (LEDGER 5dp), and that
 * is filed first, so no run goes on past it. */
export async function ruledOnQuestion(r, now, question, got, at, ask) {
  if (now.stands !== false || !got.stands) {
    return ruleOn(r, now, got.words, at, got.stands);
  }
  owe(now, question, got.words, at);
  return takeBack(r, now, takeBackOwed(now), at, ask);
}

/** The work the latest "does not stand" of `t` was given on, as filed. */
export const ruledOnOf = (t) => t.turns.findLast((x) => x.kind === 'event'
  && x.text.startsWith(RULED_ON))?.text.slice(RULED_ON.length);
