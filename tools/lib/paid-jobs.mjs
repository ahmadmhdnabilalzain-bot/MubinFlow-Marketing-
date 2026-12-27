// Paid work still open at a provider, one small file a job, kept until
// its result is collected: an answer that is lost, or a process that is
// killed, leaves the provider's job id here, and the next run collects
// that job instead of buying it again. Frames already paid for are kept
// beside them.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { crc32 } from 'node:zlib';
import { tryLock } from './file-lock.mjs';
import { heldRecord } from './paid-record.mjs';
import { usageContext } from './usage.mjs';
import { keptJson, keptPaid, paidFile } from './needed-file.mjs';

/** How long a submit with no answer (so no job id) holds its work. */
export const UNKNOWN_HOLD_MS = 24 * 3_600_000;
const FRAME_KEEP_MS = 7 * 24 * 3_600_000;

// a folder named relative is read from the repository, never from where
// a process happened to start: one order, one folder, one lock
// (not `new URL('../../', ...)`: a web build reads that as an import)
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');

/** `MARKETING_PAID_JOBS`; else inside the jobs folder, which a server
 * keeps across deploys; else (a developer's machine) the home folder. */
export const paidJobsDir = (env = process.env) => path.resolve(REPO,
  env.MARKETING_PAID_JOBS || (env.MF_JOBS_ROOT
    ? path.join(env.MF_JOBS_ROOT, '.paid-jobs')
    : path.join(os.homedir(), '.mubinflow', 'paid-jobs')));

let differed = false;

/** Where an order's paid records live: in the order's own folder, whatever
 * the environment or the start folder says; `other` (the environment's)
 * only where there is no order file. */
export function paidDirFor(orderDir, other = paidJobsDir()) {
  const at = orderDir && path.resolve(REPO, orderDir);
  if (!at || !fs.existsSync(path.join(at, 'order.json'))) return other;
  const own = path.join(at, '.paid-jobs');
  if (process.env.MARKETING_PAID_JOBS && !differed) {
    differed = true;
    console.warn('paid records stay in the order\'s own folder, not in '
      + 'MARKETING_PAID_JOBS');
  }
  return own;
}

/** The place itself or a level below it, never a part of a name. */
const within = (name, place) => name === place
  || name.startsWith(`${place}/`) || name.startsWith(`${place}#`);

/** Whether the door holds anything asked at `place` for the order in
 * `orderDir`: something there to collect. A record nobody can read may be
 * that very thing: it stops the run, never says no. */
export function askedAt(place, orderDir) {
  const dir = paidDirFor(orderDir);
  if (!fs.existsSync(dir)) return false;
  return fs.readdirSync(dir).filter((n) => n.endsWith('.json')).some((n) => {
    const rec = heldRecord(path.join(dir, n));
    // a record from before it named its place is known by its label
    return within(String(rec?.place ?? rec?.piece ?? ''), place);
  });
}

/** Whether a send of this slot (`slot`, the start of its places) other
 * than `take` went out and has no known end: nothing else of the slot may
 * be sent beside it, however the task is now worded. That send's
 * { key, home }, or null. */
export function openAtSlot(slot, take, orderDir) {
  const dir = paidDirFor(orderDir);
  if (!fs.existsSync(dir)) return null;
  for (const n of fs.readdirSync(dir).filter((f) => f.endsWith('.json'))) {
    const rec = heldRecord(path.join(dir, n));
    const place = String(rec?.place ?? '');
    if (rec?.unknown && !rec.released && place.startsWith(slot)
      && !within(place, take)) {
      return { key: n.slice(0, -5), home: rec.home };
    }
  }
  return null;
}

/** The jobs folder the host keeps orders in. */
export const jobsRootDir = (env = process.env) =>
  path.resolve(REPO, env.MF_JOBS_ROOT || 'jobs');

export const jobKey = (...parts) => createHash('sha256')
  .update(JSON.stringify(parts)).digest('hex').slice(0, 32);

export function alive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return e.code === 'EPERM';
  }
}

/** Written whole or not at all. */
export function saveWhole(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const part = `${file}.${process.pid}.part`;
  fs.writeFileSync(part, data, { mode: 0o600 });
  fs.renameSync(part, file);
}

const NONE = { rec: null, held: false, busy: false, put() {}, drop() {},
  done() {} };
const TAKEN = { ...NONE, busy: true };

/** The holder touches its lock this often: a holder on another host
 * cannot be asked whether it lives, so file-lock.mjs judges it by age. */
export const BEAT_MS = 15_000;

/** Runs `fn` alone on the lock at `file`: a second run waits for it. */
export async function alone(file, fn, every = 200) {
  let release;
  while (!(release = tryLock(file))) {
    await new Promise((done) => setTimeout(done, every));
  }
  const beat = setInterval(() => touch(file), BEAT_MS);
  beat.unref();
  try {
    return await fn();
  } finally {
    clearInterval(beat);
    release();
  }
}

const touch = (file) => {
  try { fs.utimesSync(file, new Date(), new Date()); } catch { /* gone */ }
};

/** Takes the record of one piece of work before anything is done for it.
 * While another caller holds it the answer is `busy`: in progress, and
 * never a reason to buy. A wanted second take has its own key. Call
 * `done` last, on every way out. */
