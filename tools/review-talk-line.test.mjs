// The writers of a judged review end it with its `Talk:` line: without it
// the gate refuses the file (media-review.mjs judgementProblems).
import { withBasis } from './lib/judge-basis-testkit.mjs';
import './lib/gate-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { hearConcept } from './lib/concept-talk.mjs';
import { judgeStep } from './lib/picture-judge.mjs';
import { judgementProblems } from './media-review.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'talk-line-'));
const MODEL = 'claude-opus-5-6';
const gate = (file) => judgementProblems({ artifact: 'a', judgement: true,
  reviewFile: file }, (f) => fs.readFileSync(f, 'utf8'));
const lastLine = (file) => fs.readFileSync(file, 'utf8').trim()
  .split('\n').at(-1);

test('the concept review says where its talks stand', async () => {
  const file = path.join(tmp(), 'review.md');
  fs.writeFileSync(file, `Fine.\nModel: ${MODEL}\nCost: USD 0\n`);
  assert.match(gate(file)[0], /no Talk: line/);
  const c = { reviews: [{ abs: file }], talks: { talks: [] },
    doc: { record: { envelope: { version: 1 } } } };
  await hearConcept(c, { kind: 'review', whole: [], approved: true },
    { job: 'J-1' }, {});
  assert.equal(lastLine(file), 'Talk: none nothing-refused');
  assert.deepEqual(gate(file), []);
  // an open talk on the concept is written over the line, and holds it
  c.talks.talks.push({ id: 'J-1/concept-review', state: 'open', turns: [] });
  await hearConcept(c, { kind: 'gate', fix: [] }, { job: 'J-1' }, {});
  assert.equal(lastLine(file), 'Talk: J-1/concept-review open');
  assert.match(gate(file)[0], /is open, not confirmed/);
});

test('the picture review ends with its talk line', async () => {
  const dir = tmp();
  fs.mkdirSync(path.join(dir, 'docs'));
  const png = path.join(dir, 'a.png');
  fs.writeFileSync(png, 'one');
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify(withBasis(dir, {
    client: 'c', orderVersion: 1, signed: ['website-concept'],
    records: [{ artifact: 'website-visuals',
      role: 'generation-specialist', kind: 'make', files: [png],
      orderFileVersion: 1 }] })));
  const hold = path.join(dir, 'hold.json');
  fs.writeFileSync(hold, '{"held":false,"needs":[]}');
  process.env.MF_JUDGING_HOLD_FILE = hold;
  delete process.env.MF_JUDGED_RUNS_FILE;
  const ask = async ({ task }) => ({ model: MODEL, costUsd: 0,
    units: { tokensIn: 1, tokensOut: 1 }, text: `VERDICT: approved\n${
      /^Version: \w+$/m.exec(task)[0]}` });
  await judgeStep({ file, step: 'website-visuals', jobNumber: 'J-1',
    flow: { main: async () => {} }, deps: { ask, jobsRoot: dir,
      loopCfg: { reviewHold: { held: false } } } });
  const review = path.join(dir, 'docs', 'website-visuals-review.md');
  assert.equal(lastLine(review), 'Talk: none nothing-refused');
  assert.deepEqual(gate(review), []);
});
