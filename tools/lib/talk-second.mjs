// A second ruling on ruled work (LEDGER 5dp). Silence never lifts a "does
// not stand": changed work passes on the manager's own word that what was
// asked is there, and unchanged work only where the manager expressly
// takes the ruling back. The question carries the ruling and the work.
import { changed, markOf, marksTold } from './really-changed.mjs';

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

/** What the manager is asked about `work`, shown with its answer; the
 * talk as it is where no work was kept. */
export function secondAsk(t, work) {
  const ruled = first(t);
  if (!ruled) return t;
  const head = `Your ruling: ${ruled.text}`;
  const now = kept(work);
  const ask = changed(ruled.on, now)
    ? [head, `The work you ruled on:\n${text(ruled.on)}`,
      `The work now:\n${text(now)}`,
      `What changed:\n${difference(ruled.on, now)}`,
      'By your ruling, is what was asked there? stands is true only where '
      + 'it is, and your words say where.']
    : [head, 'You are asked because the work has not changed since: do you '
      + 'take that ruling back, and why, point by point? stands is true '
      + 'only where you take it back.'];
  return { ...t, answer: `${t.answer}\n\n${ask.join('\n\n')}` };
}
