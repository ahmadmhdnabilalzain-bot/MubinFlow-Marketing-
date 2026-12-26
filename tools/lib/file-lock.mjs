// The one lock of every writer of a talk or order file (LEDGER 5dp), and of
// a run. It is created already filled with its holder's mark: process id,
// that process's start time and the machine's boot. A lock no living holder
// is named by is free at once: dead, restarted, the pid now another
// program's, or an empty or cut file. Never by age while the holder lives;
// by age only for a holder on another host, who cannot be asked.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { writeAtomic } from './atomic-write.mjs';

/** How long a lock held on another host stands. */
export const UNASKED_MS = 60_000;
/** How long a writer waits for a lock before it says so and stops. */
export const WAIT_MS = Number(process.env.MF_LOCK_WAIT_MS) || 30_000;

const readOr = (file) => {
  try { return fs.readFileSync(file, 'utf8'); } catch (e) {
    if (e.code === 'ENOENT') return undefined;
    throw e;
  }
};
/** When process `pid` started, where the system tells it. */
const startOf = (pid) => {
  try {
    const stat = fs.readFileSync(`/proc/${pid}/stat`, 'utf8');
    return stat.slice(stat.lastIndexOf(')') + 2).split(' ')[19];
  } catch {
    return undefined;
  }
};
const BOOT = (() => {
  try {
    return fs.readFileSync('/proc/sys/kernel/random/boot_id', 'utf8').trim();
  } catch {
    return undefined;
  }
})();

/** When process `pid` started, in the clock's time, where it is told. */
const startedAt = (pid) => {
  const ticks = startOf(pid);
  const boot = /^btime (\d+)$/m.exec(readOr('/proc/stat') ?? '')?.[1];
  // the kernel counts a process's start in hundredths of a second
  return ticks && boot ? (Number(boot) + Number(ticks) / 100) * 1000
    : undefined;
};

const alive = (pid) => {
  try { process.kill(pid, 0); return true; } catch (e) {
    return e.code === 'EPERM';
  }
};

/** Who a lock's text names: { pid, ... }, or undefined: nobody. */
function markIn(text) {
  try {
    const got = JSON.parse(text);
    // the older form: the process id alone
    if (Number.isInteger(got)) return got > 0 ? { pid: got } : undefined;
    return Number.isInteger(got?.pid) && got.pid > 0 ? got : undefined;
  } catch {
    return undefined;
  }
}

/** True where the process of this host that left the mark still runs. */
function living({ pid, start, boot }) {
  if ((boot && BOOT && boot !== BOOT) || !alive(pid)) return false;
  const now = start && startOf(pid);
  return !now || now === start;
}

/** True where the lock at `file`, holding `text`, has no living holder. */
function free(file, text) {
  const who = markIn(text);
  if (!who) return true;
  if (who.host && who.host !== os.hostname()) {
    const at = fs.statSync(file, { throwIfNoEntry: false })?.mtimeMs;
    return at !== undefined && Date.now() - at > UNASKED_MS;
  }
  if (!living(who)) return true;
  if (who.start || who.host) return false;
  // the older form names a pid only: a process begun after the lock was
  // written is another program under the same number
  const written = fs.statSync(file, { throwIfNoEntry: false })?.mtimeMs;
  return written !== undefined && startedAt(who.pid) > written + 1000;
}

const beside = (file) => `${file}.${process.pid}.${randomUUID()}.new`;

/** Creates `file` with its holder already in it; false when it is there. */
function create(file, mark) {
  const part = beside(file);
  fs.writeFileSync(part, mark);
  try {
    fs.linkSync(part, file);
    return true;
  } catch (e) {
    if (e.code !== 'EEXIST') throw e;
    return false;
  } finally {
    fs.rmSync(part, { force: true });
  }
}

/** Takes over a lock with no living holder. One taker at a time, held by a
 * lock of its own named for what it replaces; the dead lock is renamed
 * over, never removed, so there is no moment without one to slip into. */
function takeOver(file, mark) {
  const dead = readOr(file);
  if (dead === undefined || !free(file, dead)) return false;
  const turn = `${file}.${createHash('sha256').update(dead).digest('hex')
    .slice(0, 16)}.turn`;
  if (!create(turn, mark) && !takeOver(turn, mark)) return false;
  try {
    // another may have taken it over before this turn was ours
    if (readOr(file) !== dead) return false;
    const part = beside(file);
    fs.writeFileSync(part, mark);
    fs.renameSync(part, file);
    console.error(`lock ${file} had no living holder: it is freed`);
    return true;
  } finally {
    fs.rmSync(turn, { force: true });
  }
}

/** Takes the lock at `file` without waiting: its release, or null while
 * another holds it. A release gives back only its own lock. */
export function tryLock(file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const token = randomUUID();
  const mark = JSON.stringify({ pid: process.pid, host: os.hostname(),
    start: startOf(process.pid), boot: BOOT, token });
  if (!create(file, mark) && !takeOver(file, mark)) return null;
  return () => {
    if (markIn(readOr(file))?.token === token) {
      fs.rmSync(file, { force: true });
    }
  };
}

const pause = (ms) => Atomics.wait(new Int32Array(
  new SharedArrayBuffer(4)), 0, 0, ms);
const mine = new Set();

/** Runs `fn`, which must not wait for anything, alone on `file` among all
 * processes. Re-entrant in one process. Waiting is no try; where the wait
 * ends it says who holds the file. */
export function withFile(file, fn, wait = WAIT_MS) {
  // refused before it runs: an async body would write with no lock
  if (/^Async/.test(fn.constructor.name)) {
    throw new Error(`${file}: a locked write may not wait for anything`);
  }
  const lock = `${path.resolve(file)}.lock`;
  if (mine.has(lock)) return fn();
  const until = Date.now() + wait;
  let release;
  for (let ms = 2; !(release = tryLock(lock)); ms = Math.min(ms * 2, 50)) {
    if (Date.now() >= until) {
      throw Object.assign(new Error(`${file} is held by process ${
        markIn(readOr(lock))?.pid ?? 'unknown'}: waited ${wait / 1000}s, `
        + 'nothing was written'), { lockWait: true });
    }
    pause(ms);
  }
  mine.add(lock);
  try {
    const got = fn();
    if (typeof got?.then === 'function') {
      throw new Error(`${file}: a locked write may not wait for anything`);
    }
    return got;
  } finally {
    mine.delete(lock);
    release();
  }
}

const read = new WeakMap();
const printOf = (text) => createHash('sha256').update(text).digest('hex');
const nowAt = (file) => {
  try { return fs.readFileSync(file, 'utf8'); } catch (e) {
    if (e.code === 'ENOENT') return '';
    throw e;
  }
};

/** `value` was read from a file holding `text` ('' where there was none). */
export const readAs = (value, text) => {
  if (value && typeof value === 'object') read.set(value, printOf(text));
  return value;
};

/** Writes `text`, the whole of `value`, beside and renamed over, under the
 * file's lock. Refused, nothing written, where the file changed since
 * `value` was read from it: the caller reads again. */
export function writeRead(file, value, text) {
  withFile(file, () => {
    if (read.has(value) && read.get(value) !== printOf(nowAt(file))) {
      throw Object.assign(new Error(`${file} moved since it was read: it is `
        + 'not written over'), { moved: true });
    }
    writeAtomic(file, text);
    readAs(value, text);
  });
}
