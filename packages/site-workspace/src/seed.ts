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

/** Starters whose scene is made of objects drawn in code (5ad, 4sf,
 * 4tn): not copied, and why. */
export const DRAWN_STARTERS: Record<string, string> = {
  "blender-products-starter": "its bottle, lantern and phone are "
    + "modelled by script",
  "cap-physics-starter": "its pile of things is built from shapes",
  "cap-perf-starter": "its hero object is built from shapes",
  "spatial-starter": "its faceted shards are built from shapes",
};
const WHY = "objects are never drawn in code: ask the picture seat for a "
  + "generated picture or film, or use a supplied 3D model";
/** A starter's sample pictures of places drawn in code stay behind. */
const DRAWN_SAMPLES = /^public\/art\//;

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
  const starter = from.split("/").find((s) => Object.hasOwn(DRAWN_STARTERS, s));
  if (starter) {
    throw new WorkspaceRefusal("bad-input", `${starter} is refused: `
      + `${DRAWN_STARTERS[starter]}; ${WHY}`);
  }
  const found = packs.files(from);
  if (found === null || found.length === 0) {
    throw new WorkspaceRefusal("not-found", `no files at ${from}: look `
      + "for the starter with glob");
  }
  const sample = from.endsWith("/cap-depth-starter");
  const ok = (rel: string) => usable(rel)
    && !(sample && DRAWN_SAMPLES.test(rel));
  const take = found.filter((f) => ok(f.rel));
  const skipped = found.filter((f) => !ok(f.rel)).map((f) => f.rel);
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
