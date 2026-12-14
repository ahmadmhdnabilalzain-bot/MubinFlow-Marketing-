import test from 'node:test';
import assert from 'node:assert/strict';
import { adjust } from './multiple-tests.mjs';

test('five variants: Holm is stricter than Benjamini-Hochberg', () => {
  const r = adjust([0.012, 0.016, 0.02, 0.03, 0.2]);
  assert.equal(r.holmWins, 0);
  assert.equal(r.bhWins, 4);
  assert.ok(Math.abs(r.holm[0] - 0.06) < 1e-9);
});

test('a single test is unchanged by either correction', () => {
  const r = adjust([0.03]);
  assert.equal(r.holm[0], 0.03);
  assert.equal(r.bh[0], 0.03);
});

test('edge: empty list and out-of-range values report an error', () => {
  assert.match(adjust([]).error, /no p-values/);
  assert.match(adjust([0.2, 1.4]).error, /0 to 1/);
});
