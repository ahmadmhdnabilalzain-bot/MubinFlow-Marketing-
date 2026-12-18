// Live proof (LEDGER 4kg) of am-10: the real Opus creative-director seat
// is asked the real round-2 draft question of order mubinflow-ae-site,
// in a run again of the council on a COPY of the order. The round-1
// answers and the other seats' drafts are read from the filed run dir
// (free); the Opus draft is the one paid ask (the draft prompt
// changed with the fix, so the other seats' filed drafts no longer
// match by key: they are read straight from the run dir, not paid). Any ask after round 2 is
// refused here, so the run stops at round 2. Run with the cwd on the
// copy, MF_JOBS_ROOT on the copy's order folder, and the run dir (a copy
// of the filed one) as the first argument. Nothing is written to jobs/.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { councilInput } from '../../tools/lib/visual-flow-council.mjs';
import { resumable } from '../../tools/lib/council-resume.mjs';
import { seededRng, orderHash } from '../../tools/lib/council-gate.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const job = 'INT-mubinflow-ae-site';
const order = JSON.parse(fs.readFileSync('jobs/mubinflow-ae-site/order.json',
  'utf8'));
const input = await councilInput(order, { 'job-number': job,
  screens: 'lab/w-site-mubinflow/council/screens.json' });
const market = await import(
  `${repo}/packages/marketing/src/marketing/index.ts`);
const { marketingCouncilMembers } = await import(
  `${repo}/packages/runner/src/council-members.ts`);
const seats = marketingCouncilMembers(job, { root: repo,
  dir: process.argv[2] }).map((m) => ({ ...m, async ask(a) {
  if (a.phase !== 'draft' && a.phase !== 'brainstorm') {
    throw new Error('stopped here: the proof ends at round 2');
  }
  if (!m.id.includes('opus') && a.phase === 'draft') {
    const f = fs.readdirSync(path.join(process.argv[2], 'answers'))
      .find((x) => x.startsWith(`${m.id}-draft-`));
    const g = JSON.parse(fs.readFileSync(path.join(process.argv[2],
      'answers', f), 'utf8'));
    return { text: g.text, costUsd: 0, filesRead: g.filesRead };
  }
  const t0 = Date.now();
  const r = await m.ask(a);
  const repair = a.prompt.includes('REPAIR (the council');
  console.log(`paid ask: ${m.id} ${a.phase}${repair ? ' (revision)' : ''}`
    + `, ${Date.now() - t0} ms, USD ${r.costUsd}`);
  return r;
} }));
const { members, stats } = resumable(seats, process.argv[2]);
const run = await market.marketingRunCouncil(input, members,
  { rng: seededRng(orderHash(input)), repair: true });
console.log(`answers read from the run dir: ${stats.hits}`);
const opus = run.seats.find((s) => s.id.includes('opus'));
console.log(`opus seat failures: ${JSON.stringify(opus.failures)}`);
console.log(`repairs: ${JSON.stringify(run.repairs ?? [])}`);
const mine = run.drafts.filter((d) => d.drafter === opus.id);
console.log(`opus drafts kept: ${mine.length}; dropped: ${
  run.dropped.filter((d) => d.drafter === opus.id).length}`);
for (const d of mine) console.log(`  ${d.id} logo=${JSON.stringify(d.logo)}`);
console.log(`run status: ${run.status} ${run.refusedWhy ?? ''}`);
