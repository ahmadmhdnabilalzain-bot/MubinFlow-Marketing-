import test from 'node:test';
import assert from 'node:assert/strict';
import { checkBuild } from './check-meta-build.mjs';

const sound = () => ({
  client: { sector: 'cafe', catchmentKm: 5, customerListSize: 800 },
  campaignType: 'acquisition',
  objective: 'Leads',
  destination: 'whatsapp',
  budget: { daily: 120, targetCost: 12, bid: 'highest_volume' },
  assumptions: { cpm: 14 },
  audience: {
    type: 'advantage_plus', ageMin: 18, ageMax: 65, genders: ['all'],
    languages: ['ar', 'en'], estimatedSize: 400000,
    excludesCustomers: true,
  },
  location: { radiusKm: 6, minutesNote: 'inside catchment' },
  placements: { mode: 'advantage_plus', ratios: ['9:16', '4:5', '1:1'] },
  tracking: { pixel: true, capi: true, utm: true, attribution: '7d_click' },
  creative: { variants: 4, languages: ['ar', 'en'] },
  offerType: 'none', specialCategory: 'NONE',
});

const settings = (b) => checkBuild(b).map((f) => f.setting);

test('a sound build raises no flag', () => {
  assert.deepEqual(checkBuild(sound()), []);
});

test('objective that does not match the destination', () => {
  const b = sound();
  b.objective = 'Awareness';
  const f = checkBuild(b).find((x) => x.setting === 'objective');
  assert.ok(f);
  assert.equal(f.severity, 'error');
  assert.ok(f.reason && f.fix);
});

test('budget too small to leave learning at the target cost', () => {
  const b = sound();
  b.budget.daily = 30;
  assert.ok(settings(b).includes('budget'));
});

test('cost goal under Meta floor of five times the goal', () => {
  const b = sound();
  b.budget = { daily: 40, targetCost: 12, bid: 'cost_goal' };
  const f = checkBuild(b).filter((x) => x.setting === 'budget');
  assert.ok(f.some((x) => x.severity === 'error'));
});

test('audience narrowed below the size the budget needs', () => {
  const b = sound();
  b.audience.estimatedSize = 20000;
  assert.ok(settings(b).includes('audience size'));
});

test('narrow age and single gender without a reason', () => {
  const b = sound();
  b.audience = { ...b.audience, type: 'original', ageMin: 25,
    ageMax: 34, genders: ['female'] };
  assert.ok(settings(b).includes('age and gender'));
});

test('radius that excludes the catchment', () => {
  const b = sound();
  b.location.radiusKm = 2;
  const f = checkBuild(b).find((x) => x.setting === 'location');
  assert.equal(f.severity, 'error');
});

test('manual placements without matching assets', () => {
  const b = sound();
  b.placements = { mode: 'manual', list: ['reels', 'stories', 'feed'],
    ratios: ['1:1'] };
  assert.ok(settings(b).includes('placements'));
});

test('no exclusion of existing customers on acquisition', () => {
  const b = sound();
  b.audience.excludesCustomers = false;
  assert.ok(settings(b).includes('exclusions'));
});

test('retargeting needs no customer exclusion flag', () => {
  const b = sound();
  b.campaignType = 'retargeting';
  b.audience.type = 'original';
  b.audience.excludesCustomers = false;
  assert.ok(!settings(b).includes('exclusions'));
});

test('special category sector without its category', () => {
  const b = sound();
  b.offerType = 'employment';
  b.specialCategory = 'NONE';
  const f = checkBuild(b).find((x) => x.setting === 'special ad category');
  assert.equal(f.severity, 'error');
});

test('property build without permit and housing category', () => {
  const b = sound();
  b.client.sector = 'property';
  const s = settings(b);
  assert.ok(s.includes('permit'));
  assert.ok(s.includes('special ad category'));
});

test('property build: no QR code needed where none is issued', () => {
  const b = sound();
  b.client.sector = 'property';
  b.permit = { number: 'P-1', qrNotIssued: true };
  b.specialCategory = 'HOUSING';
  b.audience.excludesCustomers = true;
  assert.ok(!settings(b).includes('permit'));
});

test('property build: a number alone, QR code missing, is held', () => {
  const b = sound();
  b.client.sector = 'property';
  b.permit = { number: 'P-1' };
  assert.ok(settings(b).includes('permit'));
});

test('property build with permit and housing category', () => {
  const b = sound();
  b.client.sector = 'property';
  b.permit = { number: 'P-1', qr: true };
  b.specialCategory = 'HOUSING';
  b.audience.excludesCustomers = true;
  const s = settings(b);
  assert.ok(!s.includes('permit'));
  assert.ok(!s.includes('special ad category'));
});

test('website without tracking or UTM parameters', () => {
  const b = sound();
  b.destination = 'website';
  b.objective = 'Sales';
  b.tracking = { pixel: false, capi: false, utm: false };
  const s = settings(b);
  assert.ok(s.includes('tracking'));
  assert.ok(s.includes('url parameters'));
});

test('creative: one variant and one language', () => {
  const b = sound();
  b.creative = { variants: 1, languages: ['en'] };
  const s = settings(b);
  assert.ok(s.includes('creative variants'));
  assert.ok(s.includes('creative language'));
});

test('every flag names setting, reason and fix', () => {
  const b = sound();
  b.objective = 'Awareness';
  b.audience.excludesCustomers = false;
  for (const f of checkBuild(b)) {
    assert.ok(f.setting && f.reason && f.fix && f.severity);
  }
});
