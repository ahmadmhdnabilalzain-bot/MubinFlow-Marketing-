process.env.MF_USAGE_SERVICE ??= 'website';
// A client amends an open order (LEDGER 4py): the command records the
// change with the client's words, and the suite the concepts are judged
// against applies it over the signed brief, for every client.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { suiteRecordOf } from './lib/visual-flow-council.mjs';
import { amendmentsText } from './lib/visual-flow-amend.mjs';
import { comingNames } from './lib/family.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tool = path.join(root, 'tools/visual-flow.mjs');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'amend-'));
const put = (name, v) => {
  const f = path.join(dir, name);
  fs.writeFileSync(f, typeof v === 'string' ? v : JSON.stringify(v));
  return f;
};
const flow = (...a) => spawnSync('node', [tool, ...a], { encoding: 'utf8' });
const COMING = comingNames();
const coming = { changes: COMING.map((name) => ({ kind: 'product',
  action: 'add', name, status: 'coming' })) };
let n = 0;
/** A fresh open order of our own site, and its path. */
function openOrder() {
  const file = path.join(dir, `o${n += 1}`, 'order.json');
  fs.mkdirSync(path.dirname(file));
  const brief = put(`brief${n}.md`, '# a written brief');
  const r = flow('init', file, '--job', 'agency-only', '--stand-in-brief',
    brief, '--sector', 'consultancy', '--languages', 'en,ar');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  return file;
}
const amend = (file, said, by, changes) => flow('amend', file, '--said',
  said, '--by', by, '--changes', put(`c${n += 1}.json`, changes));
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const WORDS = '5 coming soon products and 3 live ("verbatim")';
const brief = (lines, extra = {}) => {
  const f = put(`brief-${n += 1}.json`, { body: {
    offerAndSalesProcess: { heroStock: [
      { product: 'A', inStock: true }, { product: 'B', inStock: false }] },
    snapshot: { serviceLines: lines } } });
  return { records: [{ artifact: 'client-brief', files: [f] }], ...extra };
};
const amendment = (changes) => ({ date: '2026-12-14', by: 'x',
  said: 's', changes });
const prod = (action, name, more = {}) => ({ kind: 'product', action,
  name, ...more });

test('4py: the command records an amendment, words verbatim', () => {
  const file = openOrder();
  const hist = path.join(`${file}.store`, 'store');
  const r = amend(file, WORDS, 'MubinFlow owner', coming);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const [a] = read(file).amendments;
  assert.equal(a.said, WORDS);
  assert.equal(a.by, 'MubinFlow owner');
  assert.match(a.date, /^\d{4}-\d\d-\d\d$/);
  assert.equal(a.changes.length, 5);
  // the job's history in the store holds it, as signoff's does
  const text = fs.readdirSync(hist).map((f) => fs.readFileSync(
    path.join(hist, f), 'utf8')).join('');
  assert.match(text, /"kind":"order-file","ref":"amendment-1"/);
  const again = amend(file, 'one more', 'MubinFlow owner', { changes: [
    prod('remove', COMING[0])] });
  assert.equal(again.status, 0);
  assert.equal(read(file).amendments.length, 2);
  assert.match(amendmentsText(read(file)), /Client said: one more/);
});

test('4py: refused input changes nothing', () => {
  const file = openOrder();
  const was = fs.readFileSync(file, 'utf8');
  const ok = [prod('add', 'Cakes', { status: 'coming' })];
  const cases = [
    [' ', 'x', { changes: ok }, /needs --said/],
    ['said', '', { changes: ok }, /needs --by/],
    ['said', 'x', { changes: [] }, /non-empty/],
    ['said', 'x', { changes: [prod('add', ' ')] }, /names no item/],
    ['said', 'x', { changes: [{ kind: 'logo', action: 'add',
      name: 'A' }] }, /kind must be one of/],
    ['said', 'x', { changes: [prod('rename', 'A')] },
      /action must be one of/],
    ['said', 'x', { changes: [prod('add', 'A', { status: 'soon' })] },
      /status must be one of/],
    ['said', 'x', { changes: [prod('add', 'A', { price: 1 })] },
      /unknown field "price"/],
  ];
  for (const [said, by, changes, why] of cases) {
    const r = amend(file, said, by, changes);
    assert.equal(r.status, 1, why);
    assert.match(r.stdout, why);
    assert.equal(fs.readFileSync(file, 'utf8'), was);
  }
  const gone = flow('amend', file, '--said', 'x', '--by', 'y',
    '--changes', path.join(dir, 'missing.json'));
  assert.match(gone.stdout, /cannot be read/);
  assert.equal(fs.readFileSync(file, 'utf8'), was);
});

test('4py: suiteRecordOf applies add, change and remove by name', () => {
  const lines = ['Legal (coming soon)'];
  const r = suiteRecordOf(brief(lines, { amendments: [amendment([
    prod('add', 'C', { status: 'live' }),
    prod('add', 'D', { status: 'next' }),
    prod('add', 'E', { status: 'coming' }),
    prod('remove', 'B'),
    { kind: 'page', action: 'add', name: 'Blog', status: 'live' }])] }));
  assert.deepEqual(r.live, ['A', 'C']);
  assert.deepEqual(r.next, ['D']);
  assert.deepEqual(r.coming, ['Legal', 'E']);
  assert.equal(r.comingCount, 2);
});

test('4py: a status change moves a product, a rename keeps its place',
() => {
  const r = suiteRecordOf(brief(['Legal (coming soon)'], { amendments: [
    amendment([prod('change', 'Legal', { status: 'live' }),
      prod('change', 'A2', { was: 'A' }),
      prod('keep', 'B')])] }));
  assert.deepEqual(r.live, ['A2', 'Legal']);
  assert.deepEqual(r.next, ['B']);
  assert.deepEqual(r.coming, []);
});

test('4py: a counted line is resolved by amendments naming them', () => {
  const r = suiteRecordOf(brief(['Six sector products (coming soon)'], {
    amendments: [amendment(coming.changes)] }));
  assert.deepEqual(r.coming, COMING);
  assert.equal(r.comingCount, 5);
});

test('4py: a counted line still throws without such an amendment', () => {
  const counted = ['Six sector products (coming soon)'];
  assert.throws(() => suiteRecordOf(brief(counted)), /am-13/);
  assert.throws(() => suiteRecordOf(brief(counted, { amendments: [
    amendment([prod('add', 'C', { status: 'live' })])] })), /am-13/);
});

test('4py: our own site gets its coming five only from an amendment', () => {
  const counted = ['Six sector products (coming soon)'];
  assert.throws(() => suiteRecordOf(brief(counted,
    { job: 'agency-only' })), /am-13/);
  const own = brief(['Legal (coming soon)'], { job: 'agency-only' });
  assert.deepEqual(suiteRecordOf(own).coming, ['Legal']);
  const r = suiteRecordOf(brief(counted, { job: 'agency-only',
    amendments: [amendment(coming.changes)] }));
  assert.deepEqual(r.coming, COMING);
});
