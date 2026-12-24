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
/** A model of fewer vertices than this is a plain box, ours or not. */
const BOX_VERTICES = 36;
/** How many lacking files one refusal names. */
const NAMED = 12;

/** Files that run or lay out the page: a record never excuses them. */
const CODE = /\.(html?|m?js|cjs|[jt]sx?|mts|cts|css|glsl|frag|vert|wgsl)$/i;
/** A starter's own build and test tools, which make no page. */
const TOOLING = /^(tools\/.+|[^/]+\.mjs)$/;

const toolOf = (seeds: Seed[], file: string) => seeds.some((s) => {
  const rel = s.to ? path.posix.relative(s.to, file) : file;
  return TOOLING.test(rel);
});

type Gltf = {
  meshes?: { primitives: { attributes: { POSITION?: number } }[] }[];
  accessors?: { count: number }[];
};

/** A model with our mark, or so few vertices that it is only a box, so a
 * re-export of the stand-in is caught too. */
function standIn(data: Buffer): boolean {
  if (data.toString("utf8").includes(STAND_IN)) return true;
  const json = data.toString("latin1", 0, 4) === "glTF"
    ? data.toString("utf8", 20, 20 + data.readUInt32LE(12))
    : data.toString("utf8");
  let model: Gltf;
  // Not glTF: it cannot load as a model, so it shows no box.
  try { model = JSON.parse(json) as Gltf; } catch { return false; }
  const prims = model.meshes?.flatMap((m) => m.primitives) ?? [];
  const count = prims.reduce((n, p) =>
    n + (model.accessors?.[p.attributes.POSITION ?? -1]?.count ?? 0), 0);
  return prims.length > 0 && count <= BOX_VERTICES;
}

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
    return { path: f.path, data, text: data.toString("utf8"),
      sha: shaOf(data) };
  });
  const shas = new Map(files.map((f) => [f.path, f.sha]));
  const unchanged = (f: { path: string }) => known.has(shas.get(f.path)!);
  const faults = codeFaults(files, {
    recorded: (f) => unchanged(f)
      && (!CODE.test(f.path) || toolOf(recs.seeds, f.path)),
    listed: unchanged });
  for (const f of files) {
    if (MODEL.test(f.path) && standIn(f.data)) {
      faults.push(`${f.path}: refused, it is the stand-in model; put a `
        + `supplied model with a record in its place, or remove it`);
    }
  }
  const lacks = recs.seeds.flatMap((s) => missingFor(tree.root, s));
  if (lacks.length) faults.push(`the starter needs files that are not `
    + `there, supply each (a picture, film or model with a record): `
    + lacks.slice(0, NAMED).join(", ") + (lacks.length > NAMED
      ? ` and ${lacks.length - NAMED} more, as the starter's README lists`
      : ""));
  if (faults.length) {
    throw new WorkspaceRefusal("refused", faults.slice(0, 20).join("\n"));
  }
}
