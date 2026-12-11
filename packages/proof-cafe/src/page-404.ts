// The not-found page: one file, both languages, each in its own
// block with its own direction. Assets use root addresses because a
// 404 can be served from any path.
import { COPY } from "./content";
import { BASE, FONTS } from "./styles";
import { PAGES } from "./styles-pages";

export function renderNotFound(): string {
  const block = (l: "en" | "ar"): string => {
    const t = COPY[l];
    return `<section lang="${l}" dir="${t.dir}" class="sec"><div class=` +
      `"wrap"><h1>${t.notFound.h1}</h1><p>${t.notFound.p}</p>` +
      `<p style="margin-block-start:1.5rem"><a class="btn btn-primary" ` +
      `href="/index.html">${t.notFound.back}</a></p></div></section>`;
  };
  return `<!doctype html>
<html lang="en" dir="ltr"><head><meta charset="utf-8">
<title>${COPY.en.notFound.h1} | ${COPY.en.brand}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><link rel="icon" href="data:,">
<style>${FONTS.replaceAll("%R%", "/")}${BASE}${PAGES}</style></head>
<body data-page="404"><main id="main">${block("en")}${block("ar")}</main>
</body></html>`;
}
