// A host we reach as files: SFTP and cPanel share this. It reads, and
// takes the client's copy; publishing is ./switch.
import type { Backup, HostAdapter, Probe, SiteFile } from "./adapter";
import { HostError } from "./adapter";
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
  /** False where the last read of `path` did not give its bytes. */
  exact?(path: string): boolean;
  /** Size and date of a file a listing showed, where the host says. */
  stamp?(path: string): string | undefined;
};

export type FileHostOptions = {
  type: HostType; platform: string; root: string; ops: FileOps;
  broad: boolean; maxFiles?: number; maxBytes?: number;
};

const join = (a: string, b: string) => `${a.replace(/\/$/, "")}/${b}`;

async function walk(ops: FileOps, dir: string, out: string[],
  cap: number): Promise<void> {
  for (const name of await ops.list(dir)) {
    if (out.length > cap) throw new Error("too many files to back up");
    const p = join(dir, name.replace(/\/$/, ""));
    // our own release folders are no part of their site
    if (/\/mf-[a-z0-9]{16}$/.test(p)) continue;
    if (name.endsWith("/")) await walk(ops, p, out, cap);
    else out.push(p);
  }
}

/** The host answered that it will not give it; a fault on the way or
 * at the host is no answer, and is never taken for an absent file. */
const saidNo = (e: unknown) => e instanceof HostError
  && (e.code === "refused-by-host" || e.code === "not-found");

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
      try { await ops.read(path); return true; } catch (e) {
        if (saidNo(e)) return false;
        throw e;
      }
    }
    dir = join(dir, part);
  }
  return true;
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

const bySwitch = () => new HostError("refused-by-host", "a site on this "
  + "host goes live by the switch, not by writing over files");

export function fileHost(o: FileHostOptions): HostAdapter {
  const cap = o.maxFiles ?? 5000;
  return {
    files: { root: o.root, ops: o.ops },
    type: o.type,
    async probe(): Promise<Probe> {
      const names = await o.ops.list(o.root);
      return { state: "ok", platform: o.platform, broad: o.broad,
        missing: [], why: `${names.length} entries visible` };
    },
    async backup(only?: string[]): Promise<Backup> {
      if (only) return copyOf(o, only);
      const paths: string[] = [];
      await walk(o.ops, o.root, paths, cap);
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
    // nothing of a client's is written over: a site goes live on a
    // host of files by the switch (./switch)
    deploy: async () => { throw bySwitch(); },
    rollback: async () => { throw bySwitch(); },
  };
}
