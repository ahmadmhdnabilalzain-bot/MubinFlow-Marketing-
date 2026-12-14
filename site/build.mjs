// Builds the static site into dist/. No framework, no client script.
import fs from "node:fs";
import path from "node:path";
import { en } from "./content/en.mjs";
import { ar } from "./content/ar.mjs";
import { PATHS } from "./lib/html.mjs";
import { shell } from "./lib/layout.mjs";
import * as P from "./lib/pages.mjs";

const OUT = path.resolve("dist");
const write = (rel, text) => {
  const f = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, text);
};

const BODY = { home: (c) => P.home(c), services: (c) => P.services(c),
  how: (c) => P.how(c), about: (c) => P.about(c),
  contact: (c) => P.contact(c), terms: (c) => P.legal(c, "terms"),
  privacy: (c) => P.legal(c, "privacy") };

function meta(c, page) {
  if (page === "home") return [c.name, c.hero.lead];
  const t = c[page === "how" ? "how" : page];
  return [t.title, t.lead ?? t.h1];
}

function pages(c) {
  const font = c.lang === "ar" ? "arabic" : "latin";
  for (const page of Object.keys(PATHS)) {
    const [title, desc] = meta(c, page);
    write(`${c.lang}/${PATHS[page]}index.html`,
      shell(c, page, title, desc, BODY[page](c), font));
  }
}

function chooser() {
  const a = (c) => `<a class="btn" href="/${c.lang}/" lang="${c.lang}">`
    + `${c.langName}</a>`;
  write("index.html", `<!doctype html><html lang="en"><head>`
    + `<meta charset="utf-8"><meta name="viewport" `
    + `content="width=device-width,initial-scale=1">`
    + `<title>${en.name}</title><meta name="description" `
    + `content="${en.hero.lead}"><meta name="robots" `
    + `content="noindex,nofollow"><link rel="icon" `
    + `href="/assets/brand/favicon.svg"><link rel="stylesheet" `
    + `href="/assets/site.css"></head><body><main class="chooser">`
    + `<div><h1>${en.name}</h1><div class="cta-row">${a(en)}${a(ar)}`
    + `</div></div></main></body></html>`);
}

function assets() {
  const css = fs.readdirSync("css").sort().map((f) =>
    fs.readFileSync(path.join("css", f), "utf8")).join("\n")
    .replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*\n\s*/g, "");
  write("assets/site.css", css);
  fs.cpSync("public/brand", path.join(OUT, "assets/brand"),
    { recursive: true });
  const fonts = "node_modules/@fontsource";
  const copy = (pkg, set, w, name) => fs.cpSync(
    `${fonts}/${pkg}/files/${pkg}-${set}-${w}-normal.woff2`,
    path.join(OUT, `assets/fonts/${name}-${w}.woff2`));
  for (const w of [400, 600]) {
    copy("ibm-plex-sans", "latin", w, "latin");
    copy("ibm-plex-sans-arabic", "arabic", w, "arabic");
  }
}

fs.rmSync(OUT, { recursive: true, force: true });
pages(en); pages(ar); chooser(); assets();
console.log("built", OUT);
