// Readiness marks, signed names, shared amendments (LEDGER 5bk, 4py c):
// no product carries a mark; the family file keeps the signed names and the
// order's amendments reach every agent through the order context.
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
const GOOD = 'Each product is named with its action.';
const problems = (c, o = order()) => suiteProblems(c, suiteRecordOf(o))
  .join('\n');

test('5bk: a concept with no readiness mark passes', () => {
  assert.equal(problems(concept(GOOD)), '');
});

test('5bk: a concept marking a product live or coming soon is refused',
  () => {
    for (const how of ['Insurance Brokers shows a Live mark.',
      `${GOOD} Marketing, marked Live.`, 'Legal shows a Coming soon mark.',
      'Coming products show a Live mark.']) {
      assert.match(problems(concept(how)), /carries no mark/, how);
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
