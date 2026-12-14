import test from 'node:test';
import assert from 'node:assert/strict';
import { triage } from './triage-account.mjs';

const base = () => ({ targetCpa: 100, trackingSound: true,
  irrelevantShare: 0.1, campaigns: [
    { name: 'brand', spend: 6000, conversions: 40 },
    { name: 'generic', spend: 3000, conversions: 0 },
    { name: 'tail', spend: 200, conversions: 0 }] });

test('sound tracking: zero-result spend over 3x target is paused', () => {
  const r = triage(base());
  assert.deepEqual(r.pause, ['generic']);
  assert.deepEqual(r.top, ['brand', 'generic']);
  assert.equal(r.verdict, 'repair');
});

test('edge: unsound tracking pauses nothing; no spend is handled', () => {
  const a = base();
  a.trackingSound = false;
  const r = triage(a);
  assert.deepEqual(r.pause, []);
  assert.equal(r.verdict, 'fix tracking first');
  assert.equal(triage({ targetCpa: 100, campaigns: [] }).total, 0);
});

test('mostly irrelevant spend with sound tracking is a rebuild', () => {
  const a = base();
  a.irrelevantShare = 0.6;
  assert.equal(triage(a).verdict, 'rebuild structure');
});
