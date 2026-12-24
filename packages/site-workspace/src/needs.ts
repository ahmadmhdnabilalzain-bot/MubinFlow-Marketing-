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

const text = (root: string, file: string) => {
  const at = path.join(root, file);
  return existsSync(at) ? readFileSync(at, "utf8") : "";
};

/** The local pictures the page's own `src` attributes ask for, under
 * the folder the build serves them from. */
const pictured = (dir: string) => (root: string) =>
  [...text(root, "index.html")
    .matchAll(/\ssrc="\/?(assets\/generated\/[^"]+)"/g)]
    .map((m) => `${dir}${m[1]!}`);

/** The file of every picture slot, which a page hides when it is gone. */
function slotFiles(root: string): string[] {
  const json = text(root, "src/slots.json");
  if (!json) return [];
  const { slots } = JSON.parse(json) as
    { slots: Record<string, { file: string }> };
  return Object.values(slots).map((s) => `assets/generated/${s.file}`);
}

/** The count file the frame set writes, every frame of each set in both
 * formats the page may ask for (AVIF, or WebP where AVIF is not
 * supported), and the stills. */
function sequenceFiles(root: string): string[] {
  const counted = text(root, "public/seq/set.json");
  const counts = (counted ? JSON.parse(counted) : {}) as
    { desk?: number; phone?: number };
  const sets = text(root, "src/seq.js")
    .matchAll(/['"]?([\w-]+)['"]?:\s*\{\s*n:\s*(\d+)/g);
  const frames = [...sets].flatMap(([, set, n]) =>
    Array.from({ length: counts[set === "phone" ? "phone" : "desk"]
      ?? Number(n) }, (_, i) =>
      `public/seq/${set}/f${String(i).padStart(3, "0")}`)
      .flatMap((f) => [`${f}.avif`, `${f}.webp`]));
  const stills = [...text(root, "src/stills.js")
    .matchAll(/\[(\d+),\s*\d+\]/g)].flatMap(([, id]) =>
    [`public/seq/still/desk-${id}.webp`,
      `public/seq/still/phone-${id}.webp`]);
  return [...frames, ...stills];
}

export const NEEDS: Record<string, (root: string) => string[]> = {
  "blender-products-starter": (root) => names(root, "src/main.js")
    .flatMap((n) => [`public/models/${n}.glb`,
      `public/models/${n}.light.webp`, `public/posters/${n}.jpg`]),
  "cap-scrollseq-starter": sequenceFiles,
  "domgl-starter": pictured(""),
  "kinetic-starter": pictured("public/"),
  "imagery-starter": slotFiles,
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
