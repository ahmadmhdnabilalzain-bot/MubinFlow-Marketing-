// What each seeded starter loads that is not copied with it. A starter
// whose pictures or models are missing is not built: an empty frame is
// never shown.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

/** A starter copied into a task: its folder in the packs and where. */
export type Seed = { from: string; to: string };

const names = (root: string, file: string) => {
  const at = path.join(root, file);
  if (!existsSync(at)) return [];
  return [...readFileSync(at, "utf8").matchAll(/name:\s*['"]([\w-]+)['"]/g)]
    .map((m) => m[1]!);
};

export const NEEDS: Record<string, (root: string) => string[]> = {
  "blender-products-starter": (root) => names(root, "src/main.js")
    .flatMap((n) => [`public/models/${n}.glb`,
      `public/models/${n}.light.webp`, `public/posters/${n}.jpg`]),
  "cap-depth-starter": (root) => ["full", "normal",
    ...names(root, "src/config.js")].map((n) => `public/art/${n}.webp`),
  "spatial-starter": () => ["public/stills/hero-phone.jpg",
    "public/stills/hero-desktop.jpg"],
  "cap-perf-starter": () => ["public/models/product.glb",
    "public/poster-wide.webp", "public/poster-tall.webp"],
};

/** The files a seeded starter still lacks, by path in the workspace. */
export function missingFor(root: string, seed: Seed): string[] {
  const starter = seed.from.split("/").find((p) => Object.hasOwn(NEEDS, p));
  if (!starter) return [];
  const base = path.join(root, seed.to);
  return NEEDS[starter]!(base).filter((f) => !existsSync(path.join(base, f)))
    .map((f) => path.posix.join(seed.to || ".", f));
}
