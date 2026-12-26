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
/** The made firm's own seat, by its client id. */
const THEIRS = 'nakhla-site';
/** The same order as the agency's own. */
async function ourOrder() {
  const f = await copyOrder();
  const o = JSON.parse(fs.readFileSync(f, 'utf8'));
  fs.writeFileSync(f, JSON.stringify({ ...o, ownSite: true }, null, 2));
  return f;
}

test('the view shows the brief first, the read-back page not yet', async () => {
  const v = ownerView(await copyOrder());
  assert.equal(v.next, 'sign-brief');
  assert.equal(v.brief.version, 1);
  assert.equal(v.readBack, null);
});

test('a wrong word signs nothing', async () => {
  const f = await copyOrder();
  const before = fs.readFileSync(f, 'utf8');
  const r = await ownerSign(f, 'brief', { typed: 'banana', by: 'Noor',
    client: THEIRS });
  assert.equal(r.ok, false);
  assert.match(r.lines.join(' '), /signoff-wrong-word/);
  assert.equal(fs.readFileSync(f, 'utf8'), before);
});

test('the read-back refuses a word while the page is not current', async () => {
  const f = await copyOrder();
  const r = await ownerSign(f, 'readback', { typed: 'Confirmed',
    by: 'Noor', client: THEIRS });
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

const signed = async (f, who) => {
  const r = await ownerSign(f, 'brief', { typed: 'Confirmed', ...who });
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
};

test('the client\'s own seat signs their brief, history logged', async () => {
  await signed(await copyOrder(), { by: 'Noor', client: THEIRS });
});

test('the owner\'s page signs our own order', async () => {
  await signed(await ourOrder(), { by: 'Owner' });
});

test('nobody else signs a client\'s brief, whatever their name', async () => {
  const f = await copyOrder();
  const before = fs.readFileSync(f, 'utf8');
  for (const who of [{ by: 'Test owner' }, { by: 'Mariam' },
    { by: 'Noor', client: 'other-co' }]) {
    for (const step of ['brief', 'readback']) {
      const r = await ownerSign(f, step, { typed: 'Confirmed', ...who });
      assert.equal(r.ok, false, `${step} by ${JSON.stringify(who)}`);
      assert.match(r.lines[0], /sign-not-your-order/);
    }
  }
  assert.equal(fs.readFileSync(f, 'utf8'), before);
});

test('another client\'s seat signs nothing of ours', async () => {
  const f = await ourOrder();
  const r = await ownerSign(f, 'brief', { typed: 'Confirmed', by: 'Noor',
    client: 'other-co' });
  assert.match(r.lines[0], /sign-not-your-order/);
});
