// Writes every page, English and Arabic, from the client's source lines
// and our copy. Run: node tools/render-pages.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { SOURCE } from "../src/source.js";
import { COPY, ORDER, LIVE } from "../src/copy.js";
import { sections, footer, preloads } from "./parts.mjs";
import { textBody, contactBody } from "./doc-parts.mjs";
import { esc, head, bar, wrap, hrefOf, fileOf, PAGES, LANGS }
  from "./shell.mjs";
import about from "../src/pages/about.js";
import marketing from "../src/pages/marketing.js";
import contact from "../src/pages/contact.js";
import privacy from "../src/pages/privacy.js";
import terms from "../src/pages/terms.js";

const TEXT = { about, marketing, privacy, terms };

function rail(lang, c, s) {
  return ORDER.map((id, i) => {
    const n = esc(s.sectors[id].name);
    return LIVE[id]
      ? `<li><a href="#${id}" data-station="${i}"><span>${n}</span></a></li>`
      : `<li data-station="${i}" class="soon"><span>${n}</span>`
        + `<small>${esc(c.soon)}</small></li>`;
  }).join("\n      ");
}

function home(lang) {
  const c = COPY[lang], s = SOURCE[lang];
  const meta = { title: c.title, description: c.description,
    shotAlt: c.shotAlt };
  return `${head(lang, "", meta, `${preloads(lang)}\n`)}
<body data-lang="${lang}">
<a class="skip" href="#main">${esc(c.skip)}</a>
<canvas id="stage" aria-hidden="true"></canvas>
<div class="poster" aria-hidden="true"></div>
${bar(lang, s, "")}
<main id="main">
${sections(lang, c, s, rail(lang, c, s), esc)}
</main>
${footer(lang, c, s, esc, SOURCE.social)}
<p class="sr" role="note">${esc(c.scene)}</p>
</body>
</html>
`;
}

function inner(lang, p) {
  const c = COPY[lang], s = SOURCE[lang];
  const pg = p === "contact" ? contact[lang] : TEXT[p][lang];
  const meta = { title: pg.title, description: pg.description,
    shotAlt: c.shotAlt };
  const body = p === "contact" ? contactBody(lang, pg, s) : textBody(pg);
  return `${head(lang, p, meta)}
<body data-lang="${lang}" class="doc-page">
<a class="skip" href="#main">${esc(c.skip)}</a>
${bar(lang, s, p)}
${body}
${footer(lang, c, s, esc, SOURCE.social)}
</body>
</html>
`;
}

for (const lang of LANGS) {
  for (const p of PAGES) {
    const file = fileOf(lang, p);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, wrap(p ? inner(lang, p) : home(lang)));
  }
}
writeFileSync("public/sitemap.xml", sitemap());

function sitemap() {
  const u = (l, p) => `https://mubinflow.ae${hrefOf(l, p)}`;
  const alt = (p) => LANGS.map((l) => `    <xhtml:link rel="alternate" `
    + `hreflang="${l}" href="${u(l, p)}"/>`).join("\n");
  const urls = PAGES.flatMap((p) => LANGS.map((l) => `  <url><loc>${u(l, p)}`
    + `</loc>\n${alt(p)}\n  </url>`));
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`;
}
console.log("pages written");
