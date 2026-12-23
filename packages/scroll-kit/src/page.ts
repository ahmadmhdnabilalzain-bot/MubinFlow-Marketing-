// The static page: one HTML file, one script, frames beside them. No
// build step. Page rules from pack file motion-design/repo-patterns.md
// section 5, read 2026-12-10: native scrolling and no scroll hijack;
// invisible layers never take clicks; text selectable and in reading
// order; a reduced-motion version and a skip; content in an editable
// file; a poster for a visitor without script.
import { clientLine } from "../../../org/client-arabic/lines";
import type { Timeline } from "./pacing";
import type { Manifest } from "./types";

export type PageSet = { id: string; media?: string; manifest: Manifest;
  timeline: Timeline };
export type PageInput = { title: string; posterAlt: string;
  lang?: string; dir?: "ltr" | "rtl"; sets: PageSet[] };

export const esc = (s: string): string => s.replace(/[&<>"']/g,
  (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;",
    "'": "&#39;" })[c]!);

const CSS = [
  ":root{color-scheme:dark}",
  "body{margin:0;background:#0b0b0d;color:#f4f4f5;",
  "font:18px/1.5 system-ui,sans-serif}",
  ".sk-skip{position:absolute;inset-inline-start:-9999px}",
  ".sk-skip:focus{inset-inline-start:8px;top:8px;z-index:9;",
  "padding:12px 16px;",
  "min-height:44px;background:#fff;color:#000}",
  "[data-scroll-kit]{position:relative}",
  ".sk-stage{position:relative;min-height:70vh;overflow:hidden}",
  ".sk-live .sk-stage{position:sticky;top:0;height:100vh;",
  "height:100svh}",
  ".sk-poster,.sk-poster img,canvas{position:absolute;inset:0;",
  "width:100%;height:100%;object-fit:cover}",
  "canvas{display:none;pointer-events:none}",
  ".sk-live canvas{display:block}",
  ".sk-live.sk-drawn .sk-poster{display:none}",
  ".sk-copy{position:relative;padding:24px max(16px,env(safe-area-inset-left))",
  " max(24px,env(safe-area-inset-bottom));max-width:34em}",
  ".sk-live .sk-copy{position:absolute;inset:0;pointer-events:none}",
  ".sk-live [data-beat]{position:absolute;left:16px;right:16px;",
  "bottom:12vh;opacity:0;pointer-events:none;transition:opacity .3s}",
  ".sk-live [data-beat][data-active]{opacity:1;pointer-events:auto}",
  "@media (prefers-reduced-motion:reduce){[data-beat]{transition:none}}",
].join("");

function copyItems(sets: PageSet[]): string {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const s of sets) for (const c of s.timeline.stops) {
    if (!c.copy || seen.has(c.id)) continue;
    seen.add(c.id);
    out.push(`<p data-beat="${esc(c.id)}">${esc(c.copy)}</p>`);
  }
  return out.join("\n");
}

/** What the script reads: names, stops and sizes for each set. */
export function configOf(sets: PageSet[]): object {
  return { sets: sets.map((s) => ({ ...(s.media ? { media: s.media } : {}),
    base: `frames/${s.id}/`, count: s.manifest.frames.count,
    names: s.manifest.files.map((f) => f.name),
    total: s.timeline.total, sectionVh: s.timeline.sectionVh,
    stops: s.timeline.stops.map((c) => ({ id: c.id, start: c.start,
      len: c.len, from: c.from, to: c.to })) })) };
}

function posterOf(i: PageInput): string {
  const srcs = i.sets.map((s) => ({ s, f: `frames/${s.id}/`
    + s.manifest.files[0]!.name }));
  const picks = srcs.filter((x) => x.s.media)
    .map((x) => `<source media="${esc(x.s.media!)}" srcset="${esc(x.f)}">`);
  const base = srcs.find((x) => !x.s.media) ?? srcs[srcs.length - 1]!;
  return `<picture class="sk-poster">${picks.join("")}`
    + `<img src="${esc(base.f)}" alt="${esc(i.posterAlt)}"></picture>`;
}

export function buildPage(i: PageInput): string {
  const json = JSON.stringify(configOf(i.sets)).replace(/</g, "\\u003c");
  const arabic = /^ar\b/i.test(i.lang ?? "");
  const skip = arabic ? clientLine("ui-words.skip").ar : "Skip the animation";
  return ["<!doctype html>",
    `<html lang="${esc(i.lang ?? "en")}" dir="${i.dir
      ?? (arabic ? "rtl" : "ltr")}">`,
    '<head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1,'
      + 'viewport-fit=cover">',
    `<title>${esc(i.title)}</title><style>${CSS}</style></head><body>`,
    `<a class="sk-skip" href="#sk-after">${esc(skip)}</a>`,
    `<section data-scroll-kit aria-label="${esc(i.title)}">`,
    `<div class="sk-stage">${posterOf(i)}<canvas aria-hidden="true">`
      + "</canvas>",
    `<div class="sk-copy">\n${copyItems(i.sets)}\n</div></div></section>`,
    '<div id="sk-after" tabindex="-1"></div>',
    `<script type="application/json" id="sk-config">${json}</script>`,
    '<script src="scroll-kit.js"></script>',
    "<script>ScrollKit.start(window,document,JSON.parse(document"
      + '.getElementById("sk-config").textContent));</script>',
    "</body></html>", ""].join("\n");
}
