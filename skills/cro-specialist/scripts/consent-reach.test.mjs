import test from 'node:test';
import assert from 'node:assert/strict';
import { consentReach, perArm } from './consent-reach.mjs';

test('3% baseline, 15% lift needs about 24,000 per arm', () => {
  const n = perArm(0.03, 0.15);
  assert.ok(n > 23000 && n < 26000, String(n));
});

test('consent rate lengthens the run: 70% vs 100%', () => {
  const a = consentReach({ visitorsPerDay: 3000, consentRate: 1,
    baseline: 0.03, relMde: 0.15 });
  const b = consentReach({ visitorsPerDay: 3000, consentRate: 0.7,
    baseline: 0.03, relMde: 0.15 });
  assert.ok(b.days > a.days);
  assert.equal(b.ok, true);
});

test('edge: zero consent and out-of-range rates are refused', () => {
  assert.equal(consentReach({ visitorsPerDay: 500, consentRate: 0,
    baseline: 0.03, relMde: 0.15 }).ok, false);
  assert.equal(consentReach({ visitorsPerDay: 500, consentRate: 1.5,
    baseline: 0.03, relMde: 0.15 }).ok, false);
});

test('edge: 35% consent is flagged as low and selective', () => {
  const r = consentReach({ visitorsPerDay: 20000, consentRate: 0.35,
    baseline: 0.03, relMde: 0.15 });
  assert.equal(r.lowConsent, true);
});
