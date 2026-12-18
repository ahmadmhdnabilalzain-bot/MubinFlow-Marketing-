// Live proof (LEDGER 4kg) of am-11: the real round-2 draft question of
// order mubinflow-ae-site is asked of ALL THREE seats, fresh, in a run
// of the council on a COPY of the order. Only the round-1 answers are
// read from a filed run dir (the round-1 question is unchanged); every
// draft is a paid ask, none is resumed. Any ask after round 2 is
// refused here, so the run stops at round 2. Run with the cwd on the
// copy of the order, MF_JOBS_ROOT on the copy's order folder, and a
// run dir holding the round-1 answers as the first argument. Nothing
// is written to the repository's jobs/.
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
const paid = [];
const seats = marketingCouncilMembers(job, { root: repo,
  dir: process.argv[2] }).map((m) => ({ ...m, async ask(a) {
  if (a.phase !== 'draft' && a.phase !== 'brainstorm') {
    throw new Error('stopped here: the proof ends at round 2');
  }
  if (a.phase === 'draft') {
    const t0 = Date.now();
    const r = await m.ask(a);
    const revision = a.prompt.includes('REPAIR (the council');
    paid.push({ seat: m.id, revision, ms: Date.now() - t0,
      usd: r.costUsd, question: a.prompt.length });
    return r;
  }
  return m.ask(a);
} }));
const { members, stats } = resumable(seats, process.argv[2]);
const run = await market.marketingRunCouncil(input, members,
  { rng: seededRng(orderHash(input)), repair: true });
console.log(`answers read from the run dir: ${stats.hits}, paid: ${stats.asked}`);
console.log(`suite record: ${JSON.stringify(input.suiteRecord)}`);
for (const p of paid) console.log(`paid draft ask: ${p.seat}${p.revision
  ? ' (revision)' : ''}, ${p.ms} ms, USD ${p.usd.toFixed(3)}`);
for (const s of run.seats) {
  const mine = run.drafts.filter((d) => d.drafter === s.id);
  const lost = run.dropped.filter((d) => d.drafter === s.id);
  const bad = s.failures.filter((f) => f.phase === 'draft');
  console.log(`${s.id}: kept ${mine.length}, dropped ${lost.length}, `
    + `draft failures ${JSON.stringify(bad)}`);
  for (const d of lost) console.log(`  dropped ${d.id}: ${d.why}`);
  for (const d of mine) console.log(`  ${d.id} logo=${JSON.stringify(d.logo)
    } palette=${d.palette.join(',')} suite=${JSON.stringify(
    { ...d.suite, how: undefined })}`);
}
console.log(`failure budget: ${JSON.stringify(run.failureBudget)}`);
console.log(`repairs: ${JSON.stringify(run.repairs ?? [])}`);
console.log(`run status: ${run.status} ${run.refusedWhy ?? ''}`);
