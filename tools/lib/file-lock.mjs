// The one lock of every writer of a talk or order file (LEDGER 5dp), and of
// a run. It is created already filled, so it is never empty. It is freed
// when its holder's process is dead; by age only where nobody can be asked
// (unreadable, or another host), never while a holder's process lives.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { writeAtomic } from './atomic-write.mjs';

/** How long a lock nobody can be asked about stands. */
export const UNASKED_MS = 60_000;
/** How long a writer waits for a lock before it says so and stops. */
export const WAIT_MS = 30_000;

const alive = (pid) => {
  try { process.kill(pid, 0); return true; } catch (e) {
    return e.code === 'EPERM';
  }
};

/** Who a lock names: { pid, host? }, or undefined where it says nobody. */
function holderOf(file) {
  let text;
  try { text = fs.readFileSync(file, 'utf8'); } catch { return undefined; }
  try {
    const got = JSON.parse(text);
    if (typeof got === 'number') return { pid: got };
    return Number.isInteger(got?.pid) ? got : undefined;
  } catch {
    return undefined;
  }
}

function gone(file) {
  const at = fs.statSync(file, { throwIfNoEntry: false })?.mtimeMs;
  if (at === undefined) return true;
  const who = holderOf(file);
  if (who && who.pid > 0 && (who.host ?? os.hostname()) === os.hostname()) {
    return !alive(who.pid);
  }
  return Date.now() - at > UNASKED_MS;
}

/** Creates `file` with its holder already in it; false when it is there. */
function create(file, stamp) {
  const part = `${file}.${process.pid}.${randomUUID()}.new`;
  fs.writeFileSync(part, stamp);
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

/** Replaces the lock of a holder that is gone. One taker at a time, and it
 * looks again once it may: another may have taken over meanwhile. */
function takeOver(file, stamp) {
  const note = `${file}.take`;
  if (!create(note, stamp)) {
    if (gone(note)) fs.rmSync(note, { force: true });
    return false;
  }
  try {
    if (!gone(file)) return false;
    fs.rmSync(file, { force: true });
    return create(file, stamp);
  } finally {
    fs.rmSync(note, { force: true });
  }
}

/** Takes the lock at `file` without waiting: its release, or null while
 * another holds it. A release gives back only its own lock. */
export function tryLock(file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const token = randomUUID();
  const stamp = JSON.stringify({ pid: process.pid, host: os.hostname(),
    token });
  if (!create(file, stamp) && !(gone(file) && takeOver(file, stamp))) {
    return null;
  }
  return () => {
    if (holderOf(file)?.token === token) fs.rmSync(file, { force: true });
  };
}

const pause = (ms) => Atomics.wait(new Int32Array(
  new SharedArrayBuffer(4)), 0, 0, ms);
const mine = new Set();

/** Runs `fn`, which must not wait for anything, alone on `file` among all
 * processes. Re-entrant in one process. Waiting is no try; where the wait
 * ends it says who holds the file. */
export function withFile(file, fn, wait = WAIT_MS) {
  const lock = `${path.resolve(file)}.lock`;
  if (mine.has(lock)) return fn();
  const until = Date.now() + wait;
  let release;
  for (let ms = 2; !(release = tryLock(lock)); ms = Math.min(ms * 2, 50)) {
    if (Date.now() >= until) {
      throw new Error(`${file} is held by process ${
        holderOf(lock)?.pid ?? 'unknown'}: waited ${wait / 1000}s, nothing `
        + 'was written');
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
