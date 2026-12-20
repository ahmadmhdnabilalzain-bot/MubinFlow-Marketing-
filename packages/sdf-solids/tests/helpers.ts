// Shared by the browser tests: open the real renderer in headless
// Chromium (software WebGL2), read frames back, measure masks.
import type { Browser, Page } from "playwright-core";
import { bundle, chromiumFound, openPage } from "../live/bundle";

export const has = chromiumFound();
export type Spec = { w: number; h: number; t?: number; bg?: string;
  matcap?: string; settings?: Record<string, unknown> };
export const N = 128;

export type Live = { browser: Browser; page: Page };
export async function launch(): Promise<Live> {
  const { browser, page } = await openPage(await bundle());
  return { browser, page };
}

const call = <T,>(l: Live, fn: string, spec: Spec, ...a: unknown[]) =>
  l.page.evaluate(([f, s, args]) => (globalThis as unknown as {
    LIVE: Record<string, (...x: unknown[]) => unknown> })
    .LIVE[f as string]!(s, ...(args as unknown[])),
  [fn, spec, a] as const) as Promise<T>;

export const pixels = (l: Live, s: Spec) => call<number[]>(l, "pixels", s);
export const page = (l: Live, s: Spec) => call<number[]>(l, "page", s);
export const steps = (l: Live, s: Spec) => call<number[]>(l, "steps", s);
export const programs = (l: Live) => l.page.evaluate(() =>
  (globalThis as unknown as { LIVE: { programs: () => number } })
    .LIVE.programs());

/** A transparent render at N x N: the silhouette is the alpha. */
export const shot = (l: Live, shape: string, extra: object = {},
  over: Partial<Spec> = {}) => pixels(l, { w: N, h: N, ...over,
  settings: { shape, material: "clay", transparent: true, spin: 0,
    tilt: 0, ...extra } });

export type Mask = { w: number; h: number; on: boolean[] };
export const maskOf = (px: number[], w = N, h = N): Mask => ({ w, h,
  on: Array.from({ length: w * h }, (_, i) => px[i * 4 + 3]! > 127) });
export const at = (m: Mask, x: number, y: number): boolean =>
  m.on[y * m.w + x]!;
export const area = (m: Mask): number =>
  m.on.filter(Boolean).length / m.on.length;

export function box(m: Mask) {
  let x0 = m.w, x1 = -1, y0 = m.h, y1 = -1;
  m.on.forEach((v, i) => { if (!v) return;
    const x = i % m.w, y = Math.floor(i / m.w);
    x0 = Math.min(x0, x); x1 = Math.max(x1, x);
    y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
  const width = x1 - x0 + 1, height = y1 - y0 + 1;
  return { x0, x1, y0, y1, width, height };
}

/** Share of pixels where two masks disagree. */
export const differ = (a: Mask, b: Mask): number =>
  a.on.filter((v, i) => v !== b.on[i]).length / a.on.length;

/** Width of the silhouette on one row. */
export const rowWidth = (m: Mask, y: number): number =>
  m.on.slice(y * m.w, (y + 1) * m.w).filter(Boolean).length;

export const lum = (px: number[], i: number): number =>
  .3 * px[i * 4]! + .59 * px[i * 4 + 1]! + .11 * px[i * 4 + 2]!;

/** Mean absolute difference over the pixels of a mask, eroded. */
export function meanDiff(a: number[], b: number[], m: Mask,
  erode = 4): number {
  let sum = 0, n = 0;
  for (let y = erode; y < m.h - erode; y++)
    for (let x = erode; x < m.w - erode; x++) {
      let inside = true;
      for (let dy = -erode; dy <= erode && inside; dy += erode)
        for (let dx = -erode; dx <= erode; dx += erode)
          if (!at(m, x + dx, y + dy)) { inside = false; break; }
      if (!inside) continue;
      const i = (y * m.w + x) * 4;
      sum += (Math.abs(a[i]! - b[i]!) + Math.abs(a[i + 1]! - b[i + 1]!)
        + Math.abs(a[i + 2]! - b[i + 2]!)) / 3;
      n++;
    }
  return n ? sum / n : 0;
}
