// Shared by the browser tests: opens the page once, runs a described
// stack in real Chromium (software WebGL2) and reads pixels back.
import { afterAll, beforeAll } from "vitest";
import type { Browser, Page } from "playwright-core";
import { bundle, chromiumFound, openPage } from "../live/bundle";
import type { Desc, Pic } from "../live/page";

export const has = chromiumFound();
export type Out = { mode: string; reason: string | null; passes: number;
  w: number; h: number; px: number[] };
let browser: Browser, page: Page;

export function openOnce(): void {
  beforeAll(async () => {
    if (!has) return;
    ({ browser, page } = await openPage(await bundle()));
  }, 60_000);
  afterAll(async () => { await browser?.close(); });
}

const live = <T,>(fn: string, ...a: unknown[]) =>
  page.evaluate(([f, args]) => (globalThis as unknown as {
    LIVE: Record<string, (...x: unknown[]) => unknown> })
    .LIVE[f as string]!(...(args as unknown[])), [fn, a] as const) as
    Promise<T>;

export const N = 129;
export const MID = 64;
export type Fx = { id: string; params?: Record<string, number | string
  | number[]> };

/** One picture, with the effects on its layer; N x N unless told. */
export const frame = (pic: Partial<Pic> & { name: string },
  effects?: Fx[], extra: Partial<Desc> = {}, size = N) => live<Out>("read",
  { w: size, h: size, pic: { w: size, h: size, ...pic }, effects,
    ...extra });
export const noGl = (pic: Pic, effects: Fx[]) => live<Out>("read",
  { w: pic.w, h: pic.h, pic, effects }, {}, true);

export const ch = (o: Out, x: number, y: number, c = 0): number =>
  o.px[(y * o.w + x) * 4 + c]!;
export const lum = (o: Out, x: number, y: number): number =>
  .2126 * ch(o, x, y, 0) + .7152 * ch(o, x, y, 1)
  + .0722 * ch(o, x, y, 2);

/** Mean and largest channel difference of two frames. */
export function diff(a: Out, b: Out): { mean: number; max: number } {
  let sum = 0, max = 0, n = 0;
  for (let i = 0; i < a.px.length; i++) {
    if (i % 4 === 3) continue;
    const d = Math.abs(a.px[i]! - b.px[i]!);
    sum += d; max = Math.max(max, d); n++;
  }
  return { mean: sum / n, max };
}

/** Spread (variance) of the light above `floor`, along x and along y. */
export function spread(o: Out, floor: number, x0 = MID, y0 = MID):
{ vx: number; vy: number; total: number } {
  let t = 0, sx = 0, sy = 0;
  for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) {
    const w = Math.max(lum(o, x, y) - floor, 0);
    t += w; sx += w * (x - x0) ** 2; sy += w * (y - y0) ** 2;
  }
  return { vx: sx / t, vy: sy / t, total: t };
}

/** Standard deviation of the luma over a frame. */
export function sd(o: Out): number {
  let s = 0, q = 0, n = 0;
  for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) {
    const l = lum(o, x, y); s += l; q += l * l; n++;
  }
  return Math.sqrt(Math.max(q / n - (s / n) ** 2, 0));
}
