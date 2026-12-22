// One frame of a design document as one HTML page. Every word comes
// from the piece's own copy and the brand's own files; the document only
// says where each goes.
import fs from "node:fs";
import { digitsFor, esc } from "../fit";
import { visibleOf } from "../runs";
import { assertPictureTag } from "../tag";
import type { Lang, SlideCopy } from "../types";
import { faceCss } from "./fonts";
import { groundOf, isDarkGround, paletteOf, toneOf, type Palette }
  from "./palette";
import { PAGE_CSS } from "./page-css";
import { threadHtml } from "./thread";
import { MARGIN, type DocBrand, type FrameDoc, type Line,
  type PictureDoc, type Screen } from "./types";

export interface FrameInput {
  frame: FrameDoc;
  lang: Lang;
  brand: DocBrand;
  copy: SlideCopy;
  height: number;
  face?: "sans" | "plex" | undefined;
  photo?: string | null | undefined;
  business?: string | undefined;
  screens?: Screen[] | undefined;
  /** Set on a set with a carried line: this frame's place in it. */
  thread?: { at: number; of: number } | undefined;
  /** 1-based place in a carousel, for the `figure` slot. */
  index?: number | undefined;
}

const TYPES: Record<string, string> = { png: "png", jpg: "jpeg",
  jpeg: "jpeg", webp: "webp" };
function dataUri(file: string): string {
  const ext = TYPES[file.split(".").pop()!.toLowerCase()] ?? "png";
  return `data:image/${ext};base64,${fs.readFileSync(file)
    .toString("base64")}`;
}

export const screenOf = (inp: FrameInput, p: PictureDoc | undefined):
Screen | undefined => p?.source.startsWith("screen:")
  ? inp.screens?.find((s) => `screen:${s.id}` === p.source) : undefined;

function sourceOf(inp: FrameInput, p: PictureDoc): string {
  const s = screenOf(inp, p);
  if (s) return dataUri(inp.lang === "ar" && s.fileAr ? s.fileAr : s.file);
  if (!inp.photo) throw new Error("design: this piece has no picture");
  if (inp.business) assertPictureTag(inp.photo, inp.business);
  return dataUri(inp.photo);
}

const place = (b: { x: number; y: number; w: number; h: number }) =>
  `inset-inline-start:${b.x}px;top:${b.y}px;width:${b.w}px;`
  + `height:${b.h}px`;

function pictureHtml(inp: FrameInput, p: Palette): string {
  const own = inp.frame.picture;
  if (!own) return "";
  // an Arabic screen's rows stand elsewhere: it may have its own crop
  const pic = inp.lang === "ar" && own.ar ? { ...own, ...own.ar } : own;
  const s = screenOf(inp, pic);
  let [x, y, w, h] = pic.crop ?? [0, 0, 1, 1];
  // an Arabic screen is laid out mirrored; a photo is turned over whole,
  // so the space left for words stays on the side the words are on
  if (s?.fileAr && inp.lang === "ar") x = 1 - x - w;
  const flip = !s && !pic.asIs && inp.lang === "ar" ? " flip" : "";
  const scrim = pic.scrim ? `<div class="scrim ${pic.scrim}" `
    + `style="--sc:${p.dark}"></div>` : "";
  return `<div class="pic${s ? " screen" : ""}${pic.shadow ? " lift" : ""}`
    + `" style="${place(pic.box)};border-radius:${pic.radius ?? 0}px">`
    + `<img class="${flip}" data-crop="${x},${y},${w},${h}" `
    + `src="${sourceOf(inp, pic)}" alt="">${scrim}</div>`;
}

function wordsOf(inp: FrameInput, l: Line): string {
  const c = inp.copy;
  if (l.slot === "figure") return digitsFor(inp.lang,
    String(inp.index ?? 1).padStart(2, "0"));
  const raw = l.slot === "headline" ? visibleOf(c.headline)
    : l.slot === "support" ? c.body ?? "" : c.kicker ?? "";
  return digitsFor(inp.lang, raw);
}

