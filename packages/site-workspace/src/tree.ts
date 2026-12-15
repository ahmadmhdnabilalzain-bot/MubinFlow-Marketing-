// The files of one workspace: text only, confined to the root, and
// held to a count and a size. `node_modules/` and `dist/` are the
// build's: they are not counted and nothing is written there.
import {
  lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync,
} from "node:fs";
import path from "node:path";
import { resolveIn, segmentsOf, WorkspaceRefusal } from "./confine";
import { WORKSPACE_LIMITS, type WorkspaceLimits } from "./limits";

/** Top-level names the build owns. */
const BUILD_OWNED = new Set(["node_modules", "dist"]);
/** Files only the install writes. */
const INSTALL_OWNED = new Set(["package-lock.json",
  "npm-shrinkwrap.json"]);

export type FileRow = { path: string; bytes: number };

const hasNul = (s: string) => s.includes("\0");

export class WorkspaceTree {
  private readonly limits: WorkspaceLimits;

  constructor(readonly root: string,
    limits: Partial<WorkspaceLimits> = {}) {
    this.limits = { ...WORKSPACE_LIMITS, ...limits };
    mkdirSync(root, { recursive: true });
  }

  /** Every counted file, with its size. */
  files(): FileRow[] {
    const out: FileRow[] = [];
    const walk = (dir: string, rel: string) => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        const r = rel === "" ? e.name : `${rel}/${e.name}`;
        if (rel === "" && BUILD_OWNED.has(e.name)) continue;
        const abs = path.join(dir, e.name);
        if (e.isDirectory()) walk(abs, r);
        else if (e.isFile()) out.push({ path: r, bytes: lstatSync(abs).size });
      }
    };
    walk(this.root, "");
    return out.sort((a, b) => a.path.localeCompare(b.path));
  }

  /** Refuses a path the agent may not write. */
  private writable(rel: string): void {
    const segs = segmentsOf(rel);
    const [top] = segs;
    // Compare the normalised path, so "./package-lock.json" or a
    // trailing slash cannot slip past the install-owned names.
    if (BUILD_OWNED.has(top as string)
      || INSTALL_OWNED.has(segs.join("/"))) {
      throw new WorkspaceRefusal("refused", `${top} is made by the `
        + "install and the build; it is not written by hand");
    }
  }

  /** Whether this much more would fit; throws if not. */
  private fit(rel: string, bytes: number, extra = { files: 0, bytes: 0 },
    maxFile = this.limits.maxFileBytes) {
    if (bytes > maxFile) {
      throw new WorkspaceRefusal("over-size", `one file holds at most `
        + `${maxFile} bytes`);
    }
    const all = this.files();
    const had = all.find((f) => f.path === rel);
    const files = all.length + (had ? 0 : 1) + extra.files;
    const total = all.reduce((n, f) => n + f.bytes, 0)
      - (had?.bytes ?? 0) + bytes + extra.bytes;
    if (files > this.limits.maxFiles || total > this.limits.maxBytes) {
      throw new WorkspaceRefusal("over-size", `the workspace holds at most `
        + `${this.limits.maxFiles} files and ${this.limits.maxBytes} bytes`);
    }
  }

  /** Writes one text file, making its folders. */
  write(rel: string, content: string, extra?: { files: number;
    bytes: number }): void {
    if (typeof content !== "string" || hasNul(content)) {
      throw new WorkspaceRefusal("bad-input", "text files only");
    }
    this.writable(rel);
    const abs = resolveIn(this.root, rel);
    this.fit(rel, Buffer.byteLength(content), extra);
    mkdirSync(path.dirname(abs), { recursive: true });
    resolveIn(this.root, rel);
    writeFileSync(abs, content, "utf8");
  }

  /** Writes one file of bytes (an import), inside the same bounds. */
  writeBytes(rel: string, data: Uint8Array): void {
    this.writable(rel);
    const abs = resolveIn(this.root, rel);
    const max = this.limits.maxImportBytes;
    if (data.length > max) {
      throw new WorkspaceRefusal("over-size", `one import holds at most `
        + `${max} bytes`);
    }
    this.fit(rel, data.length, undefined, max);
    mkdirSync(path.dirname(abs), { recursive: true });
    resolveIn(this.root, rel);
    writeFileSync(abs, data);
  }

  /** Writes a set of files, all or none, against the limits. */
  writeAll(rows: { path: string; content: string }[]): void {
    const bytes = rows.reduce((n, r) => n + Buffer.byteLength(r.content), 0);
    const old = new Map(this.files().map((f) => [f.path, f.bytes]));
    const fresh = rows.filter((r) => !old.has(r.path)).length;
    const over = rows.reduce((n, r) => n + (old.get(r.path) ?? 0), 0);
    for (const r of rows) {
      this.writable(r.path);
      segmentsOf(r.path);
      if (hasNul(r.content)) {
        throw new WorkspaceRefusal("bad-input", "text files only");
      }
    }
    const total = this.files().reduce((n, f) => n + f.bytes, 0)
      - over + bytes;
    if (this.files().length + fresh > this.limits.maxFiles
      || total > this.limits.maxBytes) {
      throw new WorkspaceRefusal("over-size", "the files would not fit: "
        + `${this.limits.maxFiles} files, ${this.limits.maxBytes} bytes`);
    }
    for (const r of rows) this.write(r.path, r.content);
  }

  /** Writes a starter's files, bytes as they are, all or none. The
   * lockfile may come this way; nothing in `node_modules` or `dist`. */
  writeSeed(rows: { path: string; data: Buffer }[]): void {
    const old = new Map(this.files().map((f) => [f.path, f.bytes]));
    let bytes = 0;
    let files = 0;
    for (const r of rows) {
      const [top] = segmentsOf(r.path);
      if (BUILD_OWNED.has(top as string)) {
        throw new WorkspaceRefusal("refused", `${top} is not seeded`);
      }
      if (r.data.length > this.limits.maxSeedFileBytes) {
        throw new WorkspaceRefusal("over-size", `${r.path} is over `
          + `${this.limits.maxSeedFileBytes} bytes`);
      }
      bytes += r.data.length - (old.get(r.path) ?? 0);
      files += old.has(r.path) ? 0 : 1;
    }
    const held = this.usage();
    if (held.files + files > this.limits.maxFiles
      || held.bytes + bytes > this.limits.maxBytes) {
      throw new WorkspaceRefusal("over-size", "the starter would not "
        + `fit: ${this.limits.maxFiles} files, ${this.limits.maxBytes} `
        + "bytes");
    }
    for (const r of rows) {
      const abs = resolveIn(this.root, r.path);
      mkdirSync(path.dirname(abs), { recursive: true });
      resolveIn(this.root, r.path);
      writeFileSync(abs, r.data);
    }
  }

  /** Reads one text file (a built file of `dist/` too). */
  read(rel: string): string {
    const abs = resolveIn(this.root, rel);
    let st;
    try { st = lstatSync(abs); } catch {
      throw new WorkspaceRefusal("not-found", "no such file");
    }
    if (!st.isFile()) throw new WorkspaceRefusal("not-found", "no such file");
    if (segmentsOf(rel)[0] === "node_modules") {
      throw new WorkspaceRefusal("refused", "node_modules is not read");
    }
    if (st.size > this.limits.maxFileBytes) {
      throw new WorkspaceRefusal("over-size", "too large to read whole");
    }
    const text = readFileSync(abs, "utf8");
    if (hasNul(text)) {
      throw new WorkspaceRefusal("bad-input", "not a text file");
    }
    return text;
  }

  /** Removes one file, or a folder with its files. */
  remove(rel: string): void {
    this.writable(rel);
    const abs = resolveIn(this.root, rel);
    try { lstatSync(abs); } catch {
      throw new WorkspaceRefusal("not-found", "no such file");
    }
    rmSync(abs, { recursive: true, force: true });
  }

  /** The files under a folder (all if none), at most `maxListed`. */
  list(dir?: string): { files: FileRow[]; more: number } {
    const prefix = dir === undefined ? "" : `${segmentsOf(dir).join("/")}/`;
    if (dir !== undefined) resolveIn(this.root, dir);
    const all = this.files().filter((f) => f.path.startsWith(prefix));
    return { files: all.slice(0, this.limits.maxListed),
      more: Math.max(0, all.length - this.limits.maxListed) };
  }

  /** Files and bytes now held. */
  usage(): { files: number; bytes: number } {
    const f = this.files();
    return { files: f.length, bytes: f.reduce((n, x) => n + x.bytes, 0) };
  }
}
