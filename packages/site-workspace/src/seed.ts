// A starter from the agent's packs, copied into the workspace. The
// packs are read through the same read-only access the runner gives
// the agent; only text files are taken, and all fit or none is made.
import path from "node:path";
import { WorkspaceRefusal } from "./confine";
import type { WorkspaceTree } from "./tree";

/** What `PackAccess` of the runner gives, and nothing more. */
export type PackSource = {
  glob(pattern: string): string[];
  read(virtual: string, offset?: number, limit?: number): string;
};

const TEXT_EXT = new Set([".html", ".css", ".js", ".jsx", ".mjs", ".cjs",
  ".ts", ".tsx", ".json", ".md", ".svg", ".txt", ".glsl", ".vert", ".frag",
  ".wgsl", ".yml", ".yaml", ".xml"]);
const FROM = /^[a-z0-9][a-z0-9-]*(\/[A-Za-z0-9._@()[\]-]+)+$/;
/** The most lines of one starter file read (a whole file, in effect). */
const WHOLE = 1_000_000;

export type Seeded = { copied: string[]; skipped: string[] };

/** Copies the files under `from` (`<skill>/<dir>`) into `to`. */
export function seed(tree: WorkspaceTree, packs: PackSource, from: string,
  to?: string): Seeded {
  if (!FROM.test(from) || from.split("/").includes("..")) {
    throw new WorkspaceRefusal("bad-input", "from is `<skill>/<dir>`, "
      + "such as web-developer/templates/spatial-starter");
  }
  const found = packs.glob(`${from}/**/*`);
  if (found.length === 0) {
    throw new WorkspaceRefusal("not-found", `no files at ${from}: look `
      + "for the starter with glob");
  }
  if (found.length >= 500) {
    throw new WorkspaceRefusal("over-size", "that starter is too large");
  }
  const rows: { path: string; content: string }[] = [];
  const skipped: string[] = [];
  for (const v of found) {
    const rel = v.slice(from.length + 1);
    const ext = path.extname(rel).toLowerCase();
    if (!TEXT_EXT.has(ext) && rel !== ".gitignore") {
      skipped.push(rel);
      continue;
    }
    rows.push({ path: to ? `${to.replace(/\/+$/, "")}/${rel}` : rel,
      content: packs.read(v, 1, WHOLE) });
  }
  tree.writeAll(rows);
  return { copied: rows.map((r) => r.path), skipped };
}
