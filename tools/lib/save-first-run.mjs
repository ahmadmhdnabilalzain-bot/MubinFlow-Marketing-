// One clean run of one paid kind through the real gate (usage.mjs), over a
// stand-in fetch, logging every write: `node --import tsx
// save-first-run.mjs <kind> <root>`. Each send is a SEND line in the log;
// `KILL_AT` kills it at that write.
import fs from 'node:fs';
import path from 'node:path';
import { standInRecords } from './guide-gate.mjs';
import { injectGate, openGate } from './pre-make.mjs';
import { killAt, real } from './paid-kill-fs.mjs';
import { fakeFal } from './paid-kill-fal.mjs';
import { jobHome } from './job-home.mjs';

// stand-ins only: the pre-make gate is opened here by name (4tr)
injectGate(openGate());
standInRecords(true);

const [kind, root] = process.argv.slice(2);
const work = path.join(root, 'work');
const jobs = path.join(work, 'jobs');
const log = path.join(root, 'writes.log');
Object.assign(process.env, { MF_JOBS_ROOT: jobs, FAL_KEY: 'stand-in',
  MARKETING_PAID_JOBS: path.join(work, 'paid-jobs'), WRITES: log });
const serve = fakeFal(path.join(root, 'fal.log'));
globalThis.fetch = async (url, o = {}) => {
  const method = o.method ?? 'GET';
  if (method === 'POST') real.appendFileSync(log, 'SEND\n');
  const got = await serve({ url: String(url), method });
  return new Response(got.body, { status: got.status, headers: got.headers });
};
const { ROADS, seed } = await import('./paid-kill-roads.mjs');
// a rerun finds the world as the last run left it
if (!fs.existsSync(work)) seed(work);

/** The card's and the website's picture: the one image maker. */
const image = async () => {
  const { makeImage } = await import('./preview-image.mjs');
  const { jobDir, withUsage } = await import('./usage.mjs');
  const { PNG } = await import('./preview-testkit.mjs');
  const dir = jobDir(jobs, 'INT-kill');
  // the plan call a render names, with the guides it opened (4tz)
  const opened = ['skills/website-guide/owner-guide.md',
    'skills/website-guide/owner-guide-2.md',
    'skills/website-guide/minimum-bar.md',
    'skills/website-guide/concept-lessons.md',
    'docs/benchmarks/makers/picture-nano-banana-3.md'];
  real.appendFileSync(path.join(dir, 'usage.jsonl'), `${JSON.stringify({
    outcome: 'ok', delivered: true, step: 'card-preview-draft',
    callId: 'call-image', pool: { segments: [{ id: 'x' }],
      guides: { opened: opened.map((file) => ({ file })) } } })}\n`);
  const { fileStandIn, standInCalls } = await import(
    './prompt-record-testkit.mjs');
  standInCalls(dir);
  fileStandIn('a red jug', 'nano_banana_3');
  // the website's card carries its order, so the call opens its sector's bar
  const order = path.join(dir, 'order.json');
  const { writeAtomic } = await import('./atomic-write.mjs');
  writeAtomic(order, JSON.stringify({ orderId: 'INT-kill',
    sector: 'software', services: ['website'] }));
  process.env.MF_ORDER_FILE = order;
  await withUsage({ job: 'INT-kill', step: 'card-preview', root: jobs, dir,
    service: 'website',
    role: 'generation-specialist' }, () => makeImage({ prompt: 'a red jug',
    refs: [{ label: 'w', bytes: PNG }], planId: 'call-image',
    place: 'o1/card-1#1' }, { check: { notes: [], sections: [] } }));
};

// the film part's shot is drawn of a reviewed prompt (5bq)
if (kind.startsWith('film')) {
  const { fileStandIn, standInCalls } = await import(
    './prompt-record-testkit.mjs');
  standInCalls(jobHome(jobs, 'INT-kill'));
  fileStandIn('Flour on a marble counter', 'happy_wan');
}
killAt(work, Number(process.env.KILL_AT ?? 0));
let out = { ok: true };
try {
  if (kind === 'image') await image();
  else await ROADS[kind]({ jobs, work });
} catch (e) {
  out = { ok: false, why: String(e?.message ?? e) };
}
real.writeSync(1, `\n@@${JSON.stringify(out)}\n`);
process.exit(0);
