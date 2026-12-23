// Builds the demo page the browser tests and the capture open: the
// element bundled with esbuild into one HTML file.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { build } from "esbuild";

export async function buildIndexPage(dir: string): Promise<string> {
  const entry = new URL("./page-entry.tsx", import.meta.url).pathname;
  const out = await build({ entryPoints: [entry], bundle: true,
    write: false, format: "iife", jsx: "automatic", minify: true,
    define: { "process.env.NODE_ENV": '"production"' } });
  const js = out.outputFiles[0]!.text.replace(/<\/script/g, "<\\/script");
  mkdirSync(dir, { recursive: true });
  const file = join(dir, "index-views.html");
  writeFileSync(file, `<!doctype html><meta charset="utf-8">`
    + `<meta name="viewport" content="width=device-width,initial-scale=1">`
    + `<title>Index views</title><div id="root"></div>`
    + `<script>${js}</script>`);
  return file;
}
