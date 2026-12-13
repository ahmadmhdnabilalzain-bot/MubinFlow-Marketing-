// The repository root, found from a configured folder rather than
// from this file's own address, so a bundler never has to place the
// folders read from it. Set MARKETING_REPO_ROOT to name it outright;
// otherwise the first folder above the working one that holds
// pnpm-workspace.yaml.
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

export function repoRoot(env: NodeJS.ProcessEnv = process.env,
  cwd: string = process.cwd()): string {
  if (env.MARKETING_REPO_ROOT) return resolve(env.MARKETING_REPO_ROOT);
  const start = resolve(/* turbopackIgnore: true */ cwd);
  for (let d = start; ; d = dirname(/* turbopackIgnore: true */ d)) {
    const mark = join(/* turbopackIgnore: true */ d, "pnpm-workspace.yaml");
    if (existsSync(/* turbopackIgnore: true */ mark)) return d;
    if (dirname(/* turbopackIgnore: true */ d) === d) return start;
  }
}
