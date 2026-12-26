import test from 'node:test';
import assert from 'node:assert/strict';
import { exposureSeconds, blurPx, cocPx, transmission, spill, rowShift,
  solveVerdict, check } from './comp-check.mjs';

test('180 degrees at 25 fps exposes 1/50 s; 40 px move blurs 20 px', () => {
  assert.equal(exposureSeconds(180, 25), 0.02);
  assert.equal(blurPx(40, 180), 20);
  assert.equal(blurPx(-40, 90), 10);
});

test('edge: 0 or over 360 degrees is refused', () => {
  assert.throws(() => exposureSeconds(0, 25), RangeError);
  assert.throws(() => exposureSeconds(361, 25), RangeError);
  assert.throws(() => blurPx(10, 0), RangeError);
});

test('blur disc: 50 mm f/2.8, focus 3 m, background 20 m is 42 px', () => {
  const px = cocPx(50, 2.8, 3000, 20000, 24.89, 4096);
  assert.ok(Math.abs(px - 42.3) < 0.1, String(px));
});

test('edge: a subject at the focus has no blur', () => {
  assert.equal(cocPx(50, 2.8, 3000, 3000, 24.89, 4096), 0);
});

test('haze: visibility 8 km keeps 9% at 5 km, all at 0 m', () => {
  assert.ok(Math.abs(transmission(8000, 5000) - 0.09) < 0.01);
  assert.equal(transmission(8000, 0), 1);
  assert.equal(transmission(8000, -5), 1);
});

test('spill is the green above the larger of red and blue', () => {
  assert.ok(Math.abs(spill([0.5, 0.7, 0.3]) - 0.2) < 1e-9);
  assert.equal(spill([0.5, 0.4, 0.3]), 0);
  assert.ok(Math.abs(spill([0.2, 0.3, 0.6], 'blue') - 0.3) < 1e-9);
});

test('rolling shutter: 40 px, half readout, full height is 20 px', () => {
  assert.equal(rowShift(40, 0.5, 1080, 1080), 20);
  assert.equal(rowShift(40, 0.5, 0, 1080), 0);
});

test('edge: a solve at exactly 0.5 px passes at HD, 0.51 fails', () => {
  assert.equal(solveVerdict(0.5, 1920).ok, true);
  assert.equal(solveVerdict(0.51, 1920).ok, false);
  assert.equal(solveVerdict(0.9, 3840).ok, true);
  assert.equal(solveVerdict(1.12, 3840).ok, false);
});

test('check judges a shutter and a spill, and rejects an unknown kind', () => {
  assert.equal(check('shutter', { angle: 180, fps: 24 }).ok, true);
  assert.equal(check('shutter', { angle: 45, fps: 24 }).ok, false);
  assert.equal(check('spill', { rgb: [0.5, 0.53, 0.3] }).ok, false);
  assert.throws(() => check('x', {}));
});
