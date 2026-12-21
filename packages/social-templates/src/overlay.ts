// Illustrated overlays (LEDGER 4vy, T16): marks drawn by us as SVG and
// laid over a slide that is already finished. Pure, so it is tested
// without a browser; overlay-set.ts measures the slide and composes it.
// Layers are ours: hand-wobbled strokes made from a seed, no art copied.
import type { Lang } from "./types";

export const OVERLAY_LAYERS = ["scribble", "circle", "arrow", "burst",
  "sparkle", "tape"] as const;
export type OverlayLayer = (typeof OVERLAY_LAYERS)[number];

/** start and end follow the reading direction: Arabic starts right. */
export const OVERLAY_ANCHORS = ["top-start", "top-end", "middle-start",
  "middle-end", "bottom-start", "bottom-end", "centre", "headline-below",
  "headline-above", "headline-start", "headline-end"] as const;
export type OverlayAnchor = (typeof OVERLAY_ANCHORS)[number];

export interface Rect { x: number; y: number; w: number; h: number }

export interface OverlayItem {
  layer: OverlayLayer;
  anchor: OverlayAnchor;
  /** A multiple of the layer's own size, 0.5 to 2; default 1. */
  size?: number;
  /** A six-digit hex; the layer's own colour when absent. */
  colour?: string;
}

export interface OverlaySpec {
  width: number; height: number; lang: Lang;
  /** The headline's box: no layer ever touches it. */
  headline: Rect;
  /** Other text boxes to keep clear of. */
  keepClear?: Rect[];
  /** Icons and chips: kept clear of when a clear place exists. */
  prefer?: Rect[];
  ink: string; accent: string;
  items: OverlayItem[];
}

export interface Placed {
  layer: OverlayLayer; anchor: OverlayAnchor;
  /** The anchor used: differs from `anchor` when that was not clear. */
  at: OverlayAnchor; moved: boolean; rect: Rect;
}

const GAP = 14, PAD = 8, MARGIN = 24;
const HEX = /^#[0-9a-f]{6}$/i;
/** Each layer's size on a 1080 px wide slide. */
const BASE: Record<OverlayLayer, [number, number]> = { scribble: [380, 40],
  circle: [240, 170], arrow: [240, 144], burst: [210, 210],
  sparkle: [170, 170], tape: [230, 62] };
/** Where a clash looks next, in order. */
const FALLBACK: OverlayAnchor[] = ["top-end", "bottom-end", "top-start",
  "bottom-start", "middle-end", "middle-start", "headline-above",
  "headline-below", "centre"];

const f = (n: number) => String(Math.round(n * 10) / 10);

function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

type Pt = [number, number];

/** A smooth open stroke through the points. */
function smooth(p: Pt[]): string {
  const pt = (i: number): Pt => p[i] ?? [0, 0];
  let d = `M${f(pt(0)[0])},${f(pt(0)[1])}`;
  for (let i = 1; i < p.length - 1; i++) {
    const [x, y] = pt(i), [nx, ny] = pt(i + 1);
    d += ` Q${f(x)},${f(y)} ${f((x + nx) / 2)},${f((y + ny) / 2)}`;
  }
  const l = pt(p.length - 1);
  return `${d} L${f(l[0])},${f(l[1])}`;
}

const line = (d: string, c: string, sw: number) => `<path d="${d}" fill="`
  + `none" stroke="${c}" stroke-width="${f(sw)}" stroke-linecap="round" `
  + `stroke-linejoin="round"/>`;

function scribble(w: number, h: number, r: () => number, c: string): string {
  const a: Pt[] = [], b: Pt[] = [];
  for (let i = 0; i < 9; i++) {
    const up = (i % 2 ? -1 : 1) * h * 0.2 * (0.6 + r() * 0.8);
    a.push([i * w / 8, h * 0.4 + up]);
  }
  for (let i = 0; i < 6; i++) {
    const dn = (i % 2 ? 1 : -1) * h * 0.1 * r();
    b.push([w * 0.9 - i * w * 0.15, h * 0.72 + dn]);
  }
  const sw = Math.max(6, h * 0.2);
  return line(smooth(a), c, sw) + line(smooth(b), c, sw * 0.8);
}

