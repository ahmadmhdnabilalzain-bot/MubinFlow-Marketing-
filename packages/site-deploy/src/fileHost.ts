// A host we reach as files: SFTP and cPanel share this. The backup is
// every file read. A deploy notes, before each write, what was there;
// a rollback puts that back and removes only what was not there.
import type {
  Backup, Deployed, HostAdapter, Made, Probe, Restore, SiteFile, Target,
} from "./adapter";
import { HostError, PartialDeploy } from "./adapter";
import type { HostType } from "./hosts";

export type FileOps = {
  /** File paths under the folder, relative; one level of listing is
   * enough for the probe. */
  list(dir: string): Promise<string[]>;
  read(path: string): Promise<Uint8Array>;
  write(path: string, bytes: Uint8Array): Promise<void>;
  remove(path: string): Promise<void>;
  /** False where `read` would not give the bytes as they are; asked
   * before a read, and again after it for what only the read shows. */
  faithful?(path: string): boolean;
  /** Makes one folder; its parent is there. */
  mkdir?(dir: string): Promise<void>;
  /** Size and date of a file a listing showed, where the host says. */
  stamp?(path: string): string | undefined;
};

export type FileHostOptions = {
  type: HostType; platform: string; root: string; ops: FileOps;
  /** Subfolder of `root` for staging, with its protection files. */
  stagingDir: string; stagingGuard: SiteFile[];
  broad: boolean; maxFiles?: number; maxBytes?: number;
};

const join = (a: string, b: string) => `${a.replace(/\/$/, "")}/${b}`;

async function walk(ops: FileOps, dir: string, out: string[], cap: number,
  skip: string): Promise<void> {
  for (const name of await ops.list(dir)) {
    if (out.length > cap) throw new Error("too many files to back up");
    const p = join(dir, name.replace(/\/$/, ""));
    if (p.endsWith(skip)) continue;
    if (name.endsWith("/")) await walk(ops, p, out, cap, skip);
    else out.push(p);
  }
}

/** A file that was never written is already gone, but only a host
 * that still answers can say so. */
async function removeIfThere(ops: FileOps, root: string, path: string):
Promise<void> {
  try { await ops.remove(path); } catch (e) {
    try { await ops.read(path); } catch {
      await ops.list(root);
      return;
    }
    throw e;
  }
}

/** Whether something is at `path` on the host now. Listings only of
 * folders seen to be there, so an error is a fault, not an absence. */
async function there(ops: FileOps, root: string, path: string,
  seen: Map<string, string[]>): Promise<boolean> {
  const base = root.replace(/\/$/, "");
  const parts = path.slice(base.length + 1).split("/");
  let dir = root;
  for (const [i, part] of parts.entries()) {
    const names = seen.get(dir) ?? await ops.list(dir);
    seen.set(dir, names);
    const want = i < parts.length - 1 ? `${part}/` : part;
    if (!names.includes(want)) {
      const alike = names.some((n) =>
        n.toLowerCase() === want.toLowerCase());
      if (!alike) return false;
      // a server that ignores capitals opens it under our spelling too
      try { await ops.read(path); return true; } catch { return false; }
    }
    dir = join(dir, part);
  }
  return true;
}

/** Each folder on the way to `path`, made where it is not there. */
async function folders(ops: FileOps, root: string, path: string,
  seen: Map<string, string[]>): Promise<void> {
  if (!ops.mkdir) return;
  const base = root.replace(/\/$/, "");
  let dir = root;
  for (const part of path.slice(base.length + 1).split("/").slice(0, -1)) {
    const names = seen.get(dir) ?? await ops.list(dir);
    seen.set(dir, names);
    const next = join(dir, part);
    if (!names.includes(`${part}/`)) {
      await ops.mkdir(next);
      names.push(`${part}/`);
      seen.set(next, []);
    }
    dir = next;
  }
}

/** What a deploy of `paths` would write over, and nothing else: a large
 * folder is no hard stop. */
