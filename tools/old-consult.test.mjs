// A consult written before talks had channels and turns: read as it was
// written, never written again that way, never counted as confirmed. An
// open one holds delivery until its asker's new talk on the matter is
// confirmed. The journal here is made up; the old record is appended to
// it as a line, since no road writes that shape any more.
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

const CLIENT = 'acme-demo';
const OLD = '11111111-1111-4111-8111-111111111111';
const ASK = '22222222-2222-4222-8222-222222222222';
const NOW = '2026-12-25T09:00:00.000Z';
const WHEN = '2026-12-21T10:00:00.000Z';
const JOURNAL = `store/${CLIENT}.jsonl`;

const record = (id, asker) => ({ id, client: CLIENT, asker,
  to: 'account-manager', askerTask: ASK,
  consultTask: '33333333-3333-4333-8333-333333333333', n: 1,
  question: 'Which version of the brief?', state: 'open',
  askedAt: WHEN });

const open = async (dir) => {
  const r = await openFileHost(dir, { allowInsideRepository: true,
    clock: { now: () => NOW } });
  assert.ok(r.ok, `${r.code}: ${r.message}`);
  return r.host;
};

/** A store of today's records, then the old consult as one more line. */
async function made(dir, seat) {
  const host = await open(dir);
  const put = async (c, v) => {
    const w = await host.ports.store.create(CLIENT, c, v);
    assert.ok(w.ok, `${c}: ${w.message}`);
  };
  await put('job', { client: CLIENT, number: 'C-0001-J001', n: 1,
    kind: 'website', title: 'Site', order: 'o-first', openedAt: WHEN,
    openedBy: { kind: 'agent', id: 'account-manager' } });
  await put('task', { id: ASK, client: CLIENT, agent: 'operations-manager',
    artifact: 'website-brief', step: 'start', version: 1, todo: 'ask',
    builtFrom: [], period: '2026-12-21-31d', state: 'done',
    createdAt: WHEN });
  await host.close();
  const { canonTop, sumTop } = await at('host-file/src/canon.ts');
  const file = path.join(dir, JOURNAL);
  const lines = fs.readFileSync(file, 'utf8').trimEnd().split('\n');
  const rest = { n: JSON.parse(lines.at(-1)).n + 1, ops: [{ op: 'create',
    args: ['consult', record(OLD, seat ?? 'operations-manager')] }] };
  fs.appendFileSync(file, `${canonTop({ ...rest, sum: sumTop(rest) })}\n`);
}

async function site(t, seat) {
  const top = fs.mkdtempSync(path.join(os.tmpdir(), 'old-consult-'));
  const dir = path.join(top, 'made-up.store');
  await made(dir, seat);
  const was = fs.readFileSync(path.join(dir, JOURNAL), 'utf8');
  let host = await open(dir);
  t.after(async () => { await host.close();
    fs.rmSync(top, { recursive: true, force: true }); });
  const again = async () => {
    await host.close();
    host = await open(dir);
    return host.ports.store;
  };
  return { store: host.ports.store, again, dir, was };
}

const old = (askedAt) => ({ ...record('old-shape-new-write',
  'operations-manager'), askedAt });

test('it is read with no turns, and the journal is left alone', async (t) => {
  const { store, dir, was } = await site(t);
  const got = await store.get(CLIENT, 'consult', OLD);
  assert.deepEqual([got.ok && got.record.state, got.record.turns,
    got.record.channel], ['open', [], 'consult']);
  assert.equal(fs.readFileSync(path.join(dir, JOURNAL), 'utf8'), was);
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
    'Version nine.', NOW);
  assert.ok(a.ok, a.message);
  const done = talk.marketingTalkConfirm(a.talk, 'operations-manager',
    'I use version nine.', NOW);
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
