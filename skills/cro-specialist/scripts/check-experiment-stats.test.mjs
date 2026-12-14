import test from 'node:test';
import assert from 'node:assert/strict';
import { srm, bayes, miller, cuped, chiSqP }
  from './check-experiment-stats.mjs';

test('srm: 600 against 400 is a hard stop', () => {
  const r = srm([600, 400]);
  assert.equal(r.chi, 40);
  assert.ok(r.p < 1e-9);
  assert.equal(r.verdict, 'stop: do not read');
});

test('srm: a 10,000 split of 5,150 and 4,850 is flagged only', () => {
  const r = srm([5150, 4850]);
  assert.ok(r.p > 0.001 && r.p < 0.01);
  assert.match(r.verdict, /flag/);
});

test('edge: unequal planned ratio and a clean split carry on', () => {
  const r = srm([900, 100], [9, 1]);
  assert.equal(r.chi, 0);
  assert.equal(r.p, 1);
  assert.ok(chiSqP(0, 1) === 1);
});

test('bayes: equal data gives about one half', () => {
  const r = bayes(100, 2000, 100, 2000);
  assert.ok(Math.abs(r.pBbeatsA - 0.5) < 0.01);
});

test('bayes: 6 percent against 7 percent is near 0.90', () => {
  const r = bayes(120, 2000, 140, 2000);
  assert.ok(r.pBbeatsA > 0.88 && r.pBbeatsA < 0.92);
  assert.ok(r.lossChooseB < r.lossChooseA);
});

test('miller: boundary is two root N; cap with no winner', () => {
  assert.equal(miller(130, 80, 400).result, 'treatment wins');
  assert.equal(miller(101, 99, 200).result, 'no winner');
  assert.equal(miller(10, 9, 200).stop, false);
});

test('cuped: shrinks variance and keeps the difference', () => {
  const rows = [];
  for (let i = 0; i < 400; i++) {
    const x = 50 + (i % 20) * 3;
    const noise = ((i * 7) % 11) - 5;
    rows.push({ arm: i % 2 ? 't' : 'c', x,
      y: x + noise + (i % 2 ? 2 : 0) });
  }
  const r = cuped(rows);
  assert.ok(r.varianceLeft < 0.2);
  assert.ok(Math.abs(r.adjDiff - 2) < 0.8);
});

test('edge: cuped with a constant covariate changes nothing', () => {
  const rows = [{ arm: 'c', x: 5, y: 1 }, { arm: 'c', x: 5, y: 3 },
    { arm: 't', x: 5, y: 4 }, { arm: 't', x: 5, y: 6 }];
  const r = cuped(rows);
  assert.equal(r.theta, 0);
  assert.equal(r.adjDiff, r.rawDiff);
  assert.equal(r.varianceLeft, 1);
});
