import { isAbsolute, relative } from "node:path";

/** True when `dir` (a real path) lies outside `repo` (a real path):
 * a folder inside it named like `..x` is inside. */
export function outside(repo: string, dir: string): boolean {
  const rel = relative(repo, dir);
  return rel === ".." || rel.startsWith("../") || isAbsolute(rel);
}
