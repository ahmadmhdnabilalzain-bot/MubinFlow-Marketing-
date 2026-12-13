import test from 'node:test';
import assert from 'node:assert/strict';
import { compare, band, dupRatio, run } from './pull-checks.mjs';

const csv = (v) => `date,value\n${v.map((x, i) => `2026-12-0${i + 1},${x}`)
  .join('\n')}`;

test('compare: one old date moved, so history restated', () => {
  const r = compare(csv([10, 20, 30, 40]), csv([10, 23, 30, 40]),
    { tolerance: 0.5, recent: 1 });
  assert.equal(r.verdict, 'restated');
  assert.equal(r.largest.change, 3);
});

test('compare: moved only inside the recent window, no restatement', () => {
  const r = compare(csv([10, 20, 30, 40]), csv([10, 20, 31, 47]),
    { tolerance: 0.5, recent: 2 });
  assert.equal(r.restated, false);
  assert.equal(r.verdict, 'late attribution');
});

test('compare: a zero before-value counts as moved, not a crash', () => {
  const r = compare(csv([0, 5]), csv([2, 5]), { tolerance: 1, recent: 1 });
  assert.equal(r.restated, true);
});

test('band: two limits, three bands, the limit itself is the lower', () => {
  assert.equal(band({ gap: 0, green: 0, amber: 4 }).band, 'green');
  assert.equal(band({ gap: 4, green: 0, amber: 4 }).band, 'amber');
  assert.equal(band({ gap: -4.5, green: 0, amber: 4 }).band, 'red');
});

test('dup-ratio: below the limits and one order against zero', () => {
  assert.equal(dupRatio({ platform: 80, orders: 100, amber: 1.3, red: 1.5 })
    .excess, 0);
  const z = dupRatio({ platform: 1, orders: 0, amber: 1.3, red: 1.5 });
  assert.equal(z.level, 'red');
});

test('run: a missing limit is an error naming it', () => {
  assert.throws(() => run(['band', '--gap', '3', '--green', '2']), /amber/);
  assert.throws(() => run(['nope']), /usage/);
});
