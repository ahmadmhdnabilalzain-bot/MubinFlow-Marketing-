// A talk whose work was replaced: kept on file, closed as replaced and
// never as passed, so nothing more is asked or bought on it.
import { NOT_LIFTED } from './talk-points.mjs';

/** `t` closed as replaced by `by`, at `at`. What was never lifted stays
 * so: nothing is asked about it again. */
export function superseded(t, by, at = new Date().toISOString()) {
  const { lifted, liftWaits, lifting, ...was } = t;
  return { ...was,
    // a ruled "no" still owed: no release passes it on the same work
    ...(t.ruler !== undefined && t.stands === false && !t.acted
      ? { owedNo: true } : {}),
    state: 'confirmed', stands: false, stopped: at,
    replacedBy: by, asks: {}, unclear: false, turns: [...t.turns,
      { by: t.to, kind: 'event', text: `Replaced by ${by}.`, at,
        released: true }] };
}

/** A "stands" that lifted nothing, released: the finding goes back to the
 * maker as any ruled no does, and nothing passes until new work is taken.
 * `how`: { words, by }. */
export function handedBack(t, how) {
  const { lifted, liftWaits, lifting, notLifted, acted, ...was } = t;
  const found = [...new Set(t.turns.filter((x) => x.by === t.asker
    && x.kind === 'again').map((x) => x.text))].join('\n') || t.question;
  const at = new Date().toISOString();
  // the ruler's own points stand; with none it is asked at the next run
  const points = t.turns.findLast((x) => x.kind === 'ruling' && x.points)
    ?.points;
  return { ...was, stands: false, back: true, asks: {}, turns: [...t.turns,
    { by: how.by, kind: 'event', released: true, text: how.words, at },
    { by: t.ruler, kind: 'ruling', at,
      text: `${NOT_LIFTED}\n${found}`, ...(points && { points }) }] };
}
