// The door of the sector bar (LEDGER 5af): a website call of an order is
// refused without its row and studied guides, a paid picture before the
// concept passed, and an answer that leaves a point unsaid. Scripted
// seats through the real gateway.
import './lib/gate-testkit.mjs';
import { barAnswer, standInRoot } from './lib/sector-bar-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { useBarRoot } from './lib/sector-bar.mjs';
import { barHttp, barless, takeBar, withSectorBar }
  from './lib/sector-bar-door.mjs';
import { gatedCommand, withUsage } from './lib/usage.mjs';
import { barFirst, beaten } from './lib/sector-bar-wins.mjs';
import { withNo } from './lib/sector-bar-concept.mjs';
import { useTestPool } from './lib/clean-testkit.mjs';

useTestPool();

// the bar holds the steps the clean pool does not (LEDGER 5cn): words
const STEP = 'website-words';
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'bar-door-'));
process.env.MF_SPEND_ROOT = path.join(root, 'spend');
const ORDER = { orderId: 'o-1', sector: 'software', signed: [] };

/** One website call through the gateway; `answer(k)` scripts the seat. */
const call = (order, answer, seen = []) => withSectorBar(() => order,
  () => withUsage({ job: 'INT-bar', step: STEP, root,
    role: 'creative-director', service: 'website' }, () => gatedCommand(
    { provider: 'anthropic', model: 'claude-sonnet-5-6', estimateUsd: 0.1,
      query: 'write the concept' }, async (k) => {
      seen.push(k);
      return { costUsd: 0.01, text: answer(k) };
    })));
