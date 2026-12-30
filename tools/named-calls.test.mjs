// Every call each of these makes names its talk, or the seat door
// refuses it. The stand-in ask
// puts each call to the door's own name check.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { seatAsk } from './lib/approval-seats.mjs';
import { unnamedProblem } from './lib/call-name.mjs';
import { useSpawn } from './lib/claude-spawn.mjs';
import { readComment } from './lib/comment-reading.mjs';
import { metered } from './lib/copy-review-command.mjs';
import { sheetAsk } from './lib/document-read.mjs';
import { sheetOf } from './lib/document-sheet.mjs';
import { deps, scratch } from './lib/interaction-testkit.mjs';
import { fakeCommand } from './lib/open-talk-testkit.mjs';
import { factsOf, readBack } from './lib/read-back.mjs';
import { pageOf } from './lib/readback-testkit.mjs';
import { screenChoiceCommand } from './lib/screen-choice-command.mjs';
import { withOrderFile } from './lib/sector-bar-door.mjs';
import { ideaChooser } from './lib/social-ideas-first.mjs';
import { withUsage } from './lib/usage.mjs';
import { interactionStep } from './lib/website-interaction.mjs';

const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'named-'));
/** An ask that records each call and what the door says of its name. */
function door(answer) {
  const calls = [];
  const ask = async (q) => {
    calls.push({ channel: q.channel, work: q.work, why: unnamedProblem(q) });
    return answer(q);
  };
  return { ask, calls };
}
function named(d, channel) {
  assert.ok(d.calls.length > 0, 'no call was made');
  assert.deepEqual(d.calls.filter((c) => c.why || c.channel !== channel),
    [], `every call names ${channel}`);
}
const json = (v) => ({ text: JSON.stringify(v), model: 'claude-x' });

test('an approval seat names the approval it is in', async () => {
  for (const [kind, channel] of [['review', 'approval-return'],
    ['consult', 'approval-consult'], ['rule', 'approval-return']]) {
    const d = door(() => json({}));
    const ask = seatAsk({ root: process.cwd(), docOf: () => 'd',
      call: d.ask });
    await ask({ kind, seat: 'creative-director',
      artifact: 'website-copy' }).catch(() => {});
    named(d, channel);
  }
});

test('the comment reading and its talk are named', async () => {
  const d = door((q) => (/Confirm or not/.test(q.system)
    ? json({ settled: true, words: 'I use it.' })
    : json({ changes_piece: true, about_piece: ['bigger'] })));
  await readComment({ ask: d.ask, model: 'm', comment: 'bigger',
    service: 'social', keep: { talks: [] } });
  named(d, 'comment-reading');
  assert.ok(d.calls.length > 1);
});

test('a copy review seat is named', async () => {
  const d = door(() => json({}));
  await metered({ ask: d.ask, jobNumber: 'INT-named', jobsRoot: temp() },
    {}, 'copywriter', { task: 't' });
  named(d, 'copy-review');
});

test('the fact sheet seats and their talk are named', async () => {
  const d = door((q) => json(q.task.includes('found the points')
    ? {} : { facts: [{ area: 'product', say: 'It sorts post', page: '1' }],
      lost: [], wrong: [], words: 'Nothing is lost.' }));
  await sheetOf({ ask: d.ask, name: 'a.pdf', doc: 'd1',
    text: '[Page 1, text layer]\nIt sorts post.' });
  // the writer's calls are work; the reader is asked by the channel
  assert.deepEqual(d.calls.filter((c) => c.why
    || (c.work ? c.work !== 'client-brief'
      : c.channel !== 'document-sheet')), []);
  assert.ok(d.calls.some((c) => c.work) && d.calls.some((c) => c.channel));
});

test('the sheet seat on the real door is not refused', async () => {
  const seen = [];
  useSpawn(fakeCommand(() => 'ok', seen, 'account-manager'));
  try {
    const r = await withUsage({ job: 'INT-sheet', root: temp(),
      step: 'fact-sheet', role: 'account-manager',
      service: 'social-content' }, () => sheetAsk({ role: 'account-manager',
      system: 's', task: 't' }));
    assert.equal(r.text, 'ok');
  } finally { useSpawn(null); }
});

test('the read-back and its talk are named', async () => {
  const file = path.join(temp(), 'intake.json');
  fs.writeFileSync(file, JSON.stringify({ brief: { Scope: 'A site.' } }));
  const order = { client: 'c', readBackRequired: true,
    intake: { kind: 'chat', file } };
  const facts = factsOf(order);
  const d = door((q) => (q.system.includes('Confirm or not')
    ? json({ settled: true, words: 'I take it.' })
    : json({ summary: pageOf(facts), facts })));
  await readBack(order, { ask: d.ask });
  named(d, 'read-back');
});

