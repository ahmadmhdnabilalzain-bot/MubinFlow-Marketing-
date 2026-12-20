// The context the delivery reads licence lines with (rival rows WU-6):
// org/asset-rights.json, and the licence file kept beside each of our own
// fonts. The repository root is found by walking up from where we run
// (or MF_REPO_ROOT). A missing config stops the delivery: no line is
// ever written from nothing.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import type {
  AssetRightsConfig, AssetRightsContext,
} from "@payroll/marketing/marketing";

export function repoRoot(env: Record<string, string | undefined> =
  process.env, from: string = process.cwd()): string {
  if (env.MF_REPO_ROOT) return env.MF_REPO_ROOT;
  for (let d = from, i = 0; i < 6; i++, d = path.dirname(d)) {
    if (existsSync(path.join(d, "org", "asset-rights.json"))) return d;
  }
  throw new Error("org/asset-rights.json was not found: no licence line "
    + "can be written");
}

/** The config and the fonts' licence files of a repository root. */
export function hostRights(root: string = repoRoot()): AssetRightsContext {
  const file = JSON.parse(readFileSync(path.join(root, "org",
    "asset-rights.json"), "utf8")) as AssetRightsConfig
    & { fontDirs: string[] };
  return { config: { routes: file.routes,
    clientSupplied: file.clientSupplied },
  fontText: (font) => {
    for (const d of file.fontDirs) {
      const f = path.join(root, d, `${font}-OFL.txt`);
      if (existsSync(f)) return readFileSync(f, "utf8");
    }
    return null;
  } };
}
