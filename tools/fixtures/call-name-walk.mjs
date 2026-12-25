#!/usr/bin/env node
// Walk of one job folder: every call's usage line names its talk or its
// own step. Real: claudeAsk, the gateway, the door, the flows' own
// functions. Stand-in: the Claude command, so nothing is paid.
//   node --import tsx tools/fixtures/call-name-walk.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { claudeAsk } from '../lib/claude-ask.mjs';
import { useSpawn } from '../lib/claude-spawn.mjs';
import { fakeCommand as fake } from '../lib/open-talk-testkit.mjs';
import { generateWith } from '../lib/gen-loop-ports.mjs';
import { config } from '../lib/gen-loop-testkit.mjs';
import { strangerReader } from '../lib/social-stranger.mjs';
import { jobDir, readUsage, withUsage } from '../lib/usage.mjs';

process.env.MF_SPEND_ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'sp-'));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'call-name-'));
const JOB = 'INT-call-name';
const under = (step, role, fn) => withUsage({ job: JOB, root, step, role,
  service: 'social-content' }, fn);
const segments = (text) => [...text.matchAll(/^## segment (\S+)/gm)]
  .map((m) => ({ segment: m[1], reason: 'read' }));

/** The stand-in's answer, by what the call was asked. */
const say = (c) => {
  const all = `${c.system}\n${c.task}`;
  if (c.task.includes('<post>')) {
    return JSON.stringify({ about: 'a bakery', stops: true, puzzling: [] });
  }
  if (c.task.includes('--- draft ---')) {
    return JSON.stringify({ adjustments: [], checked: segments(all) });
  }
  if (c.agent === 'web-developer') return 'Forty characters.';
  if (c.task.includes('has answered')) {
    return 'SETTLED: under forty.\nFresh bread in Ajman.';
  }
  if (!c.task.includes('## Your talks') && c.system.includes('"ask"')) {
    return JSON.stringify({ ask: { to: 'web-developer',
      question: 'How long may the line be?' } });
  }
  return 'Fresh bread in Ajman.';
};

const seen = [];
useSpawn(fake(say, seen, 'copywriter'));
const ask = (q) => claudeAsk(q);

await generateWith({ id: `${JOB}:line`, kind: 'text', service: 'social',
  actions: ['ad-copy'], task: 'Write one line for a bakery.' },
(c) => under(`line-${c.step}`, 'copywriter', () => ask(c)),
{ config: config(false) });
await under('stranger', 'quality-reviewer', () => strangerReader(ask)({
  w: { kind: 'post', caption: { en: 'Fresh bread' }, slides: [],
    picture: 'A loaf on a table' } }));
const before = readUsage(jobDir(root, JOB)).length;
const refused = await under('old-way', 'copywriter', () =>
  claudeAsk({ model: 'claude-sonnet-5-6', task: 'Look.' })
    .then(() => 'MADE', (e) => e.message));

for (const l of readUsage(jobDir(root, JOB))) {
  if (l.outcome !== 'ok') continue;
  console.log(`${l.step.padEnd(14)} ${l.role.padEnd(18)} ${
    l.channel ? `channel ${l.channel}` : `work ${l.work}`}`);
}
console.log(`unnamed: ${refused.slice(0, 60)}`);
console.log(`lines it added: ${readUsage(jobDir(root, JOB)).length - before}`);
useSpawn(null);
