// A cover refused for age every time, on the host's road: the order is held
// with one row and one alarm, and the Account Manager's answer to it buys
// exactly one more (real job runner and alarm store).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import './lib/ts-load.mjs';

const { heldMake, releasePiece } = await import('./lib/social-held.mjs');
const { adultShot } = await import('./lib/adult-shot.mjs');
const { AgeRefused } = await import('./lib/people-age.mjs');
const { marketingMemoryStore } = await import(
  '../packages/marketing/src/marketing/index.ts');
const { answerAlarm, memoryRecords, runJobs, SERVICE_DEFAULTS } =
  await import('../packages/worker-service/src/index.ts');
const { stub } = await import(
  '../packages/worker-service/tests/social-order-kit.ts');
const WORDS = 'Noted. Do not buy it yet.';

/** An order still being made: `make` is what its make step does. */
function making() {
  const jobs = fs.mkdtempSync(path.join(os.tmpdir(), 'social-make-'));
  process.env.MF_JOBS_ROOT = jobs;
  const dir = path.join(jobs, 'pieces', 'o1');
  fs.mkdirSync(dir, { recursive: true });
  const k = stub({}, { count: 1 });
  let work = async () => ({ ok: true, pieces: [] });
  let tries = 0;
  const socialOrders = { ...k.ports,
    makeSet: (c, o) => heldMake(dir, 'INT-social-o1', () => {
      tries += 1; return work(c, o); }),
    release: (c, o, said) => releasePiece(dir, 'INT-social-o1', said) };
  const store = Object.assign(Object.create(marketingMemoryStore()), {
    acquireRunLease: async () => ({ ok: true }),
    renewRunLease: async () => ({ ok: true }),
    releaseRunLease: async () => ({ ok: true }) });
  const records = memoryRecords();
  const env = { records, settings: SERVICE_DEFAULTS, owner: 't',
    host: { run: {}, ports: { store,
      notify: { put: async () => ({ ok: true }) } } },
    ports: { platforms: async () => [], posts: async () => [],
      socialOrders } };
  let now = '2026-12-21T08:00:00Z';
  return { dir, make: (fn) => { work = fn; }, tries: () => tries,
    tick: async (day) => { now = `2026-12-${21 + day}T08:00:00Z`;
      await runJobs(env, 'demo-bakery', now); },
    record: async () => records.get('social-order', 'demo-bakery/o1'),
    alarms: async () => (await store.list('demo-bakery', 'alarm',
      () => true)).records.map((r) => r.record)
      .filter((a) => a.kind === 'talk-held'),
    answer: (subject, goOn) => answerAlarm({ store,
      now: async () => now.replace('T08', 'T09') }, 'demo-bakery',
    'talk-held', subject, { kind: 'action', words: WORDS,
      ...(goOn && { goOn }) }) };
}


test('refused every time: one row, one alarm; an answer buys one', async () => {
  const x = making();
  let buys = 0;
  const jobDir = path.join(x.dir, '..', '..', 'internal', 'INT-social-o1');
  x.make(async () => {
    await adultShot({ scene: 'a counter', people: true, dir: jobDir,
      at: { dir: x.dir, order: 'INT-social-o1', piece: 'p1' },
      read: async () => ({ under21: false }), rewrite: async () => 'again',
      shot: async () => { buys += 1; throw new AgeRefused('x'); } });
    return { ok: true, pieces: [] };
  });
  await x.tick(0);
  await x.tick(1);
  assert.equal(buys, 4, 'no buy without an answer');
  const told = await x.alarms();
  assert.equal(told.length, 1);
  // words alone buy nothing and leave the row and its alarm
  await x.answer(told[0].subject);
  await x.tick(2);
  assert.equal(buys, 4);
  assert.equal((await x.alarms())
    .filter((a) => !a.closedAt && !a.answer).length, 1);
  await x.answer(told[0].subject, true);
  await x.tick(2);
  assert.equal(buys, 5);
  // refused again: held again, one new alarm for it
  await x.tick(3);
  assert.equal(buys, 5);
  // one waits for an answer; the answered one is not asked again
  assert.equal((await x.alarms())
    .filter((a) => !a.closedAt && !a.answer).length, 1);
});
