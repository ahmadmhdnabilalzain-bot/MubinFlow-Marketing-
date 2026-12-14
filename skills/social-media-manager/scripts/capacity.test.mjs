import test from 'node:test';
import assert from 'node:assert/strict';
import { capacity } from './capacity.mjs';

test('hours and load for a normal week', () => {
  const r = capacity({ counts: { reel: 2, static: 3 }, messages: 40,
    people: 1 });
  assert.equal(r.total, 20.5);
  assert.equal(r.load, 68);
  assert.deepEqual(r.flags, []);
});

test('edge: overload, no inbox counted, bad input refused', () => {
  const r = capacity({ counts: { reel: 6 }, people: 1 });
  assert.ok(r.flags.includes('over-85-per-cent'));
  assert.ok(r.flags.includes('no-inbox-counted'));
  assert.throws(() => capacity({ counts: { reel: 1 }, people: 0 }));
  assert.throws(() => capacity({ counts: { podcast: 1 } }));
});
