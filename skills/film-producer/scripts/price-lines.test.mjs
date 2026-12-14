import { test } from 'node:test';
import assert from 'node:assert/strict';
import { priceLines } from './price-lines.mjs';

test('prices each kind by its own rule', () => {
  const r = priceLines([
    { name: 'end card', kind: 'generated', cost: 18, qty: 2 },
    { name: 'sheet line', kind: 'sheet', cost: 40 },
    { name: 'day rate', kind: 'shoot', cost: 3000 },
    { name: 'mall fee', kind: 'pass-through', cost: 800 },
  ]);
  assert.equal(r.byKind.generated, 200);
  assert.equal(r.byKind.sheet, 200);
  assert.equal(r.byKind.shoot, 3600);
  assert.equal(r.byKind['pass-through'], 800);
  assert.equal(r.total, 4800);
});

test('edge: a shoot is never x 5, an empty list is zero', () => {
  assert.equal(priceLines([{ name: 'h', kind: 'shoot', cost: 100 }]).total,
    120);
  assert.equal(priceLines([]).total, 0);
  assert.throws(() => priceLines([{ name: 'x', kind: 'fee', cost: 1 }]));
});
