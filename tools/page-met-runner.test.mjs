// A silent repair question through the real job runner, the clock moved:
// the runner itself runs the page step again at its times and on a
// person's answer, and the order goes on to its end.
import './lib/open-hold-for-tests.mjs';
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { marketingAnswerAlarm, marketingMemoryStore }
  from '../packages/marketing/src/marketing/index.ts';
import { memoryRecords } from '../packages/worker-service/src/records.ts';
import { SERVICE_DEFAULTS }
  from '../packages/worker-service/src/settings.ts';
import { runJobs } from '../packages/worker-service/src/jobs.ts';
import { pageReviewDue, pageReviewStep } from './lib/page-review.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { withOutcome } from './lib/run-outcome.mjs';
import { contextFor } from './lib/page-review-testkit.mjs';
import { codeOnly, NO, read, refuses, rows }
  from './lib/page-refused-testkit.mjs';

const START = Date.parse('2026-12-21T06:00:00Z');
const MIN = 60_000;

/** The runner over one order at the page step. `seat.met` is what the
 * reviewer says to the repair question; null is silence. */
function world(file) {
  const seat = { met: null, asks: [] };
  const talk = { door: async (q) => {
    if (q.step !== 'met') return NO.door(q);
    seat.asks.push((Date.now() - START) / MIN);
    return seat.met === null
      ? { costUsd: 0, model: 'judge-test', text: '...' }
      : refuses(seat.met).door(q);
  } };
  const store = Object.assign(Object.create(marketingMemoryStore()), {
    acquireRunLease: async () => ({ ok: true }),
    renewRunLease: async () => ({ ok: true }),
    releaseRunLease: async () => ({ ok: true }) });
  const websiteOrders = { orders: async () => ['o1'],
    state: async () => ({ step: pageReviewDue(read(file))
      ? 'bar-compare' : 'approve' }),
    maySpend: async () => ({ ok: true }),
    release: async (_c, _o, said) => releaseRow(file, 'C-1-J1', said),
    run: async () => withOutcome(file, () => pageReviewStep(
      contextFor(file, 9, talk)), 'C-1-J1') };
  const env = { records: memoryRecords(), settings: SERVICE_DEFAULTS,
    owner: 't', host: { run: {}, ports: { store,
      notify: { put: async () => ({ ok: true }) } } },
    ports: { platforms: async () => [], posts: async () => [],
      websiteOrders } };
  const tick = async (min) => {
    mock.timers.setTime(START + min * MIN);
    await runJobs(env, 'demo', new Date().toISOString());
  };
  const alarms = async () => (await store.list('demo', 'alarm',
    () => true)).records.map((r) => r.record);
  const answer = (subject) => marketingAnswerAlarm(store, 'demo',
    'talk-held', subject.replace(/^talk-held\//, ''),
    new Date().toISOString(), 'account-manager',
    { kind: 'action', words: 'Ask the reviewer again.' });
  const step = async () => (await env.records.get('website-order',
    'demo/o1'))?.step;
  return { seat, tick, alarms, answer, step };
}

const held = (file) => rows(file);
const at = (seat) => [...new Set(seat.asks)];

async function ready() {
  mock.timers.enable({ apis: ['Date'], now: START });
  const file = await codeOnly();
  return { file, ...world(file) };
}

test('silent, silent, then an answer: asked by the clock, goes on',
  async (t) => {
    t.after(() => mock.timers.reset());
    const w = await ready();
    for (let min = 0; min <= 60; min += 5) {
      if (min === 60) w.seat.met = true;
      await w.tick(min);
    }
    assert.deepEqual(at(w.seat), [0, 10, 60]);
    assert.equal(w.seat.asks.length, 7);
    await w.tick(65);
    assert.deepEqual(rows(w.file), []);
    assert.equal(await w.step(), 'approve');
  });

test('silent four days: one row, one alarm, an answer wakes it',
  async (t) => {
    t.after(() => mock.timers.reset());
    const w = await ready();
    const day = 24 * 60;
    for (let min = 0; min <= 4 * day; min += 10) await w.tick(min);
    assert.deepEqual(at(w.seat).slice(0, 5), [0, 10, 60, 360, 720]);
    assert.equal(at(w.seat).at(-1), 4 * day);
    assert.equal(held(w.file).length, 1);
    const alarms = await w.alarms();
    assert.equal(alarms.length, 1, JSON.stringify(alarms));
    assert.equal(await w.step(), 'bar-compare');
    w.seat.met = true;
    await w.answer(alarms[0].subject);
    await w.tick(4 * day + 3);
    assert.equal(w.seat.asks.at(-1), 4 * day + 3, 'not woken');
    await w.tick(4 * day + 6);
    assert.deepEqual(rows(w.file), []);
    assert.equal(await w.step(), 'approve');
  });
