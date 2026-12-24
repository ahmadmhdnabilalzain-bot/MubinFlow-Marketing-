// No live mark, signed names and shared amendments (LEDGER 5bk, 4py c):
// no product carries a mark; the family file keeps the signed names; the order's
// amendments reach every agent through the order context.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { suiteRecordOf } from './lib/visual-flow-council.mjs';
import { suiteProblems } from './lib/concept-facts.mjs';
import { DESIGN_NOTE } from './lib/make-concept.mjs';
import { productName } from './lib/site-build/stage.mjs';
import { orderContext } from './lib/order-context.mjs';
import { family } from './lib/family.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'live-mark-'));
const file = path.join(dir, 'client-brief.json');
fs.writeFileSync(file, JSON.stringify({ body: {
  offerAndSalesProcess: { heroStock: [
    { product: 'MubinFlow for Insurance Brokers', inStock: true },
    { product: 'MubinFlow Marketing', inStock: false }] },
  snapshot: { serviceLines: ['Legal (coming soon)'] } } }));
const wholePagePrompts = () => ['tools/lib/concept-expand.mjs',
  'tools/lib/concept-card-lines.mjs'].map((f) => fs.readFileSync(f,
  'utf8'));
const order = (amendments = []) => ({ job: 'agency-only', amendments,
  records: [{ artifact: 'client-brief', files: [file] }] });
const INS = 'MubinFlow for Insurance Brokers';
const MKT = 'MubinFlow Marketing';
const concept = (how, over = {}) => ({ id: 'c1', suite: { live: [INS],
  next: [MKT], coming: ['Legal'], how, ...over } });
const BARE = 'Each product by name with its action.';
const problems = (c, o = order()) => suiteProblems(c, suiteRecordOf(o))
  .join('\n');

// LEDGER 5bk replaced 4qa's mark: no product carries one.
test('5bk: no concept is asked for a live or coming-soon mark', () => {
  assert.equal(problems(concept(BARE)), '');
  assert.doesNotMatch(problems(concept('No mark anywhere.')), /mark/i);
});

test('5bk: a built product name carries no live or coming-soon mark',
  () => {
    const g = { product: { en: INS }, live: { en: 'Live' },
      soon: { en: 'Coming soon' } };
    const html = productName(g, 'en', 'h2');
    assert.doesNotMatch(html, /\blive\b|coming soon|st-live/i);
    assert.match(html, /Insurance/);
  });

test('5bk: the maker prompts ask for no mark', () => {
  for (const text of [DESIGN_NOTE, ...wholePagePrompts()]) {
    assert.doesNotMatch(text,
      /shows a (Live|Coming soon) mark|A Live mark|its Live mark/);
  }
});

test('4sv, 4sx: the family file has the product names and states', () => {
  const p = family().products;
  assert.deepEqual(p.slice(0, 3).map((x) => [x.name, x.state]),
    [['MubinFlow - Insurance Brokers', 'live'],
      ['MubinFlow - Marketing', 'live'],
      ['MubinFlow - Projects', 'live']]);
  assert.deepEqual(p.slice(3).map((x) => x.state),
    Array(5).fill('coming'));
});

test('4py: the order context carries the amendments', () => {
  const none = orderContext(order());
  assert.match(none, /Amendments[^\n]*: none recorded/);
  const amend = [{ date: '2026-12-15', by: 'owner', said: 'Add a '
    + 'shop page', changes: [{ kind: 'page', action: 'add',
    name: 'Shop' }] }];
  const got = orderContext(order(amend));
  assert.match(got, /Amendment 1, 2026-12-15, by owner/);
  assert.match(got, /Client said: Add a shop page/);
  assert.doesNotMatch(got, /Amendments[^\n]*: none recorded/);
});
