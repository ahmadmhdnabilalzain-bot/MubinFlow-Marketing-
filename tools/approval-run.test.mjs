import test from 'node:test';
import { lifting } from './lib/had-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loadApprovals } from './lib/approvals.mjs';
import { decideOnOrder } from './lib/approval-gate.mjs';
import { approve } from './lib/approval-run.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { parseAnswer, seatAsk, taskOf } from './lib/approval-seats.mjs';

const root = new URL('..', import.meta.url).pathname;
const matrix = loadApprovals(root);
const agents = JSON.parse(fs.readFileSync(`${root}org/org.json`, 'utf8'))
  .agents.map((a) => a.id);
// a concept matter the creative director decides, with a senior above
const A = 'website-design';

/** A scripted ask: answers by seat and kind, in order. */
const script = (plan, seen = []) => async (i) => {
  // the two seats of a "stands" find only taste
  if (i.kind === 'lift') return lifting(i.task);
  seen.push(`${i.kind}:${i.seat}`);
  const q = plan[`${i.kind}:${i.seat}`];
  assert.ok(q?.length, `no answer left for ${i.kind}:${i.seat}`);
  return q.shift();
};
const v = (verdict, extra = {}) => ({ verdict, reasons: [verdict], ...extra });
const st = (stance) => ({ stance, reasons: [stance] });
const took = () => ({ settled: true, words: 'I take the decision.' });
const words = () => ({ words: 'This is what I did.' });
const yes = () => ({ confirmed: true, words: 'I have it.' });
const open = (talks) => talks.filter((t) => t.state !== 'confirmed');

test('4rd: a seat sends it back with reasons, then approves', async () => {
  const sent = [];
  const r = await approve({ artifact: A, matrix, agents,
    rework: async (a, reasons, seat) => sent.push({ a, reasons, seat }),
    ask: script({ 'review:creative-director': [
      v('return', { reasons: ['the story is thin'] }), v('approve')],
    'answer:graphic-designer': [words()] }) });
  assert.equal(r.status, 'signed-off');
  assert.equal(r.by, 'creative-director');
  assert.deepEqual(sent, [{ a: A, reasons: ['the story is thin'],
    seat: 'creative-director' }]);
  assert.deepEqual(r.records.map((x) => x.kind), ['return', 'approval']);
  assert.ok(r.records.every((x) => x.decidedBy === 'creative-director'));
});

test('4rd: a consult is filed with the answer, then it decides', async () => {
  const r = await approve({ artifact: A, matrix, agents, ask: script({
    'review:creative-director': [
      v('consult', { consult: { seat: 'copywriter', question: 'tone?' } }),
      v('approve')],
    'consult:copywriter': [st('approve')] }) });
  assert.equal(r.status, 'signed-off');
  const c = r.records.find((x) => x.kind === 'consult');
  assert.equal(c.seat, 'copywriter');
  assert.equal(c.question, 'tone?');
  const ap = r.records.at(-1);
  assert.equal(ap.consults[0].seat, 'copywriter');
});

test('5dg: no count limits how many times a seat may ask', async () => {
  const ask3 = () => v('consult',
    { consult: { seat: 'copywriter', question: 'tone?' } });
  const r = await approve({ artifact: A, matrix, agents, ask: script({
    'review:creative-director': [ask3(), ask3(), ask3(), v('approve')],
    'consult:copywriter': [st('approve'), st('approve'), st('approve')] }) });
  assert.equal(r.status, 'signed-off');
  assert.equal(r.records.filter((x) => x.kind === 'consult').length, 3);
});

test('any agent may ask any other: the matrix says who usually knows',
  async () => {
    const r = await approve({ artifact: A, matrix, agents, ask: script({
      'review:creative-director': [v('consult',
        { consult: { seat: 'ppc-specialist', question: 'x?' } }),
      v('approve')],
      'consult:ppc-specialist': [st('approve')] }) });
    assert.equal(r.status, 'signed-off');
    assert.equal(r.records.find((x) => x.kind === 'consult').seat,
      'ppc-specialist');
  });

