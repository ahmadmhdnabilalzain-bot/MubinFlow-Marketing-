// A set prompt is paid for on two calls (4tz, 5bq): its writer's, and a
// rule reading that carried the pool's rules and passed this very text.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { standDirection } from './lib/picture-direction-testkit.mjs';
import { standInAsk } from './lib/prompt-pair-testkit.mjs';
import { guideLines } from './lib/maker-write.mjs';
import { rereadSet, writeSet } from './lib/prompt-set.mjs';
import { planProblem } from './lib/render-plan.mjs';
import { SYSTEM } from './lib/rule-reader.mjs';
import { gatedCommand, jobDir, readUsage, withUsage }
  from './lib/usage.mjs';

const MAKER = 'google/nano-banana-3';
const JOB = 'INT-prompt-pair';
const WORDS = 'sofa: photographed in soft daylight.';

const written = async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pair-'));
  process.env.MF_SPEND_ROOT = path.join(root, 'spend');
  const got = await writeSet({ maker: MAKER,
    jobs: [{ id: 'sofa', brief: 'An oak sofa by a window.',
      direction: standDirection() }],
    ask: standInAsk({ job: JOB, root }, () => ({ prompts: [{ id: 'sofa',
      prompt: WORDS, followed: [1] }] })) });
  const lines = () => readUsage(jobDir(root, JOB));
  return { root, lines, plan: got.prompts.sofa.record.writerCallId,
    reading: got.prompts.sofa.record.reviewCallId };
};

test('the writer and the reading that passed this text are accepted',
  async () => {
    const s = await written();
    assert.equal(planProblem(s.plan, s.lines(), WORDS), null);
    const read = s.lines().find((l) => l.callId === s.reading
      && l.outcome === 'ok');
    assert.ok(read.rules.includes('social-content/rules'));
    assert.equal(read.passed.length, 1);
  });

test('planted: a set prompt with no reading is refused', async () => {
  const s = await written();
  const alone = s.lines().filter((l) => l.callId !== s.reading);
  assert.match(planProblem(s.plan, alone, WORDS), /no rule reading/);
});

test('planted: a reading of another text is refused', async () => {
  const s = await written();
  assert.match(planProblem(s.plan, s.lines(), 'A brass lamp.'),
    /no rule reading of this prompt/);
});

test('planted: a prompt changed after the reading is refused', async () => {
  const s = await written();
  assert.match(planProblem(s.plan, s.lines(), `${WORDS} At night.`),
    /no rule reading of this prompt/);
});

test('planted: a reading that carried no pool is refused', async () => {
  const s = await written();
  const bare = { system: `${SYSTEM}\nRead it.`,
    task: `--- the draft ---\nBrief: a\nBrand: b\nPrompt: ${WORDS}` };
  await withUsage({ job: JOB, step: 'prompt-set', root: s.root }, () =>
    gatedCommand({ provider: 'anthropic', model: 'claude-opus-5-6',
      query: bare.task, estimateUsd: 0.01, ruleRead: bare },
    async () => ({ costUsd: 0, text: '{"findings":[],"notes":[]}' })));
  const lines = s.lines().filter((l) => l.callId !== s.reading);
  assert.match(planProblem(s.plan, lines, WORDS), /carried no pool/);
});

test('planted: a text the reading faulted is not passed', async () => {
  const s = await written();
  const lines = s.lines().map((l) => (l.callId === s.reading
    ? { ...l, passed: [] } : l));
  assert.match(planProblem(s.plan, lines, WORDS), /did not pass/);
});

test('a reread marks the reading and writes nothing anew', async () => {
  const s = await written();
  const jobs = [{ id: 'sofa', brief: 'An oak sofa by a window.' }];
  const records = { prompts: { sofa: { prompt: WORDS, record: {
    writerCallId: s.plan, followed: [guideLines(MAKER)[0]] } } } };
  const calls = [];
  const ask = standInAsk({ job: JOB, root: s.root }, () => ({}));
  const got = await rereadSet({ maker: MAKER, jobs, records,
    ask: async (q) => { calls.push(q); return ask(q); } });
  assert.deepEqual(got.faults, {});
  assert.equal(calls.filter((q) => q.maker).length, 0);
  assert.equal(got.prompts.sofa.record.writerCallId, s.plan);
  assert.notEqual(got.prompts.sofa.record.reviewCallId, s.reading);
});