test('the screen choice seats are named', async () => {
  const dir = temp();
  for (const f of ['docs', 'a']) fs.mkdirSync(path.join(dir, f));
  fs.writeFileSync(path.join(dir, 'a', 'x.png'), 'x');
  fs.writeFileSync(path.join(dir, 'brief.json'), JSON.stringify({ body: {
    offerAndSalesProcess: { heroStock: [{ product: 'M - A',
      inStock: true }] } } }));
  const order = { records: [{ artifact: 'client-brief',
    files: [path.join(dir, 'brief.json')] }] };
  const d = door((q) => json(q.seat === 'talk'
    ? { settled: true, words: 'I take it.' }
    : { views: ['x'], says: 's', verdict: 'right' }));
  await screenChoiceCommand(path.join(dir, 'order.json'),
    { 'screens-dir': dir, paid: true, 'job-number': 'J' },
    { read: () => order, ask: d.ask });
  named(d, 'screen-choice');
});

test('the interaction step seats are named', async (t) => {
  const { ctx } = scratch(t);
  const kit = deps();
  const d = door((q) => kit.ask(q));
  const r = await interactionStep(ctx, { ...kit, ask: d.ask });
  assert.equal(r.ok, true, r.message);
  named(d, 'interaction-score');
});

test('the idea and buyer seats are named', async () => {
  const d = door(() => json({ ideas: [], pick: 1 }));
  const brief = { positioning: { buyer: { say: 'b' }, today: [{ say: 't' }],
    cost: [{ say: 'c' }], difference: [{ say: 'd' }] } };
  await ideaChooser(d.ask)({ brief, wanted: 1,
    door: async (_s, _r, fn) => fn() });
  named(d, 'stranger-buyer');
});

test("the screen choice's own asker names its talk at the real door",
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'choice-door-'));
    fs.mkdirSync(path.join(dir, 'a'));
    fs.mkdirSync(path.join(dir, 'docs'));
    fs.writeFileSync(path.join(dir, 'a/x.png'), 'x');
    const brief = path.join(dir, 'brief.json');
    fs.writeFileSync(brief, JSON.stringify({ body: { offerAndSalesProcess:
      { heroStock: [{ product: 'M - A', inStock: true }] } } }));
    const order = { services: ['website'], sector: 'software',
      records: [{ artifact: 'client-brief', files: [brief] }] };
    const file = path.join(dir, 'order.json');
    fs.writeFileSync(file, JSON.stringify(order));
    const seen = [];
<<<<<<< HEAD
    // a checking seat owes yes or no alone; the chooser gives its view
    const met = `\n<bar>\n${barFor(order).points.map((p) =>
      `${p.id}: yes - seen plainly on the screen`).join('\n')}\n</bar>`;
    useSpawn(fakeCommand((call) => (call.system.includes('Confirm or not.')
      // the door wants its bar block beside it, so it says its verdict
      ? JSON.stringify({ settled: true, words: 'ok', verdict: 'pass' }) + met
      : JSON.stringify({ views: ['x'], says: 's', verdict: 'right' }) + met),
    seen, 'choice'));
||||||| merged common ancestors
    // a checking seat owes yes or no, so this answer does for both
    const met = `\n<bar>\n${barFor(order).points.map((p) =>
      `${p.id}: yes - seen plainly on the screen`).join('\n')}\n</bar>`;
    useSpawn(fakeCommand(() => JSON.stringify({ settled: true, words: 'ok',
      views: ['x'], says: 's', verdict: 'right' }) + met, seen, 'choice'));
=======
    useSpawn(fakeCommand(() => JSON.stringify({ settled: true, words: 'ok',
      views: ['x'], says: 's', verdict: 'right' }), seen, 'choice'));
>>>>>>> origin/claude/w-fourth-join
    const was = process.env.MF_JOBS_ROOT;
    process.env.MF_JOBS_ROOT = dir;
    try {
      // as tools/visual-flow.mjs runs it
      await withOrderFile(file, () => screenChoiceCommand(file,
        { 'screens-dir': dir, paid: true, 'job-number': 'INT-choice' },
        { read: () => order }));
    } finally {
      useSpawn(null);
      if (was === undefined) delete process.env.MF_JOBS_ROOT;
      else process.env.MF_JOBS_ROOT = was;
    }
    assert.ok(seen.length > 0, 'the real door was reached');
  });
