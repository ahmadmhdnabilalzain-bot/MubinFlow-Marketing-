// LEDGER 4mq: no paid council starts until it is proven it cannot be
// interrupted: a rehearsal of the same order passed within the hour,
// every input check passed, the job's cap covers the worst case, and
// repair and resume are on. Each condition has its own test; the
// rehearsal and the resume are run through the real flow. Nothing is
// paid: the "live" seats here are scripted and declare their cost.
import { receiveEvent } from './payment-event.fixture.mjs';
import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  capProblem, floorProblem, liveProblems, orderHash, REHEARSAL_STAMP,
  safetyProblems,
  seededRng, stampProblem, writeStamp,
} from './lib/council-gate.mjs';
import { nextStep } from './lib/brand-source.mjs';
import { resumable } from './lib/council-resume.mjs';
import { councilCommand, floorReady } from './lib/visual-flow-council.mjs';
import { needsOf, refusals } from './visual-flow.mjs';
import { init } from './lib/visual-flow-init.mjs';
import { EXISTING_BRAND, signedIntake } from './lib/intake-testkit.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'council-gate-'));

const POINTS = ['type', 'colour', 'layout', 'navigation', 'imagery',
  'motion', 'interaction', 'content', 'speed', 'phone'];
const CHECKS = ['picture', 'page-capture', 'film', 'measure'];

/** A temp root holding three study files and accepted guidelines: the
 * ten general points and one extra per study sector. Never the
 * repository's own files, which
 * a live floor run may be writing. */
async function writtenFloorRoot() {
  const m = await import('../packages/marketing/src/marketing/index.ts');
  const dir = path.join(fs.mkdtempSync(path.join(tmp, 'floor-')),
    'skills/web-developer/library/floor');
  const rootDir = path.resolve(dir, '../../../..');
  fs.mkdirSync(dir, { recursive: true });
  const craft = 'skills/web-developer/library/craft';
  for (const [f, t] of [['study-set-type.md', 'type.md'],
    ['study-set-art.md', 'art.md'], ['study-set-3d.md', 'three-d.md']]) {
    fs.copyFileSync(path.join(craft, f), path.join(dir, t));
  }
  const study = m.marketingReadFloorStudy(rootDir);
  const sites = study.sites;
  const g = (n) => ({ id: `general-${POINTS[n]}`, point: POINTS[n],
    sentence: `A page keeps its ${POINTS[n]} plain and consistent.`,
    sites: [sites[n % sites.length].id, sites[(n + 3) % sites.length].id],
    check: CHECKS[n % 4] });
  const sectors = [...new Set(sites.map((x) => x.sector))];
  m.marketingWriteFloorGuidelines(rootDir, { version: 1,
    studyHash: study.hash, date: '2026-01-01',
    writer: { vendor: 'x', model: 'm1' },
    checker: { vendor: 'y', model: 'm2' }, rounds: 0,
    sites: sites.map((x) => ({ id: x.id, sector: x.sector })),
    general: POINTS.map((_, n) => g(n)),
    sectors: sectors.map((sector) => ({ sector, guidelines: [{
      id: `${sector}-extra`, point: 'layout',
      sentence: `The ${sector} first screen names the offer plainly.`,
      sites: [sites.find((x) => x.sector === sector).id],
      check: 'picture' }] })) });
  return { root: rootDir, sectors };
}

before(async () => {
  process.env.MF_FLOOR_ROOT = (await writtenFloorRoot()).root;
});
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const write = (p, v) => fs.writeFileSync(p, JSON.stringify(v, null, 2));
const deps = (extra = {}) => ({ read, write, needsOf, refusals, ...extra });
const HOUR = 3600_000;

