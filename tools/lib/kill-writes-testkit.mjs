// For tests: a run killed at its `at`-th file write. Every write after it
// fails too, as in a dead process; the next tick is a fresh run. Writes are
// counted at the rename that makes a file stand (atomic-write.mjs).
import fs from 'node:fs';
import { mock } from 'node:test';

const real = fs.renameSync;

export function killer(at) {
  const state = { n: 0, dead: false };
  const gate = mock.method(fs, 'renameSync', (from, to) => {
    if (String(to).endsWith('.json')) {
      state.n += 1;
      if (state.n === at) state.dead = true;
    }
    if (state.dead) throw new Error('killed');
    return real(from, to);
  });
  return { state, revive: () => { state.dead = false; },
    off: () => gate.mock.restore() };
}

/** `ticks` runs of `tick()`, the clock an hour on before each. A killed run
 * throws or answers; the next starts afresh. */
export async function walked(at, ticks, tick) {
  const kill = killer(at);
  mock.timers.enable({ apis: ['Date'], now: Date.now() });
  try {
    for (let n = 0; n < ticks; n += 1) {
      mock.timers.setTime(Date.now() + 61 * 60_000);
      await tick().catch((e) => {
        if (!kill.state.dead) throw e;
      });
      kill.revive();
    }
    return kill.state.n;
  } finally {
    mock.timers.reset();
    kill.off();
  }
}
