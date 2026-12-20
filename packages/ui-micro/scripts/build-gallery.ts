// Bundles the gallery into one HTML file with esbuild.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { MICRO_CSS } from "../src/css";

const here = dirname(fileURLToPath(import.meta.url));

const PAGE_CSS = "body{margin:0;background:var(--mu-bg);"
  + "color:var(--mu-fg)}main{padding:16px;display:grid;gap:32px;"
  + "max-inline-size:60rem;margin-inline:auto}"
  + ".g-spec{display:grid;gap:12px;min-inline-size:0}"
  + ".g-spec h2{margin:0;font:700 1.125rem/1.3 ui-sans-serif,system-ui}"
  + ".g-sample{padding:20px;border:1px solid var(--mu-line);"
  + "border-radius:16px;background:var(--mu-bg);overflow-x:auto;"
  + "display:grid;justify-items:start}"
  + ".g-panel{display:flex;flex-wrap:wrap;gap:8px 16px;color:var(--mu-fg2)}"
  + ".g-field{display:inline-flex;align-items:center;gap:8px;"
  + "min-block-size:44px}"
  + ".g-field input,.g-field select{min-block-size:44px;min-inline-size:44px;"
  + "background:var(--mu-bg);color:var(--mu-fg);"
  + "border:1px solid var(--mu-line);border-radius:8px;font:inherit}"
  + ".g-field input[type=number]{inline-size:6rem}";

/** Writes `<outDir>/index.html` and returns its path. */
export async function buildGallery(outDir: string): Promise<string> {
  const r = await build({ entryPoints: [resolve(here, "../gallery/entry.tsx")],
    bundle: true, write: false, format: "iife", jsx: "automatic",
    minify: true, target: "es2022", define: {
      "process.env.NODE_ENV": '"production"' } });
  const js = r.outputFiles[0]!.text.replace(/<\/script/g, "<\\/script");
  mkdirSync(outDir, { recursive: true });
  const file = join(outDir, "index.html");
  writeFileSync(file, `<!doctype html><html><head><meta charset="utf-8">`
    + `<meta name="viewport" content="width=device-width,initial-scale=1">`
    + `<title>Micro controls</title><style>${MICRO_CSS}${PAGE_CSS}`
    + `</style></head><body><div id="root"></div><script>${js}</script>`
    + `</body></html>`);
  return file;
}
