// Returned work (talk-release.mjs) is over once another piece of the same
// matter has passed a judge: its talk is closed as met and its row goes.
import { changeRows, openRows } from './held-rows.mjs';
import { sentBack } from './talk-state.mjs';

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
