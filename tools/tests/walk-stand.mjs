#!/usr/bin/env node
// The stand-in model command of a walked command: one line a call in
// WALK_LOG, and an answer shaped for the seat that was asked. WALK_FIX
// holds what only the command knows (the writer's answer, the lines).
import 'tsx';
import fs from 'node:fs';
import { ruleAnswer } from '../lib/rule-read-standin.mjs';

const args = process.argv.slice(2);
const flag = (name) => (args.includes(name)
  ? args[args.indexOf(name) + 1] : '');
// a long system text is handed over in a file
const systemText = () => (flag('--system-prompt-file')
  ? fs.readFileSync(flag('--system-prompt-file'), 'utf8')
  : flag('--system-prompt'));
const model = flag('--model');
let input = '';
process.stdin.on('data', (d) => { input += d; });
process.stdin.on('end', () => {
  const system = systemText();
  const task = JSON.parse(input).message.content.at(-1).text;
  const fix = JSON.parse(fs.readFileSync(process.env.WALK_FIX, 'utf8'));
  fs.appendFileSync(process.env.WALK_LOG,
    `model ${task.slice(0, 60).replace(/\s+/g, ' ')}\n`);
  const hit = fix.answers.find((a) => task.includes(a.has)
    || system.includes(a.has));
  if (!hit) fs.appendFileSync(`${process.env.WALK_LOG}.unknown`,
    `${system.slice(0, 120)} || ${task.slice(0, 200)}\n`);
  // the loop's review (the senior model) names each segment it was given:
  // nothing to adjust. A maker's draft is what the command says it is
  const given = `${system}\n${task}`.matchAll(/## segment (\S+)/g);
  const checked = [...new Set([...given].map((m) => m[1]))]
    .map((segment) => ({ segment, reason: 'read' }));
  const say = /^--- (the draft|draft \S+) ---/.test(task) ? ruleAnswer(task)
    : hit?.say ?? (model.includes('opus')
      ? JSON.stringify({ adjustments: [], checked }) : fix.draft);
  // where the sector bar rides, a line for each of its entries
  const bar = `${system}\n${task}`.includes('<bar>')
    ? [...new Set(`${system}\n${task}`.match(/\b(any|tech-ai-saas)-\d+\b/g))]
    : [];
  const said = bar.length ? `${say}\n<bar>\n${bar.map((id) =>
    `${id}: yes - the plain clear first screen`).join('\n')}\n</bar>` : say;
  console.log(JSON.stringify({ type: 'result', total_cost_usd: 0.001,
    result: said, session_id: 's', usage: {},
    modelUsage: { [model]: {} } }));
});
