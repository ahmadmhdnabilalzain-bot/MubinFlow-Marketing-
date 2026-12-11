// Page HTML into clean markdown: Readability finds the article,
// Turndown (with the GFM tables) writes it. Links and images are
// listed with absolute addresses. Scripts and styles never reach it.
/// <reference path="./gfm.d.ts" />
import { Readability } from "@mozilla/readability";
import { parseHTML } from "linkedom";
import TurndownService from "turndown";
import { gfm } from "turndown-plugin-gfm";
import type { Link } from "./types";

export type Extracted = { title: string; byline: string | null;
  published: string | null; lang: string | null; markdown: string;
  links: Link[]; images: string[]; meta: Record<string, string>;
  words: number };

function metaOf(doc: Document): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of doc.querySelectorAll("meta")) {
    const k = m.getAttribute("property") ?? m.getAttribute("name");
    const v = m.getAttribute("content");
    if (k && v && /^(og:|twitter:|description|keywords|author|article:)/
      .test(k)) out[k] = v.slice(0, 500);
  }
  return out;
}

function absolute(href: string | null, base: string): string | null {
  if (!href || /^(javascript|mailto|tel|data):/i.test(href)) return null;
  try {
    const u = new URL(href, base);
    u.hash = "";
    return /^https?:$/.test(u.protocol) ? u.href : null;
  } catch { return null; }
}

function linksOf(doc: Document, base: string): Link[] {
  const seen = new Set<string>();
  const out: Link[] = [];
  for (const a of doc.querySelectorAll("a[href]")) {
    const href = absolute(a.getAttribute("href"), base);
    if (href === null || seen.has(href)) continue;
    seen.add(href);
    out.push({ href, text: (a.textContent ?? "").replace(/\s+/g, " ")
      .trim().slice(0, 120) });
  }
  return out;
}

function imagesOf(doc: Document, base: string): string[] {
  const set = new Set<string>();
  for (const i of doc.querySelectorAll("img[src]")) {
    const s = absolute(i.getAttribute("src"), base);
    if (s !== null) set.add(s);
  }
  return [...set].slice(0, 100);
}

function toMarkdown(html: string): string {
  const td = new TurndownService({ headingStyle: "atx",
    codeBlockStyle: "fenced", bulletListMarker: "-" });
  td.use(gfm);
  td.remove(["script", "style", "noscript", "iframe", "form", "button"]);
  return td.turndown(html).replace(/\n{3,}/g, "\n\n").trim();
}

/** Reads one HTML page; `onlyMain` keeps the article, else the body. */
export function extract(html: string, base: string, onlyMain: boolean):
  Extracted {
  const { document } = parseHTML(html);
  const links = linksOf(document, base);
  const images = imagesOf(document, base);
  const meta = metaOf(document);
  const lang = document.documentElement?.getAttribute("lang") ?? null;
  const copy = parseHTML(html).document;
  const art = new Readability(copy as unknown as Document).parse();
  const title = (art?.title || document.title || "").trim();
  const body = onlyMain && art?.content ? art.content
    : (document.body?.innerHTML ?? "");
  const markdown = toMarkdown(body);
  return { title, byline: art?.byline?.trim() || meta["author"]
    || null, published: art?.publishedTime
    || meta["article:published_time"] || null, lang, markdown, links,
  images, meta, words: markdown.split(/\s+/).filter(Boolean).length };
}
