import test from 'node:test';
import assert from 'node:assert/strict';
import { shotday, loudness, flash, legible, romi, run }
  from './craft-checks.mjs';

test('shotday: 22 shots in 10 set-ups fits one day', () => {
  const r = shotday(22, 10);
  assert.equal(r.days, 1);
  assert.equal(r.shotsPerSetup, 2.2);
  assert.equal(r.overloaded, false);
});

test('shotday: edge, 11 set-ups need two days; more set-ups than shots', () => {
  assert.equal(shotday(30, 11).days, 2);
  assert.equal(shotday(30, 11).lastDaySetups, 1);
  assert.equal(shotday(30, 6).overloaded, true);
  assert.throws(() => shotday(3, 5));
});

test('loudness: -26 LUFS needs +3 dB; peak -6 dB becomes -3', () => {
  const r = loudness(-26, -6);
  assert.equal(r.gainDb, 3);
  assert.equal(r.newPeakDb, -3);
  assert.equal(r.peakOk, true);
  const hot = loudness(-26, -2);
  assert.equal(hot.newPeakDb, 1);
  assert.equal(hot.needsLimiter, true);
});

test('loudness: edge, R 128 QC 0.2 LU, live 1.0 LU; streaming', () => {
  assert.equal(loudness(-23.2, -3).withinTolerance, true);
  assert.equal(loudness(-23.4, -3).withinTolerance, false);
  assert.equal(loudness(-23.8, -3, { tol: 1 }).withinTolerance, true);
  const s = loudness(-20, -5, { target: -14 });
  assert.equal(s.gainDb, 6);
  assert.equal(loudness(-24, -3, { target: -14 }).peakOk, false);
});

test('flash: 3 in a second passes, 4 fails', () => {
  assert.equal(flash(3, 1).ok, true);
  assert.equal(flash(4, 1).ok, false);
});

test('flash: edge, 6 flashes over 2 seconds is still 3 a second', () => {
  assert.equal(flash(6, 2).perSecond, 3);
  assert.throws(() => flash(1, 0));
});

test('legible: 30 m glance 300 mm, read 120 mm', () => {
  assert.equal(legible(30).capHeightMm, 300);
  assert.equal(legible(30, 'read').capHeightMm, 120);
});

test('legible: edge, a bad mode and a zero distance are refused', () => {
  assert.throws(() => legible(10, 'far'));
  assert.throws(() => legible(0));
});

test('romi: the worked example gives 760 boxes and 1.1', () => {
  const r = romi(1500, 700, 38000, { adjust: 40, margin: 55 });
  assert.equal(r.incremental, 760);
  assert.equal(r.incrementalValue, 41800);
  assert.equal(r.romi, 1.1);
});

test('romi: edge, a loss is negative and zero spend is refused', () => {
  assert.ok(romi(500, 700, 1000).romi < 0);
  assert.throws(() => romi(5, 1, 0));
});

test('run: parses flags and rejects an unknown command', () => {
  assert.equal(run(['romi', '1500', '700', '38000', '--adjust', '40',
    '--margin', '55']).romi, 1.1);
  assert.equal(run(['loudness', '-26', '-6']).gainDb, 3);
  assert.throws(() => run(['nope']));
});
