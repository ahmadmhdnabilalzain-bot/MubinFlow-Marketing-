import test from 'node:test';
import assert from 'node:assert/strict';
import { checkSeries, median } from './check-demand-series.mjs';

function series(n, fn = () => 100, start = 2023 * 12) {
  return Array.from({ length: n }, (_, i) => {
    const t = start + i;
    const m = String((t % 12) + 1).padStart(2, '0');
    return { month: `${Math.floor(t / 12)}-${m}`, value: fn(i) };
  });
}

test('a clean 36-month series passes with no findings', () => {
  assert.deepEqual(checkSeries(series(36)), []);
});

test('under 24 months is an error: no forecast', () => {
  const r = checkSeries(series(14));
  assert.ok(r.some((x) => x.rule === 'under 24 months'
    && x.severity === 'error'));
});

test('edge: a gap in the months and a lone spike are both found', () => {
  const s = series(30, (i) => (i === 10 ? 900 : 100));
  s.splice(5, 1);
  const rules = checkSeries(s).map((x) => x.rule);
  assert.ok(rules.includes('missing months'));
  assert.ok(rules.includes('single spike'));
});

test('edge: bad month text and an empty list are errors', () => {
  assert.equal(checkSeries([]) [0].rule, 'empty series');
  assert.equal(checkSeries([{ month: '2024-13', value: 1 }])[0].rule,
    'bad month');
  assert.equal(median([3, 1, 2, 10]), 2.5);
});
