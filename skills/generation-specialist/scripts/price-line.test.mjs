import test from 'node:test';
import assert from 'node:assert/strict';
import { priceLine } from './price-line.mjs';

test('line is unit / 0.9 x 5 per kept shot', () => {
  assert.deepEqual(priceLine(9, 2), { line: 50, shots: 2, total: 100 });
});
test('a rate above the rule leaves no gap', () => {
  assert.equal(priceLine(9, 1, 0.95).gapPerShot, 0);
});
