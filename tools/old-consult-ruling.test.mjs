// The ruling on old consults. An old "answered" was never confirmed by
// its asker, so it owes a confirmation like "open". One that names a
// delivered or closed job is free. One with no job number is the
// client's: it holds every order not delivered, now or later, until it
// is asked anew and confirmed. A missing asker task frees nothing.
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
const [J1, J2] = ['C-0001-J001', 'C-0001-J002'];
const T_ASK = '22222222-2222-4222-8222-222222222222';
const T_ANS = '33333333-3333-4333-8333-333333333333';
const BY = { kind: 'agent', id: 'account-manager' };

const old = (state) => ({ id: ID, client: C, asker: 'operations-manager',
  to: 'account-manager', askerTask: T_ASK, consultTask: T_ANS, n: 1,
  question: 'Which version of the brief?', state, askedAt: WHEN,
  ...(state === 'answered'
    ? { answer: 'Version nine.', answeredAt: WHEN } : {}) });

/** `named`: the job the asker's task names; `lost`: it has no task. */
async function world(state, { named, lost, seat } = {}) {
  // an old record is never written live: it is played from a journal
  let replaying = false;
  const store = marketingMemoryStore({ replaying: () => replaying });
  const put = async (c, r) => {
    const w = await store.create(C, c, r);
    assert.ok(w.ok, `${c}: ${w.message}`);
  };
  const job = (number, n, order) => put('job', { client: C, number, n,
    kind: 'website', title: 'Site', order, openedBy: BY,
    openedAt: `2026-12-${17 + n * 4}T09:00:00.000Z` });
  replaying = true;
  await put('consult', marketingUpgradeStored('consult',
    seat ? { ...old(state), asker: seat } : old(state)));
  replaying = false;
  await job(J1, 1, 'o-first');
  await put('task', { id: lost ? T_ANS : T_ASK, client: C,
    agent: lost ? 'account-manager' : 'operations-manager',
    artifact: 'website-brief', step: 'start', version: 1, todo: 'ask',
    builtFrom: [], period: '2026-12-21-31d', state: 'done',
    createdAt: WHEN, ...(named ? { jobNumber: named } : {}) });
  const delivered = () => put('job-history', { client: C, jobNumber: J1,
    seq: 1, at: NOW, by: BY, kind: 'delivered', what: 'Delivered' });
  return { store, delivered, later: () => job(J2, 2, 'o-next') };
}

const anew = async (store) => (await store.list(C, 'consult',
  (c) => c.matter === ID)).records.map((r) => r.record);
const held = async (store, job, order) =>
  await hold.marketingTalkHold(store, C, job, order) ?? '';

test('an old answered record holds until asked anew', async () => {
  const { store } = await world('answered');
  assert.match(await held(store, J1), new RegExp(ID));
  await marketingTalksTakeUp(store, C, NOW);
  const [t] = await anew(store);
  assert.deepEqual([t.state, t.question], ['answered',
    'Which version of the brief?']);
  assert.deepEqual(t.turns.map((x) => x.kind), ['event']);
  assert.match(t.turns[0].text, /Which version of the brief\?/);
  assert.match(t.turns[0].text, /Version nine\./);
  const task = await store.get(C, 'task', t.askerTask);
  assert.equal(task.ok && task.record.agent, 'operations-manager');
  assert.match(await held(store, J1), new RegExp(t.id));
});

for (const state of ['open', 'answered']) {
  test(`one that names a delivered job is free (${state})`, async () => {
    const { store, delivered, later } = await world(state, { named: J1 });
    await delivered();
    await later();
    assert.equal(await held(store, J1), '');
    assert.equal(await held(store, J2), '');
    assert.equal(await marketingTalksTakeUp(store, C, NOW), 0);
    const got = await store.get(C, 'consult', ID);
    assert.equal(got.ok && got.record.state, state);
  });

  test(`with no job it holds a later order (${state})`, async () => {
    const { store, delivered, later } = await world(state);
    await delivered();
    assert.equal(await held(store, J1), '');
    await later();
    assert.match(await held(store, J2), new RegExp(ID));
    assert.match(await held(store, undefined, 'o-next'), new RegExp(ID));
    assert.equal(await marketingTalksTakeUp(store, C, NOW), 1);
    const [t] = await anew(store);
    assert.match(await held(store, J2), new RegExp(t.id));
    assert.equal(await held(store, J1), '');
  });

  test(`a missing asker task frees nothing (${state})`, async () => {
    const { store } = await world(state, { lost: true });
    assert.match(await held(store, J1), new RegExp(ID));
    assert.equal(await marketingTalksTakeUp(store, C, NOW), 1);
    const [t] = await anew(store);
    assert.equal(t.asker, 'operations-manager');
    assert.match(await held(store, J1), new RegExp(t.id));
    const who = state === 'open' ? t.consultTask : t.askerTask;
    const task = await store.get(C, 'task', who);
    assert.equal(task.ok && task.record.period, '2026-12-21-31d');
  });
}

/** What the operations manager has been told: its talks and its tasks. */
async function told(store) {
  // the manager answers it, or confirms it where its word releases
  const t = (await store.list(C, 'consult', (c) => c.channel === 'escalation'
    && [c.asker, c.to].includes('operations-manager'))).records;
  const k = (await store.list(C, 'task', (x) => x.agent
    === 'operations-manager' && x.state === 'queued')).records;
  return { talks: t.map((r) => r.record), tasks: k.length };
}

for (const [name, opts, seat] of [['a lost asker task', { lost: true }],
  ['a seat not on the roster', { lost: true }, 'ghost-seat']]) {
  test(`${name}: the operations manager is told once`, async () => {
    const { store, delivered, later } = await world('open',
      { ...opts, seat });
    await delivered();
    await marketingTalksTakeUp(store, C, NOW);
    if (seat) assert.equal((await told(store)).talks.length, 0);
    await later();
    assert.match(await held(store, J2), /not delivered/);
    assert.equal(await held(store, J1), '');
    await marketingTalksTakeUp(store, C, NOW);
    await marketingTalksTakeUp(store, C, NOW);
    const t = await told(store);
    assert.equal(t.talks.length, 1);
    assert.equal(t.tasks, 1);
    assert.ok(t.talks[0].question.includes(ID));
    assert.ok(t.talks[0].question.includes('o-next'));
    // the alarm holds: its talk names no job, so it holds every order
    assert.match(await held(store, J1), new RegExp(t.talks[0].id));
    assert.match(await held(store, J2), new RegExp(t.talks[0].id));
    assert.equal((await anew(store)).length, seat ? 0 : 1);
  });
}

test('told later when there was no period to make the task in', async () => {
  const { marketingTalkStuck } = await at(
    'marketing/src/marketing/services/talks-alarm.ts');
  const { store } = await world('open', { lost: true });
  const tasks = async () => (await store.list(C, 'task',
    (t) => t.agent === 'operations-manager')).records.length;
  const say = (period) => marketingTalkStuck(store, C, ID,
    'Talk holds delivery.', { now: NOW, period });
  await say(undefined);
  assert.equal(await tasks(), 0);
  await say('2026-12-21-31d');
  await say('2026-12-21-31d');
  assert.equal(await tasks(), 1);
});
