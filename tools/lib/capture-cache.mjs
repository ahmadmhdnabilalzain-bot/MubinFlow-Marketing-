// A cache of the floor sites' captures (LEDGER 4mg): each reference
// site is captured once a day, per viewport set, and every judgement
// reuses it. Requests for the same key at the same time share one
// capture, in this process (a promise) and between processes (a lock
// folder). Only how references are obtained lives here, never what the
// judge is asked or how it scores.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const inflight = new Map();
const STALE_LOCK_MS = 10 * 60_000;
const nap = (ms) => new Promise((r) => setTimeout(r, ms));

/** The cache folder: gitignored (`.cache/`), or MF_CAPTURE_CACHE. */
export const cacheRoot = (root) => process.env.MF_CAPTURE_CACHE
  || path.join(root, '.cache', 'floor-captures');

/** The folder of one key: url, viewport set, film or not, and day. */
export function cacheKey({ url, viewport = 'desktop+phone', video, day }) {
  const h = crypto.createHash('sha256').update(JSON.stringify(
    [url, viewport, Boolean(video), day])).digest('hex').slice(0, 24);
  return `${day}-${h}`;
}

const done = (dir) => fs.existsSync(path.join(dir, 'manifest.json'))
  && fs.existsSync(path.join(dir, '.done'));

/** Takes the cross-process lock; false when another process holds it. */
function lock(dir) {
  try {
    fs.mkdirSync(`${dir}.lock`, { recursive: false });
    return true;
  } catch {
    try {
      const age = Date.now() - fs.statSync(`${dir}.lock`).mtimeMs;
      if (age > STALE_LOCK_MS) fs.rmSync(`${dir}.lock`, { recursive: true,
        force: true });
    } catch { /* it went away */ }
    return false;
  }
}

async function fill(dir, make) {
  while (!lock(dir)) {
    if (done(dir)) return;
    await nap(200);
  }
  try {
    if (done(dir)) return;
    fs.rmSync(dir, { recursive: true, force: true });
    await make(dir);
    fs.writeFileSync(path.join(dir, '.done'), '');
  } finally { fs.rmSync(`${dir}.lock`, { recursive: true, force: true }); }
}

/** The folder of a finished capture of `url` for today, made by
 * `make(dir)` at most once however many ask. A failed capture is not
 * kept: the next ask tries again. */
export async function cachedCaptureDir({ root, url, video, day, make,
  viewport }) {
  const base = cacheRoot(root);
  fs.mkdirSync(base, { recursive: true });
  const key = cacheKey({ url, viewport, video, day });
  const dir = path.join(base, key);
  if (done(dir)) return dir;
  if (!inflight.has(key)) {
    inflight.set(key, fill(dir, make).finally(() => inflight.delete(key)));
  }
  await inflight.get(key);
  return dir;
}

/** Drops the cache of days before `day` (a day's captures are stale
 * the next day). */
export function pruneCache(root, day) {
  const base = cacheRoot(root);
  if (!fs.existsSync(base)) return;
  for (const n of fs.readdirSync(base)) {
    if (/^\d{4}-\d{2}-\d{2}/.test(n) && n.slice(0, 10) < day) {
      fs.rmSync(path.join(base, n), { recursive: true, force: true });
    }
  }
}
