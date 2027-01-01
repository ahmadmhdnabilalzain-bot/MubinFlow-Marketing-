// A made document ruled against (make-return): its maker works on the
// ruling's words, the one who returned it takes the new version, else the
// talk holds. The real `make` and store, scripted sessions, nothing paid.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { mock, test } from 'node:test';
import { BAKERY_AR } from './fixtures/talk-probe-samples.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { talkProblems } from './lib/talks.mjs';
import { reopenHeld } from './talk-reopen.mjs';
import {
  briefInput, inOrder, openOrder, read, readText, says, signs, submits,
  workdir, write, writesRead,
} from './lib/make-testkit.mjs';

const { makeDispatch } = await import('./lib/visual-flow-make.mjs');
const { needsOf } = await import('./visual-flow.mjs');
const root = path.resolve('.');
const agents = read(path.join(root, 'org', 'org.json')).agents
  .map((a) => a.id);
const WORDS = 'Say where the customers live.';

const fixed = (point) => ({ point, done: 'Put right.' });
const round = (order, v) => [
  submits(briefInput(order, 'for-review', v,
    v > 1 ? [fixed(`s${v - 1}-1`)] : [])),
  signs('demo-bakery', 'client-brief', 'return', v,
    v > 1 ? [`s${v - 1}-1`] : [])];
const open = () => says('{"settled":false,"words":"the aim is not there"}');
const answer = (settled) => says(JSON.stringify({ settled, words: 'Seen.' }));

/** Version `v` with a sentence the earlier ones do not have. */
const anew = (order, v) => {
  const i = briefInput(order, 'for-review', v);
  const { customers } = i.document.body;
  i.document.body.customers = { ...customers,
    idealCustomerWhere: 'Dubai, within reach of the clinic' };
  return submits(i);
};
const same = (order, v) => submits(briefInput(order, 'for-review', v));

/** Three returns, the seat above signs, the returner is still not
 * content, the manager rules the document is not used. */
const toRuling = (o) => [...round(o, 1), ...round(o, 2), ...round(o, 3),
  submits(briefInput(o, 'for-review', 4, [fixed('s3-1')])),
  signs('demo-bakery', 'client-brief', 'pass', 4, ['s3-1']),
  open(), says(ruled(WORDS, false)), says(had('I have it.')),
  says(had('I have it.'))];

/** `make` run once per list in `runs`, on one order. */
async function play(name, ...runs) {
  const w = workdir(name);
  const before = process.env.MF_JOBS_ROOT;
  const log = console.log;
  process.env.MF_JOBS_ROOT = w.jobs;
  const out = [];
  console.log = (...a) => out.push(a.join(' '));
  const tasks = [];
  try {
    const file = openOrder(w.dir);
    const opts = { 'job-number': w.job, 'name-ar': BAKERY_AR };
    const make = (artifact, steps) => {
      const s = inOrder(...steps);
      const session = { run: (r) => {
        tasks.push(JSON.stringify(r));
        return s.run(r);
      } };
      return makeDispatch('make', file, artifact, opts, { read, write,
        needsOf, agents, root, session });
    };
    await make('business-read', [writesRead(readText()),
      says('VERDICT: approved\nSCORE: 95/100\nOk.')]);
    const at = path.join(w.dir, 'docs', 'client-brief-signoff-talks.json');
    const got = [];
    for (const steps of runs) {
      const from = tasks.length;
      await make('client-brief', steps(read(file), at));
      got.push({ talk: JSON.parse(fs.readFileSync(at, 'utf8'))[0],
        tasks: tasks.slice(from), out: out.splice(0).join('\n') });
    }
    return got;
  } finally {
    console.log = log;
    process.exitCode = 0;
    if (before === undefined) delete process.env.MF_JOBS_ROOT;
    else process.env.MF_JOBS_ROOT = before;
    fs.rmSync(w.dir, { recursive: true, force: true });
  }
}

const told = (r) => r.tasks.filter((t) => t.includes(WORDS)
  && !t.includes('--- the ruling ---')).length;

test('a ruled document is made again and its returner takes it', async () => {
  const [r] = await play('ruled-yes', (o) => [...toRuling(o), anew(o, 5),
    answer(true), signs('demo-bakery', 'client-brief', 'pass', 5)]);
  assert.ok(told(r) > 0, 'the maker is handed the ruling');
  assert.ok(r.talk.acted, r.out);
  assert.deepEqual(talkProblems([r.talk]), []);
});

test('unchanged work holds, two tries over all runs', async () => {
  const [a, b, c] = await play('ruled-same',
    (o) => [...toRuling(o), same(o, 5)],
    (o) => [signs('demo-bakery', 'client-brief', 'pass', 5), same(o, 6)],
    () => [signs('demo-bakery', 'client-brief', 'pass', 6)]);
  for (const r of [a, b, c]) {
    assert.ok(!r.talk.acted, r.out);
    assert.match(r.out, /make-held/);
  }
  assert.equal(told(c), 0, 'nothing more is bought');
});

test('a returner who does not take the new version holds it', async () => {
  const [r] = await play('ruled-no', (o) => [...toRuling(o), anew(o, 5),
    answer(false)]);
  assert.ok(!r.talk.acted, r.out);
  assert.match(r.out, /did not take the work on the ruling/);
});

