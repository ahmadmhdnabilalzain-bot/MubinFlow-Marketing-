// The wish check through the real job run, on both roads (the make step
// and the senior seam): a judge that gives no answer holds its own piece,
// with a row and an alarm, is asked again on the clock, and stops nothing
// else. Thirty hours of runs; calls, rows and alarms counted.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { SEAT_YES } from './lib/seat-yes.mjs';
import './lib/ts-load.mjs';

const { heldMake, releasePiece } = await import('./lib/social-held.mjs');
const { seniorSeam } = await import('./lib/social-order-senior.mjs');
const { vettingDoors } = await import('./lib/social-order-vet.mjs');
const { commentPorts } = await import('./lib/social-comment-ports.mjs');
const { keepReading } = await import('./lib/client-wishes.mjs');
const { standInTalk } = await import('./lib/social-talk-standin.mjs');
const { loadApprovals } = await import('./lib/approvals.mjs');
const { inParallel } = await import('./lib/parallel.mjs');
const { marketingMemoryStore } = await import(
  '../packages/marketing/src/marketing/index.ts');
const { memoryRecords, runJobs, SERVICE_DEFAULTS } =
  await import('../packages/worker-service/src/index.ts');
const { stub } = await import(
  '../packages/worker-service/tests/social-order-kit.ts');

const root = path.resolve(import.meta.dirname, '..');
const org = JSON.parse(fs.readFileSync(`${root}/org/org.json`, 'utf8'));
const CLIENT = 'demo-bakery';
const JOB = 'INT-social-o1';
const T0 = Date.parse('2026-12-21T08:00:00Z');
const KEPT = '{"broken":[],"kept":[1]}';
const post = (id) => ({ kind: 'post', day: '2026-12-23',
  platform: 'instagram', caption: { en: `Fresh bread ${id}`,
    ar: `خبز طازج ${id}` }, seat: 'copywriter' });

/** `answer(n)`: the judge on piece p1; p2 is always kept. */
async function world(answer, road, life = {}) {
  const jobs = fs.mkdtempSync(path.join(os.tmpdir(), 'wish-runs-'));
  process.env.MF_JOBS_ROOT = jobs;
  const dir = path.join(jobs, 'pieces', CLIENT, 'o1');
  fs.mkdirSync(dir, { recursive: true });
  /** Nothing is written once the process is gone. */
  const alive = (o, names) => Object.fromEntries(names.map((n) => [n,
    (...a) => {
      if (life.dead) throw new Error('process died');
      return o[n](...a);
    }]));
  const kept = memoryRecords();
  const records = { ...kept, ...alive(kept, ['put']) };
  await keepReading(records, CLIENT, { wishes: [{ say: 'Never mock a rival.',
    replaces: [] }], facts: [] }, { words: 'x', at: '2026-12-20T00:00:00Z',
    piece: 'p0', order: 'o0', service: 'social' });
  const calls = { p1: 0, p2: 0 };
  const ports = () => commentPorts({ records, base: jobs, jobsRoot: jobs,
    jobOf: () => JOB, model: 'm', briefOf: async () => ({ business: 'B',
      sector: 'food', goals: ['sales'], tone: 'plain' }),
    ask: async (r) => {
      const id = r.task.includes('p1') ? 'p1' : 'p2';
      calls[id] += 1;
      return id === 'p2' ? { text: KEPT } : answer(calls.p1);
    } });
  const wishFaults = (...a) => ports().wishFaults(...a);
  const k = stub({}, { count: 2 });
  const seam = seniorSeam({ jobsRoot: jobs, jobOf: () => JOB, wishFaults,
    motion: { refusal: async () => [] }, clientFiles: async () => [],
    agents: { seat: async () => SEAT_YES, repair: async (_b, w) => w },
    names: org.agents.map((a) => a.id), matrix: loadApprovals(`${root}/`),
    door: (_s, _r, _c, _o, fn) => fn(), dir: () => dir,
    talkAsk: async (i) => standInTalk(i), written: (_c, _o, id) => post(id),
    briefOf: async () => ({ languages: ['en', 'ar'] }),
    langsOf: async () => ['en', 'ar'], gated: async (_c, _o, x) => x,
    asWritten: async (_c, _o, _w, p) => p, seenBy: async (_c, _o, x) => x,
    designed: async (_c, _o, x) => x, keep: async () => {},
    redesign: async (_c, _o, _i, _w, _was, p) => p });
  const vet = vettingDoors({ wishFaults, jobOf: () => JOB, dir: () => dir,
    door: (_s, _r, _c, _o, fn) => fn(), agents: {}, gated: async () => ({}),
    briefOf: async () => ({}), catFor: async () => ({}), mem: { guards:
      () => ({}) } });
  const makeSet = (c, o, n) => heldMake(dir, JOB, async () => {
    const set = await k.ports.makeSet(c, o, n);
    if (road === 'make') {
      await inParallel(set.pieces, 4, (p) => vet.wished(c, o, p));
    }
    return set;
  });
  const socialOrders = { ...k.ports, ...seam, makeSet,
    release: (c, o, said) => releasePiece(dir, JOB, said) };
  const memory = marketingMemoryStore();
  const store = Object.assign(Object.create(memory), alive(memory,
    ['create', 'replace', 'transaction']), {
    acquireRunLease: async () => ({ ok: true }),
    renewRunLease: async () => ({ ok: true }),
    releaseRunLease: async () => ({ ok: true }) });
  const env = { records, settings: SERVICE_DEFAULTS, owner: 't',
    host: { run: {}, ports: { store,
      notify: { put: async () => ({ ok: true }) } } },
    ports: { platforms: async () => [], posts: async () => [],
      socialOrders } };
  const run = (min) => runJobs(env, CLIENT,
    new Date(T0 + min * 60_000).toISOString());
  const rows = () => { const f = path.join(dir, 'held.json');
    return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : []; };
  return { calls, rows, run, dir,
    alarms: async () => (await store.list(CLIENT, 'alarm', () => true))
      .records.map((r) => r.record).filter((a) => a.kind === 'talk-held'),
    piece: async (id) => (await records.get('social-order',
      `${CLIENT}/o1`))?.pieces.find((p) => p.id === id),
    day: async (from = 0, to = 30 * 60, after = () => {}) => {
      for (let m = from; m <= to; m += 15) {
        await run(m).catch(() => {});
        after();
      }
    } };
}

