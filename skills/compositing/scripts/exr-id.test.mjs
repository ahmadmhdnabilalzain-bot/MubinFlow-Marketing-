import test from 'node:test';
import assert from 'node:assert/strict';
import { cryptoBits, cryptoHex, cryptoFloat, halfStep, bandRun, murmur3 }
  from './exr-id.mjs';

test('specification examples: torus and a Cyrillic name hash right', () => {
  assert.equal(cryptoBits('torus'), 4053562365);
  assert.equal(cryptoBits('равнина'), 2518896926);
  assert.equal(cryptoHex('torus'), (4053562365).toString(16));
  assert.ok(Math.abs(cryptoFloat('torus') - -1.54943624832e30) < 1e22);
});

test('edge: the empty name hashes to 0 and is kept out of NaN range', () => {
  assert.equal(murmur3(new Uint8Array(0)), 0);
  assert.equal(cryptoBits(''), (0 ^ (1 << 23)) >>> 0);
  assert.ok(Number.isFinite(cryptoFloat('')));
  assert.throws(() => cryptoBits(5), TypeError);
});

test('half step: 0.18 steps 0.000122, 4096 steps 4, 100 steps 0.0625', () => {
  assert.ok(Math.abs(halfStep(0.18) - 0.0001220703125) < 1e-12);
  assert.equal(halfStep(4096), 4);
  assert.equal(halfStep(100), 0.0625);
});

test('edge: half step refuses 0 and values above 65504', () => {
  assert.throws(() => halfStep(0), RangeError);
  assert.throws(() => halfStep(70000), RangeError);
  assert.equal(halfStep(1e-6), 2 ** -24);
});

test('bands: 0.20 to 0.30 over 1920 px at 8 bits is 26 bands of 74 px', () => {
  const r = bandRun(0.2, 0.3, 1920, 8);
  assert.equal(r.levels, 26);
  assert.ok(Math.abs(r.runPx - 73.85) < 0.01);
});

test('edge: a flat ramp is one band; 16 bits makes finer bands', () => {
  assert.deepEqual(bandRun(0.5, 0.5, 1920, 8), { levels: 1, runPx: 1920 });
  assert.ok(bandRun(0, 1, 1920, 16).runPx < 0.03);
  assert.throws(() => bandRun(0, 1, 0), RangeError);
});
