// Bundles the gallery page with esbuild into one HTML file.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = dirname(fileURLToPath(import.meta.url));
const PAGE_CSS = "body{margin:0}"
  + ".gal-item:not(:only-child){border-block-end:2px dashed #8884}"
  + ".gal-label{font:600 12px/1 ui-monospace,monospace;padding:6px 10px;"
  + "background:#8882;margin:0}";

/** Writes `<outDir>/index.html` and returns its path. */
export async function buildGallery(outDir: string): Promise<string> {
  mkdirSync(outDir, { recursive: true });
  const r = await build({
    entryPoints: [resolve(here, "../gallery/page.tsx")], bundle: true,
    write: false, minify: true, format: "iife", platform: "browser",
    jsx: "automatic", target: "es2022",
    define: { "process.env.NODE_ENV": '"production"' },
  });
  const js = r.outputFiles[0]!.text.replace(/<\/script/g, "<\\/script");
  const html = `<!doctype html><html><head><meta charset="utf-8">`
    + `<meta name="viewport" content="width=device-width,initial-scale=1">`
    + `<title>MubinFlow marketing components</title>`
    + `<style>${PAGE_CSS}</style></head><body><div id="app"></div>`
    + `<script>${js}</script></body></html>`;
  const file = join(outDir, "index.html");
  writeFileSync(file, html);
  return file;
}
