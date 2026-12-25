// The ruling on old consults: an old "answered" was never confirmed by
// its asker, so on an order not delivered it holds like "open"; the new
// talk carries the question and answer as an event. On a delivered
// order both stay records and hold nothing.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { register } from 'tsx/esm/api';

register();
const root = path.resolve(import.meta.dirname, '..');
const at = (p) => import(path.join(root, 'packages', p));
const { marketingMemoryStore } = await at(
  'marketing/src/marketing/memory/store.ts');
const { marketingUpgradeStored } = await at(
  'marketing/src/marketing/ports/stored-upgrade.ts');
const hold = await at('marketing/src/marketing/services/talks.ts');
const { marketingTalksTakeUp } = await at(
  'marketing/src/marketing/services/talks-take-up.ts');

const C = 'mubinflow-ae-site';
const NOW = '2026-12-25T09:00:00.000Z';
const WHEN = '2026-12-21T10:00:00.000Z';
const ID = '11111111-1111-4111-8111-111111111111';
const JOB = 'C-0001-J001';
const T_ASK = '22222222-2222-4222-8222-222222222222';
const T_ANS = '33333333-3333-4333-8333-333333333333';

const old = (state) => ({ id: ID, client: C, asker: 'operations-manager',
  to: 'account-manager', askerTask: T_ASK, consultTask: T_ANS, n: 1,
  question: 'Which version of the brief?', state, askedAt: WHEN,
  ...(state === 'answered'
    ? { answer: 'Version nine.', answeredAt: WHEN } : {}) });

async function world(state) {
  const store = marketingMemoryStore();
  const put = async (c, r) => {
    const w = await store.create(C, c, r);
    assert.ok(w.ok, `${c}: ${w.message}`);
  };
  await put('consult', marketingUpgradeStored('consult', old(state)));
  await put('job', { client: C, number: JOB, n: 1, kind: 'website',
    title: 'Site', openedBy: { kind: 'agent', id: 'account-manager' },
    openedAt: '2026-12-18T09:00:00.000Z' });
  await put('task', { id: T_ASK, client: C, agent: 'operations-manager',
    artifact: 'website-brief', step: 'start', version: 1, todo: 'ask',
    builtFrom: [], period: '2026-12-21-31d', state: 'done',
    createdAt: WHEN });
  const delivered = () => put('job-history', { client: C, jobNumber: JOB,
    seq: 1, at: NOW, by: { kind: 'agent', id: 'account-manager' },
    kind: 'delivered', what: 'Delivered' });
  return { store, delivered };
}

const anew = async (store) => (await store.list(C, 'consult',
  (c) => c.matter === ID)).records.map((r) => r.record);

test('an old answered record holds until asked anew', async () => {
  const { store } = await world('answered');
  assert.match(await hold.marketingTalkHold(store, C, JOB) ?? '',
    new RegExp(ID));
  await marketingTalksTakeUp(store, C, NOW);
  const [t] = await anew(store);
  assert.deepEqual([t.state, t.question], ['answered',
    'Which version of the brief?']);
  assert.deepEqual(t.turns.map((x) => x.kind), ['event']);
  assert.match(t.turns[0].text, /Which version of the brief\?/);
  assert.match(t.turns[0].text, /Version nine\./);
  const task = await store.get(C, 'task', t.askerTask);
  assert.equal(task.ok && task.record.agent, 'operations-manager');
  assert.match(await hold.marketingTalkHold(store, C, JOB),
    new RegExp(t.id));
});

for (const state of ['open', 'answered']) {
  test(`on a delivered order an old ${state} one holds nothing`,
    async () => {
      const { store, delivered } = await world(state);
      await delivered();
      assert.equal(await hold.marketingTalkHold(store, C, JOB), null);
      assert.equal(await marketingTalksTakeUp(store, C, NOW), 0);
      assert.equal((await anew(store)).length, 0);
      const got = await store.get(C, 'consult', ID);
      assert.equal(got.ok && got.record.state, state);
    });
}

const J2 = 'C-0001-J002';
for (const state of ['open', 'answered']) {
  test(`an earlier delivered order does not free a new one (${state})`,
    async () => {
      const { store, delivered } = await world(state);
      await delivered();
      assert.ok((await store.create(C, 'job', { client: C, number: J2,
        n: 2, kind: 'website', title: 'Next', order: 'o-next',
        openedBy: { kind: 'agent', id: 'account-manager' },
        openedAt: '2026-12-22T09:00:00.000Z' })).ok);
      assert.match(await hold.marketingTalkHold(store, C, J2) ?? '',
        new RegExp(ID));
      assert.match(await hold.marketingTalkHold(store, C, undefined,
        'o-next') ?? '', new RegExp(ID));
      assert.equal(await hold.marketingTalkHold(store, C, JOB), null);
      assert.equal(await marketingTalksTakeUp(store, C, NOW), 1);
    });
}

test('an asker task that cannot be read is not delivered', async () => {
  const { store, delivered } = await world('open');
  await delivered();
  const blind = { ...store, get: async (c, col, id) => col === 'task'
    ? { ok: false, code: 'not-found', message: 'gone' }
    : store.get(c, col, id) };
  assert.match(await hold.marketingTalkHold(blind, C, JOB) ?? '',
    new RegExp(ID));
});
