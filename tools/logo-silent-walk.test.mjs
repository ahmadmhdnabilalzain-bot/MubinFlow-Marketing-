// A whole logo order, intake to the delivered zip, with the lettering's
// judge or maker silent: nobody acts, a person answers on day 3, or a
// person presses go-on. It delivers, and buys what a clean order buys.
import './lib/logo-tsx.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { noAnswer } from './lib/seat-silence.mjs';
import { config as loop, emptyReview } from './lib/gen-loop-testkit.mjs';
import { had, lifting } from './lib/had-testkit.mjs';

const { hostMakers } = await import('./lib/logo-host-makers.mjs');
const { writeBrief } = await import('./lib/logo-brief.mjs');
const { talksAt } = await import('./lib/talks.mjs');
const { cafeBrief, cafeSheet } = await import('./lib/logo-fixture.mjs');
const { standInRoutes } = await import('./lib/logo-standin-routes.mjs');
const { standInGuide, standInSymbols } =
  await import('./lib/logo-symbol-sample.mjs');
const { letterPort } = await import('./lib/logo-symbol-ports.mjs');
const { marketingMemoryStore } = await import(
  '../packages/marketing/src/marketing/index.ts');
const { answerAlarm, memoryRecords, runJobs, SERVICE_DEFAULTS } =
  await import('../packages/worker-service/src/index.ts');
const { logoOrderPorts } = await import(
  '../packages/worker-service/src/logo-ports.ts');
const { jobRowsStep } = await import(
  '../packages/host-prod/src/job-rows-step.ts');

const root = path.resolve(import.meta.dirname, '..');
const org = JSON.parse(fs.readFileSync(`${root}/org/org.json`, 'utf8'));
const OK = { verdict: 'approve', reasons: ['It reads at once.'] };
const PICK = /^([a-z]+-(?:\d+|all)):/m;

/** The lettering's two seats; `down(who)` says who gives no answer. */
function lettering(down, made) {
  return async (c) => {
    const who = /drawn as lettering with one change/.test(c.task)
      ? 'judge' : 'maker';
    if (down(who)) throw noAnswer(`the ${who} gave no answer`);
    if (c.step === 'review' && c.carried) return emptyReview(c);
    const mark = lifting(c.task, 'mood');
    if (mark) return { text: mark, model: c.model };
    if (who === 'judge') {
      made.judged += 1;
      return { text: JSON.stringify(OK), model: c.model };
    }
    if (!PICK.test(c.task)) return { text: had('I have it.'), model: c.model };
    made.picks += c.step === 'draft' ? 1 : 0;
    return { model: c.model, text: JSON.stringify({
      choice: PICK.exec(c.task)[1], why: 'it suits the name well' }) };
  };
}

