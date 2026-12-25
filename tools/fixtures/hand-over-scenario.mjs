#!/usr/bin/env node
// Walk of the tools hand-over through the real seat door (name check,
// usage gateway, knowledge door); only the Claude command is a stand-in,
// so nothing is paid. Prints what docs/verification/open-talk.md holds.
//   node --import tsx tools/fixtures/hand-over-scenario.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { barSaid, fakeCommand } from '../lib/open-talk-testkit.mjs';
import { useSpawn } from '../lib/claude-spawn.mjs';
import { handOvers, runHandOvers } from '../lib/hand-over.mjs';
import { orderTalkProblems } from '../lib/talk-gate.mjs';
import { jobDir, readUsage } from '../lib/usage.mjs';
import { directorSignOff } from '../lib/visual-flow-records.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'hand-walk-'));
process.env.MF_SPEND_ROOT = path.join(tmp, 'spend');
fs.writeFileSync(path.join(tmp, 'copy.json'), '{"hero":"Built for Ajman."}');
const file = path.join(tmp, 'order.json');
const made = { artifact: 'website-copy', role: 'copywriter', round: 1,
  files: ['copy.json'] };
fs.writeFileSync(file, JSON.stringify({ services: ['website'],
  sector: 'software', records: [{ ...made, kind: 'make' },
  { artifact: 'website-design', role: 'graphic-designer', kind: 'make' },
  directorSignOff({}, { ...made, role: 'creative-director' },
    { version: 1, model: 'stand-in' })] }));
const order = () => JSON.parse(fs.readFileSync(file, 'utf8'));
const say = console.log;

say(`readers: ${handOvers(order()).map((h) => h.reader).join(', ')}`);
say(`held before:\n  ${orderTalkProblems(order()).join('\n  ')}`);
const seen = [];
useSpawn(fakeCommand((c) => JSON.stringify({ 'website-copy':
  { usable: true, words: 'Received and usable.' } })
  + barSaid(c.system + c.task), seen, 'reader'));
await runHandOvers(file, { 'job-number': 'INT-hand', 'jobs-root': tmp });
useSpawn(null);
for (const l of readUsage(jobDir(tmp, 'INT-hand')) ?? []) {
  if (l.outcome === 'ok') say(`call ${l.role} step ${l.step} ${l.model}`);
}
say(`sector points the seat was told: ${
  barSaid(seen[0].system + seen[0].task).split('\n').length - 3}`);
for (const t of order().talks) {
  say(`talk ${t.asker} -> ${t.to} [${t.state}]`);
}
say(`held after: ${orderTalkProblems(order()).join('; ') || 'nothing'}`);
