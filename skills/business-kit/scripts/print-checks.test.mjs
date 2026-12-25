import test from 'node:test';
import assert from 'node:assert/strict';
import { fit, tac, grain, run } from './print-checks.mjs';

test('fit: 90 x 50 cards on SRA3, 3 mm bleed, 5 mm margin', () => {
  const r = fit([320, 450], [90, 50], { bleed: 3, margin: 5 });
  assert.equal(r.count, 3 * 7);
  assert.equal(r.rotated, false);
  assert.ok(r.utilisation > 0.5 && r.utilisation < 1);
});

test('fit: sheets for a run, and an item too big for the sheet', () => {
  const r = fit([320, 450], [90, 50], { bleed: 3, margin: 5, qty: 1000,
    spoil: 30 });
  assert.equal(r.sheets, Math.ceil(1000 / 21) + 30);
  assert.equal(fit([100, 100], [120, 20]).count, 0);
  assert.throws(() => fit([100, 100], [120, 150], { qty: 5 }));
});

test('tac: 80 70 70 90 over 300, exactly on the limit is fine', () => {
  const r = tac(80, 70, 70, 90);
  assert.equal(r.total, 310);
  assert.equal(r.excess, 10);
  assert.equal(tac(75, 75, 75, 75).over, false);
});

test('tac: a rich black patch of 400 is over every offset limit', () => {
  assert.equal(tac(100, 100, 100, 100, 330).excess, 70);
});

test('grain: fold along the grain is clean, rotated item flips it', () => {
  assert.equal(grain('long', 'long').parallel, true);
  assert.equal(grain('long', 'long', true).parallel, false);
});

test('grain: bad input is refused; run dispatches', () => {
  assert.throws(() => grain('wide', 'long'));
  assert.equal(run(['tac', '50', '50', '50', '50']).total, 200);
  assert.throws(() => run(['nope']));
});
