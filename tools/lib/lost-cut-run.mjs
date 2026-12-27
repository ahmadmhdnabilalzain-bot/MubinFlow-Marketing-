// One run of the website card step in its own process, for the cut walk of
// a lost send (lost-cut-testkit.mjs): `node --import tsx lost-cut-run.mjs
// <root> <mode> <killAt>`. 'set' loses the second send, 'go' gives the
// manager's go-on to every row and runs, 'run' only runs.
import fs from 'node:fs';
import path from 'node:path';
import { standInRecords } from './guide-gate.mjs';
import { injectGate, openGate } from './pre-make.mjs';
import { killAt, real, writes } from './paid-kill-fs.mjs';
import { fakeFal, submits } from './paid-kill-fal.mjs';

// stand-ins only: the pre-make gate is opened here by name (4tr)
injectGate(openGate());
standInRecords(true);

const [root, mode, at] = process.argv.slice(2);
const work = path.join(root, 'work');
const jobs = path.join(work, 'jobs');
const log = path.join(root, 'fal.log');
const JOB = 'INT-cut';
fs.mkdirSync(path.join(work, 'tmp'), { recursive: true });
Object.assign(process.env, { MF_JOBS_ROOT: jobs, FAL_KEY: 'stand-in',
  TMPDIR: path.join(work, 'tmp') });
delete process.env.MARKETING_PAID_JOBS;

const serve = fakeFal(log);
let taken = 0;
const http = async (r) => {
  const n = r.method === 'POST' ? ++taken : 0;
  const got = await serve(r);
  if (mode === 'set' && n === 2) throw new Error('socket hang up');
  return got;
};

const { cardOrder, standInDeps } = await import('./card-steps-testkit.mjs');
const { makeImage } = await import('./preview-image.mjs');
const { CARDS } = await import('./card-deps.mjs');
const { websiteOrderPort } = await import('./website-order-port.mjs');
const { orderRows } = await import('./held-rows.mjs');

const kept = path.join(work, 'order.txt');
if (!fs.existsSync(kept)) {
  fs.writeFileSync(kept, cardOrder({ jobNumber: JOB }));
}
const file = fs.readFileSync(kept, 'utf8');
const { deps } = standInDeps(file);
deps.jobsRoot = jobs;
deps.image = (a) => makeImage(a, { http,
  check: { notes: [], sections: [] } });
const flow = await import('../visual-flow.mjs');
const port = websiteOrderPort('c', { o: file }, flow, false,
  { [CARDS]: deps }, null);
const rows = () => orderRows(file, JOB).filter((r) => r.lost);
const run = async (step) => port.run('c', 'o', step);

killAt(work, Number(at));
let out;
try {
  if (mode === 'set') await run('concept-cards');
  if (mode === 'go') {
    for (const r of rows()) {
      await port.release('c', 'o', { matter: r.matter, words: 'Go on.',
        by: 'account-manager' });
    }
  }
  const got = await run('card-preview');
  out = { ok: got.ok, why: got.message };
} catch (e) {
  out = { ok: false, why: String(e?.message ?? e) };
}
const signed = JSON.parse(real.readFileSync(file, 'utf8')).signed ?? [];
real.writeSync(1, `\n@@${JSON.stringify({ ...out, writes: writes(),
  sends: submits(log), rows: rows().length,
  filed: signed.includes('card-preview') })}\n`);
process.exit(0);
