// When a talk held by silence is asked again, by the talk's own turns: 10
// and 60 minutes after it was first held, then every 360. One asking a
// wake, no count ends it. Missed times are not made up. A no, a hard rule
// and used-up work are never woken by the clock: only a turn marked
// `silent` is (every hold that lacks a confirmation and is no refusal),
// and the manager's silence (talk-manager). The same command run again
// (`rerun`) asks a side's no again too, on the same rhythm: a yes not
// given may be given.
import { ASKINGS } from './talk-ask.mjs';
import { managerOwes, RULE_AGAIN } from './talk-manager.mjs';
import { askerOwes } from './talk-asker.mjs';
import { makerOwes, NOTHING_NEW } from './talk-held.mjs';
import { reasked } from './talk-ruling.mjs';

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
 * question asked again is none, so it never restarts the rhythm. */
const spokeAt = (turns, held) => {
  const ruled = turns.findIndex((x) => x.kind === 'ruling');
  // a repeated question keeps its own clock while the other side answers
  const asking = held.text.includes(' still asks: ');
  return turns.findLastIndex((x, i) => (x.kind === 'confirm' && !asking)
    || x.kind === 'answer' || i === ruled);
};

/** True where the clock asks `t` again at `at`. A new answer since the
 * silence asks at once. */
export function due(t, at, rerun = false) {
  const held = silence(t, rerun);
  if (!held || t.unshown) return false;
  const now = sinceRelease(t);
  if (now.slice(now.lastIndexOf(held) + 1)
    .some((x) => x.kind === 'answer')) return true;
  const fresh = now.slice(spokeAt(now, held) + 1);
  const first = fresh.find((x) => quiet(x) || (rerun && x.refusal)) ?? held;
  const woken = fresh.findLast((x) => x.reasked);
  let n = 0;
  if (woken) {
    while (dueAfter(n) <= minutes(first.at, woken.at)) n += 1;
  }
  return minutes(first.at, at) >= dueAfter(n);
}

/** `t` woken at `at`: the seat that holds it has exactly one asking. */
export const woken = (t, at, rerun = false) => (managerOwes(t)
  ? reasked(t, at) : { ...reasked(t, at),
    asks: { [silence(t, rerun).by]: ASKINGS - 1 } });
