// Returned work (talk-release.mjs) is over once another piece of the same
// matter has passed a judge: its talk is closed as met and its row goes.
import { changeRows, openRows } from './held-rows.mjs';
import { sentBack, unlifted, waits } from './talk-state.mjs';

/** Closes each returned talk of `talks` that `ofMatter` names as met by
 * the new piece `by`, which a judge has passed; true where one was. `file`:
 * the order the rows lie on, where there is one; `held`: the copy of it a
 * caller keeps and writes later. */
export function closeSentBack(talks, ofMatter, by, file, held) {
  let any = false;
  talks.forEach((t, i) => {
    if (!sentBack(t) || !ofMatter(t)) return;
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

/** The new piece in a place is refused too: the older held talks of it
 * (`ofPlace`) close, and the row of `by`'s talk is the place's one row,
 * with how often it was renewed. True where one closed. */
export function renewPlace(talks, ofPlace, by, file, held) {
  const older = new Set();
  let again = 0;
  talks.forEach((t, i) => {
    if (t.id === by || !ofPlace(t)
      || !(sentBack(t) || unlifted(t) || waits(t))) return;
    const at = new Date().toISOString();
    const { lifted, liftWaits, lifting, ...was } = t;
    talks[i] = { ...was, stands: false, acted: at, turns: [...t.turns,
      { by: t.to, kind: 'event', text: `Renewed by ${by}.`, at }] };
    older.add(t.id);
  });
  if (older.size === 0) return false;
  const its = (r) => r.kind === 'held' && older.has(r.talk);
  for (const r of [...(file ? openRows(file) : []),
    ...(held?.approvals ?? [])].filter(its)) {
    again = Math.max(again, r.again ?? 0);
  }
  const mark = (r) => (r.talk === by ? { ...r, again: again + 1 } : r);
  for (const r of file ? openRows(file).filter(its) : []) {
    changeRows(file, r.order, r.matter, () => null);
  }
  for (const r of file ? openRows(file).filter((x) => x.talk === by) : []) {
    changeRows(file, r.order, r.matter, mark);
  }
  if (held?.approvals) {
    held.approvals = held.approvals.filter((r) => !its(r)).map(mark);
  }
  return true;
}
