import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classify } from './replay-count.mjs';

test('an expiry that cannot be read is never replayed', () => {
  const r = classify([{ id: 'a', sent: false, expiry: '31/12/2026 9pm' }],
    '2026-12-23T00:00:00Z');
  assert.equal(r.valid, 0);
  assert.equal(r.expired, 1);
});
