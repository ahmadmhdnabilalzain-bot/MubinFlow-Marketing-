// Returned work (talk-release.mjs) is over once another piece of the same
// matter has passed a judge: its talk is closed as met and its row goes.
import { changeRows, openRows } from './held-rows.mjs';
import { replaced, sentBack, unlifted, waits } from './talk-state.mjs';
import { superseded } from './talk-superseded.mjs';

/** Closes each returned talk of `talks` that `ofMatter` names as met by
 * the new piece `by`, which a judge has passed; true where one was. `file`:
 * the order the rows lie on, where there is one; `held`: the copy of it a
 * caller keeps and writes later. */
export const closeSentBack = (talks, ofMatter, by, file, held) =>
  closeMet(sentBack, talks, ofMatter, by, file, held);

/** As `closeSentBack`, and each "stands" that lifted nothing too: the one
 * way a new piece that passed ends the old refusal. `ofMatter` must leave
 * out the refused piece itself, which stays held. */
export const closeRefused = (talks, ofMatter, by, file, held) =>
  closeMet((t) => sentBack(t) || unlifted(t), talks, ofMatter, by, file,
    held);

function closeMet(over, talks, ofMatter, by, file, held) {
  let any = false;
  talks.forEach((t, i) => {
    if (!over(t) || !ofMatter(t)) return;
    const at = new Date().toISOString();
    talks[i] = { ...t, acted: at, turns: [...t.turns, { by: t.to,
      kind: 'event', text: `A new piece passed: ${by}.`, at }] };
    const its = (r) => r.kind === 'held' && r.talk === t.id;
    for (const r of file ? openRows(file).filter(its) : []) {
      changeRows(file, r.order, r.matter, () => null);
    }
    if (held?.approvals) {
      held.approvals = held.approvals.filter((r) => !its(r));
    }
    any = true;
  });
  return any;
}

/** A talk of a place that a newer piece takes the place of. */
const holdsOld = (t) => sentBack(t) || unlifted(t) || waits(t)
  || (replaced(t) && !t.judged);

/** The new piece in a place (`by` its talk) takes over from the older held
 * talks of it (`ofPlace`). They are replaced, never passed: the same words
 * handed in again are judged again. `passed`: the new piece is clean, so no
 * row is left; else the row of `by` is the place's one row, with how often
 * it was renewed. True where a talk closed. */
export function renewPlace(talks, ofPlace, by, file, held, passed = false) {
  const older = new Set();
  talks.forEach((t, i) => {
    if (t.id === by || !ofPlace(t) || !holdsOld(t)) return;
    const gone = superseded(t, by);
    talks[i] = passed ? { ...gone, judged: true } : gone;
    older.add(t.id);
  });
  if (older.size === 0) return false;
  const its = (r) => r.kind === 'held' && older.has(r.talk);
  const rows = [...(file ? openRows(file) : []), ...(held?.approvals ?? [])];
  const again = Math.max(0, ...rows.filter(its).map((r) => r.again ?? 0));
  const mark = (r) => (r.talk === by ? { ...r, again: again + 1 } : r);
  for (const r of file ? openRows(file).filter(its) : []) {
    changeRows(file, r.order, r.matter, () => null);
  }
  for (const r of file && !passed ? openRows(file) : []) {
    if (r.talk === by) changeRows(file, r.order, r.matter, mark);
  }
  if (held?.approvals) {
    held.approvals = held.approvals.filter((r) => !its(r)).map(mark);
  }
  return true;
}
