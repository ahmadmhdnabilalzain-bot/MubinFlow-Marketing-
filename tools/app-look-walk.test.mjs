// A step that leaves the order where it stood is run three times, no more.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { walk } from './lib/app-look/walk.mjs';

test('a step that does not move the order stops after three runs',
  async () => {
    let runs = 0;
    await assert.rejects(walk({ at: () => 'app-system',
      steps: { 'app-system': true }, run: async () => {
        // counted, so a loop fails here and never hangs
        if ((runs += 1) > 10) throw new Error('the loop does not end');
      } }), /did not move: app-system/);
    assert.equal(runs, 3);
  });

test('steps that move are each run once', async () => {
  const order = ['a', 'b', 'done'];
  const ran = [];
  await walk({ at: () => order[ran.length], steps: { a: true, b: true },
    run: async (step) => ran.push(step) });
  assert.deepEqual(ran, ['a', 'b']);
});
