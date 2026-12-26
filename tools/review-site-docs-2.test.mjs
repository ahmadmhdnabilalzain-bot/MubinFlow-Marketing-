import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { guardFaults } from './lib/site-guard.mjs';
import { ownerTermsFaults } from './lib/owner-terms-gate.mjs';
import { makerCredits } from './lib/maker-credit.mjs';
import { copyFaults } from './lib/site-copy-gates.mjs';
import { privacyFaults, privacyOf } from './lib/site-privacy.mjs';
import { pageRows } from './lib/site-rows.mjs';
import { envelopeOf } from './lib/site-doc-frame.mjs';
import { termFaults } from './lib/website-build-maker.mjs';

const ORDER = 'jobs/mubinflow-ae-site/order.json';
const LINE = 'MubinFlow is made by QuotesDone Technologies, Dubai, United '
  + 'Arab Emirates.';
// our own site: the brand rules run on our own texts and no client's
const facts = { ownBrand: true,
  footer: { lines: ['DET Licence', LINE] } };
const bare = (t) => copyFaults({ english: t }, facts)
  .filter((f) => /brand/.test(f.fault)).length;

test('only the whole signed maker line may name the brand alone', () => {
  assert.equal(bare(`Words.\n---\n${LINE}`), 0);
  for (const t of [LINE.slice(0, -1), 'MubinFlow is made by Acme.',
    `In short ${LINE}`, LINE.replace('.', ', and more.'),
    'MubinFlow is made for you.']) assert.ok(bare(t) > 0, t);
  assert.deepEqual(makerCredits(['DET Licence', LINE]), [LINE]);
});

test('without a signed footer the credit is refused', () => {
  assert.deepEqual(ownerTermsFaults(LINE, ['4sv']).map((f) => f.id), ['4sv']);
  assert.equal(termFaults(`<p>${LINE}</p>`, [], true).length, 1);
  assert.equal(termFaults(`<p>${LINE}</p>`, [LINE], true).length, 0);
  // a client's page is not held to our brand's spelling
  assert.equal(termFaults(`<p>${LINE}</p>`).length, 0);
});

test('our order rules never reach page text', () => {
  for (const t of ['You get two rounds of changes.', 'Ready within seven days.',
    'We reply within 1 working day.']) {
    assert.ok(copyFaults({ english: t }, {}).some((f) => /order rule/
      .test(f.fault)), t);
  }
});

const PRIVACY = 'This website sets no cookies. Kept for 12 months.';

test('a plan that contradicts the filed Privacy text is refused', () => {
  const legal = { privacy: { en: PRIVACY } };
  assert.deepEqual(privacyOf(legal), { noCookies: true, months: 12 });
  const plan = (banner, retentionMonths) => ({ consentPrivacy:
    { banner, retentionMonths } });
  assert.equal(privacyFaults(plan('No cookies are set.', 12), legal).length, 0);
  assert.equal(privacyFaults(plan('No marketing cookie.', 6), legal).length, 2);
});

test('a page names the screens the concept uses', async () => {
  const f = { pages: ['Marketing'], concept: { layout: [] }, client: 'Acme',
    products: [{ name: 'Acme - Marketing', kind: 'app', label: 'Start',
      screens: ['a.png', 'b.png'], used: ['a.png'] }] };
  const [row] = await pageRows(f, { seat: null });
  assert.match(row.screens[0], /used by the concept: a\.png$/);
  assert.match(row.screens[1], /also available: b\.png$/);
});

test('the website brief names the concept it was built from', () => {
  const e = envelopeOf('website-brief', { client: 'c' }, [],
    { 'website-concept': 33 });
  assert.deepEqual(e.builtFrom.at(-1), { artifact: 'website-concept',
    version: 33 });
});

test('a concept line that names the brand bare is reworded', async () => {
  const f = { pages: ['Home'], client: 'Acme', products: [],
    concept: { layout: ['What Acme is: a complete system'] } };
  const [row] = await pageRows(f, { seat: null });
  assert.deepEqual(row.sections, ['What the company is: a complete system']);
});

test('a reworded ban is refused', () => {
  // the order is in the repository: a missing one is a failure, not a pass
  assert.ok(fs.existsSync(ORDER), ORDER);
  const order = JSON.parse(fs.readFileSync(ORDER, 'utf8'));
  const doc = JSON.parse(fs.readFileSync(
    'lab/w-site-docs/samples/website-brief.json', 'utf8'));
  doc.body.limits.outOfScope = doc.body.limits.outOfScope
    .map((s) => s.replace(/^Any /, 'Allow any '));
  assert.match(guardFaults(order, 'website-brief', doc).join(), /ban "Any/);
});