function circle(w: number, h: number, r: () => number, c: string): string {
  const sw = Math.max(6, h * 0.05), p: Pt[] = [];
  const a0 = -1.7 + r() * 0.4;
  for (let i = 0; i <= 34; i++) {
    const t = a0 + (i / 34) * Math.PI * 2.16, k = 1 + (i / 34) * 0.07;
    const j = 1 + (r() - 0.5) * 0.03;
    p.push([w / 2 + (w / 2 - sw) * 0.94 * k * j * Math.cos(t),
      h / 2 + (h / 2 - sw) * 0.94 * k * j * Math.sin(t)]);
  }
  return line(smooth(p), c, sw);
}

/** A loop-the-loop arrow in a 200 by 120 box, pointing to the end. */
function arrow(w: number, h: number, _r: () => number, c: string): string {
  const k = Math.min(w / 200, h / 120);
  const body = "M10,98 C60,108 112,86 102,52 C95,26 62,32 70,58 "
    + "C79,84 132,82 174,46", head = "M150,32 L176,44 L156,68";
  return `<g transform="scale(${k.toFixed(4)})">${line(body, c, 8)}`
    + `${line(head, c, 8)}</g>`;
}

function burst(w: number, h: number, r: () => number, c: string,
  ink: string): string {
  const R = Math.min(w, h) / 2 - 4, pts: string[] = [], n = 16;
  const o = r() * Math.PI;
  for (let i = 0; i < n * 2; i++) {
    const rad = (i % 2 ? 0.74 : 1) * R * (1 + (r() - 0.5) * 0.06);
    const t = o + (i / (n * 2)) * Math.PI * 2;
    pts.push(`${f(w / 2 + rad * Math.cos(t))},${f(h / 2 + rad * Math.sin(t))}`);
  }
  return `<polygon points="${pts.join(" ")}" fill="${c}" stroke="${ink}" `
    + `stroke-width="6" stroke-linejoin="round"/>`;
}

function star(cx: number, cy: number, s: number, c: string, ink: string):
string {
  const q = (x: number, y: number) => `Q${f(cx)},${f(cy)} ${f(x)},${f(y)}`;
  return `<path d="M${f(cx)},${f(cy - s)} ${q(cx + s, cy)} ${q(cx, cy + s)} `
    + `${q(cx - s, cy)} ${q(cx, cy - s)} Z" fill="${c}" stroke="${ink}" `
    + `stroke-width="4" stroke-linejoin="round"/>`;
}

function sparkle(w: number, h: number, _r: () => number, c: string,
  ink: string): string {
  const m = Math.min(w, h);
  return star(w * 0.4, h * 0.56, m * 0.4, c, ink)
    + star(w * 0.82, h * 0.24, m * 0.2, c, ink)
    + star(w * 0.78, h * 0.84, m * 0.13, c, ink);
}

function tape(w: number, h: number, _r: () => number, c: string,
  ink: string): string {
  const pts: string[] = [], z = 7, n = 6;
  for (let i = 0; i <= n; i++) pts.push(`${i % 2 ? z : 0},${f(i * h / n)}`);
  for (let i = n; i >= 0; i--) {
    pts.push(`${f(w - (i % 2 ? z : 0))},${f(i * h / n)}`);
  }
  return `<g transform="rotate(-6 ${f(w / 2)} ${f(h / 2)})"><polygon `
    + `points="${pts.join(" ")}" fill="${c}" fill-opacity=".66" stroke="`
    + `${ink}" stroke-opacity=".28" stroke-width="2"/></g>`;
}

function art(layer: OverlayLayer, w: number, h: number, r: () => number,
  accent: string, ink: string, colour?: string): string {
  switch (layer) {
    case "scribble": return scribble(w, h, r, colour ?? ink);
    case "circle": return circle(w, h, r, colour ?? ink);
    case "arrow": return arrow(w, h, r, colour ?? ink);
    case "burst": return burst(w, h, r, colour ?? accent, ink);
    case "sparkle": return sparkle(w, h, r, colour ?? accent, ink);
    case "tape": return tape(w, h, r, colour ?? "#ffffff", ink);
  }
}

const hit = (a: Rect, b: Rect, pad: number) => a.x < b.x + b.w + pad
  && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad
  && b.y < a.y + a.h + pad;

