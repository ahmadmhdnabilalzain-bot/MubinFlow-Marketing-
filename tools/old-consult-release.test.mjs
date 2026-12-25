// An old consult naming a seat off the roster, with no job number, holds
// every order of the client. One thing releases it: the operations
// manager confirming, in its own words and through the real tool, the
// talk that told it. The old record is then marked with that talk.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { register } from 'tsx/esm/api';

register();
const root = path.resolve(import.meta.dirname, '..');
const at = (p) => import(path.join(root, 'packages', p));
const M = await at('marketing/src/marketing/index.ts');
const { marketingTalksTakeUp } = await at(
  'marketing/src/marketing/services/talks-take-up.ts');

const C = 'mubinflow-ae-site';
const NOW = '2026-12-25T09:00:00.000Z';
const WHEN = '2026-12-21T10:00:00.000Z';
const ID = '11111111-1111-4111-8111-111111111111';
const J1 = 'C-0001-J001';
const WORDS = 'The question was about a removed seat; work goes on.';

async function world({ ref } = {}) {
  let replaying = false;
  const store = M.marketingMemoryStore({ replaying: () => replaying });
  const put = async (c, r) => {
    const w = await store.create(C, c, r);
    assert.ok(w.ok, `${c}: ${w.message}`);
  };
  replaying = true;
  await put('consult', M.marketingUpgradeStored('consult', { id: ID,
    client: C, asker: 'ghost-seat', to: 'account-manager',
    askerTask: '22222222-2222-4222-8222-222222222222',
    consultTask: '33333333-3333-4333-8333-333333333333', n: 1,
    question: 'Which version of the brief?', state: 'open',
    askedAt: WHEN, ...(ref ? { jobRef: ref } : {}) }));
  replaying = false;
  await put('job', { client: C, number: J1, n: 1, kind: 'website',
    title: 'Site', order: 'o-first', openedAt: WHEN,
    openedBy: { kind: 'agent', id: 'account-manager' } });
  await put('task', { id: '44444444-4444-4444-8444-444444444444',
    client: C, agent: 'account-manager', artifact: 'website-brief',
    step: 'start', version: 1, todo: 'x', builtFrom: [],
    period: '2026-12-21-31d', state: 'done', createdAt: WHEN });
  const host = M.marketingMemoryHost();
  const ports = { ...host.ports, store };
  const tools = M.marketingToolHost(ports, M.marketingFlagger({ ...ports,
    classifier: M.marketingScriptedClassifier(() => undefined) }), {});
  return { store, tools };
}

const held = async (s) =>
  await M.marketingTalkHold(s, C, J1) ?? '';
const old = async (s) => (await s.get(C, 'consult', ID)).record;
const up = async (s) => (await s.list(C, 'consult',
  (c) => c.channel === 'escalation')).records.map((r) => r.record);
const pass = (s) => marketingTalksTakeUp(s, C, NOW);

/** The operations manager's own call of `talk_close` on its task. */
async function confirm({ store, tools }, settled, words) {
  const [t] = await up(store);
  const got = await store.get(C, 'task', t.askerTask);
  assert.equal(got.record.agent, 'operations-manager');
  const h = tools.forRun({ client: C, agent: 'operations-manager',
    task: got.record, step: { kind: 'start', version: 1,
      artifact: got.record.artifact, by: 'operations-manager' } });
  const out = await h.call('talk_close',
    { client: C, talk: t.id, settled, words });
  assert.ok(out.ok, out.message);
}

test('the operations manager is asked to confirm, once', async () => {
  const w = await world();
  await pass(w.store);
  await pass(w.store);
  const [t, ...more] = await up(w.store);
  assert.equal(more.length, 0);
  assert.deepEqual([t.asker, t.state, t.turns[0].kind],
    ['operations-manager', 'answered', 'event']);
  assert.match(t.question, /what you found and what happens now/);
  assert.match(await held(w.store), /not delivered/);
});

test('its confirmation releases the old consult, by id', async () => {
  const w = await world();
  await pass(w.store);
  await confirm(w, true, WORDS);
  await pass(w.store);
  const [t] = await up(w.store);
  assert.equal(t.turns.at(-1).text, WORDS);
  assert.equal((await old(w.store)).settledBy, t.id);
  assert.equal(await held(w.store), '');
});

test('a no releases nothing', async () => {
  const w = await world();
  await pass(w.store);
  await confirm(w, false, 'I have not looked yet.');
  await pass(w.store);
  assert.equal((await old(w.store)).settledBy, undefined);
  assert.match(await held(w.store), /not delivered/);
});

test('one that names a job is not released this way', async () => {
  const w = await world({ ref: J1 });
  await pass(w.store);
  const [t] = await up(w.store);
  assert.equal(t.asker, 'account-manager');
  assert.match(await held(w.store), /not delivered/);
});

test('a source document it names is no job: still released', async () => {
  const w = await world({ ref: 'website-brief@2' });
  await pass(w.store);
  await confirm(w, true, WORDS);
  await pass(w.store);
  assert.equal(await held(w.store), '');
});