const askOf = (seat) => v('consult', { consult: { seat, question: 'x?' } });
for (const [what, name] of [['itself', 'creative-director'],
  ['a name that is no agent', 'art-guru'], ['a person', 'owner']]) {
  test(`asking ${what} is given back as a question, never a throw`,
    async () => {
      const asks = [];
      const next = script({ 'review:creative-director': [askOf(name),
        v('approve')] });
      const r = await approve({ artifact: A, matrix, agents,
        ask: (i) => { asks.push(i); return next(i); } });
      assert.equal(r.status, 'signed-off');
      assert.deepEqual(r.records.map((x) => x.kind), ['approval']);
      assert.match(taskOf(asks[1], 'd'), new RegExp(`"${name}" is not a `
        + 'colleague of yours; whom do you mean'));
      assert.doesNotMatch(taskOf(asks[1], 'd'), /gave no reason/);
    });
}

test('a seat that names no colleague twice decides it itself', async () => {
  const asks = [];
  const next = script({ 'review:creative-director': [askOf('art-guru'),
    askOf('art-guru'), v('approve')] });
  const r = await approve({ artifact: A, matrix, agents,
    ask: (i) => { asks.push(i); return next(i); } });
  assert.equal(r.status, 'signed-off');
  assert.match(taskOf(asks[2], 'd'), /decide on the piece yourself/);
});

test('the prompt names who usually knows first, then the others', async () => {
  const asks = [];
  const next = script({ 'review:creative-director': [v('approve')] });
  await approve({ artifact: A, matrix, agents,
    ask: (i) => { asks.push(i); return next(i); } });
  const text = taskOf(asks[0], 'd');
  const usual = Object.values(matrix.matters)
    .find((m) => m.artifacts.includes(A)).consult;
  assert.ok(text.includes(`usually knows this: ${usual.join(', ')}.`));
  assert.match(text, /others may be asked too: .*ppc-specialist/);
  const all = agents.filter((a) => a !== 'creative-director');
  for (const a of all) assert.ok(text.includes(a), a);
});

test('4rd: a disagreement escalates to the next senior seat', async () => {
  const seen = [];
  const talks = [];
  const r = await approve({ artifact: A, matrix, agents, talks,
    ask: script({
      'confirm:creative-director': [took()],
      'review:creative-director': [
        v('consult', { consult: { seat: 'copywriter', question: 'ok?' } }),
        v('approve')],
      'consult:copywriter': [st('return')],
      'review:managing-director': [v('approve')] }, seen) });
  assert.equal(r.status, 'signed-off');
  assert.equal(r.by, 'managing-director');
  const kinds = r.records.map((x) => `${x.kind}:${x.seat}`);
  assert.ok(kinds.includes('escalation:creative-director'));
  const up = r.records.find((x) => x.kind === 'escalation');
  assert.equal(up.to, 'managing-director');
  assert.match(up.reasons[0], /disagreement with copywriter/);
  assert.equal(seen.at(-2), 'review:managing-director');
  assert.equal(seen.at(-1), 'confirm:creative-director');
  assert.deepEqual(open(talks), []);
});

test('4rd: doubt escalates; three returns escalate', async () => {
  const d = await approve({ artifact: A, matrix, agents, ask: script({
    'review:creative-director': [v('doubt')],
    'review:managing-director': [v('approve')],
    'confirm:creative-director': [took()] }) });
  assert.equal(d.by, 'managing-director');
  const t = await approve({ artifact: A, matrix, agents, ask: script({
    // the fourth is its closing read of the last remake
    'review:creative-director': [v('return'), v('return'), v('return'),
      v('approve')],
    'review:managing-director': [v('approve')],
    'answer:graphic-designer': [words(), words(), words()] }) });
  assert.equal(t.by, 'managing-director');
  assert.equal(t.records.filter((x) => x.kind === 'return').length, 3);
  assert.match(t.records.find((x) => x.kind === 'escalation').reasons[0],
    /3 returns/);
});

