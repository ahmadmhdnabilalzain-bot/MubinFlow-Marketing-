// Machines that ended themselves (idle, their limit) are charged from
// RunPod's bill the next time the tool runs here, whatever their lane.
import fs from 'node:fs';
import { dropState, home, loadState } from './client.mjs';
import { chargeEnd } from './money.mjs';
import { pods } from './rent.mjs';

/** A machine just rented may not be listed yet: leave it alone. */
const YOUNG_MS = 15 * 60_000;

const saved = (clock) => (fs.existsSync(home())
  ? fs.readdirSync(home()) : [])
  .filter((f) => f.endsWith('.json'))
  .map((f) => ({ slot: f.slice(0, -5) }))
  .map((s) => ({ ...s, state: loadState(s.slot) }))
  .filter(({ state }) => state.id && clock() - state.at >= YOUNG_MS);

const holds = (slot, id) => {
  try { return loadState(slot).id === id; } catch { return false; }
};

export async function settleGone(d = { pods, charge: chargeEnd,
  clock: Date.now }) {
  const old = saved(d.clock);
  if (!old.length) return;
  const listed = new Set((await d.pods()).pods.map((p) => p.id));
  for (const { slot, state } of old) {
    if (listed.has(state.id)) continue;
    await d.charge(state);
    // another lane may have rented anew in the meantime: keep that one
    if (holds(slot, state.id)) dropState(slot);
  }
}
