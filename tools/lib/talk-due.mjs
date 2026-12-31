// When a talk held by silence is asked again, by the talk's own turns: 10
// and 60 minutes after it was first held, then every 360. One asking a
// wake, no count ends it. Missed times are not made up. A no, a hard rule
// and used-up work are never woken by the clock: only a turn marked
// `silent` is (every hold that lacks a confirmation and is no refusal),
// and the manager's silence (talk-manager). The same command run again
// (`rerun`) asks a side's no again too, on the same rhythm: a yes not
// given may be given.
import { tsImport } from 'tsx/esm/api';
import { managerOwes, RULE_AGAIN } from './talk-manager.mjs';
import { askerOwes } from './talk-asker.mjs';
import { heldSides, makerOwes, NOTHING_NEW, sideHeld }
  from './talk-held.mjs';
import { reasked } from './talk-ruling.mjs';

// the engine is TypeScript: loaded so that plain node reads it too
const { marketingTalkParties } = await tsImport(
  '../../packages/engine/src/marketing/talk-calls.ts', import.meta.url);

/** The come-back rhythm, in minutes after the hold; the last repeats. */
export const COME_BACK = [10, 60, 360];

/** Minutes after it was first held that asking `n` (from 0) is due: 10,
 * 60, then every 360. The order's clock keeps the same (order-held.ts). */
export const dueAfter = (n) => (n < COME_BACK.length ? COME_BACK[n]
  : COME_BACK.at(-1) * (n - COME_BACK.length + 2));

const sinceRelease = (t) => t.turns
  .slice(t.turns.findLastIndex((x) => x.released) + 1);

const minutes = (a, b) => (Date.parse(b) - Date.parse(a)) / 60_000;

/** A turn that records somebody's silence. */
const quiet = (x) => (x.refusal && x.silent) || x.text === RULE_AGAIN
  || x.text.startsWith(NOTHING_NEW);

/** The turn that holds `t` now and may be asked again, or nothing. */
function silence(t, rerun) {
  const now = sinceRelease(t);
  // the manager's: also with no ruling yet, and on the new work
  if (managerOwes(t)) return now.findLast(quiet);
  if (askerOwes(t)) return now.findLast(quiet);
  // a hold only a release lifts: no clock and no rerun wakes it
  if (now.some((x) => x.stays)) return undefined;
  // ruled on and not acted on: the maker's try comes back the same way
  const open = now.slice(now.findLastIndex((x) => x.reasked) + 1)
    .filter((x) => x.refusal);
  if (t.state === 'confirmed') {
    return makerOwes(t) ?? (open.every((x) => x.silent)
      ? open.at(-1) : undefined);
  }
  return rerun || open.every((x) => x.silent) ? open.at(-1) : undefined;
}

/** The last turn that ends a silence: a seat confirmed or answered, or
 * the manager first ruled. A silence after it is counted from itself. A
 * question asked again is none, so it never restarts the rhythm. A side's
 * own clock reads its own words alone. */
const spokeAt = (turns, side) => {
  const ruled = turns.findIndex((x) => x.kind === 'ruling');
  return turns.findLastIndex((x, i) => i === ruled
    || ((x.kind === 'confirm' || x.kind === 'answer')
      && (!side || x.by === side)));
};

/** Whether the rhythm of the hold `held` has come round at `at`. */
function ripe(t, held, side, at, rerun) {
  const now = sinceRelease(t);
  if (now.slice(now.lastIndexOf(held) + 1)
    .some((x) => x.kind === 'answer')) return true;
  const mine = (x) => !side || x.by === side;
  const fresh = now.slice(spokeAt(now, side) + 1).filter(mine);
  const first = fresh.find((x) => quiet(x) || (rerun && x.refusal)) ?? held;
  const woken = fresh.findLast((x) => x.reasked);
  let n = 0;
  if (woken) {
    while (dueAfter(n) <= minutes(first.at, woken.at)) n += 1;
  }
  return minutes(first.at, at) >= dueAfter(n);
}

/** True where the engine's one clock says who is due: every talk whose
 * seats still owe a word. The maker's work on a ruling and the asker's
 * reading of it are the flow's own tries. */
const seats = (t) => t.state !== 'confirmed' && !askerOwes(t);

const partiesDue = (t, at) => marketingTalkParties(t)
  .filter((p) => p.due <= at).map((p) => p.who);

/** True where the clock asks `t` again at `at`. */
export function due(t, at, rerun = false) {
  if (t.unshown || sinceRelease(t).some((x) => x.stays)) return false;
  if (seats(t)) return partiesDue(t, at).length > 0;
  const held = silence(t, rerun);
  return held ? ripe(t, held, undefined, at, rerun) : false;
}

/** True where a hold of `who`'s own stands on the talk. */
const holds = (t, who) => (who === t.ruler ? managerOwes(t)
  : sideHeld(t, who).length > 0);

/** `t` woken at `at`: the holds of the seats that are due are lifted. A
 * wake lifts a hold; where none stands, the clock of calls does all. */
export function woken(t, at, rerun = false) {
  if (!seats(t)) {
    const held = silence(t, rerun);
    return held ? reasked(t, at, [held.by]) : t;
  }
  const who = partiesDue(t, at).filter((x) => holds(t, x));
  const sides = who.filter((x) => x !== t.ruler);
  const up = sides.length < who.length ? reasked(t, at, [t.ruler]) : t;
  return sides.length ? reasked(up, at, sides) : up;
}