function headlineHtml(text: string, accent: number): string {
  const words = text.trim().split(/\s+/);
  const n = Math.min(accent, words.length - 1);
  if (n <= 0) return esc(words.join(" "));
  return `${esc(words.slice(0, -n).join(" "))} <span class="hot">`
    + `${esc(words.slice(-n).join(" "))}</span>`;
}

function stackHtml(inp: FrameInput, p: Palette): string {
  const f = inp.frame, t = f.text;
  const lines = t.stack.map((l) => ({ l, words: wordsOf(inp, l) }))
    .filter((x) => x.words.trim());
  const html = lines.map(({ l, words }, i) => {
    const colour = toneOf(p, f.ground, l.tone ?? "auto");
    const inner = l.slot === "headline"
      ? headlineHtml(words, t.accentWords ?? 0) : esc(words);
    const weight = l.weight ?? { headline: 700, kicker: 600, support: 400,
      figure: 500 }[l.slot];
    return `<p class="t ${l.slot}" data-size="${l.size}" style="color:`
      + `${colour};font-weight:${weight};font-size:${l.size}px;`
      + `margin-top:${i ? l.gap ?? 32 : 0}px">${inner}</p>`;
  }).join("");
  const justify = { top: "flex-start", middle: "center",
    bottom: "flex-end" }[t.valign ?? "top"];
  return `<div class="stack ${t.align ?? "start"}" style="${place(t.box)};`
    + `justify-content:${justify};--hot:${p.accent}">${html}</div>`;
}

function markHtml(inp: FrameInput, p: Palette): string {
  const { corner, size } = inp.frame.mark;
  const [v, side] = corner.split("-") as [string, string];
  const dark = isDarkGround(inp.frame.ground);
  const svg = inp.brand.wordmark?.[dark ? "onDark" : "onLight"];
  if (svg && /<script|<foreignObject|\son\w+\s*=|javascript:/i.test(svg)) {
    throw new Error("brand: the wordmark SVG holds script or a handler");
  }
  const name = svg ? `<span class="wm" style="height:${size}px">${svg}`
    + "</span>" : `<span class="name">${esc(inp.brand.name)}</span>`;
  const product = svg && inp.brand.product
    ? `<span class="product">- ${esc(inp.brand.product)}</span>` : "";
  return `<div class="mark" style="${v}:${MARGIN}px;`
    + `inset-inline-${side}:${MARGIN}px;--ms:${size}px;`
    + `color:${toneOf(p, inp.frame.ground, "auto")}"><bdi dir="ltr">${name}`
    + `${product}</bdi></div>`;
}

/** A screen of made-up data says so wherever it is shown. */
function labelHtml(inp: FrameInput, p: Palette): string {
  const pic = inp.frame.picture;
  const label = screenOf(inp, pic)?.label?.[inp.lang]
    ?? (pic?.source === "photo" ? pic.example?.[inp.lang] : undefined);
  if (!label) return "";
  const [v, side] = inp.frame.mark.corner.split("-") as [string, string];
  const other = side === "start" ? "end" : "start";
  return `<div class="label" style="${v}:${MARGIN}px;inset-inline-${other}:`
    + `${MARGIN}px;color:${toneOf(p, inp.frame.ground, "muted")};`
    + `line-height:${inp.frame.mark.size}px">`
    + `${esc(label)}</div>`;
}

export function docPage(inp: FrameInput): string {
  const p = paletteOf(inp.brand), ar = inp.lang === "ar";
  const rule = inp.frame.rule ? `<div class="rule" style="${place(
    inp.frame.rule)};background:${p.accent}"></div>` : "";
  return `<!doctype html><html lang="${inp.lang}" dir="${ar ? "rtl"
    : "ltr"}"><head><meta charset="utf-8"><style>`
    + `${faceCss(inp.face ?? inp.brand.face ?? "sans")}\n`
    + `:root{--h:${inp.height}px}${PAGE_CSS}</style></head><body style="`
    + `background:${groundOf(p, inp.frame.ground)}">${pictureHtml(inp, p)}`
    + `${rule}${threadHtml(inp.thread, inp.height, p.accent, ar)}`
    + `${stackHtml(inp, p)}${markHtml(inp, p)}${labelHtml(inp, p)}`
    + "</body></html>";
}
