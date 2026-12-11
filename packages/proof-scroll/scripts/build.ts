// Builds the proof site into dist/: both pages, the bundle, 48 frames
// drawn in code, and the OFL fonts copied from node_modules (never
// committed).
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { AR, EN } from "../src/copy";
import { FRAMES, frameSvg } from "../src/frames";
import { page } from "../src/page";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export const OUT = join(root, "dist");
const font = (pkg: string, file: string) =>
  join(root, "node_modules", "@fontsource", pkg, "files", file);
const FONT_FILES: [string, string, string][] = [
  ["cormorant-garamond", "cormorant-garamond-latin-500-normal.woff2",
    "cormorant-500.woff2"],
  ["cormorant-garamond", "cormorant-garamond-latin-400-normal.woff2",
    "cormorant-400.woff2"],
  ["amiri", "amiri-arabic-400-normal.woff2", "amiri-400.woff2"],
  ["amiri", "amiri-arabic-700-normal.woff2", "amiri-700.woff2"],
];

export async function buildSite(): Promise<string> {
  for (const d of ["frames", "fonts", "ar"]) {
    mkdirSync(join(OUT, d), { recursive: true });
  }
  await build({ entryPoints: [join(root, "src", "main.ts")],
    outfile: join(OUT, "main.js"), bundle: true, format: "esm",
    minify: true, target: "es2022", platform: "browser",
    logLevel: "error" });
  for (let i = 0; i < FRAMES; i++) {
    writeFileSync(join(OUT, "frames",
      `f-${String(i).padStart(3, "0")}.svg`), frameSvg(i));
  }
  for (const [pkg, from, to] of FONT_FILES) {
    copyFileSync(font(pkg, from), join(OUT, "fonts", to));
  }
  writeFileSync(join(OUT, "index.html"), page(EN));
  writeFileSync(join(OUT, "ar", "index.html"), page(AR));
  return OUT;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log("built", await buildSite());
}
