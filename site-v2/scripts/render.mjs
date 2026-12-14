// Writes en/index.html and ar/index.html from the content modules.
// Run by `npm run build` and `npm run dev`; the outputs are not in git.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { page } from "../src/render/page.js";
import { en } from "../src/content/en.js";
import { ar } from "../src/content/ar.js";

// Every line stays within 80 characters (repo rule). A space in HTML may
// always become a newline, so long lines are broken at a space.
function wrap(html, max = 80) {
  return html.split("\n").map((line) => {
    const out = [];
    let rest = line;
    while (rest.length > max) {
      let at = rest.lastIndexOf(" ", max);
      if (at < 1) at = rest.indexOf(" ", max);
      if (at < 1) break;
      out.push(rest.slice(0, at));
      rest = rest.slice(at + 1);
    }
    out.push(rest);
    return out.join("\n");
  }).join("\n");
}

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
