#!/usr/bin/env node
// A short live run of the social post draft through the seat command
// (LEDGER 4rr, 4td, 4ty): `--work social-post` passes the judging hold
// as a draft, the loop runs the draft on Sonnet and holds the review
// (4ts). Cap USD 0.30; no picture. Prints the loop record and usage.
//   NODE_USE_ENV_PROXY=1 node tools/social-seat-live.mjs
import { jobHome } from './lib/job-home.mjs';
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { writeCap } from './lib/usage.mjs';
import { loopConfig, loopModels } from './lib/gen-loop-config.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'soc-seat-'));
const jobs = path.join(tmp, 'jobs');
const JOB = 'INT-social-seat-live';
writeCap(jobHome(jobs, JOB), 0.3);
const task = path.join(tmp, 'task.md');
const out = path.join(tmp, 'draft.md');
fs.writeFileSync(task, 'Write 1 Instagram post for Dune Bakery (a '
  + 'bakery in Dubai) for 2026-12-28: an English and a formal Arabic '
  + 'caption, and a picture scene. Answer one JSON array.');
const argv = [path.join(import.meta.dirname, 'claude-seat.mjs'),
  '--model', loopModels(loopConfig()).draft, '--task', task, '--out', out,
  '--job', JOB, '--step', 'social-write', '--role', 'copywriter',
  '--work', 'social-post'];
const r = spawnSync(process.execPath, argv, { encoding: 'utf8',
  env: { ...process.env, MF_JOBS_ROOT: jobs } });
console.log(`exit ${r.status}`);
console.log((r.stdout + r.stderr).trim().split('\n')
  .filter((l) => !/Warning|trace-warnings/.test(l)).join('\n'));
const rec = `${out}.loop.json`;
if (fs.existsSync(rec)) {
  const j = JSON.parse(fs.readFileSync(rec, 'utf8'));
  console.log(`loop: ${j.status} (${j.note ?? ''}); service ${j.service}`
    + `; steps ${j.steps.map((s) => `${s.name}:${s.status}`).join(' ')}`);
  console.log(`calls: ${j.calls.map((c) => `${c.step}@${c.model}`)
    .join(' ')}`);
}
const u = path.join(jobHome(jobs, JOB), 'usage.jsonl');
if (fs.existsSync(u)) {
  const rows = fs.readFileSync(u, 'utf8').trim().split('\n')
    .map((l) => JSON.parse(l)).filter((x) => x.outcome === 'ok');
  console.log(`usage: ${rows.length} call(s) done, cost USD ${rows
    .reduce((a, x) => a + x.costUsd, 0).toFixed(4)} of cap 0.30`);
}
console.log('pictures: none (4tr)');
