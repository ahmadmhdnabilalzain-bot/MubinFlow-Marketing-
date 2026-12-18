// The MubinFlow family as code (LEDGER 4ih, 4ir, 4is): the six coming
// names reach our own site's council record, and a concept is refused
// that misnames, decorates or mis-states a coming-soon product.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { suiteRecordOf } from './lib/visual-flow-council.mjs';
import { suiteProblems } from './lib/concept-facts.mjs';
import { comingNames, family, comingNever } from './lib/family.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'family-'));
const file = path.join(dir, 'client-brief.json');
fs.writeFileSync(file, JSON.stringify({ body: {
  offerAndSalesProcess: { heroStock: [
    { product: 'MubinFlow - Insurance Brokers', inStock: true },
    { product: 'MubinFlow - Marketing', inStock: false }] },
  snapshot: { serviceLines: ['Six sector products (coming soon)'] } } }));
const recs = [{ artifact: 'client-brief', files: [file] }];
const COMING = comingNames();
// our own site is a client like any: its six names come from its
// amendment (LEDGER 4py), the owner's answer of the family file
const amendments = [{ date: '2026-12-14', by: 'MubinFlow owner',
  said: '6 coming soon products', changes: COMING.map((name) => ({
    kind: 'product', action: 'add', name, status: 'coming' })) }];
const own = () => suiteRecordOf({ job: 'agency-only', records: recs,
  amendments });
const concept = (over = {}) => ({ id: 'c1', suite: {
  live: ['MubinFlow - Insurance Brokers'],
  next: ['MubinFlow - Marketing'], coming: COMING,
  how: 'Each live product shows a Live mark. Six names in a row, each '
    + 'with a Coming soon mark.', ...over } });
const problems = (c) => suiteProblems(c, own()).join('\n');

test('the family file holds eight products and the 4is rule', () => {
  assert.equal(family().products.length, 8);
  assert.equal(COMING.length, 6);
  assert.deepEqual(comingNever(), ['description', 'button', 'link',
    'action', 'hover']);
});

test('an own-site order names the six from its amendment', () => {
  const r = own();
  assert.deepEqual(r.coming, COMING);
  assert.equal(r.comingCount, 6);
  assert.deepEqual(r.live, ['MubinFlow - Insurance Brokers']);
  assert.deepEqual(r.next, ['MubinFlow - Marketing']);
});

test('a client order takes names from its own brief, not ours', () => {
  const f2 = path.join(dir, 'client-named.json');
  fs.writeFileSync(f2, JSON.stringify({ body: {
    offerAndSalesProcess: { heroStock: [{ product: 'A', inStock: true }] },
    snapshot: { serviceLines: ['Cakes (coming soon)'] } } }));
  const r = suiteRecordOf({ job: 'client', records: [{
    artifact: 'client-brief', files: [f2] }] });
  assert.deepEqual(r.coming, ['Cakes']);
});

test('a faithful own-site concept passes', () => {
  assert.equal(problems(concept()), '');
});

test('a missing or misnamed coming product is refused', () => {
  assert.match(problems(concept({ coming: COMING.slice(1) })),
    /MubinFlow - Projects Management is coming soon and the concept/);
  assert.match(problems(concept({ coming: [...COMING.slice(1),
    'MubinFlow - Payroll'] })), /"MubinFlow - Payroll" is not in the/);
});

test('a coming product with a description, button or link is refused',
() => {
  for (const f of ['description', 'button', 'link', 'action']) {
    const coming = [{ name: COMING[0], [f]: 'x' }, ...COMING.slice(1)];
    assert.match(problems(concept({ coming })),
      new RegExp(`carries ${f}; a coming-soon card is name and mark`));
  }
  assert.match(problems(concept({ how: 'Coming cards each get a '
    + '"Notify me" button.' })), /more than name and mark/);
});

test('a not-live product shown as live is refused', () => {
  const live = ['MubinFlow - Insurance Brokers', 'MubinFlow - Legal'];
  assert.match(problems(concept({ live })),
    /"MubinFlow - Legal" is not live yet, shown as live/);
  const marketing = ['MubinFlow - Insurance Brokers',
    'MubinFlow - Marketing'];
  assert.match(problems(concept({ live: marketing, next: [] })),
    /Marketing" is not live yet, shown as live/);
});

const withLines = (lines) => {
  const f = path.join(dir, `brief-${lines.length}.json`);
  fs.writeFileSync(f, JSON.stringify({ body: {
    offerAndSalesProcess: { heroStock: [
      { product: 'A', inStock: true }] },
    snapshot: { serviceLines: lines } } }));
  return [{ artifact: 'client-brief', files: [f] }];
};

test('am-13: a client brief that counts coming products is a fault',
() => {
  const counted = withLines(['Six sector products (coming soon)']);
  assert.throws(() => suiteRecordOf({ job: 'client', records: counted }),
    /without naming them.*ask the client for the names/);
  assert.throws(() => suiteRecordOf({ records: counted }), /am-13/);
  // our own site is no exception: it throws without its amendment
  assert.throws(() => suiteRecordOf({ job: 'agency-only',
    records: counted }), /am-13/);
  assert.deepEqual(suiteRecordOf({ job: 'agency-only',
    records: counted, amendments }).coming, COMING);
  const named = withLines(['Legal (coming soon)', 'F&B (coming soon)']);
  assert.deepEqual(suiteRecordOf({ job: 'client', records: named })
    .coming, ['Legal', 'F&B']);
});

test('am-13: the intake gate asks for the names before signing',
async () => {
  const { signedIntakeProblems } = await import(
    './lib/intake-gate.mjs');
  const { signedIntake } = await import('./lib/intake-testkit.mjs');
  const sign = (serviceLines) => signedIntakeProblems(signedIntake({
    brief: { 'The business': 'A bakery.', serviceLines } })).join('|');
  assert.match(sign(['Six sector products (coming soon)']),
    /counts a group without naming each one: ask the client/);
  assert.doesNotMatch(sign(['Legal (coming soon)']), /counts a group/);
});

test('am-13: the contract and the gate hold the same rule', async () => {
  const { register } = await import('tsx/esm/api');
  register();
  const ts = await import(
    '../packages/contract/src/marketing-counted-group.ts');
  const { isCountedGroup } = await import('./lib/counted-group.mjs');
  for (const l of ['Six sector products (coming soon)', '3 packages',
    'Legal (coming soon)', 'Coming soon: Legal, F&B', 'Several services',
    'Insurance Brokers system (live)', 'One landing page']) {
    assert.equal(isCountedGroup(l), ts.isCountedGroup(l), l);
  }
});
