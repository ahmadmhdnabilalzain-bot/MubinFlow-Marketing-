// LEDGER 4te: the owner's two typed words as app functions, on the made
// order in a temp folder (test word only): wrong word refused, nothing
// changes, the view shows the brief first and the read-back only when
// current.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ownerSign, ownerView, readBackCurrent,
} from './lib/owner-sign.mjs';
import { briefOf } from './lib/model-door.mjs';
import { madeAwaitingBrief } from './lib/made-order.mjs';

const copyOrder = async () => (await madeAwaitingBrief()).file;

test('the view shows the brief first, the read-back page not yet', async () => {
  const v = ownerView(await copyOrder());
  assert.equal(v.next, 'sign-brief');
  assert.equal(v.brief.version, 1);
  assert.equal(v.readBack, null);
});

test('a wrong word signs nothing', async () => {
  const f = await copyOrder();
  const before = fs.readFileSync(f, 'utf8');
  const r = await ownerSign(f, 'brief', { typed: 'banana', by: 'Owner' });
  assert.equal(r.ok, false);
  assert.ok(r.lines.some((l) => l.startsWith('REFUSED')));
  assert.equal(fs.readFileSync(f, 'utf8'), before);
});

test('the read-back refuses a word while the page is not current', async () => {
  const f = await copyOrder();
  const r = await ownerSign(f, 'readback', { typed: 'Confirmed',
    by: 'Owner' });
  assert.equal(r.ok, false);
  assert.match(r.lines[0], /not ready/);
});

test('a page made before the brief was signed is not current', async () => {
  const o = { readBack: { status: 'awaiting-client',
    at: '2026-12-20T05:00:00.000Z' }, awaiting: [],
  records: [{ artifact: 'client-brief', kind: 'sign-off', typed: 'x',
    at: '2026-12-20T10:00:00.000+04:00' }] };
  assert.equal(readBackCurrent(o), false);
  o.readBack.at = '2026-12-20T07:00:00.000Z';
  assert.equal(readBackCurrent(o), true);
});

test('the right word signs the brief in the copy, history logged', async () => {
  const f = await copyOrder();
  const r = await ownerSign(f, 'brief', { typed: 'Confirmed',
    by: 'Test owner' });
  assert.equal(r.ok, true, r.lines.join('\n'));
  const o = JSON.parse(fs.readFileSync(f, 'utf8'));
  assert.ok(o.signed.includes('client-brief'));
  assert.ok(!o.awaiting.some((a) => a.artifact === 'client-brief'));
  assert.equal(ownerView(f).next, 'readback-pending');
  // the signed brief is one the model door takes, changes and all
  assert.equal(briefOf(o.orderId, path.dirname(f)).amendments,
    o.amendments.length);
  const j = fs.readFileSync(path.join(`${f}.store`, 'store',
    `${o.client}.jsonl`), 'utf8');
  assert.match(j, /approved client-brief/);
});

test('a waiting brief has no approval on disk either', async () => {
  const made = await madeAwaitingBrief();
  const doc = JSON.parse(fs.readFileSync(made.order.awaiting[0].doc, 'utf8'));
  assert.equal(doc.envelope.clientApproval, undefined);
});