const fine = (k) => `the work${barAnswer(k)}`;
const lines = () => fs.readFileSync(path.join(root, 'internal/INT-bar',
  'usage.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));

test('the call carries both guides and files the points it met',
  async () => {
    const seen = [];
    const a = await call(ORDER, fine, seen);
    assert.equal(a.text, 'the work');
    assert.match(seen[0].passageBlock, /any-site\.md/);
    assert.match(seen[0].passageBlock, /tech-ai-saas\.md/);
    assert.match(seen[0].passageBlock, /- any-1:/);
    assert.match(seen[0].passageBlock, /This study wins/);
    const door = lines().at(-1);
    assert.deepEqual(door.bar.points, ['any-1', 'any-2',
      'tech-ai-saas-1', 'tech-ai-saas-2']);
    assert.doesNotMatch(JSON.stringify(door.bar), /the work answers/);
    assert.ok(fs.existsSync(path.join(root, 'internal/INT-bar/order-file',
      'sector-bar.jsonl')));
  });

test('planted: no order, no sector or no studied guide is refused unsent',
  async () => {
    let asked = 0;
    const no = () => { asked += 1; return 'x'; };
    await assert.rejects(call(null, no), /carries no order/);
    await assert.rejects(call({ orderId: 'o-2' }, no), /no sector/);
    const undo = useBarRoot(standInRoot((d, dir) => fs.rmSync(path.join(
      dir, 'skills/taste/library/sector-bars/any-site.md'))));
    await assert.rejects(call(ORDER, no), /any-site\.md is missing/);
    undo();
    assert.equal(asked, 0);
  });

test('planted: an answer leaving a point unsaid is asked once more, then '
  + 'refused', async () => {
  let asked = 0;
  await assert.rejects(call(ORDER, (k) => { asked += 1;
    return `x\n<bar>\nany-1: the headline says it\n</bar>`; }),
  /does not say how it meets: any-2/);
  assert.equal(asked, 2);
  assert.equal(lines().at(-1).outcome === 'ok', false);
});

test('planted: no paid picture before the concept passed', () => {
  const c = { service: 'website', step: 'website-visuals' };
  const run = (order, step) => withSectorBar(() => order,
    () => barHttp({ ...c, ...step }, 'fal'));
  assert.throws(() => run(ORDER), /before the concept has passed/);
  run({ ...ORDER, signed: ['website-concept'] });
  run(ORDER, { step: 'card-preview' });
});

test('an agent run is never run twice; what it says is kept, the rest '
  + 'recorded', async () => {
  let runs = 0;
  const said = [];
  const session = barless({ run: async (r) => { runs += 1;
    r.emit({ kind: 'message', text: 'Submitted.\n<bar>\nany-1: the '
      + 'headline says it\n</bar>' });
    return { reason: 'finished' }; } }, said);
  const seen = [];
  await withSectorBar(() => ORDER, () => withUsage({ job: 'INT-bar',
    step: STEP, root, role: 'creative-director',
    service: 'website' }, () => gatedCommand({ provider: 'anthropic',
    model: 'claude-sonnet-5-6', estimateUsd: 0.1, query: 'x' },
  async () => {
    const end = await session.run({ emit: (e) => seen.push(e.text) });
    return { costUsd: 0.01, answer: end, barSaid: said.join('\n') };
  })));
  assert.equal(runs, 1);
  assert.deepEqual(seen, ['Submitted.']);
  const bar = lines().at(-1).bar;
  assert.deepEqual(bar.points, ['any-1']);
  assert.deepEqual(bar.unsaid, ['any-2', 'tech-ai-saas-1',
    'tech-ai-saas-2']);
});

test('planted: a maker and a reviewer get the whole studies; the '
  + 'reviewer must say yes or no', async () => {
  const seen = [];
  await call(ORDER, fine, seen);
  assert.match(seen[0].passageBlock, /Recipe: a subject lit/);
  const judge = async (answer) => withSectorBar(() => ORDER,
    () => withUsage({ job: 'INT-bar', step: `${STEP}-review`, root,
      role: 'creative-director', service: 'website' }, () => gatedCommand(
      { provider: 'anthropic', model: 'claude-sonnet-5-6',
        estimateUsd: 0.1, query: 'judge', stepKind: 'review' },
      async (k) => { seen.push(k);
        return { costUsd: 0.01, text: answer(k) }; })));
  const got = await judge((k) => `VERDICT: approved${
    barAnswer(k, ['any-2'])}`);
  assert.match(seen.at(-1).passageBlock, /Recipe: a subject lit/);
  assert.equal(got.barAnswers['any-2'].yes, false);
  assert.equal(got.barAnswers['any-1'].yes, true);
  assert.match(withNo(got.text, got.barAnswers), /^VERDICT: changes-asked/);
  // a claim that is not yes or no is no answer
  await assert.rejects(judge(() => `ok\n<bar>\nany-1: the maker says so, `
    + `it is met\n</bar>`), /does not say how it meets/);
});

test('planted: a making seat with fewer than three studies is refused',
  async () => {
    const undo = useBarRoot(standInRoot((d, dir) => fs.rmSync(path.join(
      dir, 'skills/taste/library/websites/tech-ai-saas-site-3.md'))));
    await assert.rejects(call(ORDER, fine), /not filed/);
    undo();
  });

test('planted conflict: a beaten card reaches no website call, the study '
  + 'stands first', () => {
  const card = { path: 'skills/x/card.md', from: 10, to: 20,
    text: 'never move the camera', id: 'c1' };
  const other = { path: 'skills/y/card.md', from: 1, to: 9,
    text: 'keep the words short', id: 'c2' };
  const k = { passages: [card, other], passageBlock: 'old',
    guides: '## The guides\n\n### G1 from skills/x/card.md\nbeaten? no\n'
      + 'never move the camera\nand this line stays\n\n'
      + '### G2 from skills/y/card.md\nkept\n' };
  const dir = standInRoot((d, root) => fs.writeFileSync(path.join(root,
    'org/bar-conflicts.json'), JSON.stringify({ rows: [{ beaten: true,
    pool: { file: 'skills/x/card.md', lines: '12-14' } }] })));
  fs.mkdirSync(path.join(dir, 'skills/x'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'skills/x/card.md'),
    `${'l\n'.repeat(11)}never move the camera\n`);
  const got = barFirst(k, '## The sector bar', beaten(dir), dir);
  assert.deepEqual(got.passages.map((p) => p.id), ['c2']);
  assert.doesNotMatch(got.passageBlock + got.guides,
    /never move the camera/);
  // only the beaten lines go, never the whole guide
  assert.match(got.guides, /and this line stays/);
  assert.match(got.guides, /kept/);
  assert.ok(got.passageBlock.startsWith('## The sector bar'));
  assert.match(got.passageBlock, /This study wins/);
  assert.equal(beaten(standInRoot()).length, 0);
});

test('a call of no order is refused; the block is taken off', () => {
  assert.throws(() => barHttp({ service: 'website', step: 'x' }, 'fal'),
    /carries no order file/);
  const a = { text: 'body\n<bar>\nany-1: said plainly here\n</bar>' };
  assert.deepEqual(takeBar(a), { 'any-1': 'said plainly here' });
  assert.equal(a.text, 'body');
});

test('the study never wins over the owner, the brief or their choice',
  () => {
    const got = barFirst({ passages: [] }, 'BAR', []);
    assert.match(got.passageBlock, /never wins over the owner's rules/);
    assert.match(got.passageBlock, /the client's brief/);
    assert.match(got.passageBlock, /their choice is not ours/);
  });

/** One call of a clean step: what the seat was given. */
const clean = async (step, answer) => {
  let got;
  const a = await withUsage({ job: 'INT-bar', step, root,
    role: 'creative-director', service: 'website' }, () => gatedCommand(
    { provider: 'anthropic', model: 'claude-sonnet-5-6', estimateUsd: 0.1,
      query: 'write the concept' }, async (k) => { got = k;
      return { costUsd: 0.01, text: answer(k) }; }));
  return { a, k: got };
};

test('a clean step carries the cases whole, not the bar (5cn)',
  async () => {
    const { a, k } = await clean('website-concept', fine);
    assert.equal(a.text, 'the work');
    assert.equal(k.bar, undefined);
    assert.match(k.guides, /# alpha\n## 1\. What it is/);
    assert.equal(k.images.length, 6);
    assert.doesNotMatch(k.prefix, /any-site\.md/);
  });

test('planted: the reviewer of a clean step must say yes or no', async () => {
  const lost = (k) => `VERDICT: approved${barAnswer(k, ['any'])}`;
  const got = await clean('website-concept-review', lost);
  assert.equal(got.a.barAnswers['beats-cases'].yes, false);
  assert.match(withNo(got.a.text, got.a.barAnswers),
    /^VERDICT: changes-asked/);
  await assert.rejects(clean('website-concept-review', (k) => barAnswer(k)
    .replace(/beats the cases[^\n]*\n/, '')), /beats the cases/);
});
