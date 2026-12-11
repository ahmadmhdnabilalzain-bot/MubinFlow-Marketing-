// Builds the site into dist/: pages in both languages, the client
// bundle, the bag model, and the fonts copied from their packages.
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { buildBag } from "../src/bag-model";
import { COPY, type Lang } from "../src/content";
import { PAGE_LIST, FILE } from "../src/files";
import { writeGlb } from "../src/glb";
import { MATS } from "../src/materials";
import { renderNotFound } from "../src/page-404";
import { renderPage } from "../src/pages";

const here = dirname(fileURLToPath(import.meta.url));
export const DEFAULT_OUT = join(here, "..", "dist");
const req = createRequire(import.meta.url);

const FONT_FILES: [string, string][] = [
  ["fraunces", "fraunces-latin-wght-normal"],
  ["inter", "inter-latin-wght-normal"],
  ["noto-kufi-arabic", "noto-kufi-arabic-arabic-wght-normal"],
  ["noto-sans-arabic", "noto-sans-arabic-arabic-wght-normal"],
  ["noto-kufi-arabic", "noto-kufi-arabic-latin-wght-normal"],
  ["noto-sans-arabic", "noto-sans-arabic-latin-wght-normal"],
];

function fonts(OUT: string): void {
  mkdirSync(join(OUT, "fonts"), { recursive: true });
  for (const [pkg, file] of FONT_FILES) {
    const dir = dirname(
      req.resolve(`@fontsource-variable/${pkg}/package.json`));
    copyFileSync(join(dir, "files", `${file}.woff2`),
      join(OUT, "fonts", `${file}.woff2`));
  }
}

export async function buildSite(OUT = DEFAULT_OUT): Promise<string> {
  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(join(OUT, "ar"), { recursive: true });
  await build({ entryPoints: [join(here, "..", "src", "client.ts")],
    outdir: OUT, bundle: true, format: "esm", splitting: true,
    minify: true, target: "es2022", platform: "browser",
    logLevel: "error" });
  for (const lang of Object.keys(COPY) as Lang[]) {
    for (const p of PAGE_LIST) {
      const dir = lang === "ar" ? join(OUT, "ar") : OUT;
      writeFileSync(join(dir, FILE[p]), renderPage(lang, p));
    }
  }
  writeFileSync(join(OUT, "404.html"), renderNotFound());
  writeFileSync(join(OUT, "bag.glb"), writeGlb(buildBag(), MATS));
  fonts(OUT);
  return OUT;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log("built", await buildSite());
}
