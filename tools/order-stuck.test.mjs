// A stop on our side that lasts is told to the account manager, once, with
// what is missing and the way on: none silent, none twice. The real job
// runner and store; the step's result is made up.
import 'tsx';
import assert from 'node:assert/strict';
import { test } from 'node:test';

const { marketingMemoryStore } = await import(
  '../packages/marketing/src/marketing/index.ts');
const { memoryRecords, runJobs, SERVICE_DEFAULTS } =
  await import('../packages/worker-service/src/index.ts');
const { marketingTalkOpen } = await import(
  '../packages/engine/src/marketing/talks.ts');

const leased = (store) => Object.assign(Object.create(store), {
  acquireRunLease: async () => ({ ok: true }),
  renewRunLease: async () => ({ ok: true }),
  releaseRunLease: async () => ({ ok: true }) });
const no = (message) => async () => ({ ok: false, code: 'not-connected',
  message });
const at = (min) => new Date(Date.UTC(2026, 11, 21, 8, min)).toISOString();

/** One order at `state`; `port` is what its step or judge says. */
function world(state, port) {
  const store = leased(marketingMemoryStore());
  const env = { records: memoryRecords(), settings: SERVICE_DEFAULTS,
    owner: 't', host: { run: {}, ports: { store,
      notify: { put: async () => ({ ok: true }) } } },
    ports: { platforms: async () => [], posts: async () => [],
      websiteOrders: { orders: async () => ['w1'],
        state: async () => state, maySpend: async () => ({ ok: true }),
        ...port } } };
  const ticks = async (...mins) => {
    let ran;
    for (const m of mins) ran = await runJobs(env, 'cafe', at(m));
    return ran;
  };
  const alarms = async () => (await store.list('cafe', 'alarm', () => true))
    .records.map((r) => r.record).filter((a) => a.kind === 'talk-held');
  return { store, ticks, alarms };
}
const LATE = [0, 20, 40, 61, 90, 150, 1500, 3000];

const OURS = [
  'website-concept: waits: held work on the document',
  'missing-tool: no picture service',
  'premake: the spend pause stands',
  'build-match: the owner judges the look himself (4xe, 4xj)',
  'build-match: waits for our comparison: review held (4ua)',
  'bar-compare: no senior seat is connected',
  'bar-compare: no reference sheet for this sector',
  'hand-over: no maker is connected',
];
for (const why of OURS) {
  test(`one alarm, once, for: ${why}`, async () => {
    const w = world({ step: 'website-copy' }, { run: no(why) });
    await w.ticks(0, 20, 40);
    assert.equal((await w.alarms()).length, 0, 'too soon');
    await w.ticks(...LATE);
    const got = await w.alarms();
    assert.equal(got.length, 1);
    assert.equal(got[0].owner, 'account-manager');
    assert.match(got[0].figures, /w1.*website-copy/);
    assert.ok(got[0].figures.includes(why), got[0].figures);
    assert.match(got[0].figures, /tried again/);
  });
}

const NOT_OURS = [
  'approval: waits for the client\'s approval on their page',
  'website-build needs one approval from the client',
  'held-by-read-back: the read-back page is not made',
];
for (const why of NOT_OURS) {
  test(`no alarm here for: ${why}`, async () => {
    const w = world({ step: 'website-copy' }, { run: no(why) });
    await w.ticks(...LATE);
    assert.equal((await w.alarms()).length, 0);
  });
}

test('a made step with no judge is told once', async () => {
  const w = world({ step: 'ready-to-judge', of: 'website-concept' }, {});
  await w.ticks(...LATE);
  const got = await w.alarms();
  assert.equal(got.length, 1);
  assert.match(got[0].figures, /no judge is connected/);
});

test('delivery held by an open talk is told once', async () => {
  const w = world({ step: 'delivery' }, {});
  const t = marketingTalkOpen({ id: 'talk-x', client: 'cafe',
    channel: 'escalation', opener: 'account-manager', to: 'operations-manager',
    question: 'the heading' }, at(0));
  const filed = await w.store.create('cafe', 'consult', t);
  assert.ok(filed.ok, filed.message);
  await w.ticks(0, 30);
  assert.equal((await w.alarms()).length, 0);
  await w.ticks(...LATE);
  const got = (await w.alarms()).filter((a) => /delivery/.test(a.figures));
  assert.equal(got.length, 1);
  assert.match(got[0].figures, /until that talk is confirmed/);
});

test('an alarm that cannot be raised never cuts the pass short', async () => {
  const w = world({ step: 'ready-to-judge', of: 'website-concept' }, {});
  const real = w.store.create;
  w.store.create = async () => { throw new Error('the store is down'); };
  await w.ticks(0, 90);
  const ran = await w.ticks(120);
  assert.equal(ran.find((j) => j.job === 'website-order:w1')?.state, 'held');
  w.store.create = real;
  await w.ticks(150);
  assert.equal((await w.alarms()).length, 1, 'told once it can be');
});
