// Proof run (LEDGER 4kg) on a COPY of the real order as it is now, its
// website-brief v2 waiting for the client: `make` remakes it as v3 with
// free stand-ins, the lift is written, it is signed and waits again.
// run: node --import tsx lab/w-site-docs/proof-remake.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..', '..');
const top = fs.mkdtempSync(path.join(os.tmpdir(), 'w-remake-'));
const dir = path.join(top, 'order');
fs.cpSync(path.join(root, 'jobs', 'mubinflow-ae-site'), dir,
  { recursive: true });
const jobs = path.join(top, 'jobs');
// the order lists a material held in another repository, which this
// machine has no clone of: the reviews' usage door reads the order under
// the jobs root first, so that copy (only) drops the list
const copied = JSON.parse(fs.readFileSync(path.join(dir, 'order.json'),
  'utf8'));
delete copied.materials;
fs.cpSync(path.join(dir, 'docs', 'client-brief.json'), path.join(jobs,
  'mubinflow-ae-site', 'docs', 'client-brief.json'));
fs.writeFileSync(path.join(jobs, 'mubinflow-ae-site', 'order.json'),
  JSON.stringify(copied, null, 2));
fs.mkdirSync(path.join(jobs, 'internal', 'INT-mubinflow-ae-site'),
  { recursive: true });
const file = path.join(dir, 'order.json');
const env = { ...process.env, MF_JOBS_ROOT: jobs,
  MF_SPEND_ROOT: path.join(jobs, 'spend'),
  PROOF_STATE: path.join(top, 'state.json') };
const touched = () => spawnSync('git', ['status', '--porcelain', 'jobs'],
  { cwd: root, encoding: 'utf8' }).stdout;
const before = touched();
const step = (...args) => {
  const r = spawnSync(process.execPath, ['--import', 'tsx',
    path.join(import.meta.dirname, 'test', 'step.mjs'), file, ...args],
  { cwd: root, env, encoding: 'utf8' });
  process.stdout.write(`\n$ ${args.join(' ')}\n${r.stdout}${
    r.stderr.slice(-1500)}`);
};
const show = () => {
  const o = JSON.parse(fs.readFileSync(file, 'utf8'));
  const d = JSON.parse(fs.readFileSync(path.join(dir, 'docs',
    'website-brief.json'), 'utf8'));
  console.log('waiting:', JSON.stringify((o.awaiting ?? [])
    .map((a) => `${a.artifact} v${a.version}`)));
  console.log(`doc: v${d.envelope.version} ${d.envelope.status}`);
  console.log('remade:', JSON.stringify(o.remakes?.at(-1)?.why ?? null));
};

show();
step('make', 'website-brief', 'held');
step('make', 'website-brief', 'lifted');
show();
step('make', 'website-brief', 'lifted');
console.log(`\nCopy of the order: ${dir}`);
if (touched() !== before) {
  throw new Error(`the run wrote under jobs/:\n${touched()}`);
}
