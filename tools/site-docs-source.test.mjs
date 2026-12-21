// The one source rule and the free guard of the website documents: a
// made-up business in the test kit, then the real order's returned v1.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { briefPages, needSentences, sourceOf } from './lib/site-source.mjs';
import { sized, whole } from './lib/site-sentences.mjs';
import { guardFaults } from './lib/site-guard.mjs';
import { ctxOf } from './lib/site-testkit.mjs';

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

test('nothing is cut: whole sentences, else the writer restates', async () => {
  assert.equal(whole(['One.'], ['Two.', 'Three.'], 9), 'One. Two.');
  assert.equal(whole(['A sentence too long.'], [], 5), null);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sized-'));
  const ctx = { ...ctxOf(dir), seat: async () => '{"text":"Short."}' };
  assert.equal(await sized(ctx, { products: [] }, { field: 'x', max: 10,
    must: ['A sentence that is far too long.'] }), 'Short.');
});

const ORDER = 'jobs/mubinflow-ae-site';
const docsIn = (v) => (!v || typeof v !== 'object' ? []
  : v.envelope?.artifact ? [v] : Object.values(v).flatMap(docsIn));
const stored = () => fs.readFileSync(`${ORDER}/order.json.store/store/`
  + 'mubinflow-ae-site.jsonl', 'utf8').split('\n').filter(Boolean)
  .flatMap((l) => docsIn(JSON.parse(l)));

test('the guard fails on the returned v1 of the real order', (t) => {
  if (!fs.existsSync(ORDER)) return t.skip('the order is not here');
  const order = JSON.parse(fs.readFileSync(`${ORDER}/order.json`, 'utf8'));
  const v1 = stored().findLast((d) => d.envelope.artifact === 'website-brief'
    && d.envelope.version === 1);
  const said = guardFaults(order, 'website-brief', v1).join('\n');
  for (const what of [/page "Marketing"/, /section "Vision"/,
    /footer line "MubinFlow is made by/, /ban "The short word/,
    /not a second goal/, /text is cut|purpose of Home is cut/]) {
    assert.match(said, what);
  }
});

test('the guard passes the four rebuilt samples', () => {
  if (!fs.existsSync(ORDER)) return;
  const order = JSON.parse(fs.readFileSync(`${ORDER}/order.json`, 'utf8'));
  for (const a of ['website-brief', 'measurement-plan',
    'arabic-brand-sheet', 'website-copy']) {
    const doc = JSON.parse(fs.readFileSync(
      `lab/w-site-docs/samples/${a}.json`, 'utf8'));
    assert.deepEqual(guardFaults(order, a, doc), [], a);
  }
});
