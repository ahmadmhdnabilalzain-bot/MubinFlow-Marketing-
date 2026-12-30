// The Organization data of a built site carries the facts the order
// holds and no other (LEDGER 4tc, 4lc): accounts, the client's own icon,
// the contact page and the Emirates; a founder or founding date only
// when filed for the company that owns the brand.
import { LIVE } from './lib/website-order.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { orgComplete } from './lib/seo-geo-g-schema.mjs';
import { orgFacts, orgOf } from './lib/site-build/org.mjs';
import { headTags } from './lib/site-layer.mjs';

const ctx = { brand: 'Acme', origin: 'https://acme.example',
  languages: ['en', 'ar'], formKey: 'contact', icon: '/brand/mark.svg',
  social: [{ url: 'https://social.example/acme' }],
  pages: [{ key: 'contact', files: { en: 'en/contact.html' } }] };

test('what the order holds is told to search engines', () => {
  const org = orgOf(ctx);
  assert.equal(org.areaServed, 'AE');
  assert.equal(org.logo, '/icon-512.png');
  assert.deepEqual(org.sameAs, ['https://social.example/acme']);
  assert.equal(org.contactPoint.url,
    'https://acme.example/en/contact.html');
});

test('what the order does not hold is left out', () => {
  const org = orgOf({ brand: 'Acme', origin: ctx.origin,
    languages: ['en'], pages: [] });
  assert.deepEqual(Object.keys(org), ['name', 'areaServed']);
});

const order = JSON.parse(fs.readFileSync(
  `${LIVE}/order.json`, 'utf8'));

const graph = (org) => JSON.parse(/ld\+json">(.*?)<\/script>/s.exec(
  headTags({ origin: ctx.origin, brand: 'Acme', org, pages: [] },
    { path: '/en/', lang: 'en', title: 't', description: 'd' }))[1])
  ['@graph'];

test('the filed company is the Organization, the site its brand', () => {
  const org = orgOf({ ...ctx, org: orgFacts(order) });
  const nodes = graph(org);
  const [company, ...more] = nodes.filter((n) => n['@type']
    === 'Organization');
  assert.equal(more.length, 0);
  assert.equal(company['@id'],
    'https://quotesdone-technologies.ae/#organization');
  assert.equal(company.foundingDate, '2026-06-25');
  assert.equal(company.founder.alternateName, 'أحمد الزين');
  const brand = nodes.find((n) => n['@type'] === 'Brand');
  assert.equal(brand.name, 'Acme');
  assert.equal(brand.sameAs, undefined);
  assert.equal(brand.foundingDate, undefined);
  for (const n of nodes.filter((x) => x.publisher)) {
    assert.equal(n.publisher['@id'], company['@id']);
  }
});

test('a founder missing from the company still fails the gate', () => {
  const org = orgOf({ ...ctx, org: { name: 'Owner Co',
    url: 'https://owner.example/' } });
  const site = { pages: [{ url: ctx.origin,
    p: { ld: graph(org), ldAll: graph(org) } }] };
  const said = JSON.stringify(orgComplete(site));
  assert.match(said, /founder/);
  assert.match(said, /foundingDate/);
});

test('the founder\'s page is the filed one, none when none is filed', () => {
  const filed = { name: 'Owner Co', url: 'https://owner.example/',
    founder: 'A Person', 'founder-page': 'https://owner.example/people/a' };
  assert.deepEqual(orgOf({ ...ctx, org: filed }).founder.sameAs,
    ['https://owner.example/people/a']);
  const { 'founder-page': _no, ...without } = filed;
  assert.equal(orgOf({ ...ctx, org: without }).founder.sameAs, undefined);
});
