// Where things are. World space is canvas pixels at the base camera;
// capture space is the pixels of a screen file. The device sizes come
// from the mockup-studio recipes (data, so they work headless).
import { marketingModel } from "@payroll/marketing-mockup-studio/models";
import { formats, type Format } from "../tokens";
import type { Rect } from "./spec";

export type Device = "phone" | "laptop" | "none";
export type Pt = { x: number; y: number };
/** A camera: world point p shows at canvas (p * s + x, p * s + y). */
export type Cam = { s: number; x: number; y: number };
export const BASE_CAM: Cam = { s: 1, x: 0, y: 0 };

export type Layout = {
  w: number; h: number; device: Device;
  /** The frame (body) in world px, and its corner radius. */
  body: Rect & { r: number };
  /** The strip under a laptop lid, 0 for the others. */
  baseH: number;
  /** Where the screen file shows: the visible window of a page. */
  stage: Rect & { r: number };
  /** World px per capture px. */
  k: number;
};

type Part = { id: string; shape: Record<string, number> };
function part(id: string, m: string): Part {
  const p = marketingModel(m).parts.find((x) => x.id === id);
  if (!p) throw new Error(`mockup recipe ${m} has no part ${id}`);
  return p as unknown as Part;
}

/** Body and screen of a device as ratios of the body width. */
export function recipeOf(device: "phone" | "laptop") {
  const m = device === "phone" ? "device" : "laptop";
  const body = part(device === "phone" ? "body" : "shell", m).shape;
  const scr = part("screen", m).shape;
  const baseT = device === "laptop" ? part("base", m).shape["h"]! : 0;
  const bw = body["w"]!;
  return { h: body["h"]! / bw, r: (body["r"] ?? 0) / bw,
    sw: scr["w"]! / bw, sh: scr["h"]! / bw, sr: (scr["r"] ?? 0) / bw,
    base: baseT / bw };
}

const clampAspect = (a: number) => Math.min(1.8, Math.max(0.45, a));

/** The screen's own aspect when the capture is about one screen (a
 * page taller than a screen scrolls and takes the recipe's aspect). */
function stageAspect(base: number, cap: { w: number; h: number }): number {
  const a = cap.w / cap.h;
  return a < base * 0.95 ? base : Math.min(a, base * 1.1);
}

function deviceLayout(w: number, h: number, device: "phone" | "laptop",
  cap: { w: number; h: number }): Pick<Layout, "body" | "stage" | "baseH"> {
  const rc = recipeOf(device);
  const asp = stageAspect(rc.sw / rc.sh, cap);
  const room = (device === "phone" ? 0.8 : 0.74) * h;
  const high = rc.sw / asp + (rc.h - rc.sh) + rc.base;
  const bw = Math.min(room / high, device === "phone" ? w : 0.88 * w);
  const sw = bw * rc.sw, sh = sw / asp;
  const padY = bw * (rc.h - rc.sh) / 2, baseH = bw * rc.base;
  const bh = sh + 2 * padY;
  const x = (w - bw) / 2, y = (h - bh - baseH) / 2;
  return { baseH, body: { x, y, w: bw, h: bh, r: bw * rc.r },
    stage: { x: x + (bw - sw) / 2, y: y + padY, w: sw, h: sh,
      r: bw * rc.sr } };
}

export function layoutOf(format: Format, device: Device,
  cap: { w: number; h: number }): Layout {
  const { w, h } = formats[format];
  if (device !== "none") {
    const d = deviceLayout(w, h, device, cap);
    return { w, h, device, ...d, k: d.stage.w / cap.w };
  }
  const asp = clampAspect(cap.w / cap.h);
  const sw = Math.min(0.84 * w, 0.8 * h * asp);
  const sh = sw / asp;
  const stage = { x: (w - sw) / 2, y: (h - sh) / 2, w: sw, h: sh,
    r: sw * 0.03 };
  return { w, h, device, body: { ...stage }, baseH: 0, stage,
    k: sw / cap.w };
}

/** A rectangle of a screen file in world px, given the page scroll. */
export function toWorld(l: Layout, r: Rect, scroll = 0): Rect {
  return { x: l.stage.x + r.x * l.k, y: l.stage.y + (r.y - scroll) * l.k,
    w: r.w * l.k, h: r.h * l.k };
}

export const centre = (r: Rect): Pt => ({ x: r.x + r.w / 2,
  y: r.y + r.h / 2 });

export const toCanvas = (c: Cam, p: Pt): Pt => ({ x: p.x * c.s + c.x,
  y: p.y * c.s + c.y });

const MAX_ZOOM = 3.2;
/** The camera that shows `r` (world px) in the middle of the canvas,
 * as large as the centre 70% allows, never below 1 or above 3.2. A pan
 * keeps `keep` as the scale. */
export function frameRect(l: Layout, r: Rect, keep?: number): Cam {
  const room = 0.7 * 0.8;
  const fit = Math.min(room * l.w / r.w, room * l.h / r.h);
  const s = keep ?? Math.min(MAX_ZOOM, Math.max(1, fit));
  const c = centre(r);
  const cam = { s, x: l.w / 2 - s * c.x, y: l.h / 2 - s * c.y };
  const held = holdInScreen(l, cam);
  return inSafe(l, toCanvas(held, c)) ? held : cam;
}

/** Keep the frame inside the screen where the zoom is deep enough to
 * allow it, so a close-up never shows the void round the device. */
function holdInScreen(l: Layout, c: Cam): Cam {
  const st = l.stage;
  const pin = (v: number, lo: number, hi: number, fits: boolean) =>
    fits ? Math.min(hi, Math.max(lo, v)) : v;
  return { s: c.s,
    x: pin(c.x, l.w - c.s * (st.x + st.w), -c.s * st.x, c.s * st.w >= l.w),
    y: pin(c.y, l.h - c.s * (st.y + st.h), -c.s * st.y, c.s * st.h >= l.h) };
}

/** Is the canvas point inside the centre 70% of the canvas? */
export function inSafe(l: Layout, p: Pt): boolean {
  return Math.abs(p.x - l.w / 2) <= 0.35 * l.w
    && Math.abs(p.y - l.h / 2) <= 0.35 * l.h;
}
