import test from 'node:test';
import assert from 'node:assert/strict';
import { priceLine } from './price-line.mjs';

test('line is the unit cost / 0.9 per kept shot, no multiple (4ml)', () => {
  assert.deepEqual(priceLine(9, 2), { line: 10, shots: 2, total: 20 });
});
test('a rate above the rule leaves no gap', () => {
  assert.equal(priceLine(9, 1, 0.95).gapPerShot, 0);
});
