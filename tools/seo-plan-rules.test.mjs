// SEO and GEO rules for plans (LEDGER 4tc, 4tp): each fails when broken.
import test from 'node:test';
import assert from 'node:assert/strict';
import { seoPlanFaults } from './lib/seo-plan-rules.mjs';

const good = { pieces: [{ id: 'p1', text: 'We plan, make and report.',
  facts: [{ claim: 'Founded in Dubai', source: 'client-file' }],
  prices: [{ amount: 500, currency: 'AED', releasedBy: 'client' }],
  offSite: [{ action: 'post on LinkedIn', approvedBy: 'client-app' }] }] };
const plant = (fn) => { const p = structuredClone(good);
  fn(p.pieces[0]); return seoPlanFaults(p); };

test('a plan with sourced facts and released prices passes', () => {
  assert.deepEqual(seoPlanFaults(good), []);
  assert.deepEqual(seoPlanFaults({}), []);
});

test('an invented fact fails', () => {
  assert.match(plant((p) => { p.facts[0].source = 'guess'; })[0],
    /no verified source/);
  assert.match(plant((p) => { delete p.facts[0].source; })[0], /ruling 5/);
});

test('a price nobody released, or not in AED, fails', () => {
  assert.match(plant((p) => { delete p.prices[0].releasedBy; })[0],
    /not released/);
  assert.match(plant((p) => { p.prices[0].currency = 'USD'; })[0], /AED/);
});

// 5br: a claim word is a note for the rule read of the written piece
test('a claim word is not a plan refusal', () => {
  assert.deepEqual(plant((p) => { p.text = 'ISO 27001 certified team'; }),
    []);
});

test('an off-site action without approval fails', () => {
  assert.match(plant((p) => { delete p.offSite[0].approvedBy; })[0],
    /no approval/);
});
