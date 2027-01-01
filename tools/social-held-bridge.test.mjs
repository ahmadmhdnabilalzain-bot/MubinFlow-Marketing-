// A talk held on a social piece goes the same way as every other: one row,
// the talk-held alarm, the answer in words, the talk, and the piece's step
// running by itself (real job runner, alarm store and senior seat; the
// models are stood in).
import { jobTalks, lifting } from './lib/had-testkit.mjs';
import { liftSeat } from './lib/talk-seats.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test, { mock } from 'node:test';
import { SEAT_YES } from './lib/seat-yes.mjs';
import './lib/ts-load.mjs';

const { heldTalk } = await import('./lib/held-testkit.mjs');
const { heldMake, releasePiece } = await import('./lib/social-held.mjs');
const { held } = await import('./lib/talk-ruling.mjs');
const { keepJson, readKept, settle, LATER } = await import(
  './lib/talks.mjs');
const { unfinished } = await import('./lib/talk-unfinished.mjs');
const { standInTalk } = await import('./lib/social-talk-standin.mjs');
const { seniorSeam } = await import('./lib/social-order-senior.mjs');
const { loadApprovals } = await import('./lib/approvals.mjs');
const { marketingMemoryStore } = await import(
  '../packages/marketing/src/marketing/index.ts');
const { answerAlarm, memoryRecords, runJobs, SERVICE_DEFAULTS } =
  await import('../packages/worker-service/src/index.ts');
const { stub } = await import(
  '../packages/worker-service/tests/social-order-kit.ts');

const root = path.resolve(import.meta.dirname, '..');
const org = JSON.parse(fs.readFileSync(`${root}/org/org.json`, 'utf8'));
const WORDS = 'Ask the writer again.';
const w = { kind: 'post', day: '2026-12-23', platform: 'instagram',
  caption: { en: 'One.', ar: 'واحد' }, seat: 'copywriter' };

/** The seats: the piece is sent back and the ruling never confirmed,
 * until `fixed`. Every ask is noted. */
function seats() {
  const s = { fixed: false, asked: [], repairs: 0 };
  s.seat = async () => { s.asked.push('review');
    return s.fixed ? SEAT_YES : { ok: false, reasons: ['once more'] }; };
  s.talkAsk = async (i) => {
    s.asked.push(i.kind);
    if (i.kind === 'rule') return { stands: true, words: 'It stands.' };
    if (i.kind === 'lift') return lifting(i.task);
    if (i.kind !== 'have') return standInTalk(i);
    return s.fixed ? { confirmed: true, words: 'I have it.' }
      : { confirmed: false, words: 'Say what?' };
  };
  return s;
}

// the talks are stamped by the machine's clock: the job runner's is it
mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-12-21T08:00Z') });

function world() {
  const jobs = fs.mkdtempSync(path.join(os.tmpdir(), 'social-bridge-'));
  process.env.MF_JOBS_ROOT = jobs;
  const dir = path.join(jobs, 'pieces', 'o1');
  fs.mkdirSync(dir, { recursive: true });
  const s = seats();
  const k = stub({}, { count: 1 });
  const seam = seniorSeam({ jobsRoot: jobs, jobOf: () => 'INT-social-o1',
    motion: { refusal: async () => [] }, clientFiles: async () => [],
    agents: { seat: s.seat,
      repair: async () => { s.repairs += 1; return w; } },
    names: org.agents.map((a) => a.id), matrix: loadApprovals(`${root}/`),
    door: (_s, _r, _c, _o, fn) => fn(), dir: () => dir,
    talkAsk: s.talkAsk, written: () => w,
    briefOf: async () => ({ languages: ['en', 'ar'] }),
    langsOf: async () => ['en', 'ar'], gated: async (_c, _o, x) => x,
    asWritten: async (_c, _o, _w, p) => p, seenBy: async (_c, _o, x) => x,
    designed: async (_c, _o, x) => x, keep: async () => {},
    redesign: async (_c, _o, _i, _w, _was, p) => p });
  const socialOrders = { ...k.ports, ...seam };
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
  return { s, dir, records,
    tick: async (day) => { now = `2026-12-${21 + day}T08:00:00Z`;
      mock.timers.setTime(Date.parse(now));
      await runJobs(env, 'demo-bakery', now); },
    piece: async () => (await records.get('social-order',
      'demo-bakery/o1')).pieces[0],
    alarms: async () => (await store.list('demo-bakery', 'alarm',
      () => true)).records.map((r) => r.record)
      .filter((a) => a.kind === 'talk-held'),
    rows: () => { const f = path.join(dir, 'held.json');
      return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8'))
        : []; },
    answer: (subject) => answerAlarm({ store,
      now: async () => now.replace('T08', 'T09') }, 'demo-bakery',
    'talk-held', subject, { kind: 'action', words: WORDS }) };
}

