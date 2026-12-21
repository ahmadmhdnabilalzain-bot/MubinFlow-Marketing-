// A page's HTML read into plain facts (linkedom). Nothing on the page
// is run, and nothing it says is taken as an instruction.
import { parseHTML } from "linkedom";
import { extrasOf } from "./parse-extra";
import type { Facts, Got, Img, Link } from "./types";

type Doc = ReturnType<typeof parseHTML>["document"];
const squash = (s: string | null | undefined) =>
  (s ?? "").replace(/\s+/g, " ").trim();

function abs(href: string | null, base: string): string | null {
  if (href === null || href.trim() === "") return null;
  try { return new URL(href.trim(), base).href; } catch { return null; }
}

const meta = (d: Doc, n: string) => d.querySelector(
  `meta[name="${n}" i]`)?.getAttribute("content") ?? null;

function linksOf(d: Doc, base: string): { links: Link[]; contact: boolean } {
  const links: Link[] = [];
  let contact = false;
  for (const a of d.querySelectorAll("a[href]")) {
    const h = a.getAttribute("href") ?? "";
    if (/^(tel:|mailto:)|wa\.me|whatsapp\.com/i.test(h)) contact = true;
    const href = abs(h, base);
    if (href === null || !/^https?:/.test(href)) continue;
    const text = squash(a.textContent);
    if (/contact|call us|get in touch|اتصل|تواصل/i.test(text + h)) {
      contact = true;
    }
    links.push({ href: href.split("#")[0] as string, text: text.slice(0, 80),
      hreflang: a.getAttribute("hreflang") });
  }
  return { links, contact };
}

function imagesOf(d: Doc, base: string): Img[] {
  const out: Img[] = [];
  for (const i of d.querySelectorAll("img")) {
    const src = abs(i.getAttribute("src") ?? i.getAttribute("data-src"),
      base);
    if (src === null || !/^https?:/.test(src)) continue;
    out.push({ src, alt: i.getAttribute("alt"),
      width: i.getAttribute("width"), height: i.getAttribute("height") });
  }
  return out;
}

const MIXED = ["script[src]", "link[rel~=stylesheet][href]",
  "iframe[src]", "img[src]", "source[src]", "video[src]", "audio[src]"];

function mixedOf(d: Doc, base: string): Facts["mixed"] {
  if (!base.startsWith("https:")) return [];
  const out: Facts["mixed"] = [];
  for (const sel of MIXED) for (const e of d.querySelectorAll(sel)) {
    const u = e.getAttribute("src") ?? e.getAttribute("href") ?? "";
    if (/^http:\/\//i.test(u)) out.push({ tag: e.tagName.toLowerCase(),
      url: u });
  }
  return out;
}

function alternatesOf(d: Doc, base: string): Facts["alternates"] {
  const out: Facts["alternates"] = [];
  for (const l of d.querySelectorAll("link[rel~=alternate][hreflang]")) {
    const href = abs(l.getAttribute("href"), base);
    if (href !== null) out.push({
      lang: l.getAttribute("hreflang") ?? "", href });
  }
  return out;
}

function digitsOf(text: string): Facts["digits"] {
  const n = (re: RegExp) => (text.match(re) ?? []).length;
  return { latin: n(/[0-9]/g),
    arabic: n(/[\u0660-\u0669\u06F0-\u06F9]/g),
    letters: n(/[\u0600-\u065F\u066A-\u06EF\u06FA-\u06FF]/g) };
}

/** Everything the checks need from one fetched page. */
export function factsOf(got: Got): Facts {
  const d = parseHTML(got.body).document;
  const base = got.finalUrl;
  const jsonLd = [...d.querySelectorAll(
    "script[type=\"application/ld+json\"]")]
    .map((s) => s.textContent ?? "");
  const l = linksOf(d, base);
  const images = imagesOf(d, base);
  const mixed = mixedOf(d, base);
  const scripts = d.querySelectorAll("script[src],script:not([type])")
    .length;
  d.querySelectorAll("script,style,noscript").forEach((e) => e.remove());
  const root = d.documentElement;
  const text = squash(d.body?.textContent);
  return { url: got.url, finalUrl: base, status: got.status,
    chain: got.chain, bytes: got.bytes, type: got.type,
    lang: root?.getAttribute("lang") ?? null,
    dir: root?.getAttribute("dir") ?? null,
    title: d.querySelector("title") ? squash(
      d.querySelector("title")?.textContent) : null,
    description: meta(d, "description"),
    h1: [...d.querySelectorAll("h1")].map((h) => squash(h.textContent)),
    canonical: abs(d.querySelector("link[rel~=canonical]")
      ?.getAttribute("href") ?? null, base),
    robotsMeta: meta(d, "robots"), viewport: meta(d, "viewport") !== null,
    alternates: alternatesOf(d, base), jsonLd, links: l.links, images,
    mixed, digits: digitsOf(d.body?.textContent ?? ""),
    contact: l.contact || d.querySelector("form") !== null,
    formCount: d.querySelectorAll("form").length,
    text: text.slice(0, 3000), textLength: text.length,
    extras: extrasOf(d, text, scripts) };
}