const BRIEF = { 'The business': 'A home bakery in Dubai that sells cakes.',
  'Who buys': 'Families and offices in Dubai ordering for events.',
  'What is sold': 'Custom cakes, boxes of pastries and gift sets.',
  'The goal': 'More repeat orders and more office accounts.',
  'The brand': 'Warm, homely and exact, in English and Arabic.',
  'What sets it apart': 'Small batches baked the same morning.',
  'Legal pages': 'The standard legal pages under UAE rules.' };

function openOrder(name, brief = BRIEF) {
  const intake = path.join(tmp, `${name}-intake.json`);
  write(intake, signedIntake({ brandSource: EXISTING_BRAND, brief }));
  const order = path.join(tmp, `${name}-order.json`);
  init(order, { intake, job: 'client', client: 'demo-bakery',
    signed: 'client-brief', read: 'b.md', 'read-by': 'strategist',
    'read-signed-by': 'creative-director' });
  receiveEvent(order); // LEDGER 4re: concept work needs a paid order
  return order;
}

/** A jobs root holding the folder and cap of C-0001-J001. */
function jobsRoot(name, capUsd) {
  const root = path.join(tmp, `${name}-jobs`);
  const job = path.join(root, 'clients', 'C-0001', 'jobs', 'C-0001-J001-site');
  fs.mkdirSync(path.join(job, 'order-file'), { recursive: true });
  if (capUsd !== undefined) write(path.join(job, 'order-file', 'cap.json'),
    { capUsd });
  return { root, job };
}

const FLOOR = { guidelines: { status: 'written', items: [{ id: 'g1' }] } };
const OK = { input: { a: 1, floor: FLOOR }, opts: { 'run-dir': tmp },
  preflight: [], cap: 2,
  worst: { usd: 1, seats: [], slips: { asks: 2, usd: 0.1 }, refills: 0,
    unknown: [] },
  held: 0, now: 10 * HOUR };
const stamped = (hash, now) => {
  const d = fs.mkdtempSync(path.join(tmp, 'stamp-'));
  writeStamp(d, hash, now);
  return d;
};

// ---- (a) the rehearsal stamp --------------------------------------
test('(a) a stamp of this order within the hour lets a run start', () => {
  const h = orderHash(OK.input);
  const d = stamped(h, 10 * HOUR - 59 * 60_000);
  assert.equal(stampProblem(d, h, 10 * HOUR), null);
});
test('(a) no stamp, a stamp of another order, or an old one refuses', () => {
  const h = orderHash(OK.input);
  assert.match(stampProblem(fs.mkdtempSync(path.join(tmp, 'e-')), h, 1),
    /no rehearsal of this order has passed/);
  assert.match(stampProblem(undefined, h, 1), /no rehearsal/);
  assert.match(stampProblem(stamped(orderHash({ a: 2 }), 1), h, 2),
    /not of this order/);
  assert.match(stampProblem(stamped(h, 10 * HOUR - 61 * 60_000), h,
    10 * HOUR), /more than an hour old/);
  assert.match(stampProblem(stamped(h, 20 * HOUR), h, 10 * HOUR),
    /more than an hour old/);
});
test('(a) a failed rehearsal stamp is never taken for a pass', () => {
  const h = orderHash(OK.input);
  const d = stamped(h, 10 * HOUR);
  const f = path.join(d, REHEARSAL_STAMP);
  write(f, { ...read(f), status: 'failed' });
  assert.match(stampProblem(d, h, 10 * HOUR), /not of this order/);
});
test('(a) the gate carries it: no stamp, a live run is refused', () => {
  const bad = liveProblems({ ...OK, opts: { 'run-dir': fs.mkdtempSync(
    path.join(tmp, 'g-')) } });
  assert.ok(bad.some((b) => /no rehearsal/.test(b)));
});

