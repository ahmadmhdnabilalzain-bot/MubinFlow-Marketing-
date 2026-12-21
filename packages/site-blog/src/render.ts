// The blog's pages as plain HTML. A page has the direction of its own
// language: Arabic reads right to left, set on the page, on the body
// and on every list item, so a mixed index keeps each post's direction.
import { clientLine, shownLang } from "../../../org/client-arabic/lines";
import type { Lang, Post } from "./post";
import { feedPath, indexPath, type BlogSite, postPath } from "./site";

export const esc = (s: string): string => s.replace(/&/g, "&amp;")
  .replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
  .replace(/'/g, "&#39;");

export const langTag = (l: Lang): string => l === "ar" ? "ar-AE" : "en-AE";
export const dirOf = (l: Lang): "rtl" | "ltr" => l === "ar" ? "rtl" : "ltr";
const BLOG_WORD = (l: Lang): string => clientLine("site-blog.blog")[l];
// the words around the posts read Arabic only once their group is
// gated (4me); lang and dir say what the words really are
const words = (l: Lang): Lang => shownLang(l, "site-blog.blog");

const CSS = "body{font-family:system-ui,'Noto Naskh Arabic','Segoe UI',"
  + "Tahoma,sans-serif;max-width:42rem;margin-inline:auto;padding:1rem;"
  + "line-height:1.7}header{margin-block-end:1.5rem}"
  + "li{margin-block-end:1rem}.meta{color:#555}";

const head = (site: BlogSite, lang: Lang, title: string, desc: string,
  canonical: string, preview: boolean): string => [
  "<!doctype html>",
  `<html lang="${langTag(lang)}" dir="${dirOf(lang)}">`,
  '<head><meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width, initial-scale=1">',
  `<title>${esc(title)}</title>`,
  `<meta name="description" content="${esc(desc)}">`,
  preview ? '<meta name="robots" content="noindex, nofollow">'
    : `<link rel="canonical" href="${esc(site.baseUrl + canonical)}">`,
  `<link rel="alternate" type="application/atom+xml" `
    + `href="${esc(site.baseUrl + feedPath(site))}" `
    + `title="${esc(site.name)}">`,
  `<style>${CSS}</style></head>`].join("\n");

const nav = (site: BlogSite, lang: Lang): string => `<header `
  + `lang="${langTag(words(lang))}" dir="${dirOf(words(lang))}"><a href="/">`
  + `<bdi>${esc(site.name)}</bdi></a> · <a href="${indexPath(site)}">`
  + `${BLOG_WORD(lang)}</a></header>`;

const day = (at: string) => at.slice(0, 10);

/** One post as a page. `preview` marks it noindex: the client's copy. */
export function renderPost(
  site: BlogSite, p: Post, preview = false,
): string {
  return [head(site, p.lang, `${p.title} | ${site.name}`, p.summary,
    postPath(site, p.slug), preview),
  `<body dir="${dirOf(p.lang)}">`, nav(site, p.lang), "<main><article>",
  `<h1>${esc(p.title)}</h1>`,
  `<p class="meta"><bdi>${esc(p.author)}</bdi> · `
    + `<time datetime="${esc(p.at)}">${day(p.at)}</time></p>`,
  ...p.paragraphs.map((t) => `<p>${esc(t)}</p>`),
  "</article></main></body></html>", ""].join("\n");
}

/** Newest first, then by address, so the order never wobbles. */
export const newestFirst = (posts: readonly Post[]): Post[] =>
  [...posts].sort((a, b) => Date.parse(b.at) - Date.parse(a.at)
    || (a.slug < b.slug ? -1 : 1));

/** The list of posts. The page takes the site's language; each item
 * carries its own language and direction. */
export function renderIndex(site: BlogSite, posts: readonly Post[]): string {
  const items = newestFirst(posts).map((p) => `<li lang="${langTag(p.lang)}"`
    + ` dir="${dirOf(p.lang)}"><a href="${postPath(site, p.slug)}">`
    + `<bdi>${esc(p.title)}</bdi></a>`
    + `<p>${esc(p.summary)}</p><p class="meta">${day(p.at)}</p></li>`);
  const w = words(site.lang);
  return [head(site, w, `${BLOG_WORD(w)} | ${site.name}`,
    `${BLOG_WORD(w)} ${site.name}`, indexPath(site), false),
  `<body dir="${dirOf(w)}">`, nav(site, site.lang),
  `<main><h1>${BLOG_WORD(w)}</h1>`, ...(items.length ? ["<ul>",
    ...items, "</ul>"] : [`<p>${esc(clientLine("site-empty.blogNone")
    [w])}</p>`]), "</main></body></html>", ""].join("\n");
}
