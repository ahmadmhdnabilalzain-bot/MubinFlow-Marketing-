// The one lock of every writer of a talk or order file (LEDGER 5dp), and of
// a run. It is created already filled with its holder's mark: process id,
// that process's start time, the machine's boot and the pid namespace. Only
// a holder of this boot and namespace can be asked by its pid: it is never
// robbed while it lives, and freed at once when it does not. Any other (a
// second server, another container, a restart) is judged by its refresh,
// freed only after its stamp is watched unchanged for `UNASKED_MS`:
// the holder touches its lock every `BEAT_MS` for as long as it holds it,
// from a thread of its own, so a run busy in a synchronous call keeps it.
// An empty or cut file names nobody and is free.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { Worker } from 'node:worker_threads';
import { writeAtomic } from './atomic-write.mjs';

/** How often a holder touches its lock. */
export const BEAT_MS = 15_000;
/** How long a lock stands untouched before a holder that cannot be asked
 * is taken for dead: several beats missed, never one. */
export const UNASKED_MS = 4 * BEAT_MS;
/** How long a writer waits for a lock before it says so and stops. */
export const WAIT_MS = 30_000;
/** How long it waits where the holder cannot be asked: long enough to watch
 * a dead one's stamp stand still, so no write fails for a killed server. */
export const JUDGE_MS = UNASKED_MS + BEAT_MS;
/** The longest a process that serves others sleeps on a lock: a longer
 * wait is its caller's, and asynchronous (`untilFree`). */
export const SERVING_MS = 2_000;
/** The same where the holder cannot be asked: a dead one is waited out in
 * many such looks, and the process is free between them. */
export const GLANCE_MS = 200;
const serving = () => process.env.MF_LOCKS_SERVING === '1';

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

const SPACE = (() => {
  try {
    return fs.readlinkSync('/proc/self/ns/pid');
  } catch {
    return undefined;
  }
})();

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

/** True where a process here with the mark's pid and start still runs. */
function living({ pid, start }) {
  if (!alive(pid)) return false;
  const now = start && startOf(pid);
  return !now || now === start;
}

/** Whether the holder's pid means the same process here. A mark that names
 * neither boot nor namespace is an older one of this host. */
function askable({ host, boot, space }) {
  const here = !host || host === os.hostname();
  if (!boot && !space) return here;
  return boot === BOOT && space === SPACE && (Boolean(BOOT) || here);
}

/** True where the lock at `file`, holding `text`, has no living holder. */
function free(file, text) {
  const who = markIn(text);
  if (!who) return true;
  if (askable(who)) return !living(who);
  // a mark from before namespaces, of a process seen living, is left alone
  if (!who.space && who.boot === BOOT && who.start && living(who)) {
    return false;
  }
  const at = fs.statSync(file, { throwIfNoEntry: false })?.mtimeMs;
  return at !== undefined && unchangedMs(file, `${at}\n${text}`) > UNASKED_MS;
}

/** Where a watcher of this boot writes what it saw of `file`, and when. */
export const seenBy = (file) => `${file}.seen-${(BOOT ?? 'here').slice(0, 8)}`;

/** How long the stamp of `file` has stood unchanged while watched, on the
 * machine's monotonic clock: no wall clock, the holder's or the watcher's,
 * says anything of an age. Kept beside the lock, so that a watcher which
 * runs once is followed by the next. */
function unchangedMs(file, stamp) {
  const now = process.hrtime.bigint();
  let was;
  try {
    was = JSON.parse(fs.readFileSync(seenBy(file), 'utf8'));
  } catch (e) {
    if (e.code !== 'ENOENT' && !(e instanceof SyntaxError)) throw e;
  }
  if (was?.stamp === stamp && BigInt(was.at) <= now) {
    return Number(now - BigInt(was.at)) / 1e6;
  }
  writeAtomic(seenBy(file), JSON.stringify({ stamp, at: String(now) }));
  return 0;
}

