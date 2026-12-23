// An offer is owed only where the site shows a price (none is invented
// while none is released), and each product page names its product.
import assert from 'node:assert/strict';
import test from 'node:test';
import { offerSchema } from './lib/seo-geo-g-schema.mjs';

const app = { '@type': 'SoftwareApplication', description: 'Books jobs.' };
const site = (text) => ({ pages: [{ url: 'https://a.example/en/',
  p: { text, ldAll: [app] } }] });

test('no price on the site: a product needs no offer', () => {
  assert.deepEqual(offerSchema(site('One system for every job.')), []);
});

test('a shown price without an offer fails', () => {
  for (const text of ['From AED 90 a month', '90 درهم شهريا']) {
    assert.match(JSON.stringify(offerSchema(site(text))), /no offers/);
  }
});
