// The wish check through the real job run, on both roads (the make step
// and the senior seam): a judge that gives no answer holds its own piece,
// with a row and an alarm, is asked again on the clock, and stops nothing
// else. Thirty hours of runs; calls, rows and alarms counted.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { spawnSync } from 'node:child_process';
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
const { makingDoors } = await import('./lib/social-order-making.mjs');
const { folderTalkProblems } = await import('./lib/talk-gate.mjs');
const { answerAlarm } = await import(
  '../packages/worker-service/src/index.ts');
const { marketingMemoryStore } = await import(
  '../packages/marketing/src/marketing/index.ts');
const { memoryRecords, runJobs, SERVICE_DEFAULTS } =
  await import('../packages/worker-service/src/index.ts');
const { stub, act } = await import(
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
  const rows = () => { const f = path.join(dir, 'people', 'held.json');
    return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : []; };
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
async function diesAt(n, landed, road) {
  const life = { dead: false };
  const x = await world(() => ({ text: '{}' }), road, life);
  const real = fs.renameSync;
  let seen = 0;
  fs.renameSync = (a, b) => {
    if (life.dead) throw new Error('process died');
    const mine = /(wish-passed|unread|held)\.json$/.test(String(b));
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

for (const road of ['make', 'senior']) {
  test(`${road} road: a death at every write still ends held, told once`,
    async () => {
      for (let n = 1; n <= 20; n += 1) {
        await diesAt(n, false, road);
        await diesAt(n, true, road);
      }
    });
}

for (const change of ['the client adds a wish', 'the piece is mended']) {
  test(`${change}: the held talk is taken over, no row or talk is left`,
    async () => {
      let ready = false;
      const kept = change.includes('wish') ? '[1,2]' : '[1]';
      const x = await world(() => ({ text: ready
        ? `{"broken":[],"kept":${kept}}` : '{}' }), 'senior');
      await x.day(0, 120);
      assert.equal(x.rows().length, 1);
      ready = true;
      if (change.includes('wish')) await x.wish('No puns.');
      else {
        x.said.p1 = { ...x.said.p1, hashtags: ['#freshtoday'] };
        ready = false;
        const before = await x.alarms();
        await x.day(135, 500);
        ready = true;
        assert.equal((await x.alarms()).length, before.length);
      }
      await x.day(510, 3000);
      assert.equal((await x.piece('p1'))?.check, 'passed');
      assert.deepEqual(x.rows(), []);
      assert.deepEqual(x.open(), []);
    });
}

const open = (a) => a.closedAt === undefined;
const FREE = ['Yes, fine.', 'Stop this one now.', 'Do not stop, send it.',
  'no need to stop, send it', 'never send this', 'hold it, do not put it up',
  'أوقِف النشر', 'وأوقف النشر', 'لا تنشرها', 'لا توقف النشر'];

test('free words decide nothing: filed, the row open, nothing out',
  async () => {
    const x = await world(() => ({ text: '{}' }), 'senior');
    await x.day(0, 30);
    const [alarm] = await x.alarms();
    const calls = x.calls.p1;
    for (const [n, words] of FREE.entries()) {
      assert.equal(await x.answer(alarm.subject, words), true, words);
      await x.run(31 + n);
    }
    assert.equal(x.calls.p1, calls);
    const [now, ...more] = await x.alarms();
    assert.deepEqual(more, []);
    assert.equal(now.answer, undefined);
    assert.equal(open(now), true);
    assert.deepEqual(now.noted.map((n) => n.words), FREE);
    assert.notEqual((await x.piece('p1'))?.check, 'passed');
    await x.day(60, 8 * 60);
    assert.ok(x.calls.p1 > calls, 'the clock goes on asking');
  });
test('an extra key is left alone', async () => {
  const { wishAnswer } = await import('./lib/wish-judge.mjs');
  assert.deepEqual(wishAnswer('{"broken":[],"kept":[1],"notes":"x"}', 1),
    []);
});

test('a silent judge at the make step: no picture is paid for that piece '
  + '(its design text is written before the check), then one', async () => {
  let ready = false;
  const x = await world(() => ({ text: ready ? KEPT : '{}' }), 'make');
  await x.day(0, 8 * 60);
  assert.deepEqual([x.paid.p1, x.paid.p2], [0, 1]);
  assert.notEqual((await x.piece('p1'))?.check, 'passed');
  ready = true;
  await x.day(8 * 60 + 15, 20 * 60);
  assert.equal((await x.piece('p1'))?.check, 'passed');
  assert.deepEqual([x.paid.p1, x.paid.p2], [1, 1]);
  assert.deepEqual((await x.piece('p1')).files, ['p1.png']);
});

test('a kill between the judge\'s pass and the make gives one make',
  async () => {
    let ready = false;
    const life = { dead: false };
    const x = await world(() => ({ text: ready ? KEPT : '{}' }), 'make',
      life);
    await x.day(0, 60);
    ready = true;
    life.kill = 'p1';
    await x.day(75, 30 * 60, () => { life.dead = false; });
    assert.equal(life.kill, undefined, 'the make was reached and killed');
    assert.equal((await x.piece('p1'))?.check, 'passed');
    assert.equal(x.paid.p1, 1);
  });

const STOP = { do: 'stop' };
const GO = { do: 'go-on' };

test('a declared stop acts at once and can be taken back', async () => {
  let ready = false;
  const x = await world(() => ({ text: ready ? KEPT : '{}' }), 'senior');
  await x.day(0, 30);
  const [alarm] = await x.alarms();
  const calls = x.calls.p1;
  assert.equal(await x.answer(alarm.subject, '', STOP), true);
  ready = true;
  await x.day(45, 30 * 60);
  assert.equal(x.calls.p1, calls, 'no more asks');
  assert.notEqual((await x.piece('p1'))?.check, 'passed');
  assert.equal(x.rows().length, 1);
  assert.match(x.rows()[0].why, /stopped/i);
  assert.equal((await x.alarms()).filter(open).length, 0, 'closed');
  assert.equal((await x.piece('p2'))?.check, 'passed');
  assert.equal(await x.answer(alarm.subject, '', GO), true);
  await x.day(30 * 60 + 15, 60 * 60);
  assert.equal((await x.piece('p1'))?.check, 'passed');
  assert.deepEqual(x.rows(), []);
  assert.equal((await x.alarms()).filter(open).length, 0);
});

test('a stop while the make is under way: the picture kept, the piece '
  + 'stopped, one row', async () => {
  let ready = false;
  const life = { dead: false };
  const x = await world(() => ({ text: ready ? KEPT : '{}' }), 'make', life);
  await x.day(0, 60);
  const [alarm] = await x.alarms();
  ready = true;
  let said;
  life.during = async (id) => {
    if (id === 'p1' && said === undefined) {
      said = await x.answer(alarm.subject, '', STOP);
    }
  };
  await x.day(75, 30 * 60);
  assert.equal(said, true);
  assert.equal(x.paid.p1, 1);
  assert.notEqual((await x.piece('p1'))?.check, 'passed');
  assert.equal(x.rows().length, 1);
});

test('the alarm of a piece that then passed closes by itself', async () => {
  let ready = false;
  const x = await world(() => ({ text: ready ? KEPT : '{}' }), 'senior');
  await x.day(0, 60);
  ready = true;
  await x.day(75, 3 * 24 * 60);
  assert.equal((await x.piece('p1'))?.check, 'passed');
  assert.equal((await x.alarms()).filter(open).length, 0);
});

/** A comment on p1 whose reading is what `reading.text` says. */
function sorter(x) {
  const got = { sorts: 0, text: '{}', revised: 0 };
  const cp = commentPorts({ records: x.records, base: x.jobs,
    jobsRoot: x.jobs, jobOf: () => JOB, model: 'm', now: x.clock,
    briefOf: async () => ({ business: 'B', sector: 'food',
      goals: ['sales'], tone: 'plain' }),
    ask: async () => { got.sorts += 1; return { text: got.text }; } });
  x.socialOrders.revise = async (c, o, p) => {
    try { await cp.sort(c, o, 'warmer', { caption: 'x' }); } catch (e) {
      if (e.unread !== 'comment-sort') throw e;
      return { held: [e.held] };
    }
    got.revised += 1;
    return p;
  };
  return got;
}

test('a held change stays open, is asked again by the clock under one '
  + 'row, and is made once it is read', async () => {
  const x = await world(() => ({ text: KEPT }), 'senior');
  const got = sorter(x);
  await x.run(0);
  await x.run(15);
  act(x.k, { kind: 'comment', piece: 'p1', text: 'warmer' });
  await x.day(30, 30 * 60);
  assert.ok(got.sorts > 3, `asked ${got.sorts}`);
  assert.equal(x.rows().filter((r) => r.matter.startsWith(
    'comment-sort/')).length, 1);
  assert.equal((await x.alarms()).length, 1);
  assert.equal((await x.piece('p1'))?.status, 'revising');
  got.text = '{"changes_piece":false,"idea_refused":false}';
  await x.day(30 * 60 + 15, 60 * 60);
  assert.equal(got.revised, 1);
  assert.deepEqual(x.rows(), []);
  assert.equal((await x.alarms()).filter((a) => !a.closedAt).length, 0);
});

test('a stop between the judge\'s pass and the make: nothing is paid',
  async () => {
    let ready = false;
    let said;
    let x;
    x = await world(() => ({ text: ready ? KEPT : '{}' }), 'make', {
      judged: async () => {
        if (ready && said === undefined) {
          const [alarm] = await x.alarms();
          said = await x.answer(alarm.subject, '', { do: 'stop' });
        }
      } });
    await x.day(0, 60);
    ready = true;
    await x.day(75, 30 * 60);
    assert.equal(said, true);
    assert.equal(x.paid.p1, 0);
    assert.notEqual((await x.piece('p1'))?.check, 'passed');
    assert.equal(x.rows().length, 1);
    assert.match(x.rows()[0].why, /go-on/);
  });

// "go on" while the judge stays silent settles nothing: the one row comes
// back, quoting it, and is never a second row
for (const road of ['make', 'senior']) {
  test(`${road} road: go on that settles nothing reopens the one row`,
    async () => {
      const x = await world(() => ({ text: '{}' }), road);
      await x.day(0, 30);
      const [alarm] = await x.alarms();
      for (const day of [1, 3]) {
        assert.equal(await x.answer(alarm.subject, 'go on with it',
          { do: 'go-on' }), true);
        await x.day(day * 24 * 60, day * 24 * 60 + 8 * 60);
        const [now, ...more] = await x.alarms();
        assert.deepEqual(more, []);
        assert.equal(now.subject, alarm.subject);
        assert.equal(now.answer, undefined, 'open again');
        assert.equal(open(now), true);
        assert.match(now.figures, /Answered before: "go on with it"/);
        assert.ok(now.history.some((h) => h.answer), 'the answer is kept');
        assert.equal(now.answerBy, alarm.answerBy, 'its deadline stands');
        assert.equal(now.escalatedAt, undefined, 'it can be sent up again');
      }
    });
}

test('comment sorting: go on that settles nothing reopens the one row',
  async () => {
    const x = await world(() => ({ text: KEPT }), 'senior');
    sorter(x);
    await x.run(0);
    await x.run(15);
    act(x.k, { kind: 'comment', piece: 'p1', text: 'warmer' });
    await x.day(30, 90);
    const [alarm] = await x.alarms();
    assert.equal(await x.answer(alarm.subject, 'go on with it',
      { do: 'go-on' }), true);
    await x.day(24 * 60, 32 * 60);
    const [now, ...more] = await x.alarms();
    assert.deepEqual(more, []);
    assert.equal(now.subject, alarm.subject);
    assert.equal(open(now), true);
    assert.equal(now.answer, undefined);
    assert.match(now.figures, /Answered before: "go on with it"/);
  });
