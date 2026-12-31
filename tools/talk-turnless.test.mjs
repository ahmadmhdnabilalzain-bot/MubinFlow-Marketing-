// LEDGER 5dg: a talk is two ways, so it is written with its turns. A
// consult without any is refused, in words that say why, and the owner's
// own site order holds none.
import { LIVE } from './lib/website-order.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { register } from 'tsx/esm/api';

register();
const root = path.resolve(import.meta.dirname, '..');
const at = (p) => import(path.join(root, 'packages', p));
const { openFileHost } = await at('host-file/src/index.ts');
const { MarketingConsult } = await at('contract/src/index.ts');

const SITE = path.join(root, LIVE, 'order.json.store');
const CLIENT = 'mubinflow-ae-site';
const oneWay = { id: 'c-1', client: CLIENT, channel: 'consult', n: 1,
  asker: 'copywriter', to: 'creative-director', askerTask: 'a',
  consultTask: 'b', question: 'Which offer?', state: 'open',
  askedAt: '2026-12-25T09:00:00.000Z', turns: [] };

test('a consult with no turns is refused, saying why', () => {
  const got = MarketingConsult.safeParse(oneWay);
  assert.equal(got.success, false);
  assert.match(got.error.message, /one-way: it is not read \(5dg\)/);
  const { turns: _t, ...none } = oneWay;
  assert.equal(MarketingConsult.safeParse(none).success, false);
});

test('the site order opens, holds no turnless consult and takes none',
  async (t) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'turnless-'));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    fs.cpSync(SITE, dir, { recursive: true });
    const r = await openFileHost(dir, {
      clock: { now: () => oneWay.askedAt } });
    assert.ok(r.ok, `${r.code}: ${r.message}`);
    const { host } = r;
    t.after(() => host.release?.());
    const listed = await host.ports.store.list(CLIENT, 'consult');
    assert.equal(listed.ok, true);
    assert.ok(listed.records.every((r) => r.record.turns.length > 0));
    const made = await host.ports.store.create(CLIENT, 'consult', oneWay);
    assert.equal(made.code, 'invalid-record');
    assert.match(made.message, /turns/);
  });
