// LEDGER 5dg: a talk is two ways, so it is written with its turns. The
// owner's own site order holds two consults written without any: the
// bytes stay, the order still opens, and neither is read as a talk.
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
const OLD = '51a09cff-b0de-4715-863a-c17b334f6c50';
const oneWay = { id: 'c-1', client: CLIENT, channel: 'consult', n: 1,
  asker: 'copywriter', to: 'creative-director', askerTask: 'a',
  consultTask: 'b', question: 'Which offer?', state: 'open',
  askedAt: '2026-12-25T09:00:00.000Z', turns: [] };

test('a consult with no turns does not parse', () => {
  assert.equal(MarketingConsult.safeParse(oneWay).success, false);
  const { turns: _t, ...none } = oneWay;
  assert.equal(MarketingConsult.safeParse(none).success, false);
});

test('the site order opens; its turnless consults are not read and '
  + 'none can be written', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'turnless-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.cpSync(SITE, dir, { recursive: true });
  const journal = () => fs.readFileSync(
    path.join(dir, `store/${CLIENT}.jsonl`), 'utf8');
  const before = journal();
  assert.ok(before.includes(OLD), 'the old consult is in the journal');
  const r = await openFileHost(dir, {
    clock: { now: () => oneWay.askedAt } });
  assert.ok(r.ok, `${r.code}: ${r.message}`);
  const { host } = r;
  t.after(() => host.release?.());
  const listed = await host.ports.store.list(CLIENT, 'consult');
  assert.equal(listed.ok, true);
  assert.ok(listed.records.every((r) => r.record.turns.length > 0));
  const got = await host.ports.store.get(CLIENT, 'consult', OLD);
  assert.equal(got.code, 'not-found');
  const made = await host.ports.store.create(CLIENT, 'consult', oneWay);
  assert.equal(made.code, 'invalid-record');
  assert.ok(journal().startsWith(before), 'no stored byte changed');
});