const SILENT = { '{}': () => ({ text: '{}' }), 'a throw': () => {
  throw new Error('529'); }, null: () => null,
  'an error field': () => ({ text:
    '{"error":"model refused","broken":[],"kept":[1]}' }),
  'a no with no words': () => ({ text: '{"broken":[{"n":1}]}' }),
  'a reason under another name': () => ({ text:
    '{"broken":[{"n":1,"reason":"it mocks"}]}' }),
  'words as a list': () => ({ text:
    '{"broken":[{"n":1,"why":["it mocks"]}]}' }) };

for (const road of ['make', 'senior']) {
  for (const [name, answer] of Object.entries(SILENT)) {
    test(`${road} road, ${name}: one piece held with a row and an alarm, `
      + 'asked on the clock, the other goes on', async () => {
      const x = await world(answer, road);
      await x.day();
      assert.equal((await x.piece('p2'))?.check, 'passed');
      assert.notEqual((await x.piece('p1'))?.check, 'passed');
      assert.equal(x.rows().filter((r) => r.matter.startsWith(
        'wish-judge/')).length, 1, JSON.stringify(x.rows()));
      assert.equal((await x.alarms()).length, 1);
      // three at once, then one a wake: 10, 60, then every 360 minutes
      assert.ok(x.calls.p1 >= 5 && x.calls.p1 <= 12, `${x.calls.p1}`);
    });
  }
  test(`${road} road: a late real answer releases the piece and takes its `
    + 'row away', async () => {
    let ready = false;
    const x = await world(() => ({ text: ready ? KEPT : '{}' }), road);
    await x.day(0, 120);
    ready = true;
    await x.day(135, 900);
    assert.equal((await x.piece('p1'))?.check, 'passed');
    assert.deepEqual(x.rows(), []);
  });
}

test('an Arabic-Indic digit is a number', async () => {
  const { wishAnswer } = await import('./lib/wish-judge.mjs');
  assert.deepEqual(wishAnswer('{"broken":[],"kept":["١","۲"]}', 2), []);
  assert.equal(wishAnswer('{"broken":[{"n":"١","why":"w"}]}', 1)[0].n, 1);
});

/** A death before (or after) the Nth write of a talk or a row: nothing
 * more is written by that run, as by a process that is gone. */
async function diesAt(n, landed, road) {
  const life = { dead: false };
  const x = await world(() => ({ text: '{}' }), road, life);
  const real = fs.renameSync;
  let seen = 0;
  fs.renameSync = (a, b) => {
    if (life.dead) throw new Error('process died');
    const mine = /(wish-passed|held)\.json$/.test(String(b));
    if (mine && ++seen === n) {
      life.dead = true;
      if (landed) real(a, b);
      throw new Error('process died');
    }
    return real(a, b);
  };
  try { await x.day(0, 90, () => { life.dead = false; }); } finally {
    fs.renameSync = real;
  }
  await x.day(105, 30 * 60);
  assert.equal(x.rows().length, 1, `${road} write ${n} ${landed}: rows ${
    JSON.stringify(x.rows())}`);
  assert.equal((await x.alarms()).length, 1, `${road} ${n} ${landed}`);
  assert.equal((await x.piece('p2'))?.check, 'passed');
  assert.ok(x.calls.p1 <= 16, `${x.calls.p1}`);
}

for (const road of ['make', 'senior']) {
  test(`${road} road: a death at every write still ends held, told once`,
    async () => {
      for (let n = 1; n <= 20; n += 1) {
        await diesAt(n, false, road);
        await diesAt(n, true, road);
      }
    });
}
