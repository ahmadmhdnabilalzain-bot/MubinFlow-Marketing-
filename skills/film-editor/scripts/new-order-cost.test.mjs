import test from 'node:test';
import assert from 'node:assert/strict';
import { order, previewDate } from './new-order-cost.mjs';

const lines = [
  { name: 'g', kind: 'generation', unit: 0.45, qty: 2 },
  { name: 'p', kind: 'passthrough', unit: 8 }];
const base = { due: '2026-12-30', today: '2026-12-20', lines };

test('the owner\'s price, a generation line at 1 / 0.9 cost, pass-through ' +
  'at cost', () => {
  const r = order({ ...base, price: 100 });
  assert.equal(r.lines[0].cost, 1);
  assert.equal(r.lines[0].price, 0);
  assert.equal(r.apart, 8);
  assert.equal(r.total, 108);
  assert.equal(r.margin, 99);
});

test('the price never follows the cost (4ml)', () => {
  const dear = lines.map((l) => ({ ...l, unit: l.unit * 100 }));
  assert.equal(order({ ...base, price: 100 }).price, 100);
  assert.equal(order({ ...base, lines: dear, price: 100 }).price, 100);
});

test('no price is refused: the owner sets it', () => {
  assert.throws(() => order(base), /no price: the owner sets it/);
  assert.throws(() => order({ ...base, price: 0 }),
    /no price: the owner sets it/);
});

test('an unmeetable date gives the earliest', () => {
  const d = previewDate('2026-12-22', '2026-12-20', 3);
  assert.equal(d.met, false);
  assert.equal(d.earliest, '2026-12-23');
});
