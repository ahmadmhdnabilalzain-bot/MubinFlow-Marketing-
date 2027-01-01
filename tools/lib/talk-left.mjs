// What a run that ends with an open talk leaves behind, decided here once
// for every road: where a seat it waits for is not yet due, only time
// moves it, so its one row is kept and the clock comes back to it.
import { stillWaits } from './talk-ask.mjs';
import { unsettled } from './talk-state.mjs';

const calls = () =>
  import('../../packages/engine/src/marketing/talk-calls.ts');

/** True where the unsettled talk `t` has a seat only the clock moves. */
export async function leftToClock(t, at) {
  if (!unsettled(t)) return false;
  // a ruled act not yet carried out waits on the asker's next check
  if (t.state === 'confirmed'
    && await stillWaits(t, t.asker, true)) return true;
  const { marketingTalkParties, marketingTalkNotYet } = await calls();
  return marketingTalkParties(t)
    .some(({ who }) => marketingTalkNotYet(t, who, at));
}
