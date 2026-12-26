#!/usr/bin/env node
// Live proof of people pictures kept across a set (cap map T15, LEDGER
// 4vy, 4ty, 4tz): two frames of one invented character, each made
// through the generation loop and the real fal path. The plan call
// (Sonnet, through the knowledge door) is given the gate's guideline
// files and lists them, so the render names its plan and the gate no
// longer refuses it; the frames end as labelled stand-ins while the
// review is held (4ts), and the draft renders are the spend.
//   NODE_USE_ENV_PROXY=1 node --import tsx tools/social-people-live.mjs
import { jobHome } from './lib/job-home.mjs';
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { peopleFrames } from './lib/social-order-design.mjs';
import { writeCap } from './lib/usage.mjs';
import { writeBrief } from './lib/social-order-seams.mjs';

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'people-live-'));
process.env.MF_JOBS_ROOT = path.join(work, 'jobs');
const JOB = 'INT-social-people-live', ORDER = 'o-people';
const dir = jobHome(process.env.MF_JOBS_ROOT, JOB);
fs.mkdirSync(dir, { recursive: true });
writeCap(dir, 1);
const brief = { business: 'Souq Keepsakes', sector: 'gift shop, Dubai',
  goals: 'two posts with our invented shop-keeper wrapping gifts',
  tone: 'warm' };
writeBrief(process.env.MF_JOBS_ROOT, ORDER, brief, '2026-12-21');
const ws = [{ design: { people: { dress: 'apron' } }, picture: 'The '
  + 'shop-keeper wraps a hand-bound journal in brown paper at a wooden '
  + 'counter in a bright Dubai gift shop' },
{ design: { people: { dress: 'apron' } }, picture: 'The same shop-keeper '
  + 'ties string round a small tea tin and smiles at the counter' }];
const say = (s) => console.log(s);
say('people frames, one character, through the loop and the real fal path');
try {
  const f = await peopleFrames({ ws, business: brief.business,
    order: ORDER, job: JOB, dir });
  for (const [i, x] of Object.entries(f)) say(`frame ${Number(i) + 1}: `
    + `character ${x.character}, standIn=${x.standIn}, why=${x.why ?? '-'}`);
} catch (e) { say(`refused: ${e.message}`); }
const file = path.join(dir, 'usage.jsonl');
const rows = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').trim()
  .split('\n').map((l) => JSON.parse(l)) : [];
for (const r of rows.filter((x) => x.outcome === 'ok')) say(`usage: ${
  r.step} ${r.role} ${r.model} USD ${Number(r.costUsd).toFixed(4)}${
  r.planId ? ` plan ${r.planId}` : ''}`);
const total = rows.filter((x) => x.outcome === 'ok')
  .reduce((n, x) => n + Number(x.costUsd || 0), 0);
say(`metered USD ${total.toFixed(4)}`);
