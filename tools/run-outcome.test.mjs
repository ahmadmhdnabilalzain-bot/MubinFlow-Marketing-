// A step's result carries the flow's own reason; a held row left by the
// run makes the result held (E's record, lib/held-row.mjs).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { withOutcome } from './lib/run-outcome.mjs';

const order = () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'held-'));
  const f = path.join(d, 'order.json');
  fs.writeFileSync(f, JSON.stringify({ approvals: [] }));
  return f;
};
const ROW = { kind: 'held', order: 'WL-15', matter: 'logo',
  seat: 'creative-director', to: 'account-manager',
  why: 'The logo is held.', at: '2026-12-21T08:00:00Z' };
const hold = (f) => fs.writeFileSync(f,
  JSON.stringify({ approvals: [ROW] }));
const FAILED = { ok: false, code: 'failed', message: 'build was refused' };

test('a refused step carries the reason the flow printed', async () => {
  const r = await withOutcome(order(), async () => {
    console.log('REFUSED no signed design');
    console.log('other chatter');
    return FAILED;
  });
  assert.equal(r.message, 'build was refused: no signed design');
});

test('a held row left by the run makes it held, once', async () => {
  const f = order();
  const r = await withOutcome(f, async () => { hold(f); return FAILED; });
  assert.deepEqual([r.code, r.message, r.held[0].matter],
    ['held', ROW.why, 'logo']);
  // an open row holds a later run too; a released one is taken away
  assert.equal((await withOutcome(f, async () => FAILED)).code, 'held');
  fs.writeFileSync(f, JSON.stringify({ approvals: [] }));
  const later = await withOutcome(f, async () => FAILED);
  assert.equal(later.code, 'failed');
});

test('an error that carries its row is held, another is thrown',
  async () => {
    const held = Object.assign(new Error(ROW.why), { held: ROW });
    const r = await withOutcome(order(), async () => { throw held; });
    assert.equal(r.code, 'held');
    await assert.rejects(withOutcome(order(), async () => {
      throw new Error('broken'); }), /broken/);
  });
