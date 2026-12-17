// LEDGER 4nl: the blueprint's thirteen rows, twelve scores and six hard
// gates each have a holder of ours or a gap. Planted faults must fail.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { checkHorizonx } from './lib/horizonx-matrix.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const m = JSON.parse(fs.readFileSync(path.join(root,
  'org/horizonx-matrix.json'), 'utf8'));
const clone = () => structuredClone(m);
const has = (bad, s) => assert.ok(bad.some((b) => b.includes(s)),
  `${s} in ${bad}`);

test('4nl: the live matrix holds', () => {
  assert.deepEqual(checkHorizonx(m, root), []);
});
test('4nl: a row with no holder and no gap fails', () => {
  const c = clone();
  c.rows[2].ours = [];
  has(checkHorizonx(c, root), 'no holder and no gap');
  c.rows[2].gap = { reason: ['later'], unit: 'w-x' };
  assert.deepEqual(checkHorizonx(c, root), []);
});
test('4nl: a gate with no holder fails, a gate dropped fails', () => {
  const c = clone();
  c.gates.find((g) => g.id === 'exposed-secret').ours = [];
  has(checkHorizonx(c, root), 'gate exposed-secret: no holder');
  const d = clone();
  d.gates = d.gates.filter((g) => g.id !== 'broken-route');
  has(checkHorizonx(d, root), 'gate broken-route is missing');
});
test('4nl: a score dropped or a holder gone fails', () => {
  const c = clone();
  c.scores.pop();
  has(checkHorizonx(c, root), 'scores: 12 wanted');
  const d = clone();
  d.scores[0].ours.push('packages/no-such/file.ts');
  has(checkHorizonx(d, root), 'no-such');
});
test('4nl: a gap without a unit fails', () => {
  const c = clone();
  c.rows[1].gap.unit = '';
  has(checkHorizonx(c, root), 'a gap needs a reason and a unit');
});
