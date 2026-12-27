// A floor-guidelines run that ends held leaves a talk only a next run can
// close, and nobody need ever start one. Each open talk has its one held
// row in the job's folder: an order's run reads it and runs the step
// again on its clock, else the runner reads it (job-rows-step.ts); either
// way the account manager is told. A run that ends the talk takes it away.
// With no order, a person's go-on starts the one new run here.
import fs from 'node:fs';
import path from 'node:path';
import { withFile } from './file-lock.mjs';
import { runFloor } from './floor-preflight.mjs';
import { heldList, writeList } from './held-list.mjs';
import { heldRow } from './held-row.mjs';
import { teamRoot } from './held-rows.mjs';
import { jobDir } from './usage.mjs';

const MATTER = 'floor-guide/';

/** The job's people folder, where its order's other rows are read. */
function peopleOf(root, job) {
  const own = jobDir(root, job);
  return path.join(own && fs.existsSync(own) ? own : path.join(root, job),
    'people');
}

/** The rows of `run` written over those of the run before. */
export async function floorGuideRows(job, run) {
  const root = teamRoot();
  if (!root) return;
  const m = await import('../../packages/engine/src/marketing/index.ts');
  const open = run.status === 'accepted' ? []
    : run.talks.filter((t) => t.state !== 'confirmed');
  const file = path.join(peopleOf(root, job), 'held.json');
  if (open.length === 0 && !fs.existsSync(file)) return;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  withFile(file, () => {
    const had = heldList(file, job) ?? [];
    const rows = open.map((t) => had.find((r) => r.matter === MATTER + t.id)
      ?? rowOf(job, t, m));
    writeList(file, [...had.filter((r) => !r.matter.startsWith(MATTER)),
      ...rows]);
    for (const r of rows) console.log(`  ${r.why}`);
  });
}

function rowOf(job, t, m) {
  const who = m.marketingTalkWaits(t);
  const last = t.turns.filter((x) => x.kind !== 'event').at(-1);
  const silent = m.marketingTalkHeldSince(t) !== undefined;
  return heldRow({ order: job, matter: MATTER + t.id, seat: who[0] ?? t.to,
    why: `floor guideline ${t.id} is held: it waits for ${who.join(' and ')}`
      + `${silent ? ', who gave no words' : `: ${last?.text}`}. Run `
      + 'floor-guidelines again for it to go on',
    at: new Date().toISOString(), ...(silent && { clock: true }) });
}

/** The one new run a go-on starts: the rehearsal (free) a live run asks
 * for, then the run. One that stops without filing a row files why. */
export async function floorGoOn(job, run = runFloor) {
  let r = await run(['--rehearse']);
  if (r.code === 0) r = await run(['--job', job]);
  if (r.code === 0) return;
  const root = teamRoot();
  const file = path.join(peopleOf(root, job), 'held.json');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  withFile(file, () => {
    const rows = heldList(file, job) ?? [];
    if (rows.some((x) => x.matter.startsWith(MATTER))) return;
    writeList(file, [...rows, heldRow({ order: job, matter: `${MATTER}run`,
      seat: 'web-developer', at: new Date().toISOString(),
      why: `floor-guidelines of ${job} did not run after the go-on: ${
        r.out.trim().split('\n').at(-1)?.slice(0, 160)}` })]);
  });
}
