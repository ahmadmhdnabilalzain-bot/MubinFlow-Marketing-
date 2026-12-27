// A process that dies at its Nth write of a file, for walks that stop a
// road at every write in turn.
import { walkThrow } from './walk-throws.mjs';
import fs from 'node:fs';
import { mock } from 'node:test';

/** `run` with every write from number `at` on failing (0: none); answers
 * how many writes were tried. */
export async function dyingAt(at, run) {
  let n = 0;
  const mocks = ['writeFileSync', 'renameSync'].map((name) => {
    const real = fs[name];
    return mock.method(fs, name, (...args) => {
      n += 1;
      if (at && n >= at) throw new Error('DIED');
      return real(...args);
    });
  });
  try { await run().catch(walkThrow); } finally {
    mocks.forEach((m) => m.mock.restore());
  }
  return n;
}
