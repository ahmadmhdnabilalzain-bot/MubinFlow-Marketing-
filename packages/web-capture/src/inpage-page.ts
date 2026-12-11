// Functions run inside the page that read what it says: its
// metadata, its text as markdown, and its images and videos.
import type { Box } from "./types";

export type Meta = {
  title: string; description: string; lang: string; dir: string;
  canonical: string; robots: string;
  social: Record<string, string>; structuredData: unknown[];
};

/** The page's own statements about itself. */
export function readMeta(): Meta {
  const m = (sel: string) => document.querySelector<HTMLMetaElement>(sel)
    ?.content ?? "";
  const social: Record<string, string> = {};
  document.querySelectorAll<HTMLMetaElement>("meta[property^='og:'], "
    + "meta[name^='twitter:']").forEach((e) => {
    const k = e.getAttribute("property") || e.name;
    if (k && e.content) social[k] = e.content.slice(0, 500); });
  const data: unknown[] = [];
  document.querySelectorAll("script[type='application/ld+json']")
    .forEach((s) => { try { data.push(JSON.parse(s.textContent ?? ""));
    } catch { data.push({ unreadable: true }); } });
  return { title: document.title, description: m("meta[name=description]"),
    lang: document.documentElement.lang, dir: document.dir
      || getComputedStyle(document.documentElement).direction,
    canonical: document.querySelector<HTMLLinkElement>(
      "link[rel=canonical]")?.href ?? "",
    robots: m("meta[name=robots]"), social,
    structuredData: data.slice(0, 20) };
}

/** A plain markdown of what a reader sees, in reading order. */
export function readMarkdown(): string {
  const out: string[] = [];
  const skip = /^(script|style|noscript|template|svg|iframe)$/i;
  const text = (e: Element) => (e.textContent ?? "").replace(/\s+/g, " ")
    .trim();
  const walk = (e: Element) => {
    if (skip.test(e.tagName)) return;
    const s = getComputedStyle(e);
    if (s.display === "none" || s.visibility === "hidden") return;
    const t = e.tagName.toLowerCase();
    if (/^h[1-6]$/.test(t)) { const x = text(e);
      if (x) out.push("#".repeat(Number(t[1])) + " " + x); return; }
    if (t === "p" || t === "blockquote") { const x = text(e);
      if (x) out.push(t === "p" ? x : "> " + x); return; }
    if (t === "li") { const x = text(e); if (x) out.push("- " + x);
      return; }
    if (t === "img") { const i = e as HTMLImageElement;
      if (i.alt) out.push(`![${i.alt}](${i.currentSrc || i.src})`);
      return; }
    if (t === "a" && e.children.length === 0) { const x = text(e);
      if (x) out.push(`[${x}](${(e as HTMLAnchorElement).href})`);
      return; }
    if (e.children.length === 0) { const x = text(e);
      if (x) out.push(x); return; }
    Array.from(e.childNodes).forEach((n) => { if (n.nodeType === 1)
      walk(n as Element); else if (n.nodeType === 3 && text(
      { textContent: n.textContent } as Element)) out.push(
      (n.textContent ?? "").replace(/\s+/g, " ").trim()); });
  };
  walk(document.body);
  return out.join("\n\n").slice(0, 200000);
}

export type RawAsset = { kind: "image" | "video" | "background";
  src: string; alt: string; shown: { w: number; h: number };
  natural: { w: number; h: number }; loaded: boolean; box: Box };

/** Every image and video the page shows. */
export function readAssets(): RawAsset[] {
  const out: RawAsset[] = [];
  const rect = (e: Element): Box => { const r = e.getBoundingClientRect();
    return { x: Math.round(r.left + scrollX), y: Math.round(r.top + scrollY),
      w: Math.round(r.width), h: Math.round(r.height) }; };
  document.querySelectorAll("img").forEach((i) => { const b = rect(i);
    if (!(i.currentSrc || i.src)) return;
    out.push({ kind: "image", src: i.currentSrc || i.src, alt: i.alt,
      shown: { w: b.w, h: b.h }, natural: { w: i.naturalWidth,
        h: i.naturalHeight }, loaded: i.complete && i.naturalWidth > 0,
      box: b }); });
  document.querySelectorAll("video").forEach((v) => { const b = rect(v);
    const src = v.currentSrc || v.src || v.querySelector("source")?.src
      || v.poster;
    if (!src) return;
    out.push({ kind: "video", src, alt: v.getAttribute("aria-label") ?? "",
      shown: { w: b.w, h: b.h }, natural: { w: v.videoWidth,
        h: v.videoHeight }, loaded: v.readyState > 0, box: b }); });
  document.querySelectorAll("body *").forEach((e) => {
    const m = /url\(["']?([^"')]+)["']?\)/.exec(
      getComputedStyle(e).backgroundImage);
    const b = rect(e);
    if (m && !/^data:/.test(m[1]!) && b.w > 20 && b.h > 20) out.push({
      kind: "background", src: new URL(m[1]!, location.href).href, alt: "",
      shown: { w: b.w, h: b.h }, natural: { w: 0, h: 0 }, loaded: true,
      box: b }); });
  return out.slice(0, 300);
}
