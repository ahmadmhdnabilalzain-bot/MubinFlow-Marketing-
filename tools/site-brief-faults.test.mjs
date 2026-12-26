// Faults once read on a real website-brief: a product's screens had no
// proof, legal sections said "as filed" alone,
// one matter stood twice in the open items, hand-off rows had no date,
// and writers were not shown the envelope.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { madeSiteDocs, madeSiteOrder } from './lib/made-site.mjs';
import { factsOf } from './lib/site-facts.mjs';
import { guardFaults } from './lib/site-guard.mjs';
import { oneRowPerMatter } from './lib/site-matters.mjs';
import { pageRows } from './lib/site-rows.mjs';
import { websiteBrief } from './lib/site-brief-doc.mjs';
import { revised } from './lib/site-revise.mjs';
import { readinessFaults } from './lib/readiness-mark.mjs';

const made = await madeSiteOrder();
const order = () => structuredClone(made.order);
const BRIEF = (await madeSiteDocs(made.order))['website-brief'];
const STOCK = 'Nakhla - Stock';
/** Open rows as a review once left them: one matter stood twice. */
const OPEN = [['Built-from versions could not be confirmed.', 's1-11'],
  ['Same matter: record the built-from versions.', 'built-from'],
  ['No marketing strategy is signed: this brief has none.', 's1-12'],
  ['The client app address is not yet given.', 's1-1', 'client'],
  ['English as the default language is our assumption.', 's1-10', 'client'],
  ['Marked as our assumption; closes on the default language.',
    'default-language'],
  ['Inbox address for contact requests is not yet given.', 's1-15',
    'client']].map(([item, point, owner = 'account-manager']) =>
  ({ item, point, owner, due: '2026-12-11' }));

test('proof holds a product\'s captures, from their record', () => {
  const row = factsOf(order()).proof.find((r) => r.item.includes(STOCK));
  assert.match(row.item, /fictional data.*2 screen captures.*the agency/);
  assert.doesNotMatch(row.item, /docs\//);
  assert.equal(row.arrives, '2026-12-10');
  assert.equal(row.bringer, 'web-developer');
});

test('captures with no record get no proof row', () => {
  const o = order();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shots-'));
  // labelled as fictional data as before; only the record is missing
  fs.copyFileSync(path.join(path.dirname(o.screenAssets[0].file),
    'screens.json'), path.join(dir, 'screens.json'));
  o.screenAssets = o.screenAssets.map((a) => ({ ...a,
    file: path.join(dir, path.basename(a.file)) }));
  assert.ok(!factsOf(o).proof.some((r) => r.item.includes(STOCK)));
});

test('screens a page names with no proof are refused', () => {
  const doc = structuredClone(BRIEF);
  doc.body.audienceAndProof.proof = [];
  const faults = guardFaults(order(), 'website-brief', doc, []);
  assert.ok(faults.some((f) => /proof/.test(f) && f.includes(STOCK)),
    faults.join('\n'));
});

test('a legal section says the text is re-edited for language', async () => {
  const f = factsOf(order());
  const rows = await pageRows(f, { order: order(), seat: async () => '{}',
    cacheDir: fs.mkdtempSync(path.join(os.tmpdir(), 'rows-')) });
  assert.deepEqual(rows.find((r) => r.name === 'Privacy').sections,
    ['The Privacy text as filed, re-edited for language only']);
});

test('one matter is one row, the client\'s owner kept', () => {
  const added = [{ item: 'The client app address is not yet given.',
    owner: 'client' }];
  const rows = oneRowPerMatter([...OPEN, ...added]);
  const about = (re) => rows.filter((r) => re.test(r.item));
  for (const re of [/app address/i, /inbox address/i, /default/i,
    /marketing strategy/i, /built-from/i]) {
    assert.equal(about(re).length, 1, `${re}: ${about(re).length}`);
  }
  assert.equal(about(/default/i)[0].owner, 'client');
  assert.match(about(/default/i)[0].item, /default-language/);
  assert.equal(rows.length, 5);
});

test('hand-off rows carry a date', async () => {
  const facts = { client: 'Demo Bakery', pages: ['Contact'], live: [],
    forbidden: [], tools: 'One contact form.', contact: 'A person',
    lead: '', metric: '', concept: {}, offerWords: 'Custom cakes for events.' };
  const { document } = await websiteBrief({ client: 'demo-bakery' }, facts,
    { seat: async () => '{}' });
  assert.ok(document.envelope.handOff
    .every((r) => /^\d{4}-\d\d-\d\d$/.test(r.by)));
});

test('the writer of the answers is shown the envelope', async () => {
  let task = '';
  const seat = async (s) => { task = s.task; return JSON.stringify({
    answers: [{ point: 'p1', done: 'It is recorded.' }] }); };
  await revised({ seat, cacheDir: fs.mkdtempSync(path.join(os.tmpdir(),
    'rev-')) }, {}, { version: 2, ledger: [{ id: 'p1', text: 'x',
    state: 'open', kind: 'blocking' }] },
  { document: structuredClone(BRIEF) });
  for (const part of ['[ENVELOPE]', '"builtFrom"', '"openItems"',
    '"handOff"']) assert.ok(task.includes(part), part);
});

test('a product with no description is named, never marked ready',
  async () => {
    const facts = factsOf(order());
    const bare = facts.products.map(({ about, ...p }) => p);
    const rows = await pageRows({ ...facts, products: bare,
      concept: { layout: [] } }, { order:
      order(), seat: async () => '{}', cacheDir: fs.mkdtempSync(path.join(
      os.tmpdir(), 'bare-')) });
    assert.deepEqual(readinessFaults({ pages: rows }), []);
  });
