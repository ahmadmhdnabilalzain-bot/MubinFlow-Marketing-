// Booking slots carry the Gulf calendar date, at every hour of the day.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSlots } from
  '../templates/cap-aiux-starter/src/mock/script.js';

const dates = (iso) => buildSlots(new Date(iso)).map((s) => s.date);

test('slot dates are Gulf dates after midnight in Dubai', () => {
  // Thursday 21:00 UTC is Friday 01:00 in Dubai.
  assert.deepEqual(dates('2026-12-24T21:00:00Z'),
    ['2026-12-28', '2026-12-29', '2026-12-30']);
});

test('slot dates are unchanged during the Gulf working day', () => {
  // Wednesday 12:00 in Dubai.
  assert.deepEqual(dates('2026-12-23T08:00:00Z'),
    ['2026-12-24', '2026-12-25', '2026-12-28']);
});
