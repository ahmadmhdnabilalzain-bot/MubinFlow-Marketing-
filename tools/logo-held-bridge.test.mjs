// A talk held on a logo step goes the same way as every other: a row, the
// alarm, the answer in words, the talk, and the step running by itself
// (real job runner, alarm store, host makers and approval; the models are
// stood in). The kit's approval covers every piece of the kit.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import './lib/ts-load.mjs';
import { lifting } from './lib/had-testkit.mjs';

const { hostMakers } = await import('./lib/logo-host-makers.mjs');
const { writeBrief } = await import('./lib/logo-brief.mjs');
const { keepJson, readKept, talksAt } = await import('./lib/talks.mjs');
const { fileHeldIn } = await import('./lib/held-file.mjs');
const { heldRoad, releaseLogo } = await import('./lib/logo-held.mjs');
const { heldTalk } = await import('./lib/held-testkit.mjs');
const { marketingMemoryStore } = await import(
  '../packages/marketing/src/marketing/index.ts');
const { answerAlarm, memoryRecords, runJobs, SERVICE_DEFAULTS } =
  await import('../packages/worker-service/src/index.ts');
const { logoOrderPorts } = await import(
  '../packages/worker-service/src/logo-ports.ts');

const root = path.resolve(import.meta.dirname, '..');
const org = JSON.parse(fs.readFileSync(`${root}/org/org.json`, 'utf8'));
const WORDS = 'Ask the designer again.';
const AT = '2026-12-01T08:00:00Z';

/** Seats that send the work back and never confirm, until `fixed`. */
function seats() {
  const s = { fixed: false, asked: [] };
  s.ask = async (i) => {
    // the two seats of the "stands": "Fault N." is a matter of taste
    if (i.kind === 'lift') return JSON.parse(lifting(i.task));
    s.asked.push(i.kind);
    if (i.kind === 'rule') return { stands: true, words: 'It stands.' };
    if (i.kind === 'have') {
      return s.fixed ? { confirmed: true, words: 'I have it.' }
        : { confirmed: false, words: 'Say what?' };
    }
    if (i.kind === 'answer') return { words: 'Mended.' };
    if (i.kind === 'confirm') {
      return { settled: s.fixed, words: s.fixed ? 'Good.' : 'Still.' };
    }
    if (i.kind === 'same') return { same: false, words: 'It is new.' };
    return s.fixed ? { verdict: 'approve', reasons: ['It holds now.'] }
      : { verdict: 'return', reasons: [`Fault ${s.asked.length}.`] };
  };
  return s;
}

const BEFORE = [{ kind: 'intake' }, { kind: 'brief-confirmed' },
  { kind: 'paid' }];
const TO_APPROVAL = [...BEFORE, { kind: 'brief-written', text: 'b',
  by: 'account-manager' }, { kind: 'brief-approved', said: 'Yes' },
{ kind: 'routes', set: 1, routes: 5 }, { kind: 'picked', concept: 'r1' },
{ kind: 'kit', languages: ['en'] }, { kind: 'kit-gates' }];

