// One run of one paid road in its own process, with a fake fal and stub
// seats: `node --import tsx paid-kill-run.mjs <road> <root> <killAt>`.
// Prints one line: { ok, why, writes }.
import { writeAtomic } from './atomic-write.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { killAt, real, writes } from './paid-kill-fs.mjs';
import { fakeFal } from './paid-kill-fal.mjs';

const [road, root, at] = process.argv.slice(2);
// the host's clock, moved on for a run that comes later (paid-kill-testkit)
const now = Date.now;
const ahead = Number(process.env.CLOCK_AHEAD_MS ?? 0);
Date.now = () => now() + ahead;
const http = fakeFal(path.join(root, 'fal.log'));
globalThis.fetch = async (url, o = {}) => {
  const got = await http({ url: String(url), method: o.method ?? 'GET' });
  return new Response(got.body, { status: got.status, headers: got.headers });
};
const work = path.join(root, 'work');
const jobs = path.join(work, 'jobs');
// a website call names its order (LEDGER 5af): a made-up one, outside `work`
const order = path.join(root, 'order.json');
writeAtomic(order, JSON.stringify({ orderId: 'o-test',
  sector: 'software', signed: [] }));
Object.assign(process.env, { MF_ORDER_FILE: order,
  MF_JOBS_ROOT: jobs, FAL_KEY: 'stand-in',
  MARKETING_PAID_JOBS: path.join(work, 'paid-jobs') });
const { ROADS } = await import('./paid-kill-roads.mjs');
killAt(work, Number(at));
let out;
try {
  await ROADS[road]({ jobs, work, http });
  out = { ok: true };
} catch (e) {
  out = { ok: false, why: String(e?.message ?? e) };
}
real.writeSync(1, `\n@@${JSON.stringify({ ...out, writes: writes() })}\n`);
process.exit(0);
