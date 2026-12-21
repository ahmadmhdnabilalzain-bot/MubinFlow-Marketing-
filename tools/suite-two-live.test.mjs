// LEDGER 4ya: the gates read the order's suite record, so a brief of two
// live products (nothing coming) passes and one of eight (six coming)
// still does. A concept that shows a coming product on a two-product
// brief is refused. Pure checks: no model, no order file.
import test from 'node:test';
import assert from 'node:assert/strict';
import { suiteProblems } from './lib/concept-facts.mjs';
import { briefItemsOf, coverageFaults } from './lib/brief-coverage.mjs';
import { wholeOfferFaults } from './lib/concept-whole-offer.mjs';
import { liveOnly, liveOnlyFaults } from './lib/live-only.mjs';
import { LIVE_ONLY_LINE } from './lib/order-context.mjs';
import { amendedSuite } from './lib/visual-flow-amend.mjs';

const IB = 'MubinFlow - Insurance Brokers';
const MK = 'MubinFlow - Marketing';
const SIX = ['Projects Management', 'Legal', 'F&B', 'Event Management',
  'Facilities Management', 'Factories'].map((n) => `MubinFlow - ${n}`);
const HOW = 'Each live product shows a Live mark naming it.';
const two = { live: [IB, MK], next: [], coming: [] };
const eight = { live: [IB, MK], next: [], coming: SIX, comingCount: 6 };

const concept = (suite, extra = {}) => ({ id: 'c1', suite: { how: HOW,
  ...suite }, headline: `${IB} and ${MK}`, centralIdea: 'Two systems.',
  message: 'One family.', heroTreatment: `${IB}; ${MK}`,
  layout: [`Hero names ${IB} and ${MK}`], ...extra });

test('4ya: a two-live-product brief passes the suite gate', () => {
  assert.deepEqual(suiteProblems(concept({ live: [IB, MK], next: [],
    coming: [] }), two), []);
});

test('4ya: a coming product on a two-product brief is refused', () => {
  const c = concept({ live: [IB, MK], coming: [SIX[0]] });
  assert.match(suiteProblems(c, two).join(), /names no coming product/);
});

test('4ya: eight products with six coming still pass the suite gate',
  () => {
    const c = concept({ live: [IB, MK], next: [], coming: SIX,
      comingCount: 6 });
    assert.deepEqual(suiteProblems(c, eight), []);
    assert.match(suiteProblems(concept({ live: [IB, MK], next: [],
      coming: [] }), eight).join(), /coming/);
  });

test('4ya: brief coverage asks for two items, then for eight', () => {
  assert.deepEqual(briefItemsOf({}, two), [IB, MK]);
  assert.equal(briefItemsOf({}, eight).length, 8);
  assert.deepEqual(coverageFaults(concept({}), briefItemsOf({}, two)), []);
  assert.ok(coverageFaults(concept({}), briefItemsOf({}, eight)).length > 0);
});

test('4ya: whole offer on two live products wants both, not a +6 mark',
  () => {
    assert.deepEqual(wholeOfferFaults(concept({}), two, {}), []);
    const one = concept({}, { headline: IB, centralIdea: `${IB} only.`,
      message: IB, heroTreatment: IB, layout: [IB] });
    assert.match(wholeOfferFaults(one, two, {}).join(), /only one product/);
  });

test('4ya: an amendment removing the six leaves two live products', () => {
  const order = { amendments: [{ changes: SIX.map((name) => ({
    kind: 'product', action: 'remove', name })) }] };
  assert.deepEqual(amendedSuite({ live: [IB, MK], next: [], coming: SIX },
    order), two);
});

test('4ya: no roadmap, coming-soon or +N line on a live-only record', () => {
  const bad = concept({}, { shows: 'Six further sectors, coming soon.' });
  assert.match(liveOnlyFaults(bad, two).join(), /coming soon.*4ya/);
  const plus = concept({}, { layout: ['Footer: +6 more products'] });
  assert.equal(liveOnlyFaults(plus, two).length, 1);
  const said = concept({}, { shows: 'No roadmap and no coming-soon mark.' });
  assert.deepEqual(liveOnlyFaults(said, two), []);
  assert.deepEqual(liveOnlyFaults(bad, eight), [], 'eight: other gates');
});

test('4ya: the maker is told a live-only site shows nothing later', () => {
  assert.match(LIVE_ONLY_LINE, /no "coming soon" mark/);
  assert.equal(liveOnly(two), true);
  assert.equal(liveOnly(eight), false);
});
