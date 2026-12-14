import test from 'node:test';
import assert from 'node:assert/strict';
import { ladder, contrast, safezone, fee, run } from './logo-checks.mjs';

test('ladder: 24 px is the optical small form, 300 px the primary', () => {
  assert.equal(ladder(24).form, 'optical-small');
  assert.equal(ladder(300).form, 'primary');
  assert.equal(ladder(100).form, 'compact');
});

test('ladder: edge widths and a square slot', () => {
  assert.equal(ladder(32).form, 'optical-small');
  assert.equal(ladder(33).form, 'symbol');
  assert.equal(ladder(200, { square: true }).form, 'stacked');
  assert.throws(() => ladder(0));
});

test('contrast: black on white is 21, white on white is 1', () => {
  assert.equal(contrast('#000000', '#ffffff').ratio, 21);
  assert.equal(contrast('#ffffff', '#ffffff').passes3, false);
});

test('contrast: swapped order is the same; bad colour refused', () => {
  const r = contrast('#767676', '#ffffff');
  assert.equal(r.ratio, contrast('#ffffff', '#767676').ratio);
  assert.equal(r.passes45, true);
  assert.throws(() => contrast('red', '#fff'));
});

test('safezone: 60 dp fits, 72 dp is clipped, 40 dp is small', () => {
  assert.equal(safezone(60).inside, true);
  assert.equal(safezone(72).clipped, true);
  assert.equal(safezone(40).tooSmall, true);
});

test('safezone: exactly 66 fits; zero refused', () => {
  assert.equal(safezone(66).inside, true);
  assert.throws(() => safezone(0));
});

test('fee: 40 h at 300 plus 200 expenses, VAT 5 per cent', () => {
  const r = fee({ hours: 40, rate: 300, expenses: 200 });
  assert.equal(r.net, 12200);
  assert.equal(r.vat, 610);
  assert.equal(r.gross, 12810);
  assert.equal(r.deposit, 6405);
});

test('fee: zero hours refused; run dispatches and refuses unknown', () => {
  assert.throws(() => fee({ hours: 0, rate: 100 }));
  assert.equal(run(['safezone', '60']).inside, true);
  assert.throws(() => run(['nope']));
});
