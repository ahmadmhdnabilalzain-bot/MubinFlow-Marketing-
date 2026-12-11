import path from "node:path";
import { fileURLToPath } from "node:url";

/** Git ignores this folder (see the root .gitignore). */
export function defaultCache(): string {
  const here = path.dirname(fileURLToPath(import.meta.url));
  return path.resolve(here, "..", ".asset-cache");
}
