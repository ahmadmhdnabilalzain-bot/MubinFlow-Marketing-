// The last door before a build makes files: every source the agent wrote
// and each starter's page code are checked by the one code check, and
// each starter must have the pictures and models it loads. A picture,
// film, model or font with a record is a file, not code.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, renameSync, writeFileSync }
  from "node:fs";
import path from "node:path";
import { codeFaults } from "../../../tools/lib/code-look.mjs";
import { WorkspaceRefusal } from "./confine";
import { missingFor, type Seed } from "./needs";
import type { WorkspaceTree } from "./tree";

export type Records = { sha: string[]; seeds: Seed[] };

/** The mark inside our stand-in model; a page holding it is not built. */
const STAND_IN = "mubinflow-stand-in";
const MODEL = /\.(glb|gltf)$/i;

/** Files that run or lay out the page: a record never excuses them. */
const CODE = /\.(html?|m?js|cjs|[jt]sx?|mts|cts|css|glsl|frag|vert|wgsl)$/i;
/** A starter's own build and test tools, which make no page. */
const TOOLING = /^(tools\/.+|[^/]+\.mjs)$/;

const toolOf = (seeds: Seed[], file: string) => seeds.some((s) => {
  const rel = s.to ? path.posix.relative(s.to, file) : file;
  return TOOLING.test(rel);
});

const fileOf = (home: string) => path.join(home, "records.json");

export const shaOf = (data: Uint8Array) =>
  createHash("sha256").update(data).digest("hex");

export function readRecords(home: string): Records {
  return existsSync(fileOf(home))
    ? JSON.parse(readFileSync(fileOf(home), "utf8")) as Records
    : { sha: [], seeds: [] };
}

export function record(home: string, sha: string[], seed?: Seed) {
  const had = readRecords(home);
  const next = { sha: [...new Set([...had.sha, ...sha])],
    seeds: seed ? [...had.seeds, seed] : had.seeds };
  writeFileSync(`${fileOf(home)}.tmp`, JSON.stringify(next));
  renameSync(`${fileOf(home)}.tmp`, fileOf(home));
}

/** Refuses the build when agent code draws a thing or a starter lacks a
 * picture it loads; every reason is named. */
export function lookBeforeBuild(tree: WorkspaceTree, home: string) {
  const recs = readRecords(home);
  const known = new Set(recs.sha);
  const files = tree.files().filter((f) =>
    !/(^|\/)(node_modules|dist)(\/|$)/.test(f.path)).map((f) => {
    const data = readFileSync(path.join(tree.root, f.path));
    return { path: f.path, text: data.toString("utf8"), sha: shaOf(data) };
  });
  const shas = new Map(files.map((f) => [f.path, f.sha]));
  const unchanged = (f: { path: string }) => known.has(shas.get(f.path)!);
  const faults = codeFaults(files, {
    recorded: (f) => unchanged(f)
      && (!CODE.test(f.path) || toolOf(recs.seeds, f.path)),
    listed: unchanged });
  for (const f of files) {
    if (MODEL.test(f.path) && f.text.includes(STAND_IN)) {
      faults.push(`${f.path}: refused, it is the stand-in model; put a `
        + `supplied model with a record in its place, or remove it`);
    }
  }
  const lacks = recs.seeds.flatMap((s) => missingFor(tree.root, s));
  if (lacks.length) faults.push(`the starter needs files that are not `
    + `there, supply each (a picture, film or model with a record): `
    + lacks.join(", "));
  if (faults.length) {
    throw new WorkspaceRefusal("refused", faults.slice(0, 20).join("\n"));
  }
}