// ---- (e) LEDGER 4mj: the floor guidelines exist ---------------------
test('(e) 4mj: no guidelines file, a live run is refused', async () => {
  const { marketingReadCouncilFloor } = await import(
    '../packages/runner/src/council-core.ts');
  const empty = fs.mkdtempSync(path.join(tmp, 'noroot-'));
  const floor = marketingReadCouncilFloor(empty, 'a bakery in Dubai');
  assert.match(floorProblem({ floor }),
    /floor guidelines \(design quality standards\) missing/);
  assert.ok(liveProblems({ ...OK, input: { a: 1, floor } })
    .some((b) => /floor-guidelines\.mjs first \(LEDGER 4mj/.test(b)));
});
test('(e) 4mj: guidelines for the sector, not refused by this check', () => {
  assert.equal(floorProblem(OK.input), null);
  assert.ok(!liveProblems(OK).some((b) => /floor guidelines/.test(b)));
  assert.match(floorProblem({ floor: { guidelines: { status: 'pending',
    items: [] } } }), /floor guidelines \(design quality standards\) missing/);
});

test('(e) 4mj: next names floor-guidelines before the council', async () => {
  const order = { brand: { kind: 'existing' } };
  assert.equal(nextStep({ brand: { kind: 'none' } }, false).step,
    'logo-job');
  const miss = nextStep(order, false);
  assert.equal(miss.step, 'floor-guidelines');
  assert.match(miss.command, /tools\/floor-guidelines\.mjs/);
  assert.equal(nextStep(order, true).step, 'council-record');
  const empty = fs.mkdtempSync(path.join(tmp, 'fr-'));
  const intake = path.join(empty, 'brief.md');
  fs.writeFileSync(intake, 'A home bakery in Dubai that sells cakes.');
  const o = { intake: { kind: 'stand-in', file: intake } };
  assert.equal(await floorReady(o, empty), false);
});
test('(e) 4mj: general guidelines serve a sector with no extras',
  async () => {
    const { root: r, sectors } = await writtenFloorRoot();
    const { marketingReadCouncilFloor } = await import(
      '../packages/runner/src/council-core.ts');
    const bare = marketingReadCouncilFloor(r, 'a bakery in Dubai');
    assert.equal(bare.guidelines.items.length, 10);
    assert.equal(floorProblem({ floor: bare }), null);
    assert.equal(liveProblems({ ...OK, input: { a: 1, floor: bare } })
      .some((b) => /floor guidelines/.test(b)), false);
    const intake = path.join(r, 'brief.md');
    fs.writeFileSync(intake, 'A home bakery in Dubai that sells cakes.');
    const o = { intake: { kind: 'stand-in', file: intake } };
    assert.equal(await floorReady(o, r), true);
    assert.equal(nextStep({ brand: { kind: 'existing' } }, true).step,
      'council-record');
    const { marketingFloorGuidelinesInUse: inUse } = await import(
      '../packages/marketing/src/marketing/index.ts');
    assert.equal(inUse('unknown-sector', 'any', r).length, 10);
    assert.equal(inUse(sectors[0], 'any', r).length, 11);
  });
test('(e) 4mj: council out of sequence says floor-guidelines first', () => {
  const bad = liveProblems({ ...OK, input: { a: 1 } });
  assert.ok(bad.some((b) => /floor-guidelines comes first/.test(b)));
});

// ---- (b) every input check ----------------------------------------
test('(b) a problem the run would be refused for is a problem of the gate',
  () => {
    const d = stamped(orderHash(OK.input), 10 * HOUR);
    const o = { ...OK, opts: { 'run-dir': d } };
    assert.deepEqual(liveProblems(o), []);
    const bad = liveProblems({ ...o, preflight: ['3 strategy statements: '
      + 'the five share none'] });
    assert.deepEqual(bad, ['input check: 3 strategy statements: the five '
      + 'share none']);
  });

// ---- (c) the cap covers the worst case ----------------------------
test('(c) a cap above the worst case, with what is held, lets a run start',
  () => {
    const w = { usd: 1.2, seats: [], slips: { asks: 2, usd: 0 }, unknown: [] };
    assert.deepEqual(capProblem(w, 1.5, 0.3), []);
  });
test('(c) a cap below the worst case, or none, refuses', () => {
  const w = { usd: 1.2, seats: [{ id: 'x', asks: { draft: 3 }, usd: 1.2 }],
    slips: { asks: 2, usd: 0 }, unknown: [] };
  assert.match(capProblem(w, 1.0)[0], /worst case of the run is USD 1\.20/);
  assert.match(capProblem(w, 1.5, 0.4)[0], /USD 0\.40 is held/);
  assert.match(capProblem(w, null)[0], /holds no cap/);
});
test('(c) a seat that says nothing of its worst case refuses', () => {
  const w = { usd: 0, seats: [], slips: { asks: 2, usd: 0 },
    unknown: ['claude-sonnet'] };
  assert.match(capProblem(w, 5)[0], /claude-sonnet say nothing/);
});

// ---- (d) repair and resume are on ---------------------------------
test('(d) repair off, resume off or no run dir each refuse', () => {
  assert.deepEqual(safetyProblems({ 'run-dir': 'd' }), []);
  assert.match(safetyProblems({ 'run-dir': 'd', 'no-repair': true })[0],
    /repair is off/);
  assert.match(safetyProblems({ 'run-dir': 'd', 'no-resume': true })[0],
    /resume is off/);
  assert.match(safetyProblems({})[0], /needs --run-dir/);
});

// ---- the rehearsal, through the real flow --------------------------
test('a rehearsal runs the whole flow free, files a stamp, records nothing',
  async () => {
    const f = openOrder('rehearse');
    const jobs = jobsRoot('rehearse', 5);
    process.env.MF_JOBS_ROOT = jobs.root;
    const runDir = path.join(tmp, 'rehearse-run');
    process.exitCode = 0;
    const run = await councilCommand(f, { 'job-number': 'C-0001-J001',
      rehearse: true, 'run-dir': runDir }, deps());
    delete process.env.MF_JOBS_ROOT;
    assert.equal(run.status, 'accepted');
    assert.equal(run.costUsd, 0);
    assert.equal(process.exitCode ?? 0, 0);
    assert.deepEqual(read(f).records.filter((r) =>
      r.artifact === 'council-record'), []);
    assert.ok(fs.existsSync(path.join(runDir, REHEARSAL_STAMP)));
    assert.equal(fs.existsSync(path.join(jobs.job, 'usage.jsonl')), false,
      'a rehearsal writes no meter line');
    assert.equal(fs.existsSync(path.join(runDir, 'answers')), false);
  });
test('a rehearsal that is refused files no stamp', async () => {
  const f = openOrder('rehearse-bad', { 'The business': 'A bakery.',
    'Who buys': 'Families.' });
  const runDir = path.join(tmp, 'rehearse-bad-run');
  process.exitCode = 0;
  await councilCommand(f, { 'job-number': 'C-0001-J001', rehearse: true,
    'run-dir': runDir }, deps());
  assert.equal(process.exitCode, 1);
  assert.equal(fs.existsSync(path.join(runDir, REHEARSAL_STAMP)), false);
  process.exitCode = 0;
});
test('a rehearsal needs a run dir for its stamp', async () => {
  const f = openOrder('rehearse-nodir');
  process.exitCode = 0;
  await councilCommand(f, { 'job-number': 'C-0001-J001', rehearse: true },
    deps());
  assert.equal(process.exitCode, 1);
  process.exitCode = 0;
});

// ---- the live command, through the real flow -----------------------
/** A module of scripted "live" seats, for --members: they declare a
 * worst case and count their asks in globalThis.__asks. */
function trialModule(name) {
  const f = path.join(tmp, `${name}.mjs`);
  fs.writeFileSync(f, `
import { marketingCouncilRehearsalMembers } from ${JSON.stringify(
    pathToFileURL(path.resolve('packages/marketing/src/marketing/index.ts'))
      .href)};
export async function councilMembers() {
  const input = globalThis.__input;
  return marketingCouncilRehearsalMembers(input).map((m) => ({ ...m,
    ...(globalThis.__vendor ? { vendor: globalThis.__vendor } : {}),
    worstAskUsd: () => 0.01,
    async ask(a) {
      globalThis.__asks.push(m.id + ':' + a.phase);
      const slips = globalThis.__slip ?? [];
      if (a.phase === 'draft' && slips.includes(m.id)) {
        // a failed ask is a slip (a seat's first repair is free: am-11)
        throw new Error('scripted: HTTP 524');
      }
      if (globalThis.__fail === m.id + ':' + a.phase) {
        throw new Error('scripted: no answer');
      }
      return m.ask(a);
    } }));
}`);
  return f;
}
async function liveRun(name, extra, setup = () => {}) {
  const f = openOrder(name);
  const jobs = jobsRoot(name, extra.cap ?? 5);
  process.env.MF_JOBS_ROOT = jobs.root;
  globalThis.__asks = [];
  globalThis.__fail = undefined;
  globalThis.__vendor = extra.vendor;
  const { councilInput } = await import('./lib/visual-flow-council.mjs');
  globalThis.__input = await councilInput(read(f), { 'job-number':
    'C-0001-J001' });
  const runDir = path.join(tmp, `${name}-run`);
  const opts = { 'job-number': 'C-0001-J001', members: trialModule(name),
    'run-dir': runDir, ...extra.opts };
  setup({ f, runDir, opts, input: globalThis.__input });
  process.exitCode = 0;
  try { await councilCommand(f, opts, deps()); } finally {
    delete process.env.MF_JOBS_ROOT;
  }
  const code = process.exitCode ?? 0;
  process.exitCode = 0;
  return { f, runDir, code, asks: globalThis.__asks, opts };
}
const withStamp = ({ runDir, input }) => writeStamp(runDir,
  orderHash(input), Date.now());

test('the live command refuses with no rehearsal, before any ask',
  async () => {
    const r = await liveRun('live-none', {});
    assert.equal(r.code, 1);
    assert.deepEqual(r.asks, []);
    assert.deepEqual(read(r.f).records, []);
  });
test('the live command refuses when the order changed after the rehearsal',
  async () => {
    const r = await liveRun('live-changed', {}, ({ runDir, input }) =>
      writeStamp(runDir, orderHash({ ...input, job: 'C-0009-J009' }),
        Date.now()));
    assert.equal(r.code, 1);
    assert.deepEqual(r.asks, []);
  });
test('the live command refuses when the cap is under the worst case',
  async () => {
    // Google seats keep their cap (LEDGER 4nd)
    const r = await liveRun('live-cap', { cap: 0.05, vendor: 'google' },
      withStamp);
    assert.equal(r.code, 1);
    assert.deepEqual(r.asks, []);
  });
test('a council of Claude seats is not refused for a cap (LEDGER 4nd)',
  async () => {
    const r = await liveRun('live-claude', { cap: 0.05,
      vendor: 'anthropic' }, withStamp);
    assert.equal(r.code, 0);
    assert.ok(r.asks.length > 0);
  });
test('the live command refuses with repair or resume off', async () => {
  for (const [k, name] of [['no-repair', 'live-norepair'],
    ['no-resume', 'live-noresume']]) {
    const r = await liveRun(name, { opts: { [k]: true } }, withStamp);
    assert.equal(r.code, 1, k);
    assert.deepEqual(r.asks, [], k);
  }
});
test('the live command, with every condition met, runs and records',
  async () => {
    const r = await liveRun('live-ok', {}, withStamp);
    assert.equal(r.code, 0);
    assert.ok(read(r.f).records.some((x) => x.artifact === 'council-record'));
    assert.ok(r.asks.length > 0);
  });

// ---- resume ---------------------------------------------------------
test('a run refused in round 2 resumes without asking round 1 again',
  async () => {
    const name = 'resume';
    const f = openOrder(name);
    const jobs = jobsRoot(name, 5);
    process.env.MF_JOBS_ROOT = jobs.root;
    const { councilInput } = await import('./lib/visual-flow-council.mjs');
    globalThis.__input = await councilInput(read(f), { 'job-number':
      'C-0001-J001' });
    const runDir = path.join(tmp, `${name}-run`);
    writeStamp(runDir, orderHash(globalThis.__input), Date.now());
    const opts = { 'job-number': 'C-0001-J001', members: trialModule(name),
      'run-dir': runDir };
    // first run: the beta seat gives no answer in round 2 (two seats are
    // left, three are needed): refused after round 2
    globalThis.__asks = [];
    globalThis.__fail = 'beta:draft';
    process.exitCode = 0;
    await councilCommand(f, opts, deps());
    assert.equal(process.exitCode, 75, 'held as technical, comes back');
    const first = [...globalThis.__asks];
    assert.equal(first.filter((x) => x.endsWith(':brainstorm')).length, 3);
    // second run: the fault is gone; round 1 and the draft answers that
    // worked are read from the run dir, only beta's draft is asked
    globalThis.__asks = [];
    globalThis.__fail = undefined;
    process.exitCode = 0;
    await councilCommand(f, opts, deps());
    delete process.env.MF_JOBS_ROOT;
    assert.equal(process.exitCode ?? 0, 0);
    const again = globalThis.__asks;
    assert.equal(again.filter((x) => x.endsWith(':brainstorm')).length, 0);
    assert.deepEqual(again.filter((x) => x.endsWith(':draft')),
      ['beta:draft']);
    assert.ok(read(f).records.some((x) => x.artifact === 'council-record'));
    process.exitCode = 0;
  });
test('resume files an answer by seat, round and the hash of the question',
  async () => {
    const dir = fs.mkdtempSync(path.join(tmp, 'res-'));
    let n = 0;
    const m = { id: 's', vendor: 'v', model: 'm', async ask() {
      n += 1; return { text: 'x', costUsd: 0.5 }; } };
    const { members, stats } = resumable([m], dir);
    const a = { phase: 'draft', system: 'sys', prompt: 'p1' };
    (await members[0].ask(a)).confirm();
    await members[0].ask(a);
    (await members[0].ask({ ...a, prompt: 'p2' })).confirm();
    assert.equal(n, 2);
    assert.deepEqual(stats, { hits: 1, asked: 2 });
    const hit = await members[0].ask(a);
    assert.equal(hit.costUsd, 0);
    assert.equal(fs.readdirSync(path.join(dir, 'answers')).length, 2);
  });
test('a failed ask, or an answer the council did not confirm, is never '
  + 'filed', async () => {
  const dir = fs.mkdtempSync(path.join(tmp, 'res-fail-'));
  const bad = { id: 's', vendor: 'v', model: 'm', async ask() {
    throw new Error('no'); } };
  const junk = { id: 't', vendor: 'v', model: 'm', async ask() {
    return { text: 'not json', costUsd: 0.1 }; } };
  const { members } = resumable([bad, junk], dir);
  const q = { phase: 'draft', system: '', prompt: 'p' };
  await assert.rejects(members[0].ask(q));
  await members[1].ask(q);
  assert.equal(fs.readdirSync(path.join(dir, 'answers')).length, 0);
});
test('a repaired answer is filed under the question it repaired',
  async () => {
    const dir = fs.mkdtempSync(path.join(tmp, 'res-repair-'));
    const m = { id: 's', vendor: 'v', model: 'm', async ask(a) {
      return { text: a.prompt.includes('REPAIR') ? 'good' : 'junk',
        costUsd: 0.1 }; } };
    const { members } = resumable([m], dir);
    const { withRepair } = await import(
      '../packages/marketing/src/marketing/services/council-repair.ts');
    const q = { phase: 'draft', system: 's',
      prompt: '[DATA x]\ny\n[END DATA]\n\nRound 2. Draft it.' };
    await members[0].ask(q);                     // junk: not confirmed
    const fixed = await members[0].ask({ ...q,
      prompt: withRepair(q.prompt, 'cites holds at most 12 ids') });
    assert.equal(fixed.text, 'good');
    fixed.confirm();
    const again = await members[0].ask(q);       // the first question
    assert.equal(again.text, 'good');
    assert.equal(again.costUsd, 0);
  });
test('a run held at the third slip keeps its answers, and a run again '
  + 'pays only for what is missing', async () => {
  const name = 'hold';
  const f = openOrder(name);
  const jobs = jobsRoot(name, 5);
  process.env.MF_JOBS_ROOT = jobs.root;
  const { councilInput } = await import('./lib/visual-flow-council.mjs');
  globalThis.__input = await councilInput(read(f), { 'job-number':
    'C-0001-J001' });
  const runDir = path.join(tmp, `${name}-run`);
  writeStamp(runDir, orderHash(globalThis.__input), Date.now());
  const opts = { 'job-number': 'C-0001-J001', members: trialModule(name),
    'run-dir': runDir };
  globalThis.__asks = [];
  globalThis.__slip = ['alpha', 'beta', 'gamma'];
  process.exitCode = 0;
  await councilCommand(f, opts, deps());
  assert.equal(process.exitCode, 75, 'the third slip holds the run');
  const held = [...globalThis.__asks];
  assert.equal(held.filter((x) => x.endsWith(':brainstorm')).length, 3);
  globalThis.__asks = [];
  globalThis.__slip = [];
  process.exitCode = 0;
  await councilCommand(f, opts, deps());
  delete process.env.MF_JOBS_ROOT;
  assert.equal(process.exitCode ?? 0, 0);
  const again = globalThis.__asks;
  assert.equal(again.filter((x) => x.endsWith(':brainstorm')).length, 0);
  assert.equal(again.filter((x) => x.endsWith(':draft')).length, 3);
  assert.ok(read(f).records.some((x) => x.artifact === 'council-record'));
  process.exitCode = 0;
});
test('--preflight prints the worst case seat by seat and asks nothing',
  async () => {
    const f = openOrder('preflight');
    const jobs = jobsRoot('preflight', 50);
    process.env.MF_JOBS_ROOT = jobs.root;
    globalThis.__asks = [];
    globalThis.__input = (await import('./lib/visual-flow-council.mjs'))
      .councilInput && await (await import('./lib/visual-flow-council.mjs'))
      .councilInput(read(f), { 'job-number': 'C-0001-J001' });
    const lines = [];
    const log = console.log;
    console.log = (...a) => lines.push(a.join(' '));
    process.exitCode = 0;
    try {
      await councilCommand(f, { 'job-number': 'C-0001-J001', preflight: true,
        members: trialModule('preflight'), 'run-dir': path.join(tmp, 'pf') },
      deps());
    } finally { console.log = log; delete process.env.MF_JOBS_ROOT; }
    const out = lines.join('\n');
    assert.match(out, /WORST CASE/);
    assert.match(out, /alpha: 1 brainstorm, 3 draft, 3 review/);
    assert.match(out, /6 slips at the largest ask/);
    assert.match(out, /total USD/);
    assert.deepEqual(globalThis.__asks, []);
    assert.equal(process.exitCode, 1, 'no rehearsal: the gate would refuse');
    process.exitCode = 0;
  });
test('the same order deals and shuffles the same way every time', () => {
  const h = orderHash({ a: 1 });
  const x = seededRng(h);
  const y = seededRng(h);
  assert.deepEqual([x(), x(), x()], [y(), y(), y()]);
  assert.notEqual(seededRng(orderHash({ a: 2 }))(), seededRng(h)());
});