function world(past) {
  const jobs = fs.mkdtempSync(path.join(os.tmpdir(), 'logo-bridge-'));
  process.env.MF_JOBS_ROOT = jobs;
  const dir = path.join(jobs, 'demo-bakery', 'o1');
  fs.mkdirSync(path.join(dir, 'kit'), { recursive: true });
  const s = seats();
  const events = past.map((e) => ({ ...e, at: AT }));
  const makers = hostMakers({ records: memoryRecords(), root: jobs,
    events: async () => events,
    sheetOf: async () => ({ ok: true, brief: {},
      sheet: { tradeName: { en: 'Demo' }, languages: ['en'] } }),
    ports: (at) => ({
      seatAsk: (q) => s.ask(q),
      brief: () => writeBrief({ id: 'o1:logo-brief', facts: {}, job: 'o1',
        agents: org.agents.map((a) => a.id),
        ...talksAt(path.join(at, 'brief-talks.json')), folder: {},
        generate: async () => ({ content: 'The brief.' }), write: null,
        seat: (q) => s.ask(q) }) }) });
  const logoOrders = { ...logoOrderPorts({ orders: async () => ['o1'],
    list: async () => events,
    add: async (_c, _o, e) => { events.push(e); } },
  { ...makers, maySpend: async () => ({ ok: true }) },
  () => '2026-12-20T08:00:00Z') };
  const store = Object.assign(Object.create(marketingMemoryStore()), {
    acquireRunLease: async () => ({ ok: true }),
    renewRunLease: async () => ({ ok: true }),
    releaseRunLease: async () => ({ ok: true }) });
  const env = { records: memoryRecords(), settings: SERVICE_DEFAULTS,
    owner: 't', host: { run: {}, ports: { store,
      notify: { put: async () => ({ ok: true }) } } },
    ports: { platforms: async () => [], posts: async () => [],
      logoOrders } };
  let now = '2026-12-21T08:00:00Z';
  return { s, dir, events,
    tick: async (day) => { now = `2026-12-${21 + day}T08:00:00Z`;
      await runJobs(env, 'demo-bakery', now); },
    alarms: async () => (await store.list('demo-bakery', 'alarm',
      () => true)).records.map((r) => r.record)
      .filter((a) => a.kind === 'talk-held'),
    answer: (subject) => answerAlarm({ store,
      now: async () => now.replace('T08', 'T09') }, 'demo-bakery',
    'talk-held', subject, { kind: 'action', words: WORDS }),
    talks: (file) => JSON.parse(fs.readFileSync(path.join(dir, file),
      'utf8')) };
}

for (const [name, past, file, done] of [
  ['the kit', TO_APPROVAL, 'talks.json', 'approved'],
  ['the brief', BEFORE, 'brief-talks.json', 'brief-written']]) {
  test(`held on ${name}: an alarm; the answer reaches the talk and the `
    + 'step runs by itself', async () => {
    const x = world(past);
    for (let d = 0; d < 6 && !(await x.alarms()).length; d += 1) {
      await x.tick(d);
    }
    const alarms = await x.alarms();
    assert.ok(alarms.length, x.s.asked.join());
    assert.ok(!x.events.some((e) => e.kind === done));
    // a day on, the clock asks the silent side again: same alarm, no make
    await x.tick(8);
    assert.equal((await x.alarms()).length, alarms.length);
    assert.ok(!x.events.some((e) => e.kind === done));
    const before = x.s.asked.length;
    x.s.fixed = true;
    for (const a of alarms) await x.answer(a.subject);
    await x.tick(9);
    assert.equal(x.s.asked[before], 'have', x.s.asked.slice(before).join());
    assert.ok(x.events.some((e) => e.kind === done),
      x.s.asked.slice(before).join());
    for (const t of x.talks(file)) {
      assert.equal(t.state, 'confirmed', t.id);
    }
    assert.ok(x.talks(file).some((t) => t.turns.some((u) => u.released
      && u.text === WORDS)));
  });
}

test('a tool\'s own row under the job number, deeper in the folder: the '
  + 'order still gets one row for the talk, and its answer reaches it',
async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'logo-deep-'));
  const file = path.join(dir, 'job', 'order-file', 'lettering-talks.json');
  const id = 'lettering-judge:1';
  keepJson(file, { talks: [await heldTalk(id)] });
  fileHeldIn(path.dirname(file), { order: 'INT-logo-o1', matter: id,
    seat: 'logo-designer', why: 'held' });
  const got = await heldRoad(dir, 'o1', async () => ({ ok: false,
    code: 'failed', message: 'no drawing' }));
  assert.equal(got.code, 'held');
  assert.deepEqual(got.held.map((r) => [r.order, r.matter]), [['o1', id]]);
  await releaseLogo(dir, 'o1', { matter: id, words: WORDS, by: 'person' });
  assert.ok(readKept(file).talks[0].turns.some((u) => u.released
    && u.text === WORDS));
});
