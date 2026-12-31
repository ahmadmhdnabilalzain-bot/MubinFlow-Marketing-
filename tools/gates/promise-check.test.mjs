import test from 'node:test';
import assert from 'node:assert/strict';
import { scanPromises } from './promise-check.mjs';

test('English absolute promises are listed with their line', () => {
  const r = scanPromises('Join today\nAll included, no surprises\nOpen 6am');
  assert.equal(r.length, 1);
  assert.equal(r[0].line, 2);
});

test('Arabic absolute promises are listed with their line', () => {
  const r = scanPromises('انضم الآن\nكل شيء مشمول\nبدون رسوم خفية');
  assert.deepEqual(r.map((x) => x.line), [2, 3]);
});

test('plain text and "alwaysON" style words do not trip it', () => {
  assert.deepEqual(scanPromises('Towels cost AED 10\nمنشفة بعشرة دراهم'), []);
  assert.deepEqual(scanPromises('Open all week. Extras are priced below.'),
    []);
});
