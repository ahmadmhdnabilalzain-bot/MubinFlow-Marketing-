import test from 'node:test';
import assert from 'node:assert/strict';
import { scale, contrast, cpl, ppi, pages, dv, run } from './doc-checks.mjs';

test('scale: 10 pt at 1.25 gives 12.5 and 15.6', () => {
  const s = scale(10, 1.25, 2, 1);
  assert.deepEqual(s.map((x) => x.pt), [8, 10, 12.5, 15.6]);
});

test('scale: a ratio of 1 or below is refused', () => {
  assert.throws(() => scale(10, 1));
  assert.throws(() => scale(0, 1.2));
});

test('contrast: black on white is 21, grey 777 fails body text', () => {
  assert.equal(contrast('#000000', '#ffffff').ratio, 21);
  const g = contrast('#777777', '#ffffff');
  assert.equal(g.body, false);
  assert.equal(g.large, true);
});

test('contrast: order does not matter, bad hex refused', () => {
  assert.equal(contrast('#fff', '#000').ratio, 21);
  assert.throws(() => contrast('#12', '#000'));
});

test('cpl: 80 mm column at 10 pt is about 45 characters', () => {
  const r = cpl(80, 10);
  assert.equal(r.chars, 45);
  assert.equal(r.inRange, true);
});

test('cpl: a full A4 text width at 10 pt is too long', () => {
  assert.equal(cpl(170, 10).inRange, false);
  assert.throws(() => cpl(0, 10));
});

test('ppi: 2400 x 1600 px at 200 x 133.3 mm is about 305', () => {
  const r = ppi(2400, 1600, 200, 133.3);
  assert.equal(r.print300, true);
});

test('ppi: a web image stretched to A4 fails', () => {
  const r = ppi(800, 600, 297, 210);
  assert.equal(r.usable150, false);
  assert.throws(() => ppi(10, 10, 0, 5));
});

test('pages: 50 items at 6 per page, cover and back, rounds to 12', () => {
  const r = pages(50, 6, 2, 2);
  assert.deepEqual(r, { body: 9, raw: 13, total: 16, blanks: 3 });
});

test('pages: no items still gives a 4-page minimum', () => {
  assert.equal(pages(0, 6).total, 4);
  assert.throws(() => pages(5, 0));
});

test('dv: 600 kcal is 30 per cent of 2000', () => {
  assert.equal(dv(600).percent, 30);
});

test('dv: zero reference refused, run() routes commands', () => {
  assert.throws(() => dv(100, 0));
  assert.equal(run(['dv', '500']).percent, 25);
  assert.throws(() => run(['nope']));
});

test('cpl: over 75 characters a print line is too long', () => {
  const r = cpl(120, 8);
  assert.equal(r.chars, 85);
  assert.equal(r.inRange, false);
});
