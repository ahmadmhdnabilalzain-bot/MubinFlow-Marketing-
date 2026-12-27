// The folder a host lives in: never inside the repository, held by one
// process at a time, and marked with the layout it follows.
import { mkdir, open, readFile, realpath, stat, unlink }
  from "node:fs/promises";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
} from "@payroll/marketing/marketing";
import { canon } from "./canon";
import { syncDir, writeWhole } from "./disk";

/** Why a folder was refused. */
export type FolderCode = "inside-repository" | "locked" | "unusable"
  | "damaged";

/** The layout this package writes and reads. */
export const FORMAT = "marketing-host-file/1";

const held = new Set<string>();

const CHECKOUT_JOBS = fileURLToPath(new URL("../../../jobs",
  import.meta.url));

/** True for a test run that would open our own filed jobs. */
async function testsOurJobs(folder: string): Promise<boolean> {
  return Boolean(process.env["NODE_TEST_CONTEXT"] || process.env["VITEST"])
    && inside(await realish(CHECKOUT_JOBS), folder);
}

const exists = (p: string) => stat(p).then(() => true, () => false);

async function repoRootOf(from: string): Promise<string | null> {
  let dir = from;
  for (;;) {
    if (await exists(join(dir, ".git"))) return dir;
    const up = dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
}

/** The real path of a path that may not exist yet. */
async function realish(p: string): Promise<string> {
  const at = resolve(p);
  try { return await realpath(at); } catch {
    const up = dirname(at);
    return up === at ? at : join(await realish(up), at.slice(up.length));
  }
}

const inside = (root: string, p: string) => {
  const r = relative(root, p);
  return r === "" || (!r.startsWith("..") && !isAbsolute(r));
};

async function underRepository(folder: string): Promise<boolean> {
  const here = dirname(fileURLToPath(import.meta.url));
  for (const from of [here, process.cwd()]) {
    const root = await repoRootOf(await realish(from));
    if (root && inside(await realish(root), folder)) return true;
  }
  return false;
}

const alive = (pid: number) => {
  try { process.kill(pid, 0); return true; } catch (e) {
    return (e as NodeJS.ErrnoException).code === "EPERM";
  }
};

/** Writes a file that must not exist yet, holding our process id. */
async function claim(path: string): Promise<boolean> {
  try {
    const fh = await open(path, "wx");
    await fh.writeFile(String(process.pid));
    await fh.sync(); await fh.close();
    return true;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e;
    return false;
  }
}

/** The process a lock names; null when it names none (yet). */
async function holderOf(path: string): Promise<number | null> {
  const pid = Number.parseInt(await readFile(path, "utf8")
    .catch(() => ""), 10);
  return Number.isInteger(pid) ? pid : null;
}

const dead = (pid: number | null) => pid !== null && !alive(pid);

/** Removes a lock whose holder is gone. Only the one that claims the
 * breaker file does, and it reads the lock again under that claim, so
 * a lock just taken is never removed. A breaker that died is passed by
 * claiming the next name. False: another is at it. */
async function breakLock(path: string): Promise<boolean> {
  const spent: string[] = [];
  let name = `${path}.break`;
  while (!await claim(name)) {
    const pid = await holderOf(name);
    if (!dead(pid)) return false;
    spent.push(name);
    name = `${name}-${pid}`;
  }
  if (dead(await holderOf(path))) await unlink(path).catch(() => undefined);
  for (const f of [...spent, name]) await unlink(f).catch(() => undefined);
  return true;
}

/** Takes the lock file; breaks one left by a process that is gone. */
export async function lockFile(path: string): Promise<boolean> {
  for (let tries = 0; tries < 3; tries++) {
    if (await claim(path)) return true;
    if (!dead(await holderOf(path))) return false;
    if (!await breakLock(path)) return false;
  }
  return false;
}

/** A held folder. */
export type Held = { path: string; release(): Promise<void> };

/** Takes a folder: checks it, makes it, locks it, marks it. */
export async function takeFolder(folder: string, allowInside: boolean):
Promise<MarketingAnswer<{ held: Held }, FolderCode>> {
  const path = await realish(folder);
  if (await testsOurJobs(path)) {
    return marketingRefuse("inside-repository",
      `a test run never opens a store in the checkout's jobs/: ${path}`);
  }
  if (!allowInside && await underRepository(path)) {
    return marketingRefuse("inside-repository",
      "a host folder is never inside the repository");
  }
  if (held.has(path)) {
    return marketingRefuse("locked", "this process holds that folder");
  }
  await mkdir(path, { recursive: true });
  held.add(path);
  const lock = join(path, "LOCK");
  const done = async () => { held.delete(path); };
  try {
    if (!await lockFile(lock)) {
      await done();
      return marketingRefuse("locked", "another process holds the folder");
    }
    const bad = await mark(path);
    if (bad) { await unlink(lock); await done(); return bad; }
  } catch (e) {
    await done();
    return marketingRefuse("unusable", `cannot use the folder: ${
      (e as Error).message}`);
  }
  return marketingOk({ held: { path, release: async () => {
    await unlink(lock).catch(() => undefined); await done();
  } } });
}

async function mark(path: string) {
  const file = join(path, "format.json");
  const have = await readFile(file, "utf8").catch(() => null);
  if (have === null) {
    await writeWhole(file, `${canon({ format: FORMAT })}\n`);
    await syncDir(file);
    return null;
  }
  return have.trim() === canon({ format: FORMAT }) ? null
    : marketingRefuse("damaged", "the folder is not of this layout");
}
