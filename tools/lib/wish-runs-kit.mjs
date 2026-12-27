// The wish check through the real job run, on both roads (the make step
// and the senior seam): a judge that gives no answer holds its own piece,
// with a row and an alarm, is asked again on the clock, and stops nothing
// else. Thirty hours of runs; calls, rows and alarms counted.
// In parts, one test file each, so that every file ends within its limit.
import { walkThrow } from './walk-throws.mjs';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { SEAT_YES } from './seat-yes.mjs';
import './ts-load.mjs';

const { heldMake, releasePiece } = await import('./social-held.mjs');
const { seniorSeam } = await import('./social-order-senior.mjs');
const { vettingDoors } = await import('./social-order-vet.mjs');
export const { commentPorts } = await import('./social-comment-ports.mjs');
const { keepReading } = await import('./client-wishes.mjs');
const { standInTalk } = await import('./social-talk-standin.mjs');
const { loadApprovals } = await import('./approvals.mjs');
const { inParallel } = await import('./parallel.mjs');
const { makingDoors } = await import('./social-order-making.mjs');
const { folderTalkProblems } = await import('./talk-gate.mjs');
const { answerAlarm } = await import(
  '../../packages/worker-service/src/index.ts');
const { marketingMemoryStore } = await import(
  '../../packages/marketing/src/marketing/index.ts');
const { memoryRecords, runJobs, SERVICE_DEFAULTS } =
  await import('../../packages/worker-service/src/index.ts');
export const { stub, act } = await import(
  '../../packages/worker-service/tests/social-order-kit.ts');

const root = path.resolve(import.meta.dirname, '../..');
const org = JSON.parse(fs.readFileSync(`${root}/org/org.json`, 'utf8'));
const CLIENT = 'demo-bakery';
export const JOB = 'INT-social-o1';
const T0 = Date.parse('2026-12-21T08:00:00Z');
// an Arabic line the gate has passed, so the kit writes none of its own
const AR = JSON.parse(fs.readFileSync(`${root}/org/client-arabic/ar.json`,
  'utf8')).zip.inside;
export const KEPT = '{"broken":[],"kept":[1]}';
const post = (id) => ({ kind: 'post', day: '2026-12-23',
  platform: 'instagram', caption: { en: `Fresh bread ${id}`,
    ar: `${AR} ${id}` }, seat: 'copywriter' });

/** `answer(n)`: the judge on piece p1; p2 is always kept. */
export async function world(answer, road, life = {}) {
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
  const clock = () => new Date(T0 + (life.min ?? 0) * 60_000)
    .toISOString();
  const ports = () => commentPorts({ records, base: jobs, jobsRoot: jobs,
    now: clock,
    jobOf: () => JOB, model: 'm', briefOf: async () => ({ business: 'B',
      sector: 'food', goals: ['sales'], tone: 'plain' }),
    ask: async (r) => {
      const id = r.task.includes('p1') ? 'p1' : 'p2';
      calls[id] += 1;
      if (id === 'p2') return { text: KEPT };
      const said = answer(calls.p1);
      await life.judged?.();
      return said;
    } });
  const wishFaults = (...a) => ports().wishFaults(...a);
  /** What the piece says now, and what was paid to picture each. */
  const said = { p1: post('p1'), p2: post('p2') };
  const paid = { p1: 0, p2: 0 };
  const k = stub({}, { count: 2 });
  const seam = seniorSeam({ jobsRoot: jobs, jobOf: () => JOB, wishFaults,
    motion: { refusal: async () => [] }, clientFiles: async () => [],
    agents: { seat: async () => SEAT_YES, repair: async (_b, w) => w },
    names: org.agents.map((a) => a.id), matrix: loadApprovals(`${root}/`),
    door: (_s, _r, _c, _o, fn) => fn(), dir: () => dir,
    talkAsk: async (i) => standInTalk(i), written: (_c, _o, id) => said[id],
    late: (...a) => doors.late(...a),
    briefOf: async () => ({ languages: ['en', 'ar'] }),
    langsOf: async () => ['en', 'ar'], gated: async (_c, _o, x) => x,
    asWritten: async (_c, _o, _w, p) => p, seenBy: async (_c, _o, x) => x,
    designed: async (_c, _o, x) => x, keep: async () => {},
    redesign: async (_c, _o, _i, _w, _was, p) => p });
  const vet = vettingDoors({ wishFaults, jobOf: () => JOB, dir: () => dir,
    door: (_s, _r, _c, _o, fn) => fn(), agents: {}, gated: async () => ({}),
    briefOf: async () => ({}), catFor: async () => ({}), mem: { guards:
      () => ({}) } });
  const picture = async (_c, _o, id) => {
    await life.during?.(id);
    const file = path.join(dir, `${id}.png`);
    if (life.kill === id) {
      life.kill = undefined;
      life.dead = true;
      throw new Error('process died');
    }
    if (!fs.existsSync(file)) {
      paid[id] += 1;
      fs.writeFileSync(file, 'png');
    }
    return { bytes: fs.readFileSync(file), standIn: false,
      files: [`${id}.png`] };
  };
  const doors = makingDoors({ jobsRoot: jobs, jobOf: () => JOB, picture,
    pictured: picture, written: (_c, _o, id) => said[id], dir: () => dir,
    keep: async (_c, _o, id, w) => { said[id] = w; },
    asPiece: (id, w, r) => ({ ...k.piece(id), files: r.files }),
    madeFilm: async (_c, _o, _i, w) => ({ w }), samePicture: async () => {},
    briefOf: async () => ({ business: 'B' }) });
  const makeSet = (c, o, n) => heldMake(dir, JOB, async () => {
    const set = await k.ports.makeSet(c, o, n);
    if (road === 'senior') return set;
    const pieces = await inParallel(set.pieces, 4, async (p) => {
      const w = await vet.wished(c, o, said[p.id], p.id);
      return doors.whole(c, o, w, p.id);
    });
    return { ...set, pieces };
  });
  k.piece = (id) => ({ id, kind: 'post', platform: 'instagram',
    day: '2026-12-23', caption: post(id).caption, files: [`${id}.png`],
    standIn: false });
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
  const run = (min) => {
    life.min = min;
    return runJobs(env, CLIENT, new Date(T0 + min * 60_000).toISOString());
  };
  // no file, no row yet; a file that cannot be read is never "none"
  const rows = () => {
    try {
      return JSON.parse(fs.readFileSync(path.join(dir, 'people',
        'held.json'), 'utf8'));
    } catch (e) {
      if (e.code === 'ENOENT') return [];
      throw e;
    }
  };
  const reply = async (subject, words, declared) => answerAlarm({ store,
    now: async () => new Date(T0 + 3_600_000).toISOString() }, CLIENT,
  'talk-held', subject, { kind: 'action', words,
    ...(declared && { reply: declared }) });
  return { calls, rows, run, dir, paid, said, answer: reply, records, k, clock,
    jobs, socialOrders,
    wish: (say) => keepReading(records, CLIENT, { wishes: [{ say,
      replaces: [] }], facts: [] }, { words: say, at: '2026-12-21T09:00:00Z',
      piece: 'p0', order: 'o0', service: 'social' }),
    open: () => folderTalkProblems(dir),
    alarms: async () => (await store.list(CLIENT, 'alarm', () => true))
      .records.map((r) => r.record).filter((a) => a.kind === 'talk-held'),
    piece: async (id) => (await records.get('social-order',
      `${CLIENT}/o1`))?.pieces.find((p) => p.id === id),
    day: async (from = 0, to = 30 * 60, after = () => {}) => {
      for (let m = from; m <= to; m += 15) {
        await run(m).catch(walkThrow);
        after();
      }
    } };
}

