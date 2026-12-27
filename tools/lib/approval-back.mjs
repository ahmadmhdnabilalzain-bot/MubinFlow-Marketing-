// A finding a release handed back (talk-superseded.mjs `handedBack`) is
// its maker's to meet. The look before a run holds the piece on such a
// talk, so where the run has the maker, the maker takes it first.
import { actOn, heldTalks } from './approval-talks.mjs';
import { sentBack, waits } from './talk-state.mjs';
import { stays } from './talk-unfinished.mjs';

const back = (t) => sentBack(t) && waits(t);

/** Each handed-back finding of the piece to its maker. None where no maker
 * is here, or while another talk holds the piece: nothing is made then. */
export async function meetHandedBack(run) {
  if (!run.work || run.handIn) return;
  const all = heldTalks(run.talks, run.artifact);
  if (all.some((t) => !back(t) && stays(t))) return;
  for (const t of all.filter(back)) await actOn(run, t);
}
