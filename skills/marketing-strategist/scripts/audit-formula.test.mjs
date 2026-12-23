import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sensitivity } from './sensitivity.mjs';

const inputs = { a: { base: 10, low: 8, high: 14 } };

test('a formula holds arithmetic on its own inputs only', () => {
  for (const formula of ['a; process.exit(1)', 'process.env.HOME',
    'a.constructor.constructor("return 1")()', 'globalThis']) {
    assert.throws(() => sensitivity({ formula, inputs }), /formula/);
  }
});

test('numbers, brackets and Math helpers still work', () => {
  const r = sensitivity({ formula: 'Math.max(a * 1e3, 5) / (2 + 0.5)',
    inputs });
  assert.equal(r.cases.base, 4000);
});
