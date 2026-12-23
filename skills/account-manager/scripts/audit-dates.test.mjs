import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dubaiDay } from './invoice-aging.mjs';

test('today is the day in Dubai', () => {
  assert.equal(dubaiDay(Date.parse('2026-03-31T21:30:00Z')), '2026-04-01');
  assert.equal(dubaiDay(Date.parse('2026-03-31T19:30:00Z')), '2026-03-31');
});
