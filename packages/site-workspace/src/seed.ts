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
  const take = found.filter((f) => usable(f.rel));
  const skipped = found.filter((f) => !usable(f.rel)).map((f) => f.rel);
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