const dies = () => () => { throw new Error('the line dropped'); };

test('a run lost at the asker: the filed version is asked about, not made',
  async (t) => {
    mock.timers.enable({ apis: ['Date'], now: Date.now() });
    t.after(() => mock.timers.reset());
    const [a, b] = await play('ruled-die',
      (o) => [...toRuling(o), anew(o, 5), dies()],
      () => {
        // a dropped call is asked again on the clock, ten minutes on
        mock.timers.setTime(Date.now() + 11 * 60_000);
        return [signs('demo-bakery', 'client-brief', 'pass', 5), answer(true)];
      });
    assert.ok(!a.talk.acted, a.out);
    assert.equal(told(b), 0, 'the maker is not asked again');
    assert.ok(b.talk.acted, b.out);
    assert.deepEqual(talkProblems([b.talk]), []);
  });

const sendBack = () => says('VERDICT: returned\nSCORE: 40/100\nToo thin.');
/** `make business-read` twice: three returns, then a fourth on which the
 * manager rules against the read, then `after`. */
async function playRead(name, ...after) {
  const w = workdir(name);
  const before = process.env.MF_JOBS_ROOT;
  const log = console.log;
  process.env.MF_JOBS_ROOT = w.jobs;
  const out = [];
  console.log = (...a) => out.push(a.join(' '));
  const tasks = [];
  try {
    const file = openOrder(w.dir);
    const make = (...steps) => {
      const s = inOrder(...steps);
      return makeDispatch('make', file, 'business-read',
        { 'job-number': w.job, 'name-ar': BAKERY_AR }, { read, write,
          needsOf, agents, root, session: { run: (r) => {
            tasks.push(JSON.stringify(r));
            return s.run(r);
          } } });
    };
    const once = () => [writesRead(readText()), sendBack()];
    await make(...once(), ...once(), ...once());
    await make(...once(), says(ruled(WORDS, false)),
      says(had('I have it.')), says(had('I have it.')), ...after);
    const at = path.join(w.dir, 'docs', 'business-read-signoff-talks.json');
    return { talk: JSON.parse(fs.readFileSync(at, 'utf8'))[0], tasks,
      order: read(file), out: out.join('\n') };
  } finally {
    console.log = log;
    process.exitCode = 0;
    if (before === undefined) delete process.env.MF_JOBS_ROOT;
    else process.env.MF_JOBS_ROOT = before;
    fs.rmSync(w.dir, { recursive: true, force: true });
  }
}

test('a ruled business read is written again, taken and signed', async () => {
  const r = await playRead('ruled-read', writesRead(readText(6)),
    answer(true), says('VERDICT: approved\nSCORE: 95/100\nOk.'));
  assert.ok(told(r) > 0, 'the writer is handed the ruling');
  assert.ok(r.talk.acted, r.out);
  assert.ok(r.order.businessRead, r.out);
});

test('an unchanged business read holds', async () => {
  const r = await playRead('ruled-read-same', writesRead(readText()));
  assert.ok(told(r) > 0, 'the writer is handed the ruling');
  assert.ok(!r.talk.acted, r.out);
  assert.ok(!r.order.businessRead, r.out);
  assert.match(r.out, /make-held/);
});

test('a silent returner: the new version waits, and is not made again',
  async (t) => {
    mock.timers.enable({ apis: ['Date'], now: Date.now() });
    t.after(() => mock.timers.reset());
    const later = (...steps) => () => {
      mock.timers.setTime(Date.now() + 400 * 60_000);
      return steps;
    };
    const sign = signs('demo-bakery', 'client-brief', 'pass', 5);
    const [a, b, c] = await play('ruled-silent',
      (o) => [...toRuling(o), anew(o, 5), says('')],
      later(sign, says('')), later(answer(true)));
    assert.ok(!a.talk.acted && !b.talk.acted, b.out);
    assert.equal(told(b) + told(c), 0, 'the maker is not asked again');
    assert.ok(c.talk.acted, c.out);
    assert.deepEqual(talkProblems([c.talk]), []);
  });

// LEDGER 5dp: kept work, and past its wakes the manager has it
test('a returner silent at every wake: the manager reads that version',
  async (t) => {
    mock.timers.enable({ apis: ['Date'], now: Date.now() });
    t.after(() => mock.timers.reset());
    const sign = signs('demo-bakery', 'client-brief', 'pass', 5);
    const wake = (...steps) => () => {
      mock.timers.setTime(Date.now() + 800 * 60_000);
      return steps;
    };
    const runs = await play('ruled-mute',
      (o) => [...toRuling(o), anew(o, 5), says('')],
      wake(sign, says('')), wake(says('')), wake(says('')),
      wake(says(ruled('It stands as made.', true))),
      wake(says(had('I have it.'))));
    const end = runs.at(-1);
    // the manager's own prompt, on the fifth run, quotes the words too
    assert.equal(runs.slice(1, 4).reduce((n, r) => n + told(r), 0), 0,
      'the maker is not asked again');
    assert.ok(end.talk.turns.filter((x) => x.kind === 'ruling').length > 1,
      `the manager never had it: ${runs.at(-2).out}`);
  });
