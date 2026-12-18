// am-20: a sign-off is dated by the UAE day, whatever the clock says.
import test from 'node:test';
import assert from 'node:assert/strict';
import { approveDoc, uaeToday } from './lib/make-host.mjs';

const BEFORE = Date.parse('2026-12-18T19:54:00Z'); // 23:54 in the UAE
const AFTER = Date.parse('2026-12-18T20:04:00Z'); // 00:04 on the 19th

test('am-20: the UAE day turns at 20:00 UTC', () => {
  assert.equal(uaeToday(BEFORE), '2026-12-18');
  assert.equal(uaeToday(AFTER), '2026-12-19');
});

/** A store holding one document filed on the UAE day of `filed`. */
async function signedAt(filed, now) {
  const e = await import('../packages/engine/src/marketing/index.ts');
  const fx = (await import('./lib/make-testkit.mjs'));
  const f = fx.briefInput({ client: 'demo-bakery', sector: 'food-drink' },
    'for-review').document;
  f.envelope.date = uaeToday(filed);
  f.envelope.status = 'signed-off';
  f.envelope.signOff = { by: 'account-manager', date: uaeToday(filed) };
  const rec = { envelope: f.envelope, body: f.body };
  const put = [];
  const w = { e, client: 'demo-bakery', store: {
    list: async () => ({ ok: true, records: [{ record: rec,
      version: 1 }] }),
    replace: async (...a) => { put.push(a); return { ok: true }; } } };
  const who = { name: 'Mariam', role: 'client', proof: 'typed' };
  return { out: await approveDoc(w, 'client-brief', 1, who, now), put };
}

test('am-20: a document filed before UAE midnight is signed after it',
  async () => {
    const { out } = await signedAt(BEFORE, AFTER);
    assert.equal(out.ok, true, out.message);
  });

test('am-20: a document filed after UAE midnight is signed after it',
  async () => {
    const { out } = await signedAt(AFTER, AFTER);
    assert.equal(out.ok, true, out.message);
  });
