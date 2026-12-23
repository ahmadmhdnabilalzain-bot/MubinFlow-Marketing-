// The HTML of the set-up guide pages (LEDGER 4rx): plain pages with
// their style inline and no script, so they open offline from the
// unzipped folder. Arabic pages are right to left.
export type Dir = "ltr" | "rtl";
export type Lang = "en" | "ar";

const ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;",
  ">": "&gt;", '"': "&quot;" };
export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ESC[c] ?? c);

/** Text with `names` and `buttons` set as left-to-right code. */
export function inline(s: string): string {
  return s.split("`").map((part, i) => i % 2 === 1
    ? `<code dir="ltr">${esc(part)}</code>` : esc(part)).join("");
}

const CSS = [
  "body{margin:0;font:1.05rem/1.7 system-ui,'Segoe UI',Tahoma,sans-serif;",
  "color:#1b1b1f;background:#fbfaf8}",
  "main{max-width:44rem;margin:0 auto;padding:1.5rem 1rem 3rem}",
  "h1{font-size:1.7rem;line-height:1.3}h2{font-size:1.25rem;margin-top:2rem}",
  "a{color:#0b5cab}code{background:#eee9e1;border-radius:4px;",
  "padding:0 .3em;font-size:.95em;unicode-bidi:isolate}",
  "li{margin:.5rem 0}nav,.next{font-size:.95rem}",
  ".note{border-inline-start:4px solid #c8a24a;background:#f4efe3;",
  "padding:.5rem 1rem}.src{font-size:.85rem;word-break:break-all}",
].join("\n");

export type Link = { href: string; text: string; lang?: string };
export type Section = { heading: string; items: readonly string[];
  ordered?: boolean };
export type PageIn = { lang: Lang; dir: Dir; title: string;
  intro?: string; nav: readonly Link[]; banner?: string;
  sections: readonly Section[];
  after?: readonly string[]; next?: { label: string; to: Link[] } };

const a = (l: Link) => `<a href="${esc(l.href)}"`
  + `${l.lang ? ` lang="${l.lang}"` : ""}>${esc(l.text)}</a>`;
const list = (items: readonly string[], ordered = false) => {
  const t = ordered ? "ol" : "ul";
  return `<${t}>\n${items.map((i) => `<li>${i}</li>`).join("\n")}\n</${t}>`;
};
export const section = (s: Section) => [`<h2>${esc(s.heading)}</h2>`,
  list(s.items, s.ordered)].join("\n");
export const linkList = (heading: string, id: string,
  links: readonly Link[]) => [`<h2 id="${id}">${esc(heading)}</h2>`,
  list(links.map(a))].join("\n");

/** One full page. */
export function renderPage(p: PageIn, extra: string[] = []): string {
  const body = [
    `<nav>${p.nav.map(a).join(" | ")}</nav>`,
    ...(p.banner ? [`<p class="note">${esc(p.banner)}</p>`] : []),
    `<h1>${esc(p.title)}</h1>`,
    ...(p.intro ? [`<p>${inline(p.intro)}</p>`] : []),
    ...extra, ...p.sections.map(section), ...(p.after ?? []),
    ...(p.next ? [`<p class="next">${esc(p.next.label)} `
      + `${p.next.to.map(a).join(" | ")}</p>`] : []),
  ];
  return ["<!doctype html>", `<html lang="${p.lang}" dir="${p.dir}">`,
    "<head>", '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    `<title>${esc(p.title)}</title>`, `<style>\n${CSS}\n</style>`,
    "</head>", "<body>", "<main>", ...body, "</main>", "</body>",
    "</html>", ""].join("\n");
}
