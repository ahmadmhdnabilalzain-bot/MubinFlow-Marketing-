// Stand-ins for the held-row road: one website order under the real job
// runner, the real port and the real store; only the step's work is made up.
import { noteLine } from './usage-watch.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { had, ruled } from './had-testkit.mjs';
import { held, onNewWork } from './talk-ruling.mjs';
import { settle } from './talks.mjs';
import { websiteOrderPort } from './website-order-port.mjs';

const { marketingMemoryStore } = await import(
  '../../packages/marketing/src/marketing/index.ts');
const { answerAlarm, memoryRecords, runJobs, SERVICE_DEFAULTS } =
  await import('../../packages/worker-service/src/index.ts');

export const WORDS = 'The line is back up: write it now.';

/** A talk held on ruled work: the maker was out on both its tries. */
export async function heldTalk(id) {
  const talks = [];
  const run = () => settle(talks, { id, channel: 'copy-review',
    opener: 'creative-director', answerer: 'copywriter',
    about: 'the heading', answer: 'the page', spent: true,
    material: () => 'the page',
    rule: async () => ruled('Say the hour.', false),
    have: async () => had('I have it.'),
    act: onNewWork(() => 'page', async () => {
      // a paid make that was sent and broke: each is one of the two tries
      noteLine({ callId: `held-${talks.length}-${Math.random()}`,
        provider: 'fal' });
      throw new Error('OUTAGE 529');
    }) });
  for (let n = 0; n < 4; n += 1) await run().catch(() => {});
  assert.ok(held(talks[0]));
  return talks[0];
}

const leased = (store) => Object.assign(Object.create(store), {
  acquireRunLease: async () => ({ ok: true }),
  renewRunLease: async () => ({ ok: true }),
  releaseRunLease: async () => ({ ok: true }) });

/** `seats` answer for a floor maker. `step(fn)` is what the next runs of
 * the order's step do. */
export function world(seats) {
  const jobs = fs.mkdtempSync(path.join(os.tmpdir(), 'bridge-'));
  process.env.MF_JOBS_ROOT = jobs;
  const dir = path.join(jobs, 'orders', 'w1');
  const order = path.join(dir, 'order.json');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(order, JSON.stringify({ jobNumber: 'WL-15',
    businessRead: {}, approvals: [] }));
  let work = async () => {};
  let runs = 0;
  const flow = { main: async () => { runs += 1; await work(); } };
  const port = { ...websiteOrderPort('cafe', { w1: order }, flow, false,
    { floorSeats: seats }), state: async () => ({ step: 'council-record' }),
    maySpend: async () => ({ ok: true }) };
  const store = leased(marketingMemoryStore());
  let env = { records: memoryRecords(), settings: SERVICE_DEFAULTS,
    owner: 't', host: { run: {}, ports: { store,
      notify: { put: async () => ({ ok: true }) } } },
    ports: { platforms: async () => [], posts: async () => [],
      websiteOrders: port } };
  const day = (n) => `2026-12-${21 + n}T08:00:00Z`;
  let now = day(0);
  const rows = () => [order, path.join(jobs, 'internal', 'WL-15', 'people',
    'held.json')]
    .filter((f) => fs.existsSync(f)).flatMap((f) => {
      const v = JSON.parse(fs.readFileSync(f, 'utf8'));
      return (Array.isArray(v) ? v : v.approvals ?? [])
        .filter((r) => r.kind === 'held');
    });
  const tickAt = async (minute) => {
    now = new Date(Date.parse(day(0)) + minute * 60_000).toISOString();
    return (await runJobs(env, 'cafe', now))
      .find((j) => j.job === 'website-order:w1')?.state;
  };
  return { jobs, dir, order, rows, runs: () => runs, tickAt,
    now: () => now,
    record: () => env.records.get('website-order', 'cafe/w1'),
    // another process takes over: only what was stored is left
    restart: () => { env = { ...env, owner: 'u' }; },
    step: (fn) => { work = fn; },
    tick: async (n) => {
      now = day(n);
      return (await runJobs(env, 'cafe', now))
        .find((j) => j.job === 'website-order:w1')?.state;
    },
    alarms: async () => (await store.list('cafe', 'alarm', () => true))
      .records.map((r) => r.record)
      .filter((a) => a.kind === 'talk-held')
      .sort((a, b) => a.subject.localeCompare(b.subject)),
    // `goOn`: for a row whose release may buy
    answer: (subject, goOn) => answerAlarm({ store,
      now: async () => now.replace('T08', 'T09') }, 'cafe', 'talk-held',
    subject, { kind: 'action', words: WORDS, ...(goOn && { goOn }) }) };
}