test('held on a social piece: a row and an alarm a talk, no queue note; '
  + 'the answers reach the talks and the step runs by itself', async () => {
  const x = world();
  await x.tick(0);
  // the director's talk, then the manager's: each its own row and alarm
  assert.deepEqual(x.rows().map((r) => [r.order, r.matter]), [1, 2].map(
    (n) => ['INT-social-o1', `p1/approval-return:copy-deliverable:${n}`]));
  const alarms = await x.alarms();
  assert.equal(alarms.length, 2);
  assert.equal(await x.records.get('senior-queue',
    'demo-bakery/o1/p1/held'), undefined);
  // unanswered: a side that repeats itself is asked again once its wait
  // is over, once each (both on talk 1, the copywriter on talk 2);
  // nothing is made again and nobody is told twice
  let before = x.s.asked.length;
  const repairs = x.s.repairs;
  await x.tick(2);
  assert.deepEqual(x.s.asked.slice(before), ['have', 'have', 'have']);
  assert.equal(x.s.repairs, repairs);
  assert.equal(x.rows().length, 2);
  assert.equal((await x.alarms()).length, 2);
  // one answer of two starts nothing
  await x.answer(alarms[0].subject);
  before = x.s.asked.length;
  await x.tick(2);
  assert.equal(x.s.asked.length, before);
  x.s.fixed = true;
  await x.answer(alarms[1].subject);
  await x.tick(3);
  const after = x.s.asked.slice(before);
  assert.deepEqual(after.slice(0, 2), ['have', 'have'], after.join());
  assert.equal((await x.piece()).check, 'passed');
  assert.deepEqual(x.rows(), []);
  const talks = JSON.parse(fs.readFileSync(
    path.join(x.dir, 'talks-p1.json'), 'utf8'));
  for (const t of talks) {
    assert.equal(t.state, 'confirmed', t.id);
    assert.ok(t.turns.some((u) => u.released && u.text === WORDS), t.id);
  }
});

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
      mock.timers.setTime(Date.parse(now));
      await runJobs(env, 'demo-bakery', now); },
    record: async () => records.get('social-order', 'demo-bakery/o1'),
    alarms: async () => (await store.list('demo-bakery', 'alarm',
      () => true)).records.map((r) => r.record)
      .filter((a) => a.kind === 'talk-held'),
    answer: (subject) => answerAlarm({ store,
      now: async () => now.replace('T08', 'T09') }, 'demo-bakery',
    'talk-held', subject, { kind: 'action', words: WORDS }) };
}

test('held while the month is being made: an alarm, nothing made again '
  + 'until it is answered, then the month is made once', async () => {
  const x = making();
  const talk = path.join(x.dir, 'talks', 'wish-check.json');
  keepJson(talk, { talks: [await heldTalk('wish-check:1')] });
  let made = 0;
  x.make(async () => {
    if (held(readKept(talk).talks[0])) throw new Error('cannot go on');
    made += 1;
    return { ok: true, pieces: [] };
  });
  await x.tick(0);
  assert.equal((await x.record()).talkHeld.length, 1);
  const tries = x.tries();
  await x.tick(2);
  assert.equal(x.tries(), tries, 'no time starts it again');
  const [alarm, ...more] = await x.alarms();
  assert.equal(more.length, 0);
  await x.answer(alarm.subject);
  await x.tick(3);
  assert.equal(made, 1);
  assert.equal((await x.record()).talkHeld, undefined);
});

test('a silent talk holds the month: the clock asks again on the order\'s '
  + 'own run, one alarm, and a yes lets the month be made', async () => {
  const x = making();
  const file = path.join(x.dir, 'talks', 'wish-check.json');
  const talks = jobTalks();
  await settle(talks, { id: 'wish-check:p1', channel: 'wish-check',
    opener: 'creative-director', answerer: 'copywriter', about: 'x',
    answer: 'y', spent: true, read: async () => LATER,
    again: async () => LATER, rule: async () => ({ stands: true,
      words: 'Cut it.' }), have: async () => ({ words: '' }),
    material: () => 'the page', act: async () => LATER });
  keepJson(file, { talks });
  let says = { words: '' };
  let asked = 0;
  let made = 0;
  x.make(async () => {
    const kept = readKept(file);
    await unfinished({ talks: kept.talks, save: () => keepJson(file, kept),
      order: 'INT-social-o1', matter: 'p1', dir: x.dir,
      material: () => 'the page',
      lift: liftSeat(async (_seat, task) => lifting(task)),
      rule: async () => ({ stands: true, words: 'Cut it.' }),
      have: async () => { asked += 1; return says; } });
    made += 1;
    return { ok: true, pieces: [] };
  });
  await x.tick(0);
  assert.equal(made, 0);
  await x.tick(1);
  assert.ok(asked > 0, 'the clock asked again');
  assert.equal(made, 0);
  assert.equal((await x.alarms()).length, 1);
  // a day passed in one go: its six clock times (10 min, 1 h, 6, 12, 18
  // and 24 h) are one asking, and the same hour asks no second time
  assert.equal((await x.record()).talkHeld[0].tries, 6);
  const once = asked;
  await x.tick(1);
  assert.equal(asked, once);
  says = { confirmed: true, words: 'I have it.' };
  await x.tick(2);
  assert.equal(made, 1);
  assert.equal((await x.record()).talkHeld, undefined);
});