/** The box a layer of `sz` takes at a named anchor, before any check. */
function boxAt(an: OverlayAnchor, sz: [number, number], s: OverlaySpec):
Rect {
  const [w, h] = sz, rtl = s.lang === "ar", hd = s.headline;
  const story = s.height / s.width > 1.7;
  const top = story ? 250 : MARGIN, bot = s.height - (story ? 340 : MARGIN) - h;
  const start = rtl ? s.width - MARGIN - w : MARGIN;
  const end = rtl ? MARGIN : s.width - MARGIN - w;
  const mid = (s.height - h) / 2, sideY = hd.y + (hd.h - h) / 2;
  const edge = rtl ? hd.x + hd.w - w : hd.x;
  const at: Record<OverlayAnchor, Pt> = { "top-start": [start, top],
    "top-end": [end, top], "middle-start": [start, mid],
    "middle-end": [end, mid], "bottom-start": [start, bot],
    "bottom-end": [end, bot], centre: [(s.width - w) / 2, mid],
    "headline-below": [edge, hd.y + hd.h + GAP],
    "headline-above": [edge, hd.y - h - GAP],
    "headline-start": [rtl ? hd.x + hd.w + GAP : hd.x - w - GAP, sideY],
    "headline-end": [rtl ? hd.x - w - GAP : hd.x + hd.w + GAP, sideY] };
  const [x, y] = at[an];
  return { x: Math.min(Math.max(0, x), s.width - w),
    y: Math.min(Math.max(0, y), s.height - h), w, h };
}

function sizeOf(it: OverlayItem, s: OverlaySpec): [number, number] {
  const k = (s.width / 1080) * (it.size ?? 1), [w, h] = BASE[it.layer];
  const wide = it.layer === "scribble" ? Math.min(s.headline.w, w * k) : w * k;
  return [Math.round(wide), Math.round(h * k)];
}

function check(s: OverlaySpec): void {
  for (const c of [s.ink, s.accent, ...s.items.map((i) => i.colour)]) {
    if (c !== undefined && !HEX.test(c)) {
      throw new Error(`overlay: ${c} is not a six-digit hex`);
    }
  }
  for (const i of s.items) {
    if (!OVERLAY_LAYERS.includes(i.layer)) {
      throw new Error(`overlay: no layer ${i.layer}`);
    }
    if (!OVERLAY_ANCHORS.includes(i.anchor)) {
      throw new Error(`overlay: no anchor ${i.anchor}`);
    }
    if (i.size !== undefined && !(i.size >= 0.5 && i.size <= 2)) {
      throw new Error("overlay: size is 0.5 to 2");
    }
  }
}

/** Where each item lands: its anchor if clear, else the next clear one.
 * The headline box and the other text are never covered. */
export function placeOverlay(s: OverlaySpec): Placed[] {
  check(s);
  const done: Placed[] = [];
  for (const it of s.items) {
    const sz = sizeOf(it, s);
    const tries = [it.anchor, ...FALLBACK.filter((a) => a !== it.anchor)];
    const hard = [s.headline, ...(s.keepClear ?? [])];
    const clear = (a: OverlayAnchor, bar: Rect[]) => {
      const b = boxAt(a, sz, s);
      return !bar.some((x) => hit(b, x, PAD))
        && !done.some((d) => hit(b, d.rect, PAD));
    };
    const at = tries.find((a) => clear(a, [...hard, ...(s.prefer ?? [])]))
      ?? tries.find((a) => clear(a, hard));
    if (!at) throw new Error(`overlay: no clear place for the ${it.layer}`);
    done.push({ layer: it.layer, anchor: it.anchor, at,
      moved: at !== it.anchor, rect: boxAt(at, sz, s) });
  }
  return done;
}

/** The overlay as one SVG the size of the slide, and where each went. */
export function overlaySvg(s: OverlaySpec): { svg: string; placed: Placed[] } {
  const placed = placeOverlay(s), rtl = s.lang === "ar";
  const g = placed.map((p, i) => {
    const r = rng(i * 7919 + p.layer.length * 104729 + p.rect.x);
    const mirror = rtl && (p.layer === "arrow" || p.layer === "tape");
    const inner = art(p.layer, p.rect.w, p.rect.h, r, s.accent, s.ink,
      s.items[i]?.colour);
    const tf = mirror ? `translate(${f(p.rect.x + p.rect.w)} ${f(p.rect.y)}) `
      + `scale(-1 1)` : `translate(${f(p.rect.x)} ${f(p.rect.y)})`;
    return `<g class="ov-${p.layer}" transform="${tf}">${inner}</g>`;
  }).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${s.width}" `
    + `height="${s.height}" viewBox="0 0 ${s.width} ${s.height}">${g}</svg>`;
  return { svg, placed };
}
