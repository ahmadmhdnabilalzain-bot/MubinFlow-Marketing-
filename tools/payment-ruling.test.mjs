// Settled answers S08, S09, S16 (org/settled/service.json): full price
// before any concept; no quote, no change order, no price set by hand,
// no invoice chasing; hosting is never sold.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url),
  'utf8');
const json = (f) => JSON.parse(read(f));

test('hosting is not in the price list', () => {
  const ids = JSON.stringify(json('org/prices.json'));
  assert.doesNotMatch(ids, /"hosting"/);
});

test('no screen quotes, tops up or approves a change of price', () => {
  const { screens } = json('org/product.json');
  assert.equal('top-up' in screens, false);
  assert.doesNotMatch(screens.change.gesture, /price/i);
  assert.match(screens.order.gesture, /full price.*before any concept/i);
});

test('no action chases an invoice or sends a discount', () => {
  const md = read('org/release-policy/managing-director.json');
  const standing = read('org/release-policy/standing.json');
  assert.doesNotMatch(md + standing, /invoice|chase|discount/i);
});

test('a request outside the order waits for no price', () => {
  const src = read('packages/contract/src/marketing-product-adjust.ts');
  assert.doesNotMatch(src, /awaiting-quote|"quoted"|ownerPriceFils/);
  for (const l of ['en', 'ar']) {
    const m = read(`apps/web/src/messages/${l}.json`);
    assert.doesNotMatch(m, /"requestRoutings"|"askPrice"|"quoted":/, l);
  }
});
