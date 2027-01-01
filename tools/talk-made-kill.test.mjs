// A run that dies after the ruled work is made and before the one who asked
// has read it: the next run, with only what was saved, reads that work and
// makes nothing again, also where the make was the last try.
import assert from 'node:assert/strict';
import test from 'node:test';
import { confirmed, walk } from './talk-silences-testkit.mjs';

/** A talk run by run, each from the talk as it was last saved. */
function onDisk(t, plan) {
  let disk = confirmed();
  const got = walk(t, plan, 'Keep it warm.', true, undefined, disk,
    (talk) => { disk = structuredClone(talk); });
  return { ...got, reload: () => got.load(structuredClone(disk)) };
}

test('killed before the read: the next run reads, never makes again',
  async (t) => {
    const w = onDisk(t, (n) => (n === 1 ? 'killed' : 'yes'));
    await assert.rejects(w.run(0), /killed/);
    w.reload();
    await w.run(400);
    assert.equal(w.seen.made, 1, 'made once');
    assert.equal(w.seen.checks, 2);
    assert.ok(w.talk().acted, JSON.stringify(w.talk().turns));
  });

test('killed on the last try: that work is still read', async (t) => {
  // two tries in all: a no on the first, the run dies on the second
  const w = onDisk(t, (n) => (n === 1 ? 'no' : n === 2 ? 'killed' : 'yes'));
  await assert.rejects(async () => {
    await w.run(0);
    await w.run(400);
  }, /killed/);
  const made = w.seen.made;
  assert.equal(made, 2);
  w.reload();
  await w.run(1200);
  assert.equal(w.seen.made, made, 'nothing is made again');
  assert.ok(w.talk().acted, JSON.stringify(w.talk().turns));
});
