import test from 'node:test';
import assert from 'node:assert/strict';
import { toTimecode, toFrames, asl, levels, sync, run }
  from './edit-checks.mjs';

test('tc: one hour of 25 fps is 90,000 frames', () => {
  assert.equal(toTimecode(90000, 25), '01:00:00:00');
  assert.equal(toTimecode(0, 24), '00:00:00:00');
});

test('tc: drop frame skips numbers at minute 1, not at minute 10', () => {
  assert.equal(toTimecode(1799, 29.97, true), '00:00:59;29');
  assert.equal(toTimecode(1800, 29.97, true), '00:01:00;02');
  assert.equal(toTimecode(17982, 29.97, true), '00:10:00;00');
  assert.equal(toTimecode(107892, 29.97, true), '01:00:00;00');
});

test('frames: round trip and a dropped number is refused', () => {
  for (const f of [0, 1799, 1800, 17982, 123456]) {
    assert.equal(toFrames(toTimecode(f, 29.97, true), 29.97), f);
  }
  assert.throws(() => toFrames('00:01:00;00', 29.97));
  assert.equal(toFrames('00:01:00:00', 29.97), 1800);
});

test('asl: three cuts in 20 s', () => {
  const r = asl(20, [4, 6, 15]);
  assert.equal(r.shots, 4);
  assert.equal(r.asl, 5);
  assert.equal(r.median, 4.5);
  assert.equal(r.shortest, 2);
});

test('asl: cuts out of order or past the end are refused', () => {
  assert.throws(() => asl(10, [5, 3]));
  assert.throws(() => asl(10, [12]));
});

test('levels: 10-bit table and a gamut error', () => {
  assert.deepEqual(levels(10).nominal, [64, 940]);
  assert.equal(levels(10, 1000).class, 'gamut error');
  assert.equal(levels(10, 960).class, 'tolerated');
  assert.equal(levels(8, 255).class, 'outside total');
});

test('levels: an unknown depth is refused', () => {
  assert.throws(() => levels(9));
  assert.equal(levels(8, 100).class, 'nominal');
});

test('sync: b recorded 120 ms early reads +120', () => {
  const rate = 8000;
  const a = new Int16Array(rate * 3);
  const b = new Int16Array(rate * 3);
  const hits = [0.4, 0.9, 1.3, 2.1];
  hits.forEach((t, k) => {
    for (let i = 0; i < 400; i++) {
      a[Math.round(t * rate) + i] = 8000 + k * 500;
      b[Math.round((t - 0.12) * rate) + i] = 8000 + k * 500;
    }
  });
  assert.equal(sync(a, b, rate).offsetMs, 120);
});

test('sync: identical files give zero; run rejects a bad command', () => {
  const x = new Int16Array(8000).fill(0);
  for (let i = 3000; i < 3400; i++) x[i] = 9000;
  assert.equal(sync(x, x).offsetMs, 0);
  assert.throws(() => run(['nope']));
  assert.equal(run(['tc', '90000', '25']).tc, '01:00:00:00');
});

test('frames: plain code counts frames and rejects a bad field', () => {
  assert.equal(toFrames('01:00:00:00', 25), 90000);
  assert.throws(() => toFrames('00:00:00:30', 25));
  assert.throws(() => toFrames('nonsense', 25));
});