export const SILENT = { '{}': () => ({ text: '{}' }), 'a throw': () => {
  throw new Error('529'); }, null: () => null,
  'an error field': () => ({ text:
    '{"error":"model refused","broken":[],"kept":[1]}' }),
  'a no with no words': () => ({ text: '{"broken":[{"n":1}]}' }),
  'a reason under another name': () => ({ text:
    '{"broken":[{"n":1,"reason":"it mocks"}]}' }),
  'words as a list': () => ({ text:
    '{"broken":[{"n":1,"why":["it mocks"]}]}' }) };


/** The process that died is gone: an asking it had under way is held by a
 * pid nobody runs, not by this test's own, which every waiter finds alive. */
function gone(dir) {
  const { pid } = spawnSync(process.execPath, ['-e', '']);
  for (const name of fs.readdirSync(dir, { recursive: true }).map(String)
    .filter((n) => n.endsWith('unread.json'))) {
    const file = path.join(dir, name);
    const kept = fs.readFileSync(file, 'utf8')
      .replaceAll(`"pid": ${process.pid}`, `"pid": ${pid}`)
      .replaceAll(`"pid":${process.pid}`, `"pid":${pid}`);
    fs.writeFileSync(file, kept);
  }
}

/** A death before (or after) the Nth write of a talk or a row: nothing
 * more is written by that run, as by a process that is gone. */
export async function diesAt(n, landed, road) {
  const life = { dead: false };
  const x = await world(() => ({ text: '{}' }), road, life);
  const real = fs.renameSync;
  let seen = 0;
  fs.renameSync = (a, b) => {
    if (life.dead) throw new Error('process died');
    // the files the run keeps its own state in
    const mine = ['wish-passed', 'unread', 'held']
      .some((name) => String(b).endsWith(`${name}.json`));
    if (mine && ++seen === n) {
      life.dead = true;
      if (landed) real(a, b);
      throw new Error('process died');
    }
    return real(a, b);
  };
  const reborn = () => {
    if (life.dead) gone(x.jobs);
    life.dead = false;
  };
  try { await x.day(0, 90, reborn); } finally {
    fs.renameSync = real;
  }
  await x.day(105, 30 * 60);
  assert.equal(x.rows().length, 1, `${road} write ${n} ${landed}: rows ${
    JSON.stringify(x.rows())}`);
  assert.equal((await x.alarms()).length, 1, `${road} ${n} ${landed}`);
  assert.equal((await x.piece('p2'))?.check, 'passed');
  assert.ok(x.calls.p1 <= 16, `${x.calls.p1}`);
}

/** A silent judge on one road, each way of saying nothing. */
export function silentTests(road) {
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

/** A death at each of the writes `from`..`to`, before and after it. */
export function deathTest(road, from, to) {
  test(`${road} road: a death at writes ${from}-${to} still ends held, `
    + 'told once', async () => {
    for (let n = from; n <= to; n += 1) {
      await diesAt(n, false, road);
      await diesAt(n, true, road);
    }
  });
}
