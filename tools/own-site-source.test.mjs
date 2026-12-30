// Our own site's facts: the product list and names in org/own-site/, and
// the source the site build is written from.
// LEDGER 4ih, 4ii, 4il, 4ir, 4is, 4kl.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS, hrefFor } from '../org/own-site/products.js';
import { SOURCE } from '../org/own-site/source.js';
import { SOURCE as BUILD }
  from '../docs/briefs/site-v3-client/source.js';

const LANGS = ['en', 'ar'];

test('4ih/4ir: the eight products, live flags, no HR product', () => {
  assert.deepEqual(PRODUCTS.map((p) => p.id), ['marketing', 'insurance',
    'projects', 'legal', 'fnb', 'events', 'facilities', 'factories']);
  assert.deepEqual(PRODUCTS.filter((p) => p.live).map((p) => p.id),
    ['marketing', 'insurance']);
  for (const lang of LANGS) {
    const { sectors } = SOURCE[lang];
    for (const p of PRODUCTS) assert.ok(sectors[p.id].name, p.id);
    assert.doesNotMatch(JSON.stringify(Object.keys(sectors)), /hr|payroll/i);
  }
});

test('4il/4is/4sx: Marketing leads to the app, others to contact', () => {
  const by = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
  assert.equal(hrefFor(by.marketing, ''), '/marketing/start?lang=en');
  assert.equal(hrefFor(by.marketing, '/ar'), '/marketing/start?lang=ar');
  assert.equal(hrefFor(by.insurance, ''),
    '/contact/?product=insurance-brokers');
  for (const p of PRODUCTS.filter((x) => !x.live)) {
    assert.equal(hrefFor(p, ''), null, p.id);
  }
});

test('4ii: the footer licence line, both languages', () => {
  for (const lang of LANGS) {
    assert.match(String(BUILD[lang].footer.licence), /1633275/, lang);
  }
});

test('4kl: copy has no AI, in either language', () => {
  for (const lang of LANGS) {
    assert.doesNotMatch(JSON.stringify(SOURCE[lang]),
      /\bAI\b|الذكاء الاصطناعي|ذكاء اصطناعي/, lang);
  }
});
