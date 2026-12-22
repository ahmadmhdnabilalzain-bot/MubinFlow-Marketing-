// Proof run (LEDGER 4kg) on a COPY of the order jobs/mubinflow-ae-site,
// free stand-ins, from the picked concept to every need of
// website-design and website-build that these four documents meet.
// Restart shown: each step is its own process, state on disk only.
// run: node --import tsx lab/w-site-docs/proof.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..', '..');
const top = fs.mkdtempSync(path.join(os.tmpdir(), 'w-site-docs-'));
const dir = path.join(top, 'order');
// the order as it stood before any of these documents was filed for
// real, so the run builds all four; PROOF_ORDER names another copy
const PIN = '246f9a47a';
const pinned = () => {
  const tar = path.join(top, 'order.tar');
  const run = (cmd, args) => {
    const r = spawnSync(cmd, args, { cwd: root, encoding: 'utf8' });
    if (r.status !== 0) throw new Error(r.stderr);
  };
  run('git', ['archive', '-o', tar, PIN, 'jobs/mubinflow-ae-site']);
  run('tar', ['-xf', tar, '-C', top]);
  return path.join(top, 'jobs', 'mubinflow-ae-site');
};
fs.cpSync(process.env.PROOF_ORDER ?? pinned(), dir, { recursive: true });
// an order names its waiting documents from the repository root: left as
// they are, an approval on the copy would write the real file
const order = JSON.parse(fs.readFileSync(path.join(dir, 'order.json'),
  'utf8'));
for (const a of order.awaiting ?? []) {
  a.doc = path.join(dir, 'docs', path.basename(a.doc));
}
fs.writeFileSync(path.join(dir, 'order.json'), JSON.stringify(order, null, 2));
const touched = () => spawnSync('git', ['status', '--porcelain', 'jobs'],
  { cwd: root, encoding: 'utf8' }).stdout;
const before = touched();
const jobs = path.join(top, 'jobs');
fs.mkdirSync(path.join(jobs, 'internal', 'INT-mubinflow-ae-site'),
  { recursive: true });
const file = path.join(dir, 'order.json');
// the order names its documents by path: the copy must name its own,
// or a sign-off here would write on the real order
fs.writeFileSync(file, fs.readFileSync(file, 'utf8')
  .replaceAll('jobs/mubinflow-ae-site/', `${dir}/`));
const real = () => String(spawnSync('git', ['status', '--porcelain',
  'jobs'], { cwd: root, encoding: 'utf8' }).stdout);
const before = real();
const state = path.join(top, 'state.json');
const env = { ...process.env, MF_JOBS_ROOT: jobs,
  MF_SPEND_ROOT: path.join(jobs, 'spend'), PROOF_STATE: state };

const step = (name, ...args) => {
  const r = spawnSync(process.execPath, ['--import', 'tsx',
    path.join(import.meta.dirname, 'test', 'step.mjs'), file, name, ...args],
  { cwd: root, env, encoding: 'utf8' });
  process.stdout.write(`\n$ ${name} ${args.join(' ')}\n${r.stdout}${
    r.stderr.slice(-1500)}`);
};
const DOCS = ['website-brief', 'measurement-plan', 'arabic-brand-sheet'];

step('concept');
for (const d of DOCS) step('make', d, 'held');
step('make', 'website-copy', 'held');
console.log('\n=== the lead writes the lift entries; new processes ===');
for (const d of DOCS) step('make', d, 'lifted');
console.log('\n=== the copy run dies on one page; a new process ===');
step('make', 'website-copy', 'crash');
step('make', 'website-copy', 'lifted');
console.log('\n=== one client approval for the three documents ===');
step('approve', 'website-documents');
step('make', 'website-copy', 'lifted');
step('needs');
if (real() !== before) {
  console.log(`\nFAILED: the proof changed the real order:\n${real()}`);
  process.exitCode = 1;
}
console.log(`\nCopy of the order: ${dir}`);
if (touched() !== before) {
  throw new Error(`the run wrote under jobs/:\n${touched()}`);
}
fs.writeFileSync(path.join(top, 'where'), dir);
