// One run at a time for one thing (the owner, 24 December: two runs at
// once must not buy it twice). A file beside the count; it is stale when
// its holder is gone or it has not been touched for the longest call's
// time limit.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

/** The longest vendor call's limit (social-genfilm-ports.mjs). */
export const STALE_MS = 900_000;
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

/** The holder of a lock is a process of this host that has ended. */
function dead(file) {
  let held;
  try { held = JSON.parse(fs.readFileSync(file, "utf8")); } catch (e) {
    if (e.code === "ENOENT" || e instanceof SyntaxError) return false;
    throw e;
  }
  if (held.host !== os.hostname() || !held.pid) return false;
  try { process.kill(held.pid, 0); return false; } catch (e) {
    return e.code === "ESRCH";
  }
}

function stale(file) {
  const at = fs.statSync(file, { throwIfNoEntry: false });
  return Boolean(at) && (Date.now() - at.mtimeMs > STALE_MS || dead(file));
}

/** Creates `file` for this process; false when another holds it. */
function claim(file) {
  try {
    fs.writeFileSync(file, JSON.stringify({ pid: process.pid,
      host: os.hostname() }), { flag: "wx" });
    return true;
  } catch (e) {
    if (e.code === "EEXIST") return false;
    throw e;
  }
}

/** Removes a stale lock; only the one who holds `.break` may. */
function breakStale(file) {
  const guard = `${file}.break`;
  if (stale(guard)) fs.rmSync(guard, { force: true });
  if (!claim(guard)) return;
  try {
    if (stale(file)) fs.rmSync(file, { force: true });
  } finally {
    fs.rmSync(guard, { force: true });
  }
}

/** Runs `fn` alone: a second run waits, then finds what the first filed. */
export async function locked(file, fn, { every = 200 } = {}) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  while (!claim(file)) {
    if (stale(file)) breakStale(file);
    await sleep(every);
  }
  const beat = setInterval(() => {
    const now = new Date();
    fs.utimesSync(file, now, now);
  }, STALE_MS / 30);
  try { return await fn(); } finally {
    clearInterval(beat);
    fs.rmSync(file, { force: true });
  }
}
