import test from 'node:test';
import assert from 'node:assert/strict';
import { fit, spine, tac, grain, stitch, run } from './print-checks.mjs';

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

test('spine: 96 pages at 0.11 mm per leaf', () => {
  const r = spine(96, 110);
  assert.equal(r.spineMm, 5.28);
  assert.equal(r.textOnSpine, true);
  assert.equal(r.stitchable, false);
});

test('spine: odd pages refused, thin booklet stitchable', () => {
  assert.throws(() => spine(95, 110));
  const r = spine(32, 100, 0.5);
  assert.equal(r.spineMm, 2.1);
  assert.equal(r.stitchable, true);
  assert.equal(r.textOnSpine, false);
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

test('stitch: 8 pages, outer sheet carries 8|1 and 2|7', () => {
  const r = stitch(8);
  assert.deepEqual(r.sheets[0].front, [8, 1]);
  assert.deepEqual(r.sheets[0].back, [2, 7]);
  assert.deepEqual(r.sheets[1].front, [6, 3]);
});

test('stitch: 10 pages round up to 12 with 2 blank, 0 refused', () => {
  const r = stitch(10);
  assert.equal(r.total, 12);
  assert.equal(r.blank, 2);
  assert.equal(r.sheets.length, 3);
  assert.throws(() => stitch(0));
});

test('spine: a 4 mm spine takes no text without the printer', () => {
  assert.equal(spine(80, 100).textOnSpine, false);
});
