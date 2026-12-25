// LEDGER 4er: after the last return a senior seat reads the whole case
// and picks a road; nothing waits for a person. The model sessions are
// scripted and act through the real tool host and product store (nothing
// paid). Planted fault, seen failing then removed: the second read left
// out of the make loop.
import test from 'node:test';
import { had, ruled } from './lib/had-testkit.mjs';
import assert from 'node:assert/strict';
import path from 'node:path';
import { makeDispatch } from './lib/visual-flow-make.mjs';
import { needsOf } from './visual-flow.mjs';
import {
  answerDue, answerFrom, choiceOf,
} from './lib/second-read.mjs';
import { amendmentsText } from './lib/visual-flow-amend.mjs';
import {
  briefInput, inOrder, openOrder, read, readText, says, session, signs,
  submits, workdir, write, writesRead,
} from './lib/make-testkit.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..');
const agents = read(path.join(root, 'org', 'org.json')).agents
  .map((a) => a.id);
const BRIEF = 'client-brief';

// a fresh read is only wired with a seat that can end its talk (5dg)
const SEAT = async (i) => (i.kind === 'review'
  ? { verdict: 'return', reasons: ['still says nobody is asked'] }
  : { words: 'Understood.', ...(i.kind === 'rule' ? { stands: true } : {}),
    ...(i.kind === 'have' ? { confirmed: true } : {}) });

async function run(file, artifact, opts, session, secondRead,
  talkAsk = SEAT) {
  const out = [];
  const log = console.log;
  console.log = (...a) => out.push(a.join(' '));
  process.exitCode = 0;
  try {
    await makeDispatch('make', file, artifact, opts, { read, write, needsOf,
      agents, root, session, secondRead,
      talkAsk });
  } finally { console.log = log; }
  const code = process.exitCode;
  process.exitCode = 0;
  return { out: out.join('\n'), code };
}

/** An order whose brief is returned three times, the last by the final
 * seat; then `more` sessions, with `choose` as the senior's answer. */
async function lastReturn(name, choose, more, seen = () => {}, talkAsk) {
  const w = workdir(name);
  process.env.MF_JOBS_ROOT = w.jobs;
  const file = openOrder(w.dir);
  const o = { 'job-number': w.job, 'name-ar': 'مخبز الصباح' };
  const r = await run(file, 'business-read', o, inOrder(
    writesRead(readText()), says('VERDICT: approved\nGrounded.')));
  assert.equal(r.code, 0, r.out);
  const order = read(file);
  seen(order);
  // three rounds with the account manager, then the seat above returns it
  // too: it is the final seat, and the second read is due.
  // the returns leave s1-1, s2-1 ...; each is answered once
  const fixed = (v) => [v > 1 ? v - 1 : 0, v > 4 ? v - 2 : 0]
    .filter((n) => n > 0)
    .map((n) => ({ point: `s${n}-1`, done: 'Put the open item right.' }));
  const make = (v) => submits(briefInput(order, 'for-review', v, fixed(v)));
  // a seat says of its own last reason whether it is settled: the
  // account manager at v2 and v3, the final seat from its second return
  const back = (v) => signs('demo-bakery', BRIEF, 'return', v,
    v === 1 || v === 4 ? [] : [`s${v - 1}-1`]);
  const asked = [];
  const session = inOrder(make(1), back(1), make(2), back(2), make(3),
    back(3), make(4), back(4), ...more({ make, back,
      pass: (v) => signs('demo-bakery', BRIEF, 'pass', v,
        fixed(v).map((f) => f.point)) }));
  const b = await run(file, BRIEF, o, session, async (ask) => {
    asked.push(ask);
    return choose;
  }, talkAsk);
  return { ...b, asked, order: read(file), file, o };
}

// the seat above signed: the account manager, who returned it, confirms
const taken = () => says('{"settled":true,"words":"my points are met"}');

/** The seat's closing reading, as the wired talk seat gives it: asked
 * over the document, never an empty page. */
const reading = async (i, text) => {
  assert.ok(text.length > 2, 'the signer is shown the document');
  return { verdict: 'approve', reasons: ['my points are met'] };
};

const ROAD = { road: 'another-road', words: 'Lead with the opening hours.' };
const reads = (o) => o.approvals.filter((a) => a.kind === 'second-read');
const talksOn = (o, channel) => o.talks.filter((t) => t.channel === channel);
// a sign-off talk at a final stop: ruled, then had by both sides
const spentTalk = () => [says(ruled('The point stands as written.')),
  says(had('I have it.')), says(had('Had.'))];