test('4rd: the concept\'s maker never signs it: the director decides it',
  async () => {
    const r = await approve({ artifact: 'website-concept', matrix, agents,
      ask: script({ 'review:managing-director': [v('approve')] }) });
    assert.equal(r.status, 'signed-off');
    assert.equal(r.by, 'managing-director');
  });

test('4rd: the final seat decides; three returns hold it', async () => {
  const talks = [];
  const r = await approve({ artifact: 'budget-allocation', matrix, agents,
    order: 'J1', talks, ask: script({ 'review:managing-director': [v('doubt'),
      v('return'), v('return'), v('return')],
    // the maker says what it made of each of the three remakes
    'answer:performance-lead': [words(), words(), words(), words()],
    'rule:managing-director': [{ stands: true, ...words() }],
    'have:managing-director': [yes()],
    'have:performance-lead': [yes()] }) });
  assert.equal(r.status, 'held');
  assert.equal(r.by, 'managing-director');
  // the hold has its row, so the alarm goes out; the rest are decisions
  assert.equal(r.records.at(-1).kind, 'held');
  assert.ok(r.records.slice(0, -1)
    .every((x) => agents.includes(x.decidedBy)));
  assert.deepEqual(open(talks), []);
  assert.ok(talks[0].turns.some((t) => t.kind === 'ruling'));
});

test('4rd: an unknown verdict or stance is refused', async () => {
  await assert.rejects(approve({ artifact: A, matrix, agents,
    ask: async () => ({ verdict: 'shrug' }) }), /not allowed/);
});

test('4rd: the seat call checks the model and parses the answer', async () => {
  const call = async () => ({ model: 'claude-opus-5-6', costUsd: 0.01,
    text: '```json\n{"verdict":"approve","reasons":["ok"]}\n```' });
  const ask = seatAsk({ root, docOf: () => 'doc', call });
  const r = await ask({ kind: 'review', seat: 'creative-director',
    artifact: A, positions: [] });
  assert.equal(r.verdict, 'approve');
  const wrong = seatAsk({ root, docOf: () => 'doc',
    call: async () => ({ model: 'claude-haiku-5-5', text: '{}' }) });
  await assert.rejects(wrong({ kind: 'review', seat: 'creative-director',
    artifact: A }), /answered by/);
  assert.throws(() => parseAnswer('no json'), /no JSON/);
  // an approval among other words is none
  assert.throws(() => parseAnswer('sure {"verdict":"approve"}'), /no JSON/);
  assert.match(taskOf({ kind: 'consult', seat: 'copywriter',
    asker: 'creative-director', question: 'tone?', positions: [] }, 'd'),
  /tone\?/);
});

test('held for naming no colleague, then released: asked again, goes on',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'held-ask-'));
    const file = path.join(dir, 'order.json');
    const order = { orderId: 'o-1', client: 'demo', jobNumber: 'J1',
      records: [] };
    let remade = 0;
    const decide = async (answers) => {
      const r = await decideOnOrder(order, A, { matrix, agents,
        rework: async () => { remade += 1; },
        ask: script({ 'review:creative-director': answers }) });
      fs.writeFileSync(file, JSON.stringify(order));
      return r;
    };
    const rows = () => order.approvals.filter((x) => x.kind === 'held');
    const lost = () => [1, 2, 3].map(() => askOf('art-guru'));
    assert.equal((await decide(lost())).status, 'held');
    assert.equal(rows().length, 1);
    const release = async () => {
      await releaseRow(file, 'J1', { matter: rows()[0].matter,
        words: 'Ask again.', by: 'account-manager' });
      Object.assign(order, JSON.parse(fs.readFileSync(file, 'utf8')));
      assert.equal(rows().length, 0);
    };
    await release();
    assert.equal((await decide(lost())).status, 'held');
    assert.equal(rows().length, 1);
    await release();
    assert.equal((await decide([v('approve')])).status, 'signed-off');
    assert.deepEqual([rows().length, remade], [0, 0]);
  });
