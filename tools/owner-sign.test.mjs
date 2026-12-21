// LEDGER 4te: the owner's two typed words as app functions. A copy of
// a real order in a temp folder (test word only; the live order is
// never signed here): wrong word refused, nothing changes, the view
// shows the brief first and the read-back only when current.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  ownerSign, ownerView, readBackCurrent,
} from './lib/owner-sign.mjs';

const REAL = new URL('../jobs/fixtures/site-order-awaiting-brief/',
  import.meta.url)
  .pathname;

function copyOrder() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'osign-'));
  fs.cpSync(REAL, d, { recursive: true });
  const f = path.join(d, 'order.json');
  const o = JSON.parse(fs.readFileSync(f, 'utf8'));
  // the copy's own paths
  const fix = (x) => (typeof x === 'string'
    ? x.replace(/^jobs\/mubinflow-ae-site\//, `${d}/`) : x);
  o.awaiting = (o.awaiting ?? []).map((a) => ({ ...a, doc: fix(a.doc) }));
  fs.writeFileSync(f, JSON.stringify(o, null, 2));
  return f;
}

test('the view shows the brief first, the read-back page not yet', () => {
  const v = ownerView(copyOrder());
  assert.equal(v.next, 'sign-brief');
  assert.equal(v.brief.version, 8);
});

test('a wrong word signs nothing', async () => {
  const f = copyOrder();
  const before = fs.readFileSync(f, 'utf8');
  const r = await ownerSign(f, 'brief', { typed: 'banana', by: 'Owner' });
  assert.equal(r.ok, false);
  assert.ok(r.lines.some((l) => l.startsWith('REFUSED')));
  assert.equal(fs.readFileSync(f, 'utf8'), before);
});

test('the read-back refuses a word while the page is not current', async () => {
  const f = copyOrder();
  const r = await ownerSign(f, 'readback', { typed: 'Confirmed',
    by: 'Owner' });
  assert.equal(r.ok, false);
  assert.match(r.lines[0], /not ready/);
});

test('a page made before the brief was signed is not current', () => {
  const o = { readBack: { status: 'awaiting-client',
    at: '2026-12-20T05:00:00.000Z' }, awaiting: [],
  records: [{ artifact: 'client-brief', kind: 'sign-off', typed: 'x',
    at: '2026-12-20T10:00:00.000+04:00' }] };
  assert.equal(readBackCurrent(o), false);
  o.readBack.at = '2026-12-20T07:00:00.000Z';
  assert.equal(readBackCurrent(o), true);
});

test('the right word signs the brief in the copy, history logged', async () => {
  const f = copyOrder();
  const r = await ownerSign(f, 'brief', { typed: 'Confirmed',
    by: 'Test owner' });
  assert.equal(r.ok, true, r.lines.join('\n'));
  const o = JSON.parse(fs.readFileSync(f, 'utf8'));
  assert.ok(o.signed.includes('client-brief'));
  assert.ok(!o.awaiting.some((a) => a.artifact === 'client-brief'));
  assert.equal(ownerView(f).next, 'readback-pending');
  const j = fs.readFileSync(path.join(`${f}.store`, 'store',
    `${o.client}.jsonl`), 'utf8');
  assert.match(j, /approved client-brief/);
});
