import { test } from 'node:test';
import assert from 'node:assert/strict';
import { srmP, checkBuild } from './check-test-build.mjs';
import { bayes } from './check-experiment-stats.mjs';

test('a large split failure is flagged at high traffic', () => {
  assert.ok(srmP([60000, 50000], [0.5, 0.5]) < 1e-6);
  const out = checkBuild({ consentRule: 'x', observed: [60000, 50000],
    plannedSplit: [0.5, 0.5] });
  assert.ok(out.some((f) => f.check === 'srm'));
  assert.ok(Math.abs(srmP([500, 500], [0.5, 0.5]) - 1) < 1e-9);
});

test('keeping the better arm costs less than switching', () => {
  const r = bayes(120, 1000, 90, 1000);
  assert.ok(r.lossChooseA < 0.001, `${r.lossChooseA}`);
  assert.ok(Math.abs(r.lossChooseB - 0.03) < 0.002);
  const s = bayes(90, 1000, 120, 1000);
  assert.ok(Math.abs(s.lossChooseA - 0.03) < 0.002);
  assert.ok(s.lossChooseB < 0.001);
});
