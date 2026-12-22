// LEDGER 4xr: a home or company page concept presents the whole offer.
// A statement is the angle of a concept, never its scope.
import test from 'node:test';
import assert from 'node:assert/strict';
import { wholeOfferFaults } from './lib/concept-whole-offer.mjs';

const suite = { live: ['MubinFlow - Insurance Brokers',
  'MubinFlow - Marketing'], next: [], coming: ['MubinFlow - Legal',
  'MubinFlow - F&B', 'MubinFlow - Factories'] };
const features = { 'MubinFlow - Insurance Brokers': ['documents? (?:is |are )'
  + '?read', 'insurers?', 'quotations?', 'renewals?', 'policy|policies'],
'MubinFlow - Marketing': ['campaigns?', 'approve'] };
const base = { id: 'c', headline: 'One system for every sector.',
  centralIdea: 'All eight products share one live core.',
  message: 'Each sector has its own all-in-one system.', leadBelief: '',
  heroTreatment: 'A core with eight rings; Legal, F&B and Factories '
    + 'coming soon.', shows: '', productAndWork: '', layout: ['Header'],
  pagePicture: { prompt: 'The core and rings.' } };
const run = (change) => wholeOfferFaults({ ...base, ...change }, suite,
  features);

test('a whole-offer concept has no fault', () => {
  assert.deepEqual(run({}), []);
});

test('a headline that names one product only is refused', () => {
  const f = run({ headline: 'Marketing you approve, piece by piece.',
    centralIdea: 'Finished work waits for the owner.', message: '' });
  assert.match(f.join(' '), /name only one product/);
});

test('a concept that rests on one product\'s features is refused', () => {
  const f = run({ headline: 'Your clients, your team, one platform.',
    centralIdea: 'Three beams meet in a prism.',
    heroTreatment: 'Quotations from several insurers; renewals flagged; '
      + 'insurer statements; policies. Legal, F&B and Factories coming '
      + 'soon.' });
  assert.match(f.join(' '), /rests on one product/);
});

test('a one-product feature claimed for all products is refused', () => {
  const f = run({ message: 'Every system reads documents on arrival, so '
    + 'every document is read before it reaches you.' });
  assert.match(f.join(' '), /claimed for the family/);
});

test('hero notes and proof from one product, unnamed, are refused', () => {
  const f = run({ shows: 'Note: Quotations from several insurers. Proof: '
    + 'Renewals flagged at 45, 30 and 15 days.' });
  assert.match(f.join(' '), /without naming it/);
  assert.deepEqual(run({ shows: 'Note: MubinFlow - Insurance Brokers '
    + 'compares quotations from several insurers.' }), []);
});

test('the first screen accounts for every coming product', () => {
  const f = run({ heroTreatment: 'A core with eight rings; Legal coming '
    + 'soon.' });
  assert.match(f.join(' '), /coming/);
  assert.deepEqual(run({ heroTreatment: 'Core, rings, and +2 coming soon '
    + 'beside Legal.' }), []);
});

test('a one-product family has no whole-offer rule', () => {
  const one = { live: ['MubinFlow - Marketing'], next: [], coming: [] };
  assert.deepEqual(wholeOfferFaults({ ...base,
    headline: 'Marketing you approve.' }, one, features), []);
});

test('the gate reads the order: product features, and only its ids',
async () => {
  const { wholeOfferGate } = await import('./lib/concept-gates.mjs');
  const { default: fs } = await import('node:fs');
  const order = JSON.parse(fs.readFileSync(new URL(
    '../jobs/mubinflow-ae-site/order.json', import.meta.url), 'utf8'));
  // made concepts, not the order's filed one: that changes as it is signed
  const made = (id) => ({ id, status: 'approved',
    headline: 'Marketing you approve.', centralIdea: 'The work waits.',
    heroTreatment: 'Quotations from several insurers; renewals flagged; '
      + 'insurer statements; policies.' });
  const d = { landingConcepts: [2, 3, 4, 5].map((n) => made(`council-${n}`)) };
  const faults = wholeOfferGate({ ...order, wholeOffer: { ids: [
    'council-3', 'council-4', 'council-5'] } }, d).join(' ');
  assert.match(faults, /council-5/);
  assert.match(faults, /council-4/);
  assert.match(faults, /rests on one product/, 'the features were read');
  assert.doesNotMatch(faults, /council-2/, 'kept concepts stay as they are');
  const all = wholeOfferGate({ ...order, wholeOffer: undefined }, d);
  assert.match(all.join(' '), /council-2/);
});

test('the briefs carry the rule and do not trip the ambition door',
async () => {
  const { conceptShared, reviewTask } = await import(
    './lib/make-concept.mjs');
  const { copyAmbitionFaults } = await import('./lib/ambition-gate.mjs');
  for (const t of [conceptShared([], 0, {}, {}, [], ''),
    reviewTask({ landingConcepts: [] }, undefined, undefined)]) {
    assert.match(t, /Whole offer \(4xr\)/);
    assert.deepEqual(copyAmbitionFaults(t.slice(t.indexOf('Whole offer'),
      t.indexOf('Whole offer') + 700)), []);
  }
});
