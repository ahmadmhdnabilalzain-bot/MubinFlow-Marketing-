import test from 'node:test';
import assert from 'node:assert/strict';
import { checkBuild, sizePerArm, srmP } from './check-test-build.mjs';

const sound = () => ({ route: 'client', cells: 2, requiredPerCell: 18000,
  visitsAvailable: 40000, consentRule: 'non-consenters see control',
  exposureAt: 'render', observed: [5020, 4980], plannedSplit: [0.5, 0.5],
  antiFlicker: { hidesBody: true, timeoutMs: 800 } });
const names = (b) => checkBuild(b).map((x) => x.check);

test('a sound build raises no flag', () => {
  assert.deepEqual(checkBuild(sound()), []);
});

test('twelve cells without traffic is an error', () => {
  const b = { ...sound(), cells: 12, visitsAvailable: 30000 };
  const c = names(b);
  assert.ok(c.includes('traffic') && c.includes('cells'));
});

test('sizing: 4 percent rate, 15 percent lift is about 18,000', () => {
  const n = sizePerArm(0.04, 0.15);
  assert.ok(n > 17000 && n < 19000, String(n));
});

test('edge: SRM at 4800 v 5200 is flagged, 4900 v 5100 is not', () => {
  assert.ok(srmP([4800, 5200], [0.5, 0.5]) < 0.001);
  assert.ok(srmP([4900, 5100], [0.5, 0.5]) > 0.001);
  const b = { ...sound(), observed: [4800, 5200] };
  assert.ok(names(b).includes('srm'));
});

test('edge: exactly 4 cells passes; no timeout is an error', () => {
  const b = { ...sound(), cells: 4, requiredPerCell: 5000,
    visitsAvailable: 20000 };
  assert.ok(!names(b).includes('cells'));
  b.antiFlicker = { hidesBody: true };
  assert.ok(names(b).includes('flicker'));
});
