// The talk table's line for one kind, from its planted runs: `unhad` (a
// side withholds its yes, each side in turn), `quiet` (it says nothing and
// nobody releases; the clock asks again) and `late` (the account manager
// releases). Stand-ins only.
import { MADE_ON_LATE_YES, NEVER_GOES_ON } from './talk-exceptions.mjs';

export const MODES = ['unhad1', 'unhad2', 'quiet1', 'quiet2', 'late1'];

const yes = (b) => (b ? 'yes' : 'no');
const HELD = /talk|held|confirm|ruling/i;

/** The step held for the missing yes. A row a code check holds whatever
 * is ruled cannot say so by its step: the talk must be left open. */
function isHeld(id, run) {
  const again = String(run.again ?? '');
  if (!run.step || !again) return false;
  if (id in NEVER_GOES_ON && run.open?.length) return true;
  return again.includes('exits 1') || HELD.test(again);
}

/** Back with no one touching it; where code holds the work whatever is
 * ruled, the talk itself must end confirmed. */
const cameBack = (id, run) => run.again === ''
  || (id in NEVER_GOES_ON && run.again !== undefined && !run.open?.length
    && !run.lost?.length);

/** [runs 2, run 3] bought, a ruled first make taken off. */
function bought(id, run) {
  const allowed = id in MADE_ON_LATE_YES && run.ruledMade === 1 ? 1 : 0;
  return [Math.max(0, (run.remade ?? 0) - allowed), run.after ?? 0];
}

export function line(id, runs) {
  const { unhad1, unhad2, quiet1, quiet2, late1 } = runs;
  const unproven = Object.values(runs).find((r) => r.again === undefined);
  if (unproven) {
    return `${id} | not proven (no second run) ${unproven.error ?? ''}`
      .slice(0, 160);
  }
  const told = unhad1.told > 0 && !late1.unrowed?.length
    && !late1.misnamed?.length && !late1.left?.length;
  // only the released run: a quiet one may stop part way, so that what its
  // run 2 makes was never made before
  const paid = bought(id, late1);
  return [id, yes(isHeld(id, unhad1) && isHeld(id, unhad2)),
    yes(cameBack(id, quiet1) && cameBack(id, quiet2)), yes(told),
    paid.every((n) => n === 0) ? 'yes' : `no (${paid.join(', ')})`]
    .join(' | ');
}