export function claim(dir, key) {
  if (!dir) return NONE;
  const file = path.join(dir, `${key}.json`);
  const lock = path.join(dir, `${key}.lock`);
  fs.mkdirSync(dir, { recursive: true });
  const release = tryLock(lock);
  if (!release) return TAKEN;
  const beat = setInterval(() => touch(lock), BEAT_MS);
  beat.unref();
  let found;
  try { found = heldRecord(file) ?? null; } catch (e) {
    clearInterval(beat);
    release();
    throw e;
  }
  const old = found?.keepMs && Date.now() - found.at > found.keepMs;
  return {
    rec: old ? null : found,
    held: true,
    busy: false,
    put: (next) => saveWhole(file, JSON.stringify(
      { at: Date.now(), ...next, pid: process.pid })),
    drop: () => fs.rmSync(file, { force: true }),
    done: () => {
      clearInterval(beat);
      release();
    },
  };
}

export const inProgress = (what) => `${what} is already in progress `
  + 'elsewhere: it is not bought again; try again when it is finished';

/** Whose work it is: the client, and the job and order being billed. */
export function scope(client) {
  const c = usageContext();
  return [client ?? '', c.job ?? '', c.order ?? ''];
}

/** Whether a record says a submit went out and nothing came back. */
export const heldUnknown = (rec, now = Date.now()) =>
  !!rec?.unknown && now - rec.at < UNKNOWN_HOLD_MS;

export const unknownWords = (dir, key) => 'an earlier submit of this work '
  + 'got no answer, so it may have been bought and cannot be looked up by '
  + 'id: it is not bought again. Check the provider console, then remove '
  + `${path.join(dir, `${key}.json`)}`;

/** Every record of a kind, with the key it is filed under. */
export function openJobs(dir, kind) {
  if (!dir || !fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((n) => n.endsWith('.json'))
    .map((n) => ({ key: n.slice(0, -5), ...heldRecord(path.join(dir, n)) }))
    .filter((r) => r.kind === kind);
}

const savedAt = (record, i) => path.join(path.dirname(record), 'paid',
  `${path.basename(record)}-${i}`);

/** The bytes of a job, saved the moment they arrive: `record` is its
 * record's path without the ending. */
export const savePaid = (record, files) => files
  .forEach((f, i) => saveWhole(savedAt(record, i), f));

/** The saved bytes, all `n` of them, or null. Null only where a file is
 * not there; where the record says it was `bought`, gone is said aloud. A
 * look that fails is thrown with its row: nothing is bought again. */
export function savedPaid(record, n, bought = false) {
  const at = { dir: path.dirname(record) };
  const got = Array.from({ length: n }, (_v, i) => {
    const file = savedAt(record, i);
    return bought ? paidFile(file, undefined, at)
      : keptPaid(file, 'saved paid file', at);
  });
  return got.includes(null) ? null : got;
}

/** Lets go of jobs whose bytes a piece's own record now holds: the record
 * first, so no record ever points at bytes that are gone. An ask named by
 * its place stays until it expires: the same take asked again, by another
 * run too, reads it, and the next take has its own name. */
export function letGo(records = []) {
  for (const record of records) {
    // a record that cannot be read is kept, with its files
    try {
      if (keptJson(`${record}.json`, 'paid record',
        { dir: path.dirname(record) })?.placed) continue;
    } catch (e) {
      if (!e.unreadable) throw e;
      continue;
    }
    fs.rmSync(`${record}.json`, { force: true });
    for (let i = 0; fs.existsSync(savedAt(record, i)); i += 1) {
      fs.rmSync(savedAt(record, i), { force: true });
    }
  }
}

/** How long a provider keeps a job's result, and so do we. */
export const PAID_KEEP_MS = 7 * 24 * 3_600_000;

/** A PNG with every chunk present, each with its right check sum. */
export function wholePng(buf) {
  if (!buf || buf.length < 45) return false;
  if (buf.readUInt32BE(0) !== 0x89504e47) return false;
  for (let at = 8; at + 12 <= buf.length;) {
    const end = at + 8 + buf.readUInt32BE(at);
    if (end + 4 > buf.length) return false;
    if (crc32(buf.subarray(at + 4, end)) !== buf.readUInt32BE(end)) {
      return false;
    }
    if (buf.toString('latin1', at + 4, at + 8) === 'IEND') return true;
    at = end + 4;
  }
  return false;
}

/** A kept frame and what came with it, or null when none is whole. */
export function keptFrame(dir, key) {
  if (!dir) return null;
  const file = path.join(dir, 'frames', `${key}.png`);
  if (!fs.existsSync(file)) return null;
  const png = fs.readFileSync(file);
  const meta = heldRecord(`${file}.json`);
  return wholePng(png) && meta ? { png, meta } : null;
}

/** Keeps a frame just paid for; old ones go. */
export function keepFrame(dir, key, png, meta) {
  if (!dir) return;
  const file = path.join(dir, 'frames', `${key}.png`);
  saveWhole(`${file}.json`, JSON.stringify(meta));
  saveWhole(file, png);
  const root = path.dirname(file);
  for (const n of fs.readdirSync(root)) {
    try {
      const p = path.join(root, n);
      if (Date.now() - fs.statSync(p).mtimeMs > FRAME_KEEP_MS) {
        fs.rmSync(p, { force: true });
      }
    } catch { /* another run removed it */ }
  }
}

/** Whether a submit that failed this way may still have been taken: it
 * went out and nothing sure came back. A refusal (ours or a 4xx) and a
 * connection never made were not. */
export function mayHaveBeenTaken(e) {
  const words = `${e?.name ?? ''} ${e?.message ?? e} ${e?.cause?.code ?? ''}`;
  // never connected, or our own refusal before sending
  if (/ECONNREFUSED|ENOTFOUND|EAI_AGAIN|usage refused|AgeRefused/.test(words)) {
    return false;
  }
  const lost = /time(d)? ?out|abort|socket|hang up|reset|terminated/i;
  return lost.test(words)
    || /fetch failed|network|HTTP 5\d\d|no answer/i.test(words);
}
