// A document whose second read ends in a "stands" with one of the two
// seats silent (LEDGER 4er, 5dg), on the real `make` and store: the clock
// asks the seat, one answer goes on once, the piece after it is read and
// the document is signed. Sessions and seats are stand-ins.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import path from 'node:path';
import { mock, test } from 'node:test';
import { BAKERY_AR } from './fixtures/talk-probe-samples.mjs';
import { lifting } from './lib/had-testkit.mjs';
import * as kit from './lib/make-testkit.mjs';
import { releaseRow } from './lib/talk-release.mjs';

const { makeDispatch } = await import('./lib/visual-flow-make.mjs');
const { needsOf } = await import('./visual-flow.mjs');
const root = path.resolve('.');
const agents = kit.read(path.join(root, 'org', 'org.json')).agents
  .map((a) => a.id);
const DOC = 'client-brief';
const TALK = `second-read:${DOC}:1`;
const HOUR = 3_600_000;
const T0 = Date.parse('2026-12-21T08:00:00Z');

/** The seats of the talks; the second seat of a "stands" says nothing. */
const talkSeats = (was) => async (i) => {
  was.seen.push(i.kind);
  if (i.kind === 'lift') {
    if (i.task.startsWith('Below is a review')) return lifting(i.task);
    throw Object.assign(new Error('the seat gave no answer'),
      { noAnswer: true });
  }
  if (i.kind === 'rule') return { stands: true, words: 'It stands.' };
  if (i.kind === 'confirm') {
    return { settled: was.good, words: was.good ? 'Met.' : 'Still open.' };
  }
  if (i.kind === 'review') {
    return { verdict: was.good ? 'approve' : 'return',
      reasons: [was.good ? 'the place is said' : 'the place is not said'] };
  }
  return { confirmed: true, words: 'I have it.' };
};

/** A maker's run: the next version, answering the open points, both as
 * the store says where it refuses the first try. */
async function handsIn(was, file, r) {
  let ids = [];
  const at = () => {
    const v = was.version;
    const input = kit.briefInput(kit.read(file), 'for-review', v,
      ids.map((point) => ({ point, done: 'Put right.' })));
    const { customers } = input.document.body;
    input.document.body.customers = { ...customers,
      idealCustomerWhere: `Dubai, district ${v}` };
    return kit.submits(input).run(r);
  };
  was.version += 1;
  for (let n = 0; ; n += 1) {
    try { return await at(); } catch (e) {
      const next = /version (\d+) is next/.exec(e.message);
      const open = /and why not\): ([\w, -]+)|why not\): ([\w, -]+)/
        .exec(e.message);
      if (n > 3 || !(next || open)) throw e;
      if (next) was.version = Number(next[1]);
      if (open) ids = (open[1] ?? open[2]).split(', ');
    }
  }
}

/** The text of a run's task that carries `mark`, wherever it lies. */
const textWith = (x, mark) => {
  if (typeof x === 'string') return x.includes(mark) ? x : undefined;
  for (const v of Object.values(x ?? {})) {
    const got = textWith(v, mark);
    if (got) return got;
  }
  return undefined;
};

/** The maker and the signers, told apart by the tools a run holds. */
function sessions(was, file) {
  return { run: (r) => {
    // a sign-off talk's own two seats answer: only the second read's is mute
    const lift = textWith(r.first, '--- the sentences ---');
    if (lift) return kit.says(lifting(lift)).run(r);
    const tools = JSON.stringify((r.tools ?? []).map((t) => t.name ?? t));
    // a run of a talk about the sign-off answers in words, hands in nothing
    if (/--- the (whole talk|ruling) ---/.test(JSON.stringify(
      [r.system, r.first]))) {
      return kit.says(JSON.stringify({ confirmed: true, settled: was.good,
        stands: true, words: was.good ? 'Met.' : 'Open.' })).run(r);
    }
    if (tools.includes('signoff_decide')) {
      was.seen.push('sign');
      return kit.signs('demo-bakery', DOC, was.good ? 'pass' : 'return',
        was.version, was.good ? ['s3-1'] : []).run(r);
    }
    if (tools.includes('artifact_submit')) {
      was.seen.push('make');
      return handsIn(was, file, r);
    }
    return kit.says(JSON.stringify({
      settled: was.good, words: was.good ? 'Met.' : 'Open.' })).run(r);
  } };
}

async function world(t) {
  mock.timers.enable({ apis: ['Date'], now: T0 });
  const w = kit.workdir('second-stands');
  process.env.MF_JOBS_ROOT = w.jobs;
  t.after(() => { mock.timers.reset(); process.exitCode = 0; });
  const file = kit.openOrder(w.dir);
  const was = { good: false, version: 0, seen: [] };
  const opts = { 'job-number': w.job, 'name-ar': BAKERY_AR };
  const deps = { read: kit.read, write: kit.write, needsOf, agents, root,
    session: sessions(was, file), talkAsk: talkSeats(was),
    secondRead: async () => (was.seen.push('second-read'),
      { road: 'another-road', words: 'Say where they live.' }) };
  await makeDispatch('make', file, 'business-read', opts, { ...deps,
    session: kit.inOrder(kit.writesRead(kit.readText()),
      kit.says('VERDICT: approved\nSCORE: 95/100\nOk.')) });
  const make = () => makeDispatch('make', file, DOC, opts, deps);
  const rows = () => (kit.read(file).approvals ?? [])
    .filter((a) => a.kind === 'held');
  const count = (kind) => was.seen.filter((x) => x === kind).length;
  // as the runner does: each open row's answer, or the clock, once
  const release = async (said) => {
    const o = kit.read(file);
    for (const r of rows()) {
      if (said.clock && !r.clock) continue;
      await releaseRow(file, o.jobNumber ?? o.orderId,
        { matter: r.matter, ...said });
    }
  };
  const talk = () => kit.read(file).talks.find((x) => x.id === TALK);
  return { was, make, rows, count, release, talk, file };
}

test('the clock asks the silent seat; a day-3 answer ends in a signed '
  + 'document', async (t) => {
  const w = await world(t);
  await w.make();
  assert.equal(w.talk().liftWaits, true);
  const mine = () => w.rows().filter((r) => r.matter === TALK);
  assert.equal(mine().length, 1);
  assert.equal(mine()[0].clock, true);
  let asked = w.count('lift');
  for (const hours of [0.2, 1.1, 6.1]) {
    mock.timers.setTime(T0 + hours * HOUR);
    await w.release({ words: '', by: 'clock', clock: true });
    await w.make();
    assert.ok(w.count('lift') > asked, `asked again at ${hours} h`);
    asked = w.count('lift');
    assert.equal(mine().length, 1);
  }
  mock.timers.setTime(T0 + 72 * HOUR);
  w.was.good = true;
  const made = w.count('make');
  await w.release({ words: 'Say where they live.', by: 'account-manager' });
  await w.make();
  assert.equal(w.count('make'), made + 1, 'the maker works once');
  assert.equal(mine().length, 0, JSON.stringify(mine()));
  const doc = kit.read(path.join(path.dirname(w.file), 'docs',
    `${DOC}.json`));
  assert.match(JSON.stringify(doc), /"status":"signed-off"/);
  // the seat that did the second read is the one that signs
  assert.match(JSON.stringify(doc),
    /"signOff":\{"by":"managing-director"/);
});
