// Live mark, signed names and shared amendments (LEDGER 4qa, 4py c):
// a product the order's record has as live shows a Live mark, a not-live
// one never does; the family file keeps the signed names; the order's
// amendments reach every agent through the order context.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { suiteRecordOf } from './lib/visual-flow-council.mjs';
import { suiteProblems } from './lib/concept-facts.mjs';
import { orderContext } from './lib/order-context.mjs';
import { family } from './lib/family.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'live-mark-'));
const file = path.join(dir, 'client-brief.json');
fs.writeFileSync(file, JSON.stringify({ body: {
  offerAndSalesProcess: { heroStock: [
    { product: 'MubinFlow for Insurance Brokers', inStock: true },
    { product: 'MubinFlow Marketing', inStock: false }] },
  snapshot: { serviceLines: ['Legal (coming soon)'] } } }));
const order = (amendments = []) => ({ job: 'agency-only', amendments,
  records: [{ artifact: 'client-brief', files: [file] }] });
const INS = 'MubinFlow for Insurance Brokers';
const MKT = 'MubinFlow Marketing';
const concept = (how, over = {}) => ({ id: 'c1', suite: { live: [INS],
  next: [MKT], coming: ['Legal'], how, ...over } });
const GOOD = 'Insurance Brokers shows a Live mark. Legal shows a Coming '
  + 'soon mark.';
const problems = (c, o = order()) => suiteProblems(c, suiteRecordOf(o))
  .join('\n');

test('4qa: a live product with its Live mark passes', () => {
  assert.equal(problems(concept(GOOD)), '');
  assert.equal(problems(concept('Each live product shows a Live mark. '
    + 'Legal shows a Coming soon mark.')), '');
});

test('4qa: a live product without a Live mark is refused', () => {
  assert.match(problems(concept('Legal shows a Coming soon mark.')),
    /carry no Live mark/);
  assert.match(problems(concept('No Live mark anywhere. Legal shows a '
    + 'Coming soon mark.')), /carry no Live mark/);
});

test('4qa: a next product with a Live mark is refused', () => {
  assert.match(problems(concept(`${GOOD} Marketing shows a Live mark.`)),
    /MubinFlow Marketing is not live in the signed brief/);
  assert.match(problems(concept(`${GOOD} Marketing, marked Live.`)),
    /MubinFlow Marketing is not live/);
});

test('4qa: a coming product with a Live mark is refused', () => {
  assert.match(problems(concept(`${GOOD} Legal also shows a Live mark.`)),
    /Legal is not live in the signed brief/);
  assert.match(problems(concept('Coming products show a Live mark.')),
    /given to products that are not live/);
});

test('4qa: an amended status change moves the mark requirement', () => {
  const amend = [{ date: '2026-12-15', by: 'owner', said: 'Marketing is '
    + 'live now', changes: [{ kind: 'product', action: 'change',
      name: MKT, status: 'live' }] }];
  const was = concept('Insurance Brokers shows a Live mark.');
  assert.equal(problems(was), '');
  const moved = { live: [INS, MKT], next: [] };
  assert.match(problems(concept(was.suite.how, moved), order(amend)),
    /MubinFlow Marketing is live in the signed brief and has no Live/);
  const now = concept('Insurance Brokers and Marketing show a Live '
    + 'mark.', { live: [INS, MKT], next: [] });
  assert.equal(problems(now, order(amend)), '');
  assert.match(problems(now), /MubinFlow Marketing is not live in the/);
});

test('4sv, 4sx: the family file has the product names and states', () => {
  const p = family().products;
  assert.deepEqual(p.slice(0, 2).map((x) => [x.name, x.state]),
    [['MubinFlow - Insurance Brokers', 'live'],
      ['MubinFlow - Marketing', 'live']]);
  assert.deepEqual(p.slice(2).map((x) => x.state),
    Array(6).fill('coming'));
  assert.equal(p[2].name, 'MubinFlow - Projects Management');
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
