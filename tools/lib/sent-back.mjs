// Returned work (talk-release.mjs) is over once another piece of the same
// matter has passed: its talk is closed as replaced, never as passed, and
// its row goes.
import { changeRows, openRows } from './held-rows.mjs';
import { superseded } from './talk-superseded.mjs';
import { sentBack } from './talk-state.mjs';

/** Closes each returned talk of `talks` that `ofMatter` names; true where
 * one was. `file`: the order the rows lie on, where there is one; `held`:
 * the copy of it a caller keeps and writes later. */
export function closeSentBack(talks, ofMatter, by, file, held) {
  let any = false;
  talks.forEach((t, i) => {
    if (!sentBack(t) || !ofMatter(t)) return;
    talks[i] = superseded(t, by);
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
