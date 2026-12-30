// Work filed counts only for what it was made from: the same brief and
// reference files reuse it, a changed one is made and judged anew.
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { wired } from './lib/concept-wire-run.mjs';
import { partOf } from './lib/gen-loop-part.mjs';
import { EDIT_SYSTEM } from './lib/edit-pass.mjs';
import { had } from './lib/had-testkit.mjs';

const dir = (name) => fs.mkdtempSync(path.join(os.tmpdir(), name));
const five = [1, 2, 3, 4, 5].map((n) => ({
  headline: `Bread number ${n} of the morning`, lead: 'Fresh each day',
  buttons: ['Order'], proof: 'Baked here', heroVisual: 'A warm loaf',
  layout: ['hero', 'menu'] }));

/** Stand-in seats of the wire; `made` lists each create of a five. */
const seats = (made) => async ({ system, task, model }) => {
  let text = had('I have it.');
  if (system === EDIT_SYSTEM) text = JSON.stringify({ concepts: five });
  else if (task.startsWith('Confirm or not.')) {
    text = JSON.stringify({ settled: true, words: 'taken' });
  } else if (task.includes('THE COUNCIL')) {
    made.push(task);
    text = JSON.stringify({ concepts: five });
  }
  return { text, model, costUsd: 0, units: { tokensIn: 0, tokensOut: 0 } };
};

test('a filed five is reused for its brief only', async () => {
  const root = dir('brief-wire-');
  const file = path.join(root, 'wire.json');
  // the signed brief lies in the order's intake file
  const order = (line) => {
    const intake = path.join(root, 'intake.json');
    fs.writeFileSync(intake, JSON.stringify({ brief: { line } }));
    return { judgeBy: 'owner', intake: { file: intake } };
  };
  const made = [];
  const deps = { ask: seats(made), jobsRoot: root, ensure: async () => {} };
  const was = process.env.MF_JUDGING_HOLD_FILE;
  process.env.MF_JUDGING_HOLD_FILE = path.join(root, 'hold.json');
  fs.writeFileSync(process.env.MF_JUDGING_HOLD_FILE,
    JSON.stringify({ held: false, needs: [] }));
  const run = (line) => wired(deps, order(line), { picks: [] }, 'INT-brief',
    file);
  try {
    assert.equal((await run('a bakery')).wire.ok, true);
    assert.equal(made.length, 1);
    await run('a bakery');
    assert.equal(made.length, 1, 'same brief: reused');
    await run('a flour mill');
    assert.equal(made.length, 2, 'changed brief: made anew');
    assert.ok(made[1].includes('a flour mill'));
    // a five filed before its brief was recorded is still taken
    const old = JSON.parse(fs.readFileSync(file, 'utf8'));
    delete old.brief;
    fs.writeFileSync(file, JSON.stringify(old));
    await run('a flour mill');
    assert.equal(made.length, 2, 'filed with no brief: reused');
  } finally {
    if (was === undefined) delete process.env.MF_JUDGING_HOLD_FILE;
    else process.env.MF_JUDGING_HOLD_FILE = was;
  }
});

test('a silent director on an old filed five leaves its row', async (t) => {
  const root = dir('old-five-');
  const file = path.join(root, 'wire.json');
  const intake = path.join(root, 'intake.json');
  fs.writeFileSync(intake, JSON.stringify({ brief: { line: 'a bakery' } }));
  let silent = false;
  const usual = seats([]);
  const ask = async (q) => (silent && q.task.startsWith('Confirm or not.')
    ? { text: '', model: q.model, costUsd: 0,
      units: { tokensIn: 0, tokensOut: 0 } } : usual(q));
  const was = process.env.MF_JUDGING_HOLD_FILE;
  process.env.MF_JUDGING_HOLD_FILE = path.join(root, 'hold.json');
  fs.writeFileSync(process.env.MF_JUDGING_HOLD_FILE,
    JSON.stringify({ held: false, needs: [] }));
  t.after(() => {
    if (was === undefined) delete process.env.MF_JUDGING_HOLD_FILE;
    else process.env.MF_JUDGING_HOLD_FILE = was;
  });
  const run = () => wired({ ask, jobsRoot: root, ensure: async () => {} },
    { judgeBy: 'owner', intake: { file: intake } }, { picks: [] },
    'INT-old', file);
  await run();
  // as filed before the edit had a talk
  const old = JSON.parse(fs.readFileSync(file, 'utf8'));
  delete old.talks;
  fs.writeFileSync(file, JSON.stringify(old));
  fs.rmSync(path.join(root, 'wire-talks.json'), { force: true });
  silent = true;
  await assert.rejects(run());
  const rows = ['order.json', 'held.json'].map((f) => path.join(root, f))
    .filter((f) => fs.existsSync(f)).flatMap((f) => {
      const v = JSON.parse(fs.readFileSync(f, 'utf8'));
      return Array.isArray(v) ? v : v.approvals ?? [];
    });
  assert.equal(rows.filter((r) => r.kind === 'held'
    && r.matter.startsWith('INT-old/concept-edit:')).length, 1);
});

test('a make taken up is for its task and its reference files', () => {
  const at = { dir: dir('brief-part-') };
  const job = (bytes, task = 'draw a cup') => ({ id: 'job-1', task,
    files: bytes ? [{ name: 'ref.png', bytes: Buffer.from(bytes) }] : [] });
  partOf(job('one'), at).save({ text: 'made for one', record: {} });
  assert.equal(partOf(job('one'), at).had.text, 'made for one');
  assert.equal(partOf(job('two'), at).had, null, 'changed reference');
  assert.equal(partOf(job('one', 'draw a jug'), at).had, null);
});
