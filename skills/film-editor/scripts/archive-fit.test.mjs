import test from 'node:test';
import assert from 'node:assert/strict';
import { fit, toUnit } from './archive-fit.mjs';

const data = { unit: 'GB', accepted: { whole: 10, trimmed: 4 },
  rest: { whole: 30, trimmed: 6 } };

test('GiB converts to GB and back', () => {
  assert.ok(Math.abs(toUnit(1, 'GiB', 'GB') - 1.0737) < 0.001);
});

test('whole fits when the budget is large, mixed when mid', () => {
  assert.equal(fit({ ...data, budget: { value: 50, unit: 'GB' } })
    .pick.plan, 'whole');
  assert.equal(fit({ ...data, budget: { value: 20, unit: 'GB' } })
    .pick.plan, 'mixed');
});
