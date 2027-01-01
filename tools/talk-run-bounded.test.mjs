// One run of a talk ends: however its check, its checker or its manager
// answers, a run makes only a few calls and readings, never one a round
// for ever.
import assert from 'node:assert/strict';
import test from 'node:test';
import { ruled } from './lib/had-testkit.mjs';
import { confirmed, walk } from './talk-silences-testkit.mjs';

const MOST = 8;

/** Each case: what the checker does at its n-th asking, the manager's
 * words, and whether the road's own gate says no after `k` askings. */
const CASES = [
  ['the gate says no after one silence', () => 'mute', 'Warmer.', 1],
  ['the gate says no after the manager has read', () => 'mute', 'Warmer.', 4],
  ['a checker silent for good', () => 'mute', 'Warmer.'],
  ['a checker who says the same no for ever', () => 'no', 'Warmer.'],
  ['a manager who says the question back', () => 'no', 'Too cold.'],
  ['a silent checker, then the question back', () => 'mute', 'Too cold.'],
];

for (const [name, plan, word, gate] of CASES) {
  test(`a run ends within ${MOST} calls: ${name}`, async (t) => {
    let now = 0, worst = 0;
    const count = () => {
      now += 1;
      // thrown, so a loop fails here and does not hang the suite
      assert.ok(now <= 3 * MOST, 'the run does not end');
    };
    let w;
    const check = (n) => { count(); return plan(n); };
    w = walk(t, check, word, true,
      () => { count(); return ruled(word, false); }, confirmed(), undefined,
      () => {
        if (!gate || w.seen.checks < gate) return false;
        count();
        return true;
      });
    for (let min = 0; min < 8000; min += 400) {
      now = 0;
      await w.run(min).catch((e) => {
        if (/does not end|moved nothing|changed nothing/.test(e.message)) {
          throw e;
        }
      });
      worst = Math.max(worst, now);
    }
    assert.ok(worst <= MOST, `${worst} calls in one run`);
  });
}
