// The helper that puts a probe's stand-in under the paid door: the first
// run buys, the next two buy nothing, and a talk's question is asked anew.
import test from 'node:test';
import assert from 'node:assert/strict';
import { asTalk } from './lib/paid-held.mjs';
import { asRun, underDoor } from './talk-probes/under-door.mjs';

test('run 1 buys, runs 2 and 3 buy nothing; a talk asks anew', async () => {
  let bought = 0;
  const ask = underDoor(async (q) => {
    bought += 1;
    return { text: `said ${q.task}`, costUsd: 0 };
  }, 'seat');
  const run = (talk) => asRun(() => (talk
    ? asTalk(() => ask({ task: 'Do you have it?' }))
    : ask({ task: 'Write it.' })));
  const counts = [];
  const got = [];
  for (const talk of [false, false, false, true, true]) {
    const was = bought;
    got.push((await run(talk)).text);
    counts.push(bought - was);
  }
  assert.deepEqual(counts, [1, 0, 0, 1, 1]);
  assert.equal(new Set(got.slice(0, 3)).size, 1);
});

test('each world of a probe has its own talks', async () => {
  let bought = 0;
  const seat = async () => {
    bought += 1;
    return { text: '{"confirmed":true,"words":"yes"}' };
  };
  const world = () => ({});
  const worlds = [world(), world()];
  const talk = { id: 'x/1', turns: [] };
  for (const w of [...worlds, ...worlds]) {
    await asRun(() => asTalk(() => underDoor(seat, 's', { world: w })(
      { task: 'Do you have it?' }), talk));
  }
  assert.equal(bought, 2);
});
