// The blog's Atom feed, and a check of it. The check reads the feed
// the way a feed reader would: well-formed, every entry whole, dates
// in the RFC 3339 form, addresses absolute and unique.
import type { Post } from "./post";
import { esc, langTag, newestFirst } from "./render";
import { feedPath, folderOf, type BlogSite, postPath } from "./site";

const NS = "http://www.w3.org/2005/Atom";

/** The feed of a blog. With no post yet its `updated` is `asOf` (the
 * moment the blog was opened) or, with none given, the Unix epoch: an
 * Atom feed always has one, and nothing is newer than an empty blog. */
export function renderFeed(site: BlogSite, posts: readonly Post[],
  asOf = "1970-01-01T00:00:00Z"): string {
  const list = newestFirst(posts);
  const entries = list.map((p) => [
    `<entry xml:lang="${langTag(p.lang)}">`,
    `<id>${esc(site.baseUrl + postPath(site, p.slug))}</id>`,
    `<title>${esc(p.title)}</title>`,
    `<link rel="alternate" href="${esc(site.baseUrl
      + postPath(site, p.slug))}"/>`,
    `<updated>${esc(p.at)}</updated>`,
    `<author><name>${esc(p.author)}</name></author>`,
    `<summary>${esc(p.summary)}</summary>`, "</entry>"].join("\n"));
  return ['<?xml version="1.0" encoding="utf-8"?>',
    `<feed xmlns="${NS}" xml:lang="${langTag(site.lang)}">`,
    `<id>${esc(`${site.baseUrl}/${folderOf(site)}/`)}</id>`,
    `<title>${esc(site.name)}</title>`,
    `<updated>${esc(list[0]?.at ?? asOf)}</updated>`,
    `<link rel="self" href="${esc(site.baseUrl + feedPath(site))}"/>`,
    `<link rel="alternate" href="${esc(`${site.baseUrl}/`
      + `${folderOf(site)}/`)}"/>`, ...entries, "</feed>", ""].join("\n");
}

const RFC3339 = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(Z|[+-]\d{2}:\d{2})$/;
const TAG = /<(\/?)([A-Za-z][\w:.-]*)([^<>]*?)(\/?)>/g;
const BARE_AMP = /&(?!(amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/;

function wellFormed(xml: string): string | undefined {
  const stack: string[] = [];
  let last = 0;
  const body = xml.replace(/^<\?xml[^>]*\?>/, "");
  for (const m of body.matchAll(TAG)) {
    const text = body.slice(last, m.index);
    if (text.includes("<") || BARE_AMP.test(text)) return "stray markup";
    last = (m.index ?? 0) + m[0].length;
    const [, close, name, , self] = m;
    if (self) continue;
    if (!close) { stack.push(name ?? ""); continue; }
    if (stack.pop() !== name) return `</${name}> closes nothing open`;
  }
  const tail = body.slice(last);
  if (tail.trim() || stack.length) return "the feed is cut short";
  return BARE_AMP.test(body) ? "a bare ampersand" : undefined;
}

const inner = (s: string, tag: string) =>
  new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`).exec(s)?.[1];

/** What a feed reader would reject; empty when the feed is valid. */
export function checkFeed(xml: string, expect?: number): string[] {
  const bad: string[] = [];
  if (!xml.startsWith('<?xml version="1.0" encoding="utf-8"?>')) {
    bad.push("no XML declaration");
  }
  const broken = wellFormed(xml);
  if (broken) return [...bad, broken];
  if (!xml.includes(`<feed xmlns="${NS}"`)) bad.push("not an Atom feed");
  const entries = [...xml.matchAll(/<entry[\s>][\s\S]*?<\/entry>/g)]
    .map((m) => m[0]);
  if (expect !== undefined && entries.length !== expect) {
    bad.push(`${entries.length} entries, expected ${expect}`);
  }
  const head = xml.split("<entry")[0] ?? "";
  for (const t of ["id", "title", "updated"]) {
    if (!inner(head, t)) bad.push(`the feed has no ${t}`);
  }
  if (!/<link rel="self" href="https:\/\/[^"]+"\/>/.test(head)) {
    bad.push("the feed has no self link");
  }
  const ids = new Set<string>();
  for (const e of entries) {
    for (const t of ["id", "title", "updated", "summary"]) {
      if (!inner(e, t)) bad.push(`an entry has no ${t}`);
    }
    if (!/<link rel="alternate" href="https:\/\/[^"]+"\/>/.test(e)) {
      bad.push("an entry has no absolute link");
    }
    const id = inner(e, "id") ?? "";
    if (ids.has(id)) bad.push(`the id ${id} repeats`);
    ids.add(id);
  }
  const stamps = [...head.matchAll(/<updated>(.*?)<\/updated>/g),
    ...entries.flatMap((e) => [...e.matchAll(/<updated>(.*?)<\/updated>/g)])];
  if (stamps.some((m) => !RFC3339.test(m[1] ?? ""))) {
    bad.push("a date is not in the RFC 3339 form");
  }
  return bad;
}
