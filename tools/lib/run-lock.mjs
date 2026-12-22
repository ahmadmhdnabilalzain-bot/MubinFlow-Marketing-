// One run at a time: two at once would each pay for the same piece. The
// lock names the process that holds it, so one left behind by a run that
// died is taken over, and nobody has to delete a file by hand.
import fs from 'node:fs';
import path from 'node:path';

const alive = (pid) => {
  try { process.kill(pid, 0); return true; } catch (e) {
    return e.code === 'EPERM';
  }
};

function take(file) {
  try {
    fs.writeFileSync(file, `${process.pid}`, { flag: 'wx' });
    return true;
  } catch (e) {
    if (e.code !== 'EEXIST') throw e;
    return false;
  }
}

/** Takes the lock at `file` until this process ends. False while a live
 * run holds it, or when it does not say who does. */
export function lockRun(file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (!take(file)) {
    const pid = Number(fs.readFileSync(file, 'utf8'));
    if (!Number.isInteger(pid) || pid <= 0 || alive(pid)) return false;
    fs.rmSync(file, { force: true });
    if (!take(file)) return false;
  }
  process.on('exit', () => fs.rmSync(file, { force: true }));
  return true;
}
