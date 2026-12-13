import test from 'node:test';
import assert from 'node:assert/strict';
import { order, previewDate } from './change-order.mjs';

test('generation at 1 / 0.9 then x 5; pass-through at cost', () => {
  const r = order({ due: '2026-12-30', today: '2026-12-20', lines: [
    { name: 'g', kind: 'generation', unit: 0.45, qty: 2 },
    { name: 'p', kind: 'passthrough', unit: 8 }] });
  assert.equal(r.lines[0].price, 5);
  assert.equal(r.total, 13);
});

test('an unmeetable date gives the earliest', () => {
  const d = previewDate('2026-12-22', '2026-12-20', 3);
  assert.equal(d.met, false);
  assert.equal(d.earliest, '2026-12-23');
});
