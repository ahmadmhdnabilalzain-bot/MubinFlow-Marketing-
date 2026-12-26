// The lead's four rulings for the website copy, each tested both ways.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { register } from 'tsx/esm/api';
import { copyFaults, copyWordHits } from './lib/site-copy-gates.mjs';
import { copyRecord } from './lib/site-copy-record.mjs';
import { conceptOf } from './lib/concept-of.mjs';
import { madeSiteOrder } from './lib/made-site.mjs';
import { signedHeadlines } from './lib/signed-headlines.mjs';

register();
const c = await import('../packages/contract/src/index.ts');

const LONG = 'See complete business systems built for the work you do.';
const fails = (headline, signed, kind = 'ad') => c.marketingCdMath(kind,
  false,
  { hook: 10, arc: 10, brand: 10, copy: 10, restraint: 10 },
  c.marketingCdCount({ template: false, headline, ctas: [], copy: [],
    brief: [], focal: null, hasResult: false }), false,
  c.marketingCdSigned(headline, signed)).hardFails;

test('1 the signed headline alone may be eight words or more', () => {
  assert.deepEqual(fails(LONG, [LONG]), []);
  assert.match(fails(LONG, []).join(), /headline of 10 words/);
  assert.match(fails(`${LONG} Now.`, [LONG]).join(), /headline of 11/);
  assert.match(fails(LONG, ['Another line.']).join(), /headline of 10/);
  const bar = fs.readFileSync(
    'skills/creative-director/checklists/review-bar.md', 'utf8');
  assert.match(bar.replace(/\s+/g, ' '),
    /never fails by its word count alone/);
});

test('5bb: on a website no word count alone refuses a headline', () => {
  for (const kind of ['page']) {
    assert.deepEqual(fails(`${LONG} Now.`, [], kind), [], kind);
  }
  assert.match(fails(LONG, [], 'post').join(), /headline of 10/);
});

const ORDER = { client: 'demo' };
const FACTS = { audience: 'Brokers in the UAE', versions:
  { 'website-concept': 3 }, products: [{ used: ['home.png'] }],
  concept: { id: 'card-1', headline: { en: LONG }, leadBelief:
    'the software is the architecture.', motion: 'Screens rise in turn. '
    + 'Native scroll.', sectorPattern: 'proof-wall' } };

test('2 the outlook names no company; the case is the concept\'s', () => {
  const rivals = { readOn: '2026-12-21', rivals: [{ name: 'BigCo',
    line: 'BigCo leads with AI.' }], craft: [], outlook: '' };
  const got = copyRecord(ORDER, FACTS, rivals, []);
  assert.match(got.outlook, /1 of the biggest companies.*2026-12-21/);
  assert.doesNotMatch(got.outlook, /BigCo/);
  assert.match(copyRecord(ORDER, FACTS, { ...rivals, outlook:
    'BigCo shows one hero.' }, []).outlook, /^(?!.*BigCo)/);
  assert.match(copyRecord(ORDER, FACTS, { rivals: [], craft: [] }, [])
    .outlook, /^Not applicable: .*4yj/);
  for (const part of ['Hook', 'Who stops', 'Why stay', 'Share', 'Origin',
    'Pattern and asset']) assert.ok(got.attentionCase.includes(part), part);
  assert.match(got.attentionCase, /Screens rise in turn/);
});

const price = (text, quotes) => copyFaults({ x: text }, { quotes })
  .map((f) => f.fault).join();

// 5br: a price word is a note to the rule read; a figure still refuses
const noted = (text) => copyWordHits(text).map((h) => h.why).join();

test('3 insurers\' price quotes are a feature, not a price', () => {
  assert.equal(price('اجمعوا عروض الأسعار من شركات التأمين.', true), '');
  assert.match(noted('اجمعوا عروض الأسعار من شركات التأمين.'),
    /a price word/);
  for (const bad of ['عروض أسعارنا متاحة.', 'أسعارنا مناسبة.',
    'سعر خاص.']) {
    assert.match(noted(bad), /a price word/, bad);
  }
  assert.match(price('عروض الأسعار من 500 درهم.', true), /a price/);
});

test('4 records: the Arabic gate, sources and cultural review', () => {
  const got = copyRecord(ORDER, FACTS, { rivals: [], craft: [] },
    ['gate-page-abc']);
  assert.match(got.records, /gate-page-abc/);
  assert.match(got.records, /home\.png/);
  assert.match(got.records, /Cultural review: /);
});

test('1 the judge reads the headline from the signed order only',
  async () => {
  const { file, order } = await madeSiteOrder();
  order.signed = [...(order.signed ?? []), 'website-concept'];
  fs.writeFileSync(file, JSON.stringify(order));
  const concept = conceptOf(order);
  const [signed] = concept.headline.split(' / ');
  assert.ok(signedHeadlines(file).includes(signed));
  // the client changed a word after signing (LEDGER 4zc): the judge reads
  // the words that stand now, never the ones replaced
  const now = signed.replace('Software', 'Systems');
  const later = { from: { en: signed }, to: { en: now }, by: 'The client',
    on: '2026-12-12' };
  fs.writeFileSync(file, JSON.stringify({ ...order, wording: [later] }));
  assert.ok(signedHeadlines(file).includes(now));
  assert.ok(!signedHeadlines(file).includes(signed));
  assert.deepEqual(signedHeadlines(undefined), []);
  const v = c.marketingCdFaultsOf({ headline: LONG, ctas: [], copy: [],
    facts: [], results: [], focal: null, signedHeadlines: [LONG] }, false);
  assert.deepEqual(v.signed, [LONG]);
});
