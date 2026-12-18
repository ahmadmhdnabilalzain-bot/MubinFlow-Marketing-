// Free: a run again of the paid run's order reads the 5 answers filed in
// its run dir and would pay only for the asks missing. The seats' own
// ask is replaced by one that records the question and pays nothing.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  councilInput,
} from '../../tools/lib/visual-flow-council.mjs';
import { resumable } from '../../tools/lib/council-resume.mjs';
import { seededRng, orderHash } from '../../tools/lib/council-gate.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const order = JSON.parse(fs.readFileSync('jobs/mubinflow-ae-site/order.json',
  'utf8'));
const input = await councilInput(order, { 'job-number':
  'INT-mubinflow-ae-site',
  screens: 'lab/w-site-mubinflow/council/screens.json' });
const market = await import(
  `${repo}/packages/marketing/src/marketing/index.ts`);
const { marketingCouncilMembers } = await import(
  `${repo}/packages/runner/src/council-members.ts`);
const asked = [];
const seats = marketingCouncilMembers('INT-mubinflow-ae-site',
  { root: repo }).map((m) => ({ ...m, async ask(a) {
    asked.push(`${m.id} ${a.phase}`);
    throw new Error('WOULD PAY: not asked here');
  } }));
const { members, stats } = resumable(seats, process.argv[2]);
const run = await market.marketingRunCouncil(input, members,
  { rng: seededRng(orderHash(input)), repair: true });
console.log(`answers filed in the run dir: ${
  fs.readdirSync(path.join(process.argv[2], 'answers')).length}`);
console.log(`answers read from the run dir: ${stats.hits}`);
console.log(`asks that would be paid for: ${asked.length}`);
for (const a of asked) console.log(`  would pay: ${a}`);
console.log(`run status ${run.status}: ${run.refusedWhy ?? ''}`);
