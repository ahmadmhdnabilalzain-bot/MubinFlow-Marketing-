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

// a takeover is a few file calls: a note of one this old was left behind
const STOPPED_MS = 60_000;

const holder = (file) => {
  try { return Number(fs.readFileSync(file, 'utf8')); } catch { return NaN; }
};
const dead = (pid) => Number.isInteger(pid) && pid > 0 && !alive(pid);

/** Replaces the lock of a run that died. One run at a time may try, and
 * it looks again once it may: another may have taken over meanwhile. */
function takeOver(file) {
  const note = `${file}.take`;
  if (!take(note)) {
    const at = fs.statSync(note, { throwIfNoEntry: false })?.mtimeMs;
    if (at < Date.now() - STOPPED_MS) fs.rmSync(note, { force: true });
    return false;
  }
  try {
    if (!dead(holder(file))) return false;
    fs.rmSync(file, { force: true });
    return take(file);
  } finally { fs.rmSync(note, { force: true }); }
}

const atExit = new Map();

/** Gives back a lock this process holds, for a host that stays up. */
export function unlockRun(file) {
  process.removeListener('exit', atExit.get(file) ?? (() => {}));
  atExit.delete(file);
  fs.rmSync(file, { force: true });
}

/** Takes the lock at `file` until this process ends. False while a live
 * run holds it, or when it does not say who does. */
export function lockRun(file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (!take(file) && !(dead(holder(file)) && takeOver(file))) return false;
  const drop = () => fs.rmSync(file, { force: true });
  atExit.set(file, drop);
  process.on('exit', drop);
  return true;
}
