// When a talk held by silence is asked again, by the talk's own turns: 10
// and 60 minutes after it was first held, then every 360. One asking a
// wake, no count ends it. Missed times are not made up. A no, a hard rule
// and used-up work are never woken by the clock: only a turn marked
// `silent` is. The same command run again (`rerun`) asks a no again too,
// on the same rhythm: a yes not given may be given.
import { ASKINGS } from './talk-ask.mjs';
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

/** The turn that holds `t` now and may be asked again, or nothing. */
function silence(t, rerun) {
  if (t.state === 'confirmed') return undefined;
  const now = sinceRelease(t);
  const open = now.slice(now.findLastIndex((x) => x.reasked) + 1)
    .filter((x) => x.refusal);
  return rerun || open.every((x) => x.silent) ? open.at(-1) : undefined;
}

/** True where the clock asks `t` again at `at`. A new answer since the
 * silence asks at once. */
export function due(t, at, rerun = false) {
  const held = silence(t, rerun);
  if (!held || t.unshown) return false;
  const now = sinceRelease(t);
  if (now.slice(now.lastIndexOf(held) + 1)
    .some((x) => x.kind === 'answer')) return true;
  const first = now.find((x) => x.refusal && (rerun || x.silent));
  const woken = now.findLast((x) => x.reasked);
  let n = 0;
  if (woken) {
    while (dueAfter(n) <= minutes(first.at, woken.at)) n += 1;
  }
  return minutes(first.at, at) >= dueAfter(n);
}

/** `t` woken at `at`: the seat that holds it has exactly one asking. */
export const woken = (t, at, rerun = false) => ({ ...reasked(t, at),
  asks: { [silence(t, rerun).by]: ASKINGS - 1 } });
