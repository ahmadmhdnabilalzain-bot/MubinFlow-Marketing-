// A consult written before talks had channels and turns (the owner's own
// site order holds two): read as it was written, never written again
// that way, never counted as confirmed. An open one holds delivery until
// its asker's new talk on the matter is confirmed.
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
const talk = await at('engine/src/marketing/index.ts');
const hold = await at('marketing/src/marketing/services/talks.ts');
const { marketingTalksTakeUp } = await at(
  'marketing/src/marketing/services/talks-take-up.ts');

const SITE = path.join(root, `${LIVE}/order.json.store`);
const CLIENT = 'mubinflow-ae-site';
const OLD = '51a09cff-b0de-4715-863a-c17b334f6c50';
const NOW = '2026-12-25T09:00:00.000Z';

/** The same journal with the old consult's asker changed to an id no
 * roster holds, the line's checksum made again. */
async function invent(dir, seat) {
  const { canonTop, sumTop } = await at('host-file/src/canon.ts');
  const file = path.join(dir, 'store/mubinflow-ae-site.jsonl');
  const lines = fs.readFileSync(file, 'utf8').split('\n').map((raw) => {
    if (!raw.includes(OLD)) return raw;
    const { sum: _s, ...rest } = JSON.parse(raw);
    for (const o of rest.ops) {
      const [c, r] = o.args;
      if (c === 'consult' && r.id === OLD) r.asker = seat;
    }
    return canonTop({ ...rest, sum: sumTop(rest) });
  });
  fs.writeFileSync(file, lines.join('\n'));
}

async function site(t, seat) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'old-consult-'));
  fs.cpSync(SITE, path.join(dir, 'copy.store'), { recursive: true });
  if (seat) await invent(path.join(dir, 'copy.store'), seat);
  const r = await openFileHost(path.join(dir, 'copy.store'), {
    allowInsideRepository: true, clock: { now: () => NOW } });
  assert.ok(r.ok, `${r.code}: ${r.message}`);
  let open = r.host;
  t.after(async () => { await open.close();
    fs.rmSync(dir, { recursive: true, force: true }); });
  const again = async () => {
    await open.close();
    const next = await openFileHost(path.join(dir, 'copy.store'), {
      allowInsideRepository: true, clock: { now: () => NOW } });
    assert.ok(next.ok, `${next.code}: ${next.message}`);
    open = next.host;
    return open.ports.store;
  };
  return { store: r.host.ports.store, again,
    dir: path.join(dir, 'copy.store') };
}

const old = (askedAt) => ({ id: 'old-shape-new-write', client: CLIENT,
  asker: 'operations-manager', to: 'account-manager', askerTask: 't-1',
  consultTask: 't-2', n: 1, question: 'Which one?', state: 'open',
  askedAt });

test('it is read with no turns, and the journal is left alone', async (t) => {
  const journal = 'store/mubinflow-ae-site.jsonl';
  const was = fs.readFileSync(path.join(SITE, journal), 'utf8');
  const { store, dir } = await site(t);
  const got = await store.get(CLIENT, 'consult', OLD);
  assert.deepEqual([got.ok && got.record.state, got.record.turns,
    got.record.channel], ['open', [], 'consult']);
  assert.equal(fs.readFileSync(path.join(dir, journal), 'utf8'), was);
});

test('it is never written again that way, by any road', async (t) => {
  const { store } = await site(t);
  for (const when of [NOW, '2026-12-21T10:00:00.000Z']) {
    assert.equal((await store.create(CLIENT, 'consult', old(when))).ok,
      false);
    const tx = await store.transaction(CLIENT, async (h) =>
      h.create(CLIENT, 'consult', old(when)));
    assert.equal(tx.ok, false);
  }
  const got = await store.get(CLIENT, 'consult', OLD);
  const { channel: _c, turns: _t, ...was } = got.record;
  assert.equal((await store.replace(CLIENT, 'consult', was,
    got.version)).ok, false);
});

test('it holds delivery until a new talk on it is confirmed', async (t) => {
  const { store } = await site(t);
  assert.match(await hold.marketingTalkHold(store, CLIENT) ?? '',
    new RegExp(OLD));
  await marketingTalksTakeUp(store, CLIENT, NOW);
  const fresh = () => store.list(CLIENT, 'consult', (c) => c.matter === OLD);
  const all = await fresh();
  assert.equal(all.records.length, 1);
  const { record: c, version } = all.records[0];
  const before = (await store.get(CLIENT, 'consult', OLD)).record;
  assert.deepEqual([c.asker, c.to, c.state, c.question],
    ['operations-manager', 'account-manager', 'open', before.question]);
  const task = await store.get(CLIENT, 'task', c.consultTask);
  assert.equal(task.ok && task.record.agent, 'account-manager');
  const held = await hold.marketingTalkHold(store, CLIENT);
  assert.match(held, new RegExp(c.id));
  assert.doesNotMatch(held, new RegExp(OLD));
  await marketingTalksTakeUp(store, CLIENT, NOW);
  assert.equal((await fresh()).records.length, 1, 'opened once');
  const a = talk.marketingTalkAnswer(c, 'account-manager',
    'Version 9 of the brief.', NOW);
  assert.ok(a.ok, a.message);
  const done = talk.marketingTalkConfirm(a.talk, 'operations-manager',
    'I use version 9.', NOW);
  assert.ok(done.ok, done.message);
  assert.ok((await store.replace(CLIENT, 'consult', done.talk, version)).ok);
  assert.doesNotMatch(await hold.marketingTalkHold(store, CLIENT) ?? '',
    new RegExp(c.id));
});

test('only a record of before 25 December is read old', async () => {
  const { marketingUpgradeStored } = await at(
    'marketing/src/marketing/ports/stored-upgrade.ts');
  const read = (w) => marketingUpgradeStored('consult', old(w)).turns;
  assert.equal(read('2026-12-25T00:00:00.000Z'), undefined);
  assert.deepEqual(read('2026-12-24T19:59:59.000Z'), []);
});

test('a seat no roster holds never stops the store opening', async (t) => {
  const { store } = await site(t, 'ghost-seat');
  const got = await store.get(CLIENT, 'consult', OLD);
  assert.equal(got.ok && got.record.was.asker, 'ghost-seat');
  assert.match(await hold.marketingTalkHold(store, CLIENT) ?? '',
    new RegExp(`${OLD}.*ghost-seat`));
});

test('the manager confirms: settled, and still so when reopened', async (t) => {
  const { store, again } = await site(t, 'ghost-seat');
  await marketingTalksTakeUp(store, CLIENT, NOW);
  const up = await store.list(CLIENT, 'consult', (c) =>
    c.channel === 'escalation' && c.asker === 'operations-manager');
  assert.equal(up.records.length, 1);
  const { record: c, version } = up.records[0];
  const done = talk.marketingTalkConfirm(c, 'operations-manager',
    'The seat is gone; the order goes on.', NOW);
  assert.ok(done.ok, done.message);
  assert.ok((await store.replace(CLIENT, 'consult', done.talk, version)).ok);
  await marketingTalksTakeUp(store, CLIENT, NOW);
  const after = await again();
  const got = await after.get(CLIENT, 'consult', OLD);
  assert.equal(got.record.settledBy, c.id);
  assert.doesNotMatch(await hold.marketingTalkHold(after, CLIENT) ?? '',
    new RegExp(OLD));
});
