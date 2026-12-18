// One real, metered seat call through the council path (LEDGER 4kg):
// the strategist seat (Sonnet) answers the real round-1 question of
// order mubinflow-ae-site. Run with the cwd on a COPY of the order and
// MF_JOBS_ROOT on the copy's jobs folder; nothing is written to jobs/.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { councilInput } from '../../tools/lib/visual-flow-council.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const job = process.env.MF_USAGE_JOB;
const order = JSON.parse(fs.readFileSync('jobs/mubinflow-ae-site/order.json',
  'utf8'));
const input = await councilInput(order, { 'job-number': job,
  screens: 'lab/w-site-mubinflow/council/screens.json' });
const svc = `${repo}/packages/marketing/src/marketing`;
const prompts = await import(`${svc}/services/council-prompts.ts`);
const contract = await import(`${repo}/packages/contract/src/index.ts`);
const { marketingCouncilMembers } = await import(
  `${repo}/packages/runner/src/council-members.ts`);
const kept = contract.marketingBrandKept(input.brandSource, undefined);
const seats = marketingCouncilMembers(job, { root: repo,
  dir: process.argv[2] });
const seat = seats.find((s) => s.id === 'claude-sonnet');
const t0 = Date.now();
const a = await seat.ask({ phase: 'brainstorm',
  system: prompts.COUNCIL_SYSTEM,
  prompt: prompts.brainstormPrompt(input, kept, true),
  signal: new AbortController().signal });
console.log(`seat ${seat.id} (${seat.model}) answered in ${
  Date.now() - t0} ms, cost USD ${a.costUsd}, answer ${a.text.length} chars`);
console.log(`files read: ${(a.filesRead ?? []).join(', ')}`);
