import test from 'node:test';
import assert from 'node:assert/strict';
import { health, stickiness, modload, exposure, run }
  from './community-health.mjs';

test('health: a quiet welcome and staff-heavy posting are flagged', () => {
  const r = health(240, 60, 30, 4, 100, 25);
  assert.equal(r.activePct, 25);
  assert.equal(r.activationPct, 13.3);
  assert.deepEqual(r.flags, ['fix the welcome', 'staff talk alone']);
});

test('health: impossible counts refused, no joiners no flag', () => {
  assert.throws(() => health(10, 11, 0, 0, 0, 0));
  assert.throws(() => health(10, 5, 2, 3, 5, 1));
  assert.deepEqual(health(100, 50, 0, 0, 0, 0).flags, []);
});

test('stickiness: 120 daily of 400 monthly', () => {
  const r = stickiness(120, 400);
  assert.equal(r.ratio, 0.3);
  assert.equal(r.daysPerMonth, 9);
});

test('stickiness: zero monthly and daily above monthly refused', () => {
  assert.throws(() => stickiness(1, 0));
  assert.throws(() => stickiness(5, 4));
});

test('modload: 90 items a day, 2 min, open 16 h', () => {
  const r = modload(90, 2, 16);
  assert.equal(r.workHours, 3);
  assert.equal(r.slots, 4);
  assert.equal(r.byRota, 10);
  assert.equal(r.people, 10);
});

test('modload: a small room is limited by work, bad option refused', () => {
  assert.equal(modload(600, 2, 4, { cap: 1 }).people, 20);
  assert.throws(() => modload(10, 1, 8, { shift: 0 }));
});

test('exposure: 40 hard items of 45 s need two mods at a 30 min cap', () => {
  const r = exposure(40, 45);
  assert.equal(r.minutes, 30);
  assert.equal(r.mods, 1);
  assert.equal(exposure(41, 45).mods, 2);
});

test('exposure: no hard items still needs one named person', () => {
  assert.equal(exposure(0, 45).mods, 1);
  assert.throws(() => exposure(1, 1, { cap: 0 }));
  assert.equal(run(['stickiness', '30', '120']).ratio, 0.25);
});
