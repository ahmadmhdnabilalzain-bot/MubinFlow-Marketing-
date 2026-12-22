// Proof run (LEDGER 4kg): the returned website-copy 1 of the real order,
// with its real review points, made again as version 2 on a COPY, free
// stand-ins. The stand-in router places every point on every part, so
// the calls counted are the most a return can take.
// run: node --import tsx lab/w-site-docs/proof-return.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..', '..');
const top = fs.mkdtempSync(path.join(os.tmpdir(), 'w-site-return-'));
// where the model door looks first for an order's brief and materials
const jobs = path.join(top, 'jobs');
const dir = path.join(jobs, 'mubinflow-ae-site');
fs.cpSync(path.join(root, 'jobs', 'mubinflow-ae-site'), dir,
  { recursive: true });
fs.mkdirSync(path.join(jobs, 'internal', 'INT-mubinflow-ae-site'),
  { recursive: true });
const state = path.join(top, 'state.json');
// the client's product files sit in a repository this machine does not
// hold, so the copy lists none: the door would refuse the reviewers
const file = path.join(dir, 'order.json');
const { materials: _held, ...order } = JSON.parse(fs.readFileSync(file));
fs.writeFileSync(file, `${JSON.stringify(order, null, 2)}\n`);
const env = { ...process.env, MF_JOBS_ROOT: jobs,
  MF_SPEND_ROOT: path.join(jobs, 'spend'), PROOF_STATE: state };
const r = spawnSync(process.execPath, ['--import', 'tsx',
  path.join(import.meta.dirname, 'test', 'step.mjs'),
  file, 'make', 'website-copy', 'lifted'],
{ cwd: root, env, encoding: 'utf8' });
process.stdout.write(`${r.stdout}${r.stderr.slice(-2000)}`);
const calls = fs.existsSync(`${state}.seats`)
  ? fs.readFileSync(`${state}.seats`, 'utf8').trim().split('\n') : [];
console.log(`writer calls, in order:\n${calls.join('\n')}`);
console.log(`\nCopy of the order: ${dir}`);
