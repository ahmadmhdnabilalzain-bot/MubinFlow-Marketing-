// Paid work still open at a provider, one small file a job, kept until
// its result is collected: an answer that is lost, or a process that is
// killed, leaves the provider's job id here, and the next run collects
// that job instead of buying it again. Frames already paid for are kept
// beside them.
import { createHash, randomUUID } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { crc32 } from 'node:zlib';
import { ASKS } from './paid-asks.mjs';
import { usageContext } from './usage.mjs';

/** How long a submit with no answer (so no job id) holds its work. */
export const UNKNOWN_HOLD_MS = 24 * 3_600_000;
const FRAME_KEEP_MS = 7 * 24 * 3_600_000;

/** `MARKETING_PAID_JOBS`; else inside the jobs folder, which a server
 * keeps across deploys; else (a developer's machine) the home folder. */
export const paidJobsDir = (env = process.env) => env.MARKETING_PAID_JOBS
  || (env.MF_JOBS_ROOT ? path.join(env.MF_JOBS_ROOT, '.paid-jobs')
    : path.join(os.homedir(), '.mubinflow', 'paid-jobs'));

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

function read(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

const NONE = { rec: null, held: false, busy: false, put() {}, drop() {},
  done() {} };
const TAKEN = { ...NONE, busy: true };

// who holds a claim: this run of this process on this boot of this host
const BOOT = (() => {
  try {
    return fs.readFileSync('/proc/sys/kernel/random/boot_id', 'utf8').trim();
  } catch {
    return String(Math.round(Date.now() / 1000 - os.uptime()));
  }
})();
const ME = { host: os.hostname(), boot: BOOT, pid: process.pid,
  run: randomUUID() };
/** A holder refreshes its lock; one silent this long is gone. */
export const BEAT_MS = 15_000;
const SILENT_MS = 8 * BEAT_MS;

/** Whether the holder written in a lock is gone. */
function gone(lock) {
  const o = read(lock);
  let at;
  try { at = fs.statSync(lock).mtimeMs; } catch { return true; }
  if (Date.now() - at > SILENT_MS) return true;
  if (!o || o.host !== ME.host) return false;
  if (o.boot !== ME.boot) return true;
  // a pid used again: our own number in another run
  if (o.pid === ME.pid) return o.run !== ME.run;
  return !alive(o.pid);
}

/** Creates the lock, or takes over a dead holder's; false when held. */
function lockIt(lock) {
  const words = JSON.stringify(ME);
  try {
    fs.writeFileSync(lock, words, { flag: 'wx', mode: 0o600 });
    return true;
  } catch (e) {
    if (e.code !== 'EEXIST') throw e;
  }
  if (!gone(lock)) return false;
  // one taker for each dead holder
  let dead;
  try { dead = fs.readFileSync(lock, 'utf8'); } catch { return lockIt(lock); }
  const turn = `${lock}.${jobKey(dead, fs.statSync(lock).mtimeMs)}`;
  try {
    fs.writeFileSync(turn, words, { flag: 'wx' });
  } catch {
    return false;
  }
  saveWhole(lock, words);
  return true;
}

/** Takes the record of one piece of work before anything is done for it.
 * While another caller holds it the answer is `busy`: in progress, and
 * never a reason to buy. A wanted second take has its own key. Call
 * `done` last, on every way out. */
export function claim(dir, key) {
  if (!dir) return NONE;
  const file = path.join(dir, `${key}.json`);
  const lock = path.join(dir, `${key}.lock`);
  fs.mkdirSync(dir, { recursive: true });
  if (!lockIt(lock)) return TAKEN;
  const beat = setInterval(() => {
    try { fs.utimesSync(lock, new Date(), new Date()); } catch { /* gone */ }
  }, BEAT_MS);
  beat.unref();
  const found = read(file);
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
      fs.rmSync(lock, { force: true });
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
    .map((n) => ({ key: n.slice(0, -5), ...read(path.join(dir, n)) }))
    .filter((r) => r.kind === kind);
}

const savedAt = (record, i) => path.join(path.dirname(record), 'paid',
  `${path.basename(record)}-${i}`);

/** The bytes of a job, saved the moment they arrive: `record` is its
 * record's path without the ending. */
export const savePaid = (record, files) => files
  .forEach((f, i) => saveWhole(savedAt(record, i), f));

/** The saved bytes, all `n` of them, or null. */
export function savedPaid(record, n) {
  const at = Array.from({ length: n }, (_v, i) => savedAt(record, i));
  return at.every((f) => fs.existsSync(f))
    ? at.map((f) => fs.readFileSync(f)) : null;
}

/** Lets go of jobs whose bytes a piece's own record now holds: the record
 * first, so no record ever points at bytes that are gone. */
export function letGo(records = []) {
  for (const record of records) {
    fs.rmSync(`${record}.json`, { force: true });
    for (let i = 0; fs.existsSync(savedAt(record, i)); i += 1) {
      fs.rmSync(savedAt(record, i), { force: true });
    }
  }
}

/** How long a provider keeps a job's result, and so do we. */
export const PAID_KEEP_MS = 7 * 24 * 3_600_000;

/** Where one piece of paid work stands, in the one order it is written:
 * intended -> sent (the job's id) -> arrived (its bytes) -> let go by the
 * piece that filed them (`letGo`). Intended and never given an id is a
 * lost try; `ASKS` of those and nothing more is sent. `record` is '' where
 * nothing is kept. */
export function paidState(open, record) {
  const rec = open.rec ?? {};
  const job = rec.job;
  const lost = !job && rec.unknown ? Number(rec.tries ?? 1) : 0;
  const tries = job ? Number(rec.tries ?? 1) : lost + 1;
  const keepMs = PAID_KEEP_MS;
  return { job, lost, units: rec.units, held: lost >= ASKS,
    kept: job && rec.saved ? savedPaid(record, rec.saved) : null,
    intend: () => open.put({ unknown: true, tries }),
    sent: (a) => open.put({ job: a, tries, keepMs }),
    /** Nothing went, or nothing was charged: a lost try stays counted. */
    forget: () => (lost
      ? open.put({ unknown: true, tries: lost }) : open.drop()),
    arrived(a, files, more = {}) {
      if (!record) return;
      savePaid(record, files);
      open.put({ job: a, tries, saved: files.length, keepMs, ...more });
    } };
}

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
  const meta = read(`${file}.json`);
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

/** For a script that calls a queued render itself: the files are saved
 * in its job folder, and only then is the job's record let go. */
export function keptThenLetGo(dir, got) {
  if (dir) {
    const files = got.files ?? [got.bytes ?? got.audio].filter(Boolean);
    files.forEach((f, i) => saveWhole(
      path.join(dir, 'paid', `${jobKey(got.id)}-${i}`), f));
  }
  got.stored?.();
  return got;
}
