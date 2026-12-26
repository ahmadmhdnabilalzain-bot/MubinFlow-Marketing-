// The one source rule and the free guard of the website documents: a
// made-up business in the test kit, then a whole made order's documents.
import test from 'node:test';
import assert from 'node:assert/strict';
import { briefPages, needSentences, sourceOf } from './lib/site-source.mjs';
import { whole } from './lib/site-sentences.mjs';
import { guardFaults } from './lib/site-guard.mjs';
import { ctxOf } from './lib/site-testkit.mjs';
import { madeSiteDocs, madeSiteOrder } from './lib/made-site.mjs';

const BRIEF = { sectorWords: 'Cakes and classes.',
  snapshot: { business: 'Sources: Amendments 1 to 2. Pages: Home, Bake - '
    + 'Box, About (with a Story section), Contact; in English.',
  revenueDrivers: ['Box orders by form request', 'Classes paid in the app'] },
  brandAndAssets: { forbiddenClaims: ['Any price',
    'The word cheap as the headline idea'] },
  constraintsAndPermits: { claimsRestrictions: [
    'Demo Box leads to a contact form for an inquiry'] },
  offerAndSalesProcess: { heroStock: [] } };
const SAID = (name, action, n) => Array.from({ length: n }, () => ({
  said: 'x', changes: [] })).concat({ said: `${action} ${name}`,
  changes: [{ kind: 'page', action, name }] });
const src = (amendments) => sourceOf({ brief: BRIEF, live: ['Demo Box'],
  order: { amendments }, deliverables: ['Footer: "Made by Demo." No VAT.',
    'Demo Box page, with "Book a tasting" going to Contact'] });

test('pages, sections, footer, bans and actions come from the brief', () => {
  const s = src([]);
  assert.deepEqual(s.pages, ['Home', 'Bake - Box', 'About', 'Contact']);
  assert.deepEqual(s.sections.About.map((x) => x.name), ['Story']);
  assert.deepEqual(s.footer.lines, ['Made by Demo.']);
  assert.equal(s.bans[1], 'The word cheap as the lead idea');
  assert.equal(s.products[0].label, 'Book a tasting');
  assert.equal(briefPages({}).length, 0);
});

test('a later amendment against the signed brief is refused with both', () => {
  const [fault] = src(SAID('Shop', 'add', 2)).conflicts;
  assert.match(fault, /Pages: Home[\s\S]*add Shop/);
  // one the brief already includes is not a conflict
  assert.deepEqual(src(SAID('Shop', 'add', 0)).conflicts, []);
});

test('the approval promise is kept apart from the need', () => {
  const got = needSentences('built here; the client approves every piece');
  assert.deepEqual(got, { need: 'Built here.',
    approval: 'The client approves every piece.' });
});

test('nothing is cut: every sentence is kept, however long (4za)', () => {
  const long = `${'A sentence that goes on. '.repeat(80)}`.trim();
  assert.equal(whole(['One.'], ['Two.', 'Three.']), 'One. Two. Three.');
  assert.equal(whole([long]), long);
});

const made = await madeSiteOrder();
const DOCS = await madeSiteDocs(made.order);

test('the guard fails on a returned brief that lost signed lines', () => {
  const doc = structuredClone(DOCS['website-brief']);
  const { body } = doc;
  body.pages = body.pages.filter((p) => p.name !== 'Stock');
  body.pages.find((p) => p.name === 'About').sections.pop();
  body.pages[0].purpose = 'We build booking and';
  body.limits.tech = body.limits.tech.replace('DET Licence No. 7001234', '');
  body.limits.outOfScope = [];
  body.goals = body.goals.filter((g) => g.primary);
  const said = guardFaults(made.order, 'website-brief', doc).join('\n');
  for (const what of [/page "Stock"/, /Vision or named section of About/,
    /footer line "DET/, /ban "No cure/, /not a second goal/,
    /purpose of Home is cut/]) {
    assert.match(said, what);
  }
});

test('the guard passes the four documents as made', () => {
  for (const [name, doc] of Object.entries(DOCS)) {
    assert.deepEqual(guardFaults(made.order, name, doc), [], name);
  }
});