async function walk(t, { silent, mode }) {
  t.mock.timers.enable({ apis: ['Date'],
    now: Date.parse('2026-12-01T06:00:00Z') });
  const jobs = fs.mkdtempSync(path.join(os.tmpdir(), 'logo-walk-'));
  process.env.MF_JOBS_ROOT = jobs;
  let day = 0;
  const backDay = mode === 'day3' ? 3 : 6;
  const down = (who) => who === silent && day < backDay;
  const made = { picks: 0, judged: 0 };
  const events = ['intake', 'brief-confirmed', 'paid'].map((kind) =>
    ({ kind, at: '2026-12-01T06:00:00Z' }));
  const add = (kind, more) => events.push({ kind,
    at: new Date().toISOString(), ...more });
  const makers = hostMakers({ records: memoryRecords(), root: jobs,
    events: async () => events,
    sheetOf: async () => ({ ok: true, sheet: cafeSheet(),
      brief: cafeBrief }),
    ports: (dir) => ({
      ask: async () => JSON.stringify(standInRoutes(1)),
      seatAsk: async (q) => (q.kind === 'consult'
        ? { stance: 'approve', reasons: ['Fine.'] } : OK),
      readBack: async () => cafeSheet().tradeName.en,
      symbols: { ...standInSymbols(standInGuide(jobs)),
        letter: letterPort({ job: 'o1', dir, d: { loop: loop(false),
          ask: lettering(down, made) } }) },
      brief: () => writeBrief({ id: 'o1:logo-brief', facts: {}, job: 'o1',
        agents: org.agents.map((a) => a.id), folder: {},
        ...talksAt(path.join(dir, 'brief-talks.json')), write: null,
        generate: async () => ({ content: 'The brief.' }),
        seat: async () => OK }) }) });
  const logoOrders = logoOrderPorts({ orders: async () => ['o1'],
    list: async () => events,
    add: async (_c, _o, e) => { events.push(e); } },
  { ...makers, maySpend: async () => ({ ok: true }) },
  () => new Date().toISOString());
  const kept = marketingMemoryStore();
  const signed = { ok: true, records: [{ record: { id: 'demo-bakery' },
    version: 1 }] };
  const store = Object.assign(Object.create(kept), {
    operatorViewClientIds: async () => ({ ok: true,
      clients: ['us', 'demo-bakery'] }),
    list: async (c, kind, f) => (kind === 'signup-order'
      && c === 'demo-bakery' ? signed : kept.list(c, kind, f)),
    acquireRunLease: async () => ({ ok: true }),
    renewRunLease: async () => ({ ok: true }),
    releaseRunLease: async () => ({ ok: true }) });
  const env = { records: memoryRecords(), settings: SERVICE_DEFAULTS,
    owner: 't', host: { run: {}, ports: { store,
      notify: { put: async () => ({ ok: true }) } } },
    ports: { platforms: async () => [], posts: async () => [],
      logoOrders } };
  // the app's own pass over the held lists, which closes a row gone
  const rowsStep = jobRowsStep({ ports: { store },
    time: { iso: () => new Date().toISOString() } },
  { MF_JOBS_ROOT: jobs });
  const open = async () => (await Promise.all(['us', 'demo-bakery'].map(
    async (c) => (await store.list(c, 'alarm', () => true)).records)))
    .flat().map((r) => r.record)
    .filter((a) => a.kind === 'talk-held' && !a.closedAt);
  const press = async (a) => {
    const words = 'Ask the designer again.';
    const says = { store, now: async () => new Date().toISOString() };
    const plain = await answerAlarm(says, 'demo-bakery', 'talk-held',
      a.subject, { kind: 'action', words });
    if (!plain) await answerAlarm(says, 'demo-bakery', 'talk-held',
      a.subject, { kind: 'action', words, goOn: true,
        round: a.goOns ?? 0 });
  };
  const has = (k) => events.some((e) => e.kind === k);
  let peak = 0;
  for (let hour = 0; hour < 24 * 20 && !has('delivered'); hour += 1) {
    day = Math.floor(hour / 24) + 1;
    t.mock.timers.setTime(Date.parse('2026-12-01T06:00:00Z')
      + hour * 3600e3);
    await runJobs(env, 'demo-bakery', new Date().toISOString());
    await rowsStep.run();
    if (has('brief-written') && !has('brief-approved')) {
      add('brief-approved', { said: 'Yes' });
    }
    if (has('routes') && !has('picked')) add('picked', { concept: 's1-r3' });
    if (has('approved') && !has('accepted')) add('accepted');
    const rows = await open();
    peak = Math.max(peak, rows.length);
    const due = (mode === 'day3' && hour === 48)
      || (mode === 'goon' && hour % 24 === 12);
    for (const a of due ? rows.filter((x) => !x.answer) : []) await press(a);
  }
  return { delivered: has('delivered'), day, made, peak,
    open: (await open()).length };
}

const clean = { picks: 0 };
test('the clean order, to delivery', async (t) => {
  const r = await walk(t, { silent: 'none', mode: 'nobody' });
  assert.ok(r.delivered, JSON.stringify(r));
  Object.assign(clean, r.made);
});

for (const silent of ['judge', 'maker']) {
  for (const mode of ['nobody', 'day3', 'goon']) {
    test(`silent ${silent}, ${mode}: delivered, as many makes, no row left`,
      async (t) => {
        const r = await walk(t, { silent, mode });
        t.diagnostic(JSON.stringify(r));
        assert.ok(r.delivered, JSON.stringify(r));
        assert.equal(r.open, 0, JSON.stringify(r));
        assert.equal(r.made.picks, clean.picks, JSON.stringify(r));
      });
  }
}
