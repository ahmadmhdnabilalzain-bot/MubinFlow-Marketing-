// Whether the holder a lock names is still there. Only a holder of this boot
// and pid namespace can be asked by its pid; any other is judged by its
// refresh, freed only after its stamp is watched unchanged for `UNASKED_MS`.
import fs from 'node:fs';
import os from 'node:os';
import { writeAtomic } from './atomic-write.mjs';

/** How often a holder touches its lock. */
export const BEAT_MS = 15_000;
/** How long a lock stands untouched before a holder that cannot be asked
 * is taken for dead: several beats missed, never one. */
export const UNASKED_MS = 4 * BEAT_MS;
export const readOr = (file) => {
  try { return fs.readFileSync(file, 'utf8'); } catch (e) {
    if (e.code === 'ENOENT') return undefined;
    throw e;
  }
};
/** When process `pid` started, where the system tells it. */
export const startOf = (pid) => {
  try {
    const stat = fs.readFileSync(`/proc/${pid}/stat`, 'utf8');
    return stat.slice(stat.lastIndexOf(')') + 2).split(' ')[19];
  } catch {
    return undefined;
  }
};
export const BOOT = (() => {
  try {
    return fs.readFileSync('/proc/sys/kernel/random/boot_id', 'utf8').trim();
  } catch {
    return undefined;
  }
})();

export const SPACE = (() => {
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
export function markIn(text) {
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
export function askable({ host, boot, space }) {
  const here = !host || host === os.hostname();
  if (!boot && !space) return here;
  return boot === BOOT && space === SPACE && (Boolean(BOOT) || here);
}

/** True where the lock at `file`, holding `text`, has no living holder. */
export function free(file, text) {
  const who = markIn(text);
  if (!who) return true;
  if (askable(who)) return !living(who);
  // a mark from before namespaces, of a process seen living, is left alone
  if (!who.space && who.boot === BOOT && who.start && living(who)) {
    return false;
  }
  const at = fs.statSync(file, { throwIfNoEntry: false })?.mtimeMs;
  if (at === undefined) return false;
  if (stoppedWith(who, at)) return true;
  if (unchangedMs(file, `${at}\n${text}`) <= UNASKED_MS) return false;
  if (who.start && who.boot) gone.set(named(who), at);
  return true;
}

/** Holders proven dead here, each with when its lock was last touched. */
const gone = new Map();
const named = ({ host, boot, space, pid, start }) =>
  JSON.stringify([host, boot, space, pid, start]);
/** A holder touches all its locks together: another lock of one proven
 * dead, last touched no later than a beat after that, is free at once, so
 * several left by one killed server are waited for once. */
const stoppedWith = (who, at) => at <= (gone.get(named(who)) ?? -Infinity)
  + BEAT_MS;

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
