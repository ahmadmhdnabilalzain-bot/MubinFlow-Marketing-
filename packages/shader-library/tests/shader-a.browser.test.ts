// Lane shader-a's designs as they are used, in headless Chromium: words
// stay readable over each one, mirrored for Arabic, on wide and narrow
// screens; every slider changes the picture; the loop holds still at
// speed 0.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { chromiumFound } from "../live/bundle";
import { openLooks } from "../live/looks-bundle";
import { ROWS_A, SPECS_A } from "../src/looks/shader-a";
import { marketingLookKey } from "../src/looks/schema";
import type { MarketingLookRow } from "../src/looks/types";

const has = chromiumFound();
let browser: Browser, page: Page;
beforeAll(async () => {
  if (!has) return;
  ({ browser, page } = await openLooks());
}, 60_000);
afterAll(async () => { await browser?.close(); });

const px = (row: MarketingLookRow, t: number, over: object, w: number,
  h: number) => page.evaluate(([r, o, tt, ww, hh]) => (globalThis as
  unknown as { LOOKS: { pixels: (...a: unknown[]) => number[] } })
  .LOOKS.pixels(r, o, tt, ww, hh), [row, over, t, w, h] as const) as
  Promise<number[]>;

type Box = [x0: number, y0: number, x1: number, y1: number];
const lin = (v: number) => (v / 255) ** 2.2;
/** Contrast of page paper (#f4f6f8) over the brightest words area. */
function contrast(a: number[], w: number, h: number, b: Box): number {
  const l: number[] = [];
  for (let y = Math.floor(b[1] * h); y < b[3] * h; y++)
    for (let x = Math.floor(b[0] * w); x < b[2] * w; x++) {
      // rows come bottom first from the canvas
      const i = ((h - 1 - y) * w + x) * 4;
      l.push(.2126 * lin(a[i]!) + .7152 * lin(a[i + 1]!)
        + .0722 * lin(a[i + 2]!));
    }
  l.sort((p, q) => p - q);
  return (0.91 + .05) / (l[Math.floor(l.length * .95)]! + .05);
}
const PLACES: [string, number, number, object, Box][] = [
  ["wide", 160, 90, {}, [.04, .3, .4, .65]],
  ["wide Arabic", 160, 90, { textSide: "right" }, [.6, .3, .96, .65]],
  ["narrow", 78, 140, {}, [.06, .05, .94, .28]],
  ["tablet", 90, 106, {}, [.06, .05, .94, .28]],
];

describe.skipIf(!has)("shader-a designs as used", () => {
  for (const [i, row] of ROWS_A.entries()) {
    const t = SPECS_A[i]!.still ?? 2;
    it(`${row.id}: words read over it, each side and size`, async () => {
      for (const [name, w, h, over, box] of PLACES)
        for (const at of [t, t + 2.7, t + 5.3])
          expect(contrast(await px(row, at, over, w, h), w, h, box),
            `${name} at ${at}`).toBeGreaterThanOrEqual(4.5);
    }, 60_000);
    it(`${row.id}: every slider changes it; speed 0 holds`, async () => {
      const a = await px(row, t, {}, 160, 90);
      for (const r of row.ranges.slice(0, -1)) {
        const key = keyOf(i, r.slot);
        const far = r.def - r.min > r.max - r.def ? r.min : r.max;
        const b = await px(row, t, { [key]: far }, 160, 90);
        expect(a.some((v, k) => Math.abs(v - b[k]!) > 6), key).toBe(true);
      }
      const s0 = await px(row, 0, { speed: 0 }, 80, 45);
      expect(await px(row, 5, { speed: 0 }, 80, 45)).toEqual(s0);
    }, 60_000);
  }
  it("planted: a slider the body never reads changes nothing",
    async () => {
      // slot 3 is unused by the first design and has no label
      const dead = { ...ROWS_A[0]!, ranges: [{ slot: 3, min: 0, max: 1,
        step: 0.01, def: 0 }] };
      const a = await px(dead, 2, {}, 80, 45);
      expect(await px(dead, 2, { "": 1 }, 80, 45)).toEqual(a);
    });
  it("planted: a white design under the words fails the check",
    async () => {
      const bad = { ...ROWS_A[0]!, colours: ["#ffffff", "#ffffff",
        "#ffffff", "#ffffff"] };
      const a = await px(bad, 2, {}, 160, 90);
      expect(contrast(a, 160, 90, PLACES[0]![4])).toBeLessThan(4.5);
    });
});

const keyOf = (i: number, slot: number) => marketingLookKey(
  SPECS_A[i]!.sliders[slot]![0]);
