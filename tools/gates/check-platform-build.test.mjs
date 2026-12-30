// Tests for check-platform-build.mjs: a sound build and weak builds.
import test from 'node:test';
import assert from 'node:assert/strict';
import { checkPlatform } from './check-platform-build.mjs';

const tiktok = () => ({
  platform: 'tiktok', client: { sector: 'cafe' }, destination: 'website',
  objective: 'Sales', budget: { adGroupDaily: 120, targetCpa: 12,
    bid: 'max_results' },
  tracking: { pixel: true, eventsApi: true, eventId: true },
  audience: { share: 0.9 },
  creative: { ratio: '9:16', width: 1080, height: 1920,
    languages: ['ar', 'en'], rtlSafeZone: true },
});
const snap = () => ({
  platform: 'snapchat', client: { sector: 'gym' }, objective: 'Leads',
  optimizationGoal: 'LEAD_FORM_SUBMISSIONS', destination: 'lead_form',
  budget: { daily: 60, targetCpa: 8, bidStrategy: 'AUTO_BID' },
  tracking: { pixel: true, capi: true, dedupId: 'ord-1001' },
  creative: { ratio: '9:16', seconds: 15, height: 1920 },
});
const google = () => ({
  platform: 'google', client: { sector: 'clinic' },
  budget: { daily: 150, targetCpa: 15, monthly: 4500 },
  google: { bid: 'max_conversions', matchTypes: ['phrase', 'exact'] },
  conversions: { primaryCount: 1, enhanced: true, offline: true,
    gclid: true, route: 'data_manager' },
  search: { matchTypes: ['phrase', 'exact'], negatives: true,
    headlines: ['One', 'Two', 'Three'], descriptions: ['A', 'B'],
    adsPerGroup: 2 },
});
const settings = (b) => checkPlatform(b).map((f) => f.setting);

test('sound builds pass on every platform', () => {
  for (const b of [tiktok(), snap(), google()]) {
    assert.deepEqual(checkPlatform(b), []);
  }
});

test('TikTok: weak builds are flagged', () => {
  const b = tiktok();
  b.budget = { adGroupDaily: 50, targetCpa: 12, bid: 'target_cost' };
  b.tracking = { pixel: true, eventsApi: true, eventId: false };
  b.smartPlus = true; b.mixSparkAndNonSpark = true;
  b.audience = { customSize: 400, share: 0.9 };
  b.lead = { fields: ['health'], replyOwner: '' };
  const s = settings(b);
  for (const k of ['budget', 'tracking', 'smart+', 'audience',
    'lead form']) assert.ok(s.includes(k), k);
});

test('TikTok edge: the 74 dirham floor is exact', () => {
  const b = tiktok();
  b.budget = { adGroupDaily: 73, targetCpa: 7, bid: 'max_results' };
  assert.ok(settings(b).includes('budget'));
  b.budget.adGroupDaily = 74;
  assert.ok(!settings(b).includes('budget'));
});

test('Snapchat: weak builds are flagged', () => {
  const b = snap();
  b.budget = { daily: 3, bidStrategy: 'MIN_ROAS', bidAed: 0.005 };
  b.tracking = { pixel: true, capi: true, capiMaxAgeDays: 40 };
  b.creative = { ratio: '1:1', seconds: 200 };
  const f = checkPlatform(b);
  assert.ok(f.filter((x) => x.severity === 'error').length >= 5);
});

test('Snapchat edge: a placeholder dedup id fails', () => {
  const b = snap();
  b.tracking.dedupId = '{{order.id}}';
  assert.ok(settings(b).includes('tracking'));
  b.tracking.dedupId = 'NA';
  assert.ok(settings(b).includes('tracking'));
});

test('Google: weak builds are flagged', () => {
  const b = google();
  b.google = { bid: 'manual_cpc', matchTypes: ['broad'] };
  b.search.matchTypes = ['broad']; b.search.negatives = false;
  b.conversions = { primaryCount: 0, enhanced: true,
    analyticsImported: true, offline: true, gclid: false };
  const s = settings(b);
  for (const k of ['match types', 'negatives', 'conversions']) {
    assert.ok(s.includes(k), k);
  }
});

test('Google edge: Target ROAS thresholds and RSA limits', () => {
  const b = google();
  b.google = { bid: 'target_roas', type: 'search', conv30: 14,
    valuesTrusted: true };
  assert.ok(settings(b).includes('bid'));
  b.google.conv30 = 15;
  assert.ok(!settings(b).includes('bid'));
  b.search.headlines = ['x'.repeat(31), 'b', 'c'];
  assert.ok(settings(b).includes('ads'));
});

test('an unknown platform stops the build', () => {
  assert.equal(checkPlatform({ platform: 'x' })[0].setting, 'platform');
});

test('a specific-property build is held without its permit', () => {
  const b = tiktok(); b.client.sector = 'property';
  const f = checkPlatform(b).find((x) => x.setting === 'permit');
  assert.equal(f.severity, 'error');
  b.permit = { number: 'P-1', qr: true };
  assert.ok(!checkPlatform(b).some((x) => x.setting === 'permit'));
});

test('no QR code needed where the emirate issues none', () => {
  const b = tiktok(); b.client.sector = 'property';
  b.permit = { number: 'P-1', qrNotIssued: true };
  assert.ok(!checkPlatform(b).some((x) => x.setting === 'permit'));
});

test('a number with neither QR code nor a no-QR note is held', () => {
  const b = tiktok(); b.client.sector = 'property';
  b.permit = { number: 'P-1' };
  const f = checkPlatform(b).find((x) => x.setting === 'permit');
  assert.equal(f.severity, 'error');
  assert.ok(f.reason.includes('QR code'));
});

test('a general property brand build is not held', () => {
  const b = tiktok(); b.client.sector = 'property';
  b.showsSpecificProperty = false;
  assert.ok(!checkPlatform(b).some((x) => x.setting === 'permit'));
});
