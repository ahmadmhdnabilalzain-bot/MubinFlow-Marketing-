import { test } from 'node:test';
import assert from 'node:assert/strict';
import { priceLines } from './price-lines.mjs';

test('prices each kind by its own rule, ours at the owner\'s price', () => {
  const r = priceLines([
    { name: 'end card', kind: 'generated', cost: 18, qty: 2, price: 200 },
    { name: 'sheet line', kind: 'sheet', cost: 40, price: 200 },
    { name: 'day rate', kind: 'shoot', cost: 3000 },
    { name: 'mall fee', kind: 'pass-through', cost: 800 },
  ]);
  assert.equal(r.byKind.generated, 200);
  assert.equal(r.byKind.sheet, 200);
  assert.equal(r.byKind.shoot, 3600);
  assert.equal(r.byKind['pass-through'], 800);
  assert.equal(r.total, 4800);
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

test('edge: a shoot is +20%, an empty list is zero', () => {
  assert.equal(priceLines([{ name: 'h', kind: 'shoot', cost: 100 }]).total,
    120);
  assert.equal(priceLines([]).total, 0);
  assert.throws(() => priceLines([{ name: 'x', kind: 'fee', cost: 1 }]));
});
