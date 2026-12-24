// LEDGER 4er: after the last return a senior seat reads the whole case
// and picks a road; nothing waits for a person. The model sessions are
// scripted and act through the real tool host and product store (nothing
// paid). Planted fault, seen failing then removed: the second read left
// out of the make loop.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { makeDispatch } from './lib/visual-flow-make.mjs';
import { needsOf } from './visual-flow.mjs';
import { choiceOf } from './lib/second-read.mjs';
import {
  briefInput, inOrder, openOrder, read, readText, says, signs, submits,
  workdir, write, writesRead,
} from './lib/make-testkit.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..');
const agents = read(path.join(root, 'org', 'org.json')).agents
  .map((a) => a.id);
const BRIEF = 'client-brief';

async function run(file, artifact, opts, session, secondRead) {
  const out = [];
  const log = console.log;
  console.log = (...a) => out.push(a.join(' '));
  process.exitCode = 0;
  try {
    await makeDispatch('make', file, artifact, opts, { read, write, needsOf,
      agents, root, session, secondRead });
  } finally { console.log = log; }
  const code = process.exitCode;
  process.exitCode = 0;
  return { out: out.join('\n'), code };
}

/** An order whose brief is returned three times, the last by the final
 * seat; then `more` sessions, with `choose` as the senior's answer. */
async function lastReturn(name, choose, more) {
  const w = workdir(name);
  process.env.MF_JOBS_ROOT = w.jobs;
  const file = openOrder(w.dir);
  const o = { 'job-number': w.job, 'name-ar': 'مخبز الصباح' };
  const r = await run(file, 'business-read', o, inOrder(
    writesRead(readText()), says('VERDICT: approved\nGrounded.')));
  assert.equal(r.code, 0, r.out);
  const order = read(file);
  // the returns leave s1-1, s2-1 ...; each is answered once
  const fixed = (v) => [v > 1 ? v - 1 : 0, v > 3 ? v - 2 : 0]
    .filter((n) => n > 0)
    .map((n) => ({ point: `s${n}-1`, done: 'Put the open item right.' }));
  const make = (v) => submits(briefInput(order, 'for-review', v, fixed(v)));
  const back = (v) => signs('demo-bakery', BRIEF, 'return', v);
  const asked = [];
  const session = inOrder(make(1), back(1), make(2), back(2), make(3),
    back(3), ...more({ make, back,
      pass: (v) => signs('demo-bakery', BRIEF, 'pass', v,
        fixed(v).map((f) => f.point)) }));
  const b = await run(file, BRIEF, o, session, async (ask) => {
    asked.push(ask);
    return choose;
  });
  return { ...b, asked, order: read(file), file, o };
}

const ROAD = { road: 'another-road', words: 'Lead with the opening hours.' };
const reads = (o) => o.approvals.filter((a) => a.kind === 'second-read');

test('another road: remade once and signed by the same seat', async () => {
  const b = await lastReturn('road', ROAD,
    ({ make, pass }) => [make(4), pass(4)]);
  assert.equal(b.code, 0, b.out);
  assert.equal(b.asked.length, 1);
  assert.equal(b.asked[0].seat, 'managing-director');
  assert.match(b.asked[0].task, /## Why it was returned\n- .*Say who is asked/);
  assert.equal(reads(b.order).length, 1);
  assert.ok(b.order.records.some((r) => r.artifact === BRIEF
    && r.verdict === 'approved'));
});

test('a second stop files nothing and says so for the owner', async () => {
  const b = await lastReturn('stop', ROAD,
    ({ make, back }) => [make(4), back(4)]);
  assert.equal(b.code, 1);
  assert.match(b.out, /make-second-stop: managing-director/);
  assert.equal(b.asked.length, 1);
  assert.equal(reads(b.order).length, 1);
  assert.ok(!b.order.records.some((r) => r.artifact === BRIEF));
});

test('only the client knows: a plain question, in both languages',
  async () => {
    const b = await lastReturn('ask', { road: 'ask-client',
      words: 'Which day are you closed?', ar: 'في أي يوم تغلقون؟' },
    () => []);
    assert.equal(b.code, 1);
    assert.match(b.out, /make-asks-client: \{"en":"Which day are you/);
  });

test('an answer that names no road is refused, never guessed', () => {
  assert.throws(() => choiceOf('I would lower the mark.'), /no JSON/);
  assert.throws(() => choiceOf('{"road":"ship-it","words":"x"}'),
    /chose no road/);
  assert.throws(() => choiceOf('{"road":"ask-client","words":"x"}'),
    /gave no "ar"/);
});
