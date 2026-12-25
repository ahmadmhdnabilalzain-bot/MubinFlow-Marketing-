// The planted stand-in's own rule: under `same` a seat repeats its own
// work from before the ruling, never the ruling and never another's.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MARK, plant, seen } from './talk-probes/plant.mjs';

test('the maker repeats its own last work, not the ruling', () => {
  process.env.TALK_PLANT = 'same';
  let n = 0;
  const seat = plant((role) => (role === 'manager'
    ? '{"stands":true,"words":"Fine."}' : `${role} work ${(n += 1)}`));
  assert.equal(seat('maker', 'write'), 'maker work 1');
  assert.equal(seat('reader', 'read'), 'reader work 2');
  assert.ok(seat('manager', 'rule').includes(MARK));
  assert.equal(seat('maker', `act on ${MARK}`), 'maker work 1');
  assert.equal(seen.reached, 1);
  delete process.env.TALK_PLANT;
});
