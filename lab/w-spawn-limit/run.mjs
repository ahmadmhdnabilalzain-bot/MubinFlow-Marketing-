// The live proof: the real seat command and the real Arabic gate seat,
// with a `claude` on PATH that neither prints nor exits and starts a child.
// The quiet limit is shortened in every process by `short.mjs`; nothing
// else is replaced and nothing is paid.
//   node --import tsx lab/w-spawn-limit/run.mjs
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { marketingClaudeSeat }
  from '../../packages/arabic-gate/src/seats-live.ts';

const repo = path.resolve(import.meta.dirname, '../..');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'spawn-limit-live-'));
fs.writeFileSync(path.join(dir, 'claude'), `#!/bin/sh
echo $$ >> ${dir}/pids
sleep 120 &
echo $! >> ${dir}/pids
wait
`, { mode: 0o755 });
Object.assign(process.env, {
  PATH: `${dir}${path.delimiter}${process.env.PATH}`,
  NODE_OPTIONS: `--import=${pathToFileURL(path.join(import.meta.dirname,
    'short.mjs'))}` });
const alive = () => fs.readFileSync(path.join(dir, 'pids'), 'utf8')
  .trim().split('\n').filter((pid) => {
    try {
      return !/\) Z /.test(fs.readFileSync(`/proc/${pid}/stat`, 'utf8'));
    } catch { return false; }
  });
const report = (what, at) => console.log(`${what}\n  after `
  + `${Math.round((Date.now() - at) / 1000)} s; processes started `
  + `${fs.readFileSync(path.join(dir, 'pids'), 'utf8').trim().split('\n')
    .length}, still running ${alive().length}`);

const task = path.join(dir, 'task.md');
fs.writeFileSync(task, 'Say OK.');
let at = Date.now();
const r = spawnSync(process.execPath, ['tools/claude-seat.mjs', '--model',
  'claude-sonnet-5-6', '--task', task, '--out', path.join(dir, 'out.md'),
  '--job', 'INT-arabic-gate', '--step', 'gate-live', '--role',
  'arabic-editor', '--service', 'social-content'], { cwd: repo, encoding: 'utf8',
  env: { ...process.env, MF_JOBS_ROOT: path.join(dir, 'jobs') } });
report(`seat command: exit ${r.status}; `
  + `${r.stderr.trim().split('\n').at(-1)}`, at);

fs.rmSync(path.join(dir, 'pids'));
at = Date.now();
const seat = marketingClaudeSeat('writer', { repo, role: 'arabic-editor',
  step: 'gate-live', jobsRoot: path.join(dir, 'jobs'),
  job: 'INT-arabic-gate', service: 'social-content' }, 'claude-sonnet-5-6');
try {
  await seat.ask('Say OK.');
  console.log('gate seat: an answer (wrong)');
} catch (e) {
  report(`gate seat: noAnswer=${e.noAnswer === true}`, at);
}
fs.rmSync(dir, { recursive: true, force: true });
