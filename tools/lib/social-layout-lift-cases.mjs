// The design step under the owner's one-use lift (4yv): the step is
// named for the lead to lift, the pictures reach the draft, and with the
// lift the four steps run. Prints one JSON line.
import { isRuleRead, ruleAnswer } from './rule-read-standin.mjs';
import './ts-load.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { designerAgent } from './social-layout-agent.mjs';
import { inPiece } from './generation-lift.mjs';
import { loopConfig } from './gen-loop-config.mjs';
import { scratchFolder } from './scratch-folder.mjs';

const held = loopConfig();
const lift = (step, agent) => ({ order: 'o1', artifact: 'social-piece-p1',
  step, agent, version: 1, lifted_by: 'owner', date: '2026-12-22',
  ledger: '4yq', words: 'allow all' });
const calls = [];
const ask = async (c) => {
  if (isRuleRead(c)) return { text: ruleAnswer(c.task), costUsd: 0,
    model: c.model };
  calls.push({ step: c.step, files: c.files.map((f) => f.name) });
  const text = c.step === 'review' ? JSON.stringify({ adjustments: [{
    what: 'larger', where: 'headline', rule: 'r' }], checked: [] })
    : c.step === 'adjust' ? JSON.stringify({ outcomes: [{ index: 0,
      status: 'applied', reason: 'done' }], text: '{"v":1}' })
    : c.step === 'confirm' ? JSON.stringify({ settled: true,
      words: 'The headline is larger now, as I asked.' }) : '{}';
  return { text, model: c.model };
};
const runsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lift-'));
const run = (lifts, order) => inPiece({ order, piece: 'p1', runsDir },
  () => designerAgent(ask, { folder: scratchFolder(), config: { ...held,
    reviewHold: { ...held.reviewHold, lifts } } })({ task: 't', first: true,
    files: [{ name: 'photograph.png', bytes: Buffer.from('x'),
      type: 'image/png' }] }).then((x) => x, (e) => e.message));

const none = await run([], 'o1');
const wrong = await run([lift('social', 'copywriter')], 'o1');
calls.length = 0;
const order = `lift-check-${process.pid}`;
const lifted = await run([{ ...lift('social-design', 'graphic-designer'),
  order }], order);
fs.rmSync(new URL(`../../jobs/${order}`, import.meta.url),
  { recursive: true, force: true });
console.log(JSON.stringify({ none, wrong, lifted, calls }));
