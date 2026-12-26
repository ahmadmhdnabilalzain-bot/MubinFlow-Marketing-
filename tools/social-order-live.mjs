#!/usr/bin/env node
// SOC-07 live text run (LEDGER 4kg, 4ty, 4ts): the production seams of
// the social order with the copywriter on the generation loop and the
// real Sonnet seat through the usage gateway and the knowledge door.
// Capped (USD 0.50); no picture (4tr). With the review held it stops at
// the draft and says "review held (4ts)"; the loop record is printed.
//   NODE_USE_ENV_PROXY=1 node --import tsx tools/social-order-live.mjs
import { jobHome } from './lib/job-home.mjs';
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { claudeAsk } from './lib/claude-ask.mjs';
import { orderAsk } from './lib/order-context.mjs';
import { socialSeams, writeBrief } from './lib/social-order-seams.mjs';
import { loopWriter } from './lib/social-loop.mjs';
import { writeCap } from './lib/usage.mjs';

const CAP = 0.5;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'soc07-'));
const jobsRoot = path.join(tmp, 'jobs');
const ORDER = 'soc07-live';
const JOB = 'INT-social-soc07-live';
const brief = { business: 'Dune Bakery', sector: 'bakery, Dubai',
  goals: 'more walk-in customers on weekday mornings',
  tone: 'warm, local, plain' };
const say = (s = '') => console.log(s);
const repo = path.resolve(import.meta.dirname, '..');

writeCap(jobHome(jobsRoot, JOB), CAP);
writeBrief(jobsRoot, ORDER, brief, new Date().toISOString().slice(0, 10));
const records = [];
// the order's shared context goes first (4px): the signed brief and
// its deliverables; the seams add the usage gateway and the door
const intake = path.join(tmp, 'intake.json');
fs.writeFileSync(intake, JSON.stringify({ brief,
  deliverables: { list: ['2 Instagram posts, English and Arabic'] } }));
const orderFile = path.join(tmp, 'order.json');
fs.writeFileSync(orderFile, JSON.stringify({ intake: { file: intake,
  kind: 'file' } }));
const agents = { write: loopWriter(orderAsk(claudeAsk, orderFile), {
  id: JOB, folder: { job: JOB, root: jobsRoot },
  onRecord: (r) => records.push(r) }),
seat: async () => { throw new Error('not reached while held'); },
repair: async () => { throw new Error('not reached while held'); },
revise: async () => { throw new Error('not reached while held'); } };
const seams = socialSeams({ agents, base: path.join(tmp, 'base'),
  platform: 'instagram', jobsRoot, job: JOB, capUsd: CAP,
  briefOf: async () => brief });

say('SOC-07 live text run: the first set of a 2-post order');
const r = await seams.makeSet('c1', ORDER, 2, new Date().toISOString());
say(`makeSet: ${JSON.stringify(r).slice(0, 300)}`);
const rec = records[0];
if (rec) {
  say(`loop status: ${rec.status} (${rec.note ?? ''})`);
  say(`pool: ${rec.service}: ${rec.pool.segments.map((s) =>
    `${s.id}@${s.sha.slice(0, 8)}`).join(', ')}`);
  say(`steps: ${rec.steps.map((s) => `${s.name}:${s.status}`).join(' ')}`);
  say(`models: draft ${rec.draftModel}, review ${rec.reviewModel}`);
  say(`calls: ${rec.calls.map((c) => `${c.step}@${c.model}`).join(' ')}`);
}
const usage = path.join(jobHome(jobsRoot, JOB), 'usage.jsonl');
const rows = fs.readFileSync(usage, 'utf8').trim().split('\n')
  .map((l) => JSON.parse(l));
const done = rows.filter((x) => x.outcome === 'ok');
const usd = done.reduce((a, x) => a + x.costUsd, 0);
say(`usage: ${rows.length} lines, ${done.length} call(s) done; models: `
  + `${[...new Set(rows.map((x) => x.model))].join(', ')}; cost USD `
  + `${usd.toFixed(4)} of cap ${CAP}`);
say(`door: ${done[0].packs.length} packs, rules ${done[0].rules?.version}`
  + `, brief ${String(done[0].brief?.sha256).slice(0, 12)}`);
const { traceFaults } = await import('./lib/order-consistency.mjs');
const faults = traceFaults(path.dirname(usage), [], repo);
say(`order-consistency faults: ${JSON.stringify(faults)}`);
say('pictures: none (4tr; the gate refuses them)');
say('usage lines:');
for (const l of rows) say(`  ${JSON.stringify(l).slice(0, 1200)}`);
say(`result: ${r.ok === false ? `not made, "${r.message ?? r.why}"` : 'made'}`);
