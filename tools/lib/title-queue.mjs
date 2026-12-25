// A title render is a queued job that can be resumed: it runs in its own
// process, so no chat or step waits on it, and its frames stay on disk, so
// a job that died goes on from the frame it reached (LEDGER 5ax).
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const JOB = fileURLToPath(new URL('title-job.mjs', import.meta.url));
const stateFile = (dir, name) => path.join(dir, `${name}.state.json`);
export const readState = (dir, name) => {
  try { return JSON.parse(fs.readFileSync(stateFile(dir, name), 'utf8')); }
  catch (e) { if (e.code === 'ENOENT') return undefined; throw e; }
};
export function writeState(dir, name, state) {
  const file = stateFile(dir, name);
  fs.writeFileSync(`${file}.part`, `${JSON.stringify(state)}\n`);
  fs.renameSync(`${file}.part`, file);
}

const alive = (pid) => {
  try { process.kill(pid, 0); return true; } catch (e) {
    return e.code === 'EPERM';
  }
};

const startJob = (order, dir) => {
  const p = spawn(process.execPath, ['--import', 'tsx', JOB, dir,
    JSON.stringify(order)], { detached: true, stdio: 'ignore' });
  p.unref();
  return p.pid;
};

/** The made piece when done, else { pending, why }, starting or taking up
 * its job when none is running. */
export function queued({ order, dir, name, start = startJob }) {
  fs.mkdirSync(dir, { recursive: true });
  const s = readState(dir, name);
  if (s?.status === 'done' && fs.existsSync(s.result.file)) return s.result;
  if (s?.status === 'running' && alive(s.pid)) {
    return { pending: true, why: 'rendering' };
  }
  const why = s?.status === 'failed' ? `failed, started again: ${s.error}`
    : s ? 'stopped part way, taken up again' : 'queued';
  const pid = start(order, dir);
  writeState(dir, name, { status: 'running', pid });
  return { pending: true, why };
}
