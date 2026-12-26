// The owner's positioning of our brand (LEDGER 4zf) and of the Marketing
// product (4zg): filed, held in our client profile that every service
// reads, and public words that break it are refused.
import './lib/own-site-fixture.mjs';
import './lib/ts-load.mjs';
import { madeOrder } from './lib/made-order.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
// loaded after ts-load, which is what lets node read the TypeScript
const { brandFaults } = await import('./lib/brand-rules.mjs');
const { OWN_POSITIONING: filed } = await import('./lib/positioning-own.mjs');
const { SETS } = await import('./lib/social-own-products.mjs');
const { claimFaults } = await import('./lib/social-positioning.mjs');
const { englishFaults } = await import('./lib/site-copy-page.mjs');
const { factsOf } = await import('./lib/site-facts.mjs');
const { marketingDossierFor } = await import(
  '../packages/contract/src/marketing-dossier-read.ts');
const { MarketingPositioning, marketingPositioningFaults } = await import(
  '../packages/contract/src/index.ts');

const read = (f) => JSON.parse(fs.readFileSync(new URL(`../${f}`,
  import.meta.url), 'utf8'));
const profile = () => read('jobs/mubinflow-ae-site/client-profile.json');
const site = () => read('jobs/mubinflow-ae-site/order.json');
const says = (p) => [p.buyer.who, ...['today', 'cost', 'difference',
  'notYet'].flatMap((k) => p[k].map((l) => l.say))];

test('4zg: the Marketing positioning is filed and stands', () => {
  const p = MarketingPositioning.parse(filed.Marketing);
  assert.deepEqual(marketingPositioningFaults(p), []);
  assert.match(p.buyer.who, /full marketing team/);
  assert.match(JSON.stringify(p.difference), /one marketing manager/i);
  assert.equal(SETS.Marketing.positioning, filed.Marketing);
});

test('4zf 4zg: every service finds each line in our profile', () => {
  for (const [name, product] of [['brand', undefined],
    ['Insurance Brokers', 'Insurance Brokers'],
    ['Marketing', 'Marketing']]) {
    for (const task of ['write', 'design', 'talk', 'build']) {
      const got = JSON.stringify(marketingDossierFor(profile(),
        { product, task, room: 1e6 }).facts.map((f) => f.say));
      for (const line of says(filed[name])) {
        const want = JSON.stringify(line).slice(1, -1);
        assert.ok(got.includes(want), `${name}, ${task}: ${line}`);
      }
    }
  }
});

test('a site is told the brand and each product filed on its order', () => {
  const { order } = madeOrder();
  const lines = (who) => ({ buyer: { who, decides: 'The owner',
    wants: 'Counts that match', source: 'brief' },
  today: [{ say: 'Paper', source: 'brief' }],
  cost: [{ say: 'Lost hours', source: 'brief' }],
  difference: [{ say: 'One count', source: 'brief' }], proof: [],
  notYet: [] });
  const positioning = { brand: lines('A shop owner'),
    products: { 'Nakhla - Stock': lines('A storekeeper') } };
  const f = factsOf({ ...order, positioning });
  assert.deepEqual(f.positioning, positioning.brand);
  assert.deepEqual(f.productPositioning, positioning.products);
  assert.equal(f.ownBrand, undefined);
  const bare = factsOf(order);
  assert.equal(bare.positioning, undefined);
  assert.equal(bare.productPositioning, undefined);
});

const BAD = {
  'an app store claim': ['Download it on the App Store.',
    'Get our app on Google Play.', 'حمله من متجر التطبيقات'],
  'another brand': ['Better than Odoo.', 'مثل زوهو'],
  'modules as our offer': ['Choose your modules.', 'Add our module.'],
  'work said to vanish': ['No more paperwork.', 'Fully automated.',
    'Zero manual work.', 'بلا أي عمل يدوي'],
  'a promise about jobs': ['Replace your staff.', 'Cut jobs today.',
    'Save on salaries.', 'استغن عن موظفيك'],
  'Marketing sold by demo': ['Book a MubinFlow - Marketing demo.',
    'Book a demo of MubinFlow - Marketing.'],
};

test('4zf 4zg: words that break the positioning are refused', () => {
  for (const [why, lines] of Object.entries(BAD)) {
    for (const line of lines) {
      assert.equal(brandFaults(line).length, 1, `${why}: ${line}`);
    }
  }
  for (const fine of ['Each is one system, with no separate modules.',
    'Less paperwork and less manual work.', 'As much as possible.',
    'One marketing manager in place of a full marketing team.',
    'Book a MubinFlow - Insurance Brokers demo.']) {
    assert.deepEqual(brandFaults(fine), [], fine);
  }
});

test('4zf: our social pieces and site copy meet the same check', () => {
  const w = { caption: { en: 'Leave Zoho behind.' } };
  const ours = SETS['Insurance Brokers'].positioning;
  assert.match(claimFaults(w, ours).join(), /another brand/);
  // a client's own order may name what it likes
  const theirs = { ...ours, difference: [{ say: 'x', source: 'brief' }] };
  assert.doesNotMatch(claimFaults(w, theirs).join(), /another brand/);
  const gate = englishFaults('About', factsOf(site()));
  const out = gate({ heading: 'About', english: '# About\n\nBetter than '
    + 'Odoo.', ctaLabel: 'x', titleEn: 'x', descriptionEn: 'x' });
  assert.match(out.map((x) => x.fault).join(), /another brand/);
});

test('4zf 4zg: the signed copy of our site holds them', () => {
  const doc = read('jobs/mubinflow-ae-site/docs/website-copy.json');
  for (const p of (doc.body ?? doc).pages) {
    assert.deepEqual(brandFaults(`${p.english}\n${p.arabic}`), [], p.path);
  }
});