// the refresh runs apart: a holder blocked in a synchronous call (a child
// process, a long read) still touches its locks
const BEATING = `const { parentPort, workerData }
  = require('node:worker_threads');
const fs = require('node:fs');
const held = new Set();
parentPort.on('message', ([on, file]) => (on ? held.add(file)
  : held.delete(file)));
// the first byte written over itself: the file system stamps the time
const one = Buffer.alloc(1);
setInterval(() => held.forEach((file) => {
  try {
    const fd = fs.openSync(file, 'r+');
    try {
      if (fs.readSync(fd, one, 0, 1, 0)) fs.writeSync(fd, one, 0, 1, 0);
    } finally { fs.closeSync(fd); }
  } catch { /* gone */ }
}), workerData);`;
let beater;
const held = new Set();

/** The refresher, started with every lock now held. One that ends unasked
 * is started again: no lock is left unrefreshed. */
function refresher() {
  if (beater) return beater;
  beater = new Worker(BEATING, { eval: true, workerData: BEAT_MS,
    execArgv: [] });
  beater.on('error', (e) => console.error(
    `the lock refresher stopped, it is started again: ${e.message}`));
  beater.on('exit', () => {
    beater = undefined;
    // a moment later, so that one that cannot start does not spin
    if (held.size) setTimeout(refresher, 100).unref();
  });
  beater.unref();
  for (const file of held) beater.postMessage([true, file]);
  return beater;
}

/** For tests: ends the refresher as a fault would. */
export const faultRefresher = () => beater?.terminate();

function beat(on, file) {
  const at = path.resolve(file);
  if (on) held.add(at);
  else held.delete(at);
  refresher().postMessage([on, at]);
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
    fs.rmSync(seenBy(file), { force: true });
    console.error(`lock ${file} had no living holder: it is freed`);
    return true;
  } finally {
    fs.rmSync(turn, { force: true });
  }
}

/** The lock at `file` without waiting, not yet refreshed. */
function take(file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const token = randomUUID();
  const mark = JSON.stringify({ pid: process.pid, host: os.hostname(),
    start: startOf(process.pid), boot: BOOT, space: SPACE, token });
  if (!create(file, mark) && !takeOver(file, mark)) return null;
  return () => {
    if (markIn(readOr(file))?.token === token) {
      fs.rmSync(file, { force: true });
    }
  };
}

/** Takes the lock at `file` without waiting: its release, or null while
 * another holds it. A release gives back only its own lock. The lock is
 * refreshed for as long as it is held. */
export function tryLock(file) {
  const release = take(file);
  if (!release) return null;
  beat(true, file);
  return () => {
    beat(false, file);
    fs.rmSync(seenBy(file), { force: true });
    release();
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
  const began = performance.now();
  let release;
  for (let ms = 2; !(release = tryLock(lock)); ms = Math.min(ms * 2, 50)) {
    const who = markIn(readOr(lock));
    const far = Boolean(who) && !askable(who);
    const limit = serving() ? Math.min(wait, far ? GLANCE_MS : SERVING_MS)
      : far ? Math.max(wait, JUDGE_MS) : wait;
    if (performance.now() - began >= limit) {
      throw Object.assign(new Error(`${file} is held by process ${
        who?.pid ?? 'unknown'}: waited ${limit / 1000}s, `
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

/** What a refused write says, where it reached its caller as words. */
const HELD = /is held by process \S+: waited \S+, nothing was written/;

/** `run()`, run again for as long as a lock refuses it, without holding the
 * process: its lock waits are the only thing retried. A refusal thrown and
 * one returned as `{ ok: false, message }` count alike. `run` must be safe
 * to run again, as a queued job's step is. */
export async function untilFree(run, limit = JUDGE_MS + WAIT_MS) {
  const began = performance.now();
  const over = () => performance.now() - began >= limit;
  for (;;) {
    try {
      const got = await run();
      if (got?.ok !== false || !HELD.test(got.message) || over()) return got;
    } catch (e) {
      if (!e?.lockWait || over()) throw e;
    }
    await new Promise((done) => setTimeout(done, SERVING_MS));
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
