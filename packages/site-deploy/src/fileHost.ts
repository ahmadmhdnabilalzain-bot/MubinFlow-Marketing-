// A host we reach as files: SFTP and cPanel share this. The backup is
// every file read; a deploy writes files; a rollback puts the old
// bytes back and removes what the deploy created. Nothing is deleted
// that the backup does not hold.
import type {
  Backup, Deployed, HostAdapter, Probe, Restore, SiteFile, Target,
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
  /** False where `read` would not give the bytes as they are. */
  faithful?(path: string): boolean;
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
    async backup(): Promise<Backup> {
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
      const made = () => ({ id: `${target}-${all.length}`, target,
        created, url: "" });
      for (const f of all) {
        created.push(f.path);
        try { await o.ops.write(pathOf(target, f.path), f.bytes); }
        catch (e) {
          throw new PartialDeploy(e instanceof HostError ? e.code
            : "host-error", e instanceof Error ? e.message : "fault",
          made());
        }
      }
      return made();
    },
    async rollback(r: Restore): Promise<void> {
      const had = new Map(r.backup.files.map((f) => [f.path, f.bytes]));
      for (const p of r.deployed.created) {
        const old = r.deployed.target === "live" ? had.get(p) : undefined;
        const path = pathOf(r.deployed.target, p);
        if (old) await o.ops.write(path, old);
        // theirs was there and was not copied: ours stays, not a gap
        else if (r.deployed.target === "live"
          && r.backup.uncopied?.includes(p)) continue;
        else await removeIfThere(o.ops, o.root, path);
      }
    },
  };
}
