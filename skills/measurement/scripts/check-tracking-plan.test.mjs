import test from 'node:test';
import assert from 'node:assert/strict';
import { checkPlan } from './check-tracking-plan.mjs';

const sound = () => ({
  ga4: {
    timeZone: '(GMT+04:00) Dubai', currency: 'AED', retentionMonths: 14,
    reportingIdentity: 'device', keyEvents: ['generate_lead', 'purchase'],
    lookbackDays: 90, internalFilter: { state: 'active',
      testedInDebugView: true },
    bigqueryLinked: true, externalHosts: ['pay.example.ae'],
    crossDomains: ['pay.example.ae'],
  },
  gtm: {
    web: { googleTagCount: 1, ownedByClient: true, admins: 2,
      environments: ['qa'], consentInitTrigger: true, ecommerce: true,
      ecommerceCleared: true, nonGoogleTags: { total: 2, withCheck: 2 } },
    server: { planned: false },
  },
  consent: { mode: 'advanced', waitForUpdate: 500, updateOnReturn: true },
});

test('a sound plan passes with no flags', () => {
  assert.deepEqual(checkPlan(sound()), []);
});

test('each weak setting is flagged, errors first', () => {
  const cases = [
    ['retention', (p) => { p.ga4.retentionMonths = 2; }],
    ['key events', (p) => {
      p.ga4.keyEvents = ['scroll', 'a'.repeat(41)];
    }],
    ['internal traffic', (p) => {
      p.ga4.internalFilter.testedInDebugView = false;
    }],
    ['cross-domain', (p) => { p.ga4.crossDomains = []; }],
    ['google tag', (p) => { p.gtm.web.hardCodedGtag = true; }],
    ['consent update', (p) => { p.consent.updateOnReturn = false; }],
    ['tag consent', (p) => { p.gtm.web.nonGoogleTags.withCheck = 0; }],
  ];
  for (const [setting, patch] of cases) {
    const p = sound();
    patch(p);
    const flags = checkPlan(p);
    assert.ok(flags.some((f) => f.setting === setting), setting);
  }
  const p = sound();
  p.ga4.reportingIdentity = 'blended';
  p.gtm.server = { planned: true, instances: 1 };
  const flags = checkPlan(p);
  assert.equal(flags[0].severity, 'error');
  assert.equal(flags.at(-1).severity, 'warn');
});

test('edge: key event at exactly 40 characters and 30 events', () => {
  const p = sound();
  p.ga4.keyEvents = ['a'.repeat(40)];
  assert.deepEqual(checkPlan(p), []);
  p.ga4.keyEvents = Array.from({ length: 31 }, (_, i) => `e${i}`);
  assert.ok(checkPlan(p).some((f) => f.reason.includes('limit 30')));
});
