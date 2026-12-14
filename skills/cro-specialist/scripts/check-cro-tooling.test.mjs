import test from 'node:test';
import assert from 'node:assert/strict';
import { checkPlan } from './check-cro-tooling.mjs';

const sound = () => ({
  clarity: { masking: 'strict', personalData: true, formsRecorded: true,
    projectsPerSite: 1, heatmapSessions: 900 },
  test: { visitsPerArm: 9000, requiredPerArm: 8000,
    weeklyVisitsPerArm: 1500, weeks: 6, sequential: false,
    stopOnFirstSignificant: false, primaryMetric: 'booking',
    guardrails: ['speed'], srmCheck: true, newVisitorShare: 0.9 },
});
const names = (p) => checkPlan(p).map((x) => x.setting);

test('a sound plan raises no flag', () => {
  assert.deepEqual(checkPlan(sound()), []);
});

test('personal data with relaxed masking is an error', () => {
  const p = sound();
  p.clarity.masking = 'relaxed';
  const flags = checkPlan(p);
  assert.equal(flags[0].severity, 'error');
  assert.ok(names(p).includes('masking'));
});

test('edge: sample exactly met passes, one short fails', () => {
  const p = sound();
  p.test.visitsPerArm = 8000;
  assert.deepEqual(checkPlan(p), []);
  p.test.visitsPerArm = 7999;
  assert.ok(names(p).includes('sample size'));
});

test('peeking without sequential testing', () => {
  const p = sound();
  p.test.stopOnFirstSignificant = true;
  assert.ok(names(p).includes('peeking'));
  p.test.sequential = true;
  assert.ok(!names(p).includes('peeking'));
});

test('missing sample size and short run', () => {
  const p = sound();
  delete p.test.requiredPerArm;
  p.test.weeks = 0.5;
  assert.deepEqual(names(p).sort(), ['run length', 'sample size']);
});

test('consent, identifier and long run flags', () => {
  const p = sound();
  p.clarity.loadsBeforeConsent = true;
  p.clarity.customIdIsPersonal = true;
  p.test.weeklyVisitsPerArm = 500;
  assert.deepEqual(names(p).sort(),
    ['consent', 'identifier', 'run length']);
});