test('another road: remade once and signed by the final seat', async () => {
  const b = await lastReturn('road', ROAD,
    ({ make, pass }) => [make(5), pass(5), taken()],
    undefined, reading);
  assert.equal(b.code, 0, b.out);
  assert.equal(b.asked.length, 1);
  assert.equal(b.asked[0].seat, 'managing-director');
  assert.match(b.asked[0].task, /## Why it was returned\n- .*Say who is asked/);
  assert.equal(reads(b.order).length, 1);
  assert.ok(b.order.records.some((r) => r.artifact === BRIEF
    && r.verdict === 'approved'));
  // the signer's own reading of the remake ends the talk
  assert.deepEqual(b.order.talks.map((t) => [t.channel, t.state]),
    [['second-read', 'confirmed']]);
  assert.equal(b.order.talks[0].turns.at(-1).text, 'my points are met');
});

test('a second stop files nothing and says so for the owner', async () => {
  const b = await lastReturn('stop', ROAD,
    ({ make, back }) => [make(5), back(5), ...spentTalk(), ...spentTalk()]);
  assert.equal(b.code, 1);
  assert.match(b.out, /make-second-stop: managing-director/);
  // final: the sign-off talks end on a ruling and no version follows
  assert.deepEqual(talksOn(b.order, 'make-return').map((t) => t.state),
    ['confirmed', 'confirmed']);
  assert.equal(b.asked.length, 1);
  assert.equal(reads(b.order).length, 1);
  assert.ok(!b.order.records.some((r) => r.artifact === BRIEF));
  assert.equal(talksOn(b.order, 'second-read')[0].state, 'confirmed');
});

test('a second stop goes its rounds to a ruling both confirm', async () => {
  const seen = [];
  const seat = async (i) => {
    seen.push(`${i.kind}:${i.seat}`);
    return i.kind === 'review' ? { verdict: 'return',
      reasons: ['still says nobody is asked'] } : {
      words: 'Understood.', ...(i.kind === 'rule' ? { stands: false } : {}),
      ...(i.kind === 'have' ? { confirmed: true } : {}) };
  };
  const b = await lastReturn('rounds', ROAD,
    ({ make, back }) => [make(5), back(5), ...spentTalk(), ...spentTalk()],
    () => {}, seat);
  const [talk] = talksOn(b.order, 'second-read');
  assert.equal(talk.state, 'confirmed', seen.join(' '));
  assert.ok(talk.turns.some((t) => t.kind === 'ruling'));
  assert.match(b.out, /make-second-stop/);
});

test('only the client knows: a plain question, in both languages',
  async () => {
    const b = await lastReturn('ask', { road: 'ask-client',
      words: 'Which day are you closed?', ar: 'في أي يوم تغلقون؟' },
    () => []);
    assert.equal(b.code, 1);
    assert.match(b.out, /make-asks-client: \{"en":"Which day are you/);
    // a remake is still owed: nothing is ruled while the client is asked
    assert.ok(talksOn(b.order, 'make-return').length > 0);
    assert.ok(!talksOn(b.order, 'make-return').some((t) =>
      t.turns.some((x) => x.kind === 'ruling')));
  });

test('an answer that names no road is refused, never guessed', () => {
  assert.throws(() => choiceOf('I would lower the mark.'), /no JSON/);
  assert.throws(() => choiceOf('{"road":"ship-it","words":"x"}'),
    /chose no road/);
  assert.throws(() => choiceOf('{"road":"ask-client","words":"x"}'),
    /gave no "ar"/);
});

test('a maker that would repeat itself follows the road', async () => {
  let order;
  let followed = false;
  // it changes its document only when its task carries the road
  const maker = (v) => session(async (r) => {
    const input = briefInput(order, 'for-review', v, v > 1
      ? [1, 2, 3, 4].filter((n) => n < v
        && n >= (v > 4 ? v - 2 : v - 1)).map((n) =>
        ({ point: `s${n}-1`, done: 'Put the open item right.' })) : []);
    followed = JSON.stringify(r).includes(ROAD.words);
    await submits(input).run(r);
  });
  // it passes only what followed
  const signer = (v) => session(async (r) => signs('demo-bakery', BRIEF,
    followed ? 'pass' : 'return', v, followed ? ['s3-1', 's4-1'] : [])
    .run(r));
  const b = await lastReturn('follow', ROAD,
    () => [maker(5), signer(5), taken()], (o) => { order = o; }, reading);
  assert.equal(b.code, 0, b.out);
  assert.equal(followed, true);
});

test('the client\'s answer is taken once, into the amendments', () => {
  const order = { approvals: [{ kind: 'second-read', artifact: BRIEF,
    road: 'ask-client', words: 'Which day are you closed?',
    at: '2026-12-24T10:00:00.000Z' }] };
  const wrote = (at, message) => ({ at, message, email: 'a@b.example' });
  assert.equal(answerFrom(order, [wrote('2026-12-23T10:00:00.000Z',
    'an older message')]), false);
  assert.equal(answerFrom(order, [wrote('2026-12-24T11:00:00.000Z',
    'Sunday')]), true);
  assert.match(amendmentsText(order), /closed\? Answer: Sunday/);
  assert.equal(answerDue(order, BRIEF).answer, 'Sunday');
  assert.equal(answerFrom(order, [wrote('2026-12-24T12:00:00.000Z',
    'Friday')]), false);
});
