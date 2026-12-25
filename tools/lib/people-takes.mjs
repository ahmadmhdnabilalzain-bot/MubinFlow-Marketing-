// LEDGER 4k: two paid takes of a generated picture or shot, over passes
// and restarts. Past them one more is bought only for one row a person
// writes in the order's `people/releases.json`, and the Account Manager is
// told once, in `people/held.json`, why the work is held.
import fs from 'node:fs';
import path from 'node:path';

await import('./ts-load.mjs');
const { MARKETING_MAKE_LIMITS } = await import(
  '../../packages/contract/src/marketing-tools-make.ts');

/** The contract's own attempts of one asset. */
export const TAKES = MARKETING_MAKE_LIMITS.attemptsMax;
const fileIn = (dir, name) => path.join(dir, 'people', name);
const rowsIn = (file) => (fs.existsSync(file)
  ? JSON.parse(fs.readFileSync(file, 'utf8')) : []);

/** Paid sends of one slot, written before each: a result lost after the
 * money left is still one of the two. */
export function sends(dir, slot) {
  const file = fileIn(dir, 'takes.json');
  const all = () => (fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, 'utf8')) : {});
  const set = (n) => {
    const now = { ...all(), [slot]: n };
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(now));
  };
  const count = () => all()[slot] ?? 0;
  return { count, add: () => set(count() + 1),
    undo: () => set(count() - 1) };
}

const alive = (pid) => {
  try { return process.kill(pid, 0); } catch { return false; }
};

// a claim with no id in it yet is being written; this old, it never was
const BLANK_MS = 60_000;

/** A claim nobody holds any more. `once` shares one purchase inside
 * this process, so our own id on disk is from before a restart. */
function abandoned(file) {
  try {
    const pid = +fs.readFileSync(file, 'utf8');
    if (pid) return pid === process.pid || !alive(pid);
    return Date.now() - fs.statSync(file).mtimeMs > BLANK_MS;
  } catch { return false; }
}

/** The claim's full path: one claim a work, however spelt. */
export const claimKey = (dir, id) =>
  path.resolve(dir, 'claims', `${id}.claim`);

/** Runs `make` while holding the order's claim on this id, so two
 * runs never buy the same work side by side. */
export async function claimed(dir, id, make, wait = 2000) {
  const file = claimKey(dir, id);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  for (;;) {
    try {
      fs.writeFileSync(file, String(process.pid), { flag: 'wx' });
      break;
    } catch (e) {
      if (e.code !== 'EEXIST') throw e;
      if (abandoned(file)) fs.rmSync(file, { force: true });
      else await new Promise((r) => setTimeout(r, wait));
    }
  }
  try { return await make(); } finally { fs.rmSync(file, { force: true }); }
}

const running = new Map();

/** `make` once for a work at a time: runs side by side, in this process
 * or another, share one claim and one purchase. */
export function once(dir, id, make) {
  if (!dir) return make();
  const key = claimKey(dir, id);
  if (!running.has(key)) {
    running.set(key, claimed(dir, id, make)
      .finally(() => running.delete(key)));
  }
  return running.get(key);
}

/** A door that renders again inside one call counts each render past the
 * first (the caller counted that one) before it is sent. */
export function renders(takes, send) {
  let made = 0;
  return async (...args) => {
    if (made) takes?.sent();
    const got = await send(...args);
    takes?.made();
    made += 1;
    return got;
  };
}

/** The releases a person wrote for one talk: rows { talk, by, on, take? },
 * `take` being 'change' (the default), 'fresh' or 'faceless'. */
export const releasesOf = (dir, talk) => rowsIn(fileIn(dir,
  'releases.json')).filter((r) => r.talk === talk && r.by?.trim()
  && r.on?.trim());

/** Files that a work is held, once a talk. */
export function tellHeld(dir, talk, why) {
  const file = fileIn(dir, 'held.json');
  const rows = rowsIn(file);
  if (rows.some((r) => r.talk === talk)) return;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify([...rows, { talk,
    to: 'account-manager', why,
    on: new Date().toISOString().slice(0, 10) }], null, 1)}\n`);
}
