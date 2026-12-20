// Writes en/index.html and ar/index.html from the content modules.
// Run by `npm run build` and `npm run dev`; the outputs are not in git.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { page } from "../src/render/page.js";
import { wrap } from "../src/render/wrap.js";
import { en } from "../src/content/en.js";
import { ar } from "../src/content/ar.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
for (const t of [en, ar]) {
  const dir = join(root, t.lang);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), wrap(page(t)));
}
writeFileSync(join(root, "index.html"), [
  '<!doctype html><meta charset="utf-8">',
  '<meta http-equiv="refresh" content="0; url=/en/">',
  '<link rel="canonical" href="https://mubinflow.ae/en/">',
].join("\n"));
console.log("rendered en/ and ar/");
