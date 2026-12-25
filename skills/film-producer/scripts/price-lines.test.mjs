import { test } from 'node:test';
import assert from 'node:assert/strict';
import { priceLines } from './price-lines.mjs';

test('prices each kind by its own rule, ours at the owner\'s price', () => {
  const r = priceLines([
    { name: 'end card', kind: 'generated', cost: 18, qty: 2, price: 200 },
    { name: 'sheet line', kind: 'sheet', cost: 40, price: 200 },
    { name: 'mall fee', kind: 'pass-through', cost: 800 },
  ]);
  assert.equal(r.byKind.generated, 200);
  assert.equal(r.byKind.sheet, 200);
  assert.equal(r.byKind['pass-through'], 800);
  assert.equal(r.total, 1200);
});

test('the price never follows the cost, a cost over half is flagged', () => {
  const at = (cost) => priceLines([{ name: 'a', kind: 'sheet', cost,
    price: 200 }]).lines[0];
  assert.equal(at(10).price, 200);
  assert.equal(at(1000).price, 200);
  assert.equal(at(10).flag, false);
  assert.equal(at(101).flag, true);
});

test('an item of ours with no price is refused: the owner sets it', () => {
  assert.throws(() => priceLines([{ name: 'x', kind: 'sheet', cost: 40 }]),
    /no price: the owner sets it/);
  assert.throws(() => priceLines([{ name: 'x', kind: 'generated',
    cost: 40, price: 0 }]), /no price: the owner sets it/);
});

test('edge: an empty list is zero, an unknown kind is refused', () => {
  assert.equal(priceLines([]).total, 0);
  assert.throws(() => priceLines([{ name: 'x', kind: 'shoot', cost: 1 }]),
    /unknown kind/);
});
