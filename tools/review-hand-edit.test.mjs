// Review of the hand-edit stamp (LEDGER 4aj): a review record that lists
// the made file must not take the mark off the maker's record.
import test from 'node:test';
import assert from 'node:assert/strict';
import './lib/open-hold-for-tests.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { madeByAgent } from './lib/hand-edit.mjs';
import { makeDeps } from './visual-flow.mjs';
import { ownerAnswerCommand } from './lib/owner-answer-command.mjs';

const { read, write } = makeDeps();
const TOOL = fileURLToPath(new URL('./visual-flow.mjs', import.meta.url));

function rig(artifact = 'a') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hand-review-'));
  const file = path.join(dir, 'order.json');
  const doc = path.join(dir, 'a.json');
  const make = (words) => fs.writeFileSync(doc,
    JSON.stringify({ body: { words } }));
  const add = (kind, verdict) => {
    const order = read(file);
    order.records.push({ artifact, kind, verdict, role: 'r',
      files: [doc] });
    write(file, order);
  };
  write(file, { records: [] });
  make('by the agent');
  return { make, add, file, records: () => read(file).records };
}

test('an edit after a returned review is still not signed off', () => {
  const r = rig();
  r.add('make');
  r.add('sign-off', 'changes-asked');
  r.make('by a hand');
  assert.equal(madeByAgent(r.records()[0]), false);
  assert.throws(() => r.add('sign-off', 'approved'), /hand edit/);
});

test('an edit after the first sign-off blocks the next one', () => {
  const r = rig();
  r.add('make');
  r.add('sign-off', 'approved');
  r.make('by a hand');
  assert.throws(() => r.add('sign-off', 'approved'), /hand edit/);
});

test('a brief with only sign-offs, written again, is not one', () => {
  const r = rig('client-brief');
  r.add('sign-off', 'approved');
  r.make('the intake writes it again');
  r.add('sign-off', 'approved');
  assert.equal(r.records().some((x) => x.handEdits), false);
});

test('4qh: the owner\'s answers on the preview are not a hand edit',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hand-answer-'));
    const file = path.join(dir, 'order.json');
    const doc = path.join(dir, 'concept-preview.json');
    const picture = path.join(dir, 'p.png');
    fs.writeFileSync(picture, 'picture');
    fs.writeFileSync(doc, JSON.stringify({ body: { fingerprint: 'f',
      previews: [{ concept: 'c-1', image: picture, prompt: 'p.txt',
        outcome: 'awaiting-owner' }] } }));
    const brief = path.join(dir, 'brief.md');
    fs.writeFileSync(brief, '# brief');
    spawnSync(process.execPath, ['--import', 'tsx', TOOL, 'init', file,
      '--job', 'agency-only', '--stand-in', brief, '--sector',
      'consultancy', '--client', 'ownsite', '--languages', 'en,ar']);
    write(file, { ...read(file), judgeBy: 'owner',
      records: [{ artifact: 'concept-preview', kind: 'make', role: 'r',
        files: [doc] }] });
    const answers = path.join(dir, 'answers.json');
    fs.writeFileSync(answers, JSON.stringify({ answers: [
      { concept: 'c-1', decision: 'pick' }] }));
    await ownerAnswerCommand(file, { by: 'Owner', answers },
      { read, write });
    const [rec] = read(file).records;
    assert.equal(madeByAgent(rec), true);
    assert.equal(rec.handEdits, undefined);
  });

test('an edit made before the answers stays marked', async () => {
  const r = rig();
  r.add('make');
  r.make('by a hand');
  const { refiled } = await import('./lib/hand-edit.mjs');
  const file = path.join(path.dirname(r.file), 'order.json');
  const order = read(file);
  r.make('rewritten by the flow');
  refiled(file, order, path.join(path.dirname(file), 'a.json'));
  write(file, order);
  assert.equal(madeByAgent(r.records()[0]), false);
});

test('a filed sign-off is not judged again at a later write', () => {
  const r = rig();
  r.add('make');
  r.add('sign-off', 'approved');
  r.make('by a hand');
  const order = read(r.file);
  assert.doesNotThrow(() => write(r.file, order));
});

test('an order copied elsewhere, its documents left, is not edited', () => {
  const top = fs.mkdtempSync(path.join(os.tmpdir(), 'hand-move-'));
  const from = path.join(top, 'a', 'order.json');
  const to = path.join(top, 'b', 'deeper', 'order.json');
  const doc = path.join(top, 'docs', 'a.json');
  for (const f of [from, to, doc]) {
    fs.mkdirSync(path.dirname(f), { recursive: true });
  }
  fs.writeFileSync(doc, '{"body":1}');
  // the record names the file from the working folder, as the flow does
  const named = path.relative(process.cwd(), doc);
  write(from, { records: [{ artifact: 'a', kind: 'make', role: 'r',
    files: [named] }] });
  fs.copyFileSync(from, to);
  assert.equal(madeByAgent(read(to).records[0]), true);
  fs.writeFileSync(doc, '{"body":2}');
  assert.equal(madeByAgent(read(to).records[0]), false);
});