async function copyOf(o: FileHostOptions, paths: string[]):
  Promise<Backup> {
  const files: SiteFile[] = [], uncopied: string[] = [];
  const absent: string[] = [], stamps: Record<string, string> = {};
  const seen = new Map<string, string[]>();
  for (const p of paths) {
    const id = join(o.root, p);
    if (!await there(o.ops, o.root, id, seen)) {
      absent.push(p);
      continue;
    }
    const bytes = o.ops.faithful?.(id) === false ? null
      : await o.ops.read(id);
    if (bytes && o.ops.faithful?.(id) !== false) {
      files.push({ path: p, bytes });
    } else {
      uncopied.push(p);
      stamps[p] = o.ops.stamp?.(id) ?? "";
    }
  }
  return { files, uncopied, absent, stamps,
    notes: [`${files.length} files read`],
    limits: uncopied.length ? [`${uncopied.length} pictures, fonts and `
      + "other such files cannot be copied by this route"] : [] };
}

/** The writes a kept copy stands for, for a restore after a stop. */
const madeFrom = (root: string, b: Backup): Made[] => [
  ...b.files.map((f) => ({ path: f.path, id: join(root, f.path),
    was: { bytes: f.bytes } })),
  ...(b.absent ?? []).map((p) => ({ path: p, id: join(root, p),
    was: null }))];

export function fileHost(o: FileHostOptions): HostAdapter {
  const cap = o.maxFiles ?? 5000;
  const pathOf = (t: Target, p: string) =>
    join(t === "staging" ? join(o.root, o.stagingDir) : o.root, p);
  return {
    type: o.type,
    async probe(): Promise<Probe> {
      const names = await o.ops.list(o.root);
      return { state: "ok", platform: o.platform, broad: o.broad,
        missing: [], why: `${names.length} entries visible` };
    },
    async backup(only?: string[]): Promise<Backup> {
      if (only) return copyOf(o, only);
      const paths: string[] = [];
      await walk(o.ops, o.root, paths, cap, o.stagingDir);
      const files: SiteFile[] = [];
      const uncopied: string[] = [];
      let bytes = 0;
      for (const p of paths) {
        if (o.ops.faithful?.(p) === false) {
          uncopied.push(p.slice(o.root.length + 1));
          continue;
        }
        const b = await o.ops.read(p);
        if (o.ops.faithful?.(p) === false) {
          uncopied.push(p.slice(o.root.length + 1));
          continue;
        }
        bytes += b.length;
        if (bytes > (o.maxBytes ?? 200_000_000)) {
          throw new Error("the folder is larger than the backup limit");
        }
        files.push({ path: p.slice(o.root.length + 1), bytes: b });
      }
      const limits = ["a database is not reached by this grant: ask the "
        + "host for its own backup and keep it with ours"];
      if (uncopied.length) limits.push(`${uncopied.length} pictures, `
        + "fonts and other such files cannot be copied by this route: "
        + "ask the host for its own backup of them");
      return { files, uncopied, notes: [`${files.length} files read`],
        limits };
    },
    async deploy(files, target): Promise<Deployed> {
      const created: string[] = [];
      // the guard goes first, and no file of the site replaces it
      const guard = new Set(o.stagingGuard.map((f) => f.path));
      const all = target === "staging"
        ? [...o.stagingGuard, ...files.filter((f) => !guard.has(f.path))]
        : files;
      const done: Made[] = [];
      const seen = new Map<string, string[]>();
      const made = () => ({ id: `${target}-${all.length}`, target,
        created, made: done, url: "" });
      for (const f of all) {
        created.push(f.path);
        const id = pathOf(target, f.path);
        try {
          await folders(o.ops, o.root, id, seen);
          let was: Made["was"] = null;
          if (await there(o.ops, o.root, id, seen)) {
            const old = o.ops.faithful?.(id) === false ? null
              : await o.ops.read(id);
            was = old && o.ops.faithful?.(id) !== false
              ? { bytes: old } : "kept";
          }
          done.push({ path: f.path, id, was });
          await o.ops.write(id, f.bytes);
        } catch (e) {
          throw new PartialDeploy(e instanceof HostError ? e.code
            : "host-error", e instanceof Error ? e.message : "fault",
          made());
        }
      }
      return made();
    },
    async rollback(r: Restore): Promise<void> {
      // what was there goes back; only what we made is removed
      const made = r.deployed.made ?? madeFrom(o.root, r.backup);
      for (const m of [...made].reverse()) {
        if (m.was === null) await removeIfThere(o.ops, o.root, m.id);
        else if (m.was !== "kept") await o.ops.write(m.id, m.was.bytes);
      }
    },
  };
}
