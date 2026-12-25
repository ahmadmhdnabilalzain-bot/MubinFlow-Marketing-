// 4yy: each product has its own social set. The seats are told of one
// product, and a piece that names two goes back to its writer.
import './lib/own-site-fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { productsIn } from './lib/one-product.mjs';
import { gateCopy } from './lib/social-order-text.mjs';
import { inTerms } from './lib/social-order-terms.mjs';
import { oneProduct, openOwnOrder, OWN } from './lib/social-own-order.mjs';
import { setOf } from './lib/social-own-products.mjs';
import { memoryRecords } from '../packages/worker-service/src/records.ts';

const TWO = ['en', 'ar'];
const post = (en) => ({ caption: { en, ar: 'نص عربي.' } });
const BOTH = 'MubinFlow - Marketing and MubinFlow - Insurance Brokers.';

test('a piece that names two products is refused, one passes', () => {
  assert.throws(() => gateCopy(post(BOTH), TWO), /4yy/);
  assert.ok(gateCopy(post('MubinFlow - Marketing is complete.'), TWO));
  assert.ok(gateCopy(post('A client writes of their own bakery.'), TWO));
  assert.throws(() => gateCopy({ ...post('MubinFlow - Marketing.'),
    film: { line: 'MubinFlow - Insurance Brokers' } }, TWO), /4yy/);
});

test('it goes back to its writer with the reason', async () => {
  const why = [];
  const a = inTerms({ write: async () => [post(BOTH)],
    repair: async (_b, w, r) => { why.push(...r);
      return post('MubinFlow - Marketing is complete.'); } });
  const [w] = await a.write({ languages: ['en'] }, ['d'], 'instagram', '');
  assert.equal(productsIn(w).length, 1);
  assert.match(why.join(), /each product has its own set/);
});

test('our own order tells its seats of its one product only', async () => {
  const records = memoryRecords();
  await openOwnOrder(records, ['en']);
  const { brief } = await records.get('social-facts',
    `${OWN.client}/${OWN.order}`);
  assert.deepEqual(productsIn(brief), [OWN.business]);
  assert.equal(OWN.business, 'MubinFlow - Insurance Brokers');
  assert.doesNotMatch(JSON.stringify(brief), /approves every piece/);
  assert.equal(brief.facts.offers.length, 1);
  assert.match(oneProduct({}).claimRules.join(), /alone/);
});

test('the set is a carousel, a motion piece and a film; Marketing waits',
  () => {
    assert.deepEqual(Object.keys(OWN.perPeriod),
      ['carousel', 'motion', 'cinematic']);
    assert.equal(OWN.count, 3);
    assert.throws(() => setOf('Marketing'), /not built yet/);
  });
