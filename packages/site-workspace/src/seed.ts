// A starter from the agent's packs, copied into the workspace byte for
// byte: text, models, images and fonts alike, with its `package.json`
// and lockfile. All fit or none is made, within the starter's caps.
import { WorkspaceRefusal, segmentsOf } from "./confine";
import { WORKSPACE_LIMITS } from "./limits";
import type { PackSource } from "./pack-source";
import type { WorkspaceTree } from "./tree";

export type { PackSource } from "./pack-source";

const FROM = /^[a-z0-9][a-z0-9-]*(\/[A-Za-z0-9._@()[\]-]+)+$/;

export type Seeded = { copied: string[]; skipped: string[] };

/** Files of a starter that draw an object in code (5ad, 4sf, 4tn):
 * modelling scripts, built models and renders of them, and the bake and
 * still scripts that only work on what those build. The starter's
 * camera, loading, lighting and physics code is still copied. */
export const DRAWN_FILES: Record<string, RegExp> = {
  "blender-products-starter": /^(blender\/|public\/(models|posters)\/)/,
  "cap-physics-starter": /^src\/(pile-example\.js|lib\/items\.js)$/,
  "cap-perf-starter": /^public\/poster-\w+\.webp$/,
  "cap-depth-starter": /^public\/art\//,
  "spatial-starter": new RegExp("^(public/stills/|src/scene/(GlassShards|"
    + "FragmentField|shardGeometry)\\.tsx?$)"),
};
const WHY = "objects are never drawn in code: ask the picture seat for a "
  + "generated picture or film, or use a supplied 3D model";

/** Whether a pack file (`<skill>/<starter>/<file>`) draws an object. */
export function drawnFile(path: string): boolean {
  const parts = path.split("/");
  const at = parts.findIndex((p) => Object.hasOwn(DRAWN_FILES, p));
  return at >= 0 && DRAWN_FILES[parts[at]!]!.test(parts.slice(at + 1)
    .join("/"));
}

/** Whether a starter's file may be copied under this name. */
function usable(rel: string): boolean {
  try { segmentsOf(rel); } catch { return false; }
  return !/(^|\/)(node_modules|dist)(\/|$)/.test(rel);
}

/** Copies the files under `from` (`<skill>/<dir>`) into `to`. */
export function seed(tree: WorkspaceTree, packs: PackSource, from: string,
  to?: string): Seeded {
  if (!FROM.test(from) || from.split("/").includes("..")) {
    throw new WorkspaceRefusal("bad-input", "from is `<skill>/<dir>`, "
      + "such as web-developer/templates/spatial-starter");
  }
  const found = packs.files(from);
  if (found === null || found.length === 0) {
    throw new WorkspaceRefusal("not-found", `no files at ${from}: look `
      + "for the starter with glob");
  }
  const ok = (rel: string) => usable(rel) && !drawnFile(`${from}/${rel}`);
  const take = found.filter((f) => ok(f.rel));
  const skipped = found.filter((f) => !ok(f.rel)).map((f) => f.rel);
  if (!take.length) {
    throw new WorkspaceRefusal("bad-input", `${from} is refused: ${WHY}`);
  }
  const L = WORKSPACE_LIMITS;
  const big = take.find((f) => f.bytes > L.maxSeedFileBytes);
  const sum = take.reduce((n, f) => n + f.bytes, 0);
  if (big || sum > L.maxSeedBytes) {
    throw new WorkspaceRefusal("over-size", big
      ? `${big.rel} is over ${L.maxSeedFileBytes} bytes`
      : `the starter is over ${L.maxSeedBytes} bytes`);
  }
  const dest = (rel: string) => to ? `${to.replace(/\/+$/, "")}/${rel}`
    : rel;
  tree.writeSeed(take.map((f) => ({ path: dest(f.rel),
    data: packs.read(from, f.rel) })));
  return { copied: take.map((f) => dest(f.rel)), skipped };
}
