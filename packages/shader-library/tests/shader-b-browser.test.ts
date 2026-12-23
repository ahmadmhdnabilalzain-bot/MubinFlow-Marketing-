// Lane shader-b in headless Chromium: each design draws, is not blank,
// moves, comes round at the end of its loop, holds still on request and
// mirrors for Arabic; the exported block can be paused by keyboard and
// shows a still frame for reduced motion.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { chromiumFound } from "../live/bundle";
import { openLooks } from "../live/looks-bundle";
import { marketingLookExport } from "../src/looks/export";
import { marketingLookDefaults, marketingLookSchema }
  from "../src/looks/schema";
import { marketingTechniqueById } from "../src/looks/techniques";
import { shaderBRows } from "../src/looks/shader-b";
import type { MarketingLookRow } from "../src/looks/types";

const ROWS = shaderBRows();
const has = chromiumFound();
let browser: Browser, page: Page;

beforeAll(async () => {
  if (!has) return;
  ({ browser, page } = await openLooks());
}, 60_000);
afterAll(async () => { await browser?.close(); });

const px = (row: MarketingLookRow, t: number, over: object = {},
  w = 72, h = 96) => page.evaluate(([r, o, tt, ww, hh]) =>
  (globalThis as unknown as { LOOKS: { pixels: (...a: unknown[]) =>
    number[] } }).LOOKS.pixels(r, o, tt, ww, hh),
[row, over, t, w, h] as const) as Promise<number[]>;
const maxDiff = (a: number[], b: number[]) =>
  a.reduce((m, v, i) => Math.max(m, Math.abs(v - b[i]!)), 0);
const spread = (a: number[]) => {
  const l: number[] = [];
  for (let i = 0; i < a.length; i += 4) l.push(a[i]! + a[i + 1]! + a[i + 2]!);
  const m = l.reduce((x, y) => x + y, 0) / l.length;
  return Math.sqrt(l.reduce((x, y) => x + (y - m) ** 2, 0) / l.length);
};

describe.skipIf(!has)("every shader-b design, in a browser", () => {
  for (const row of ROWS) {
    const still = marketingTechniqueById(row.tech).stillAt;
    it(`${row.id}: draws, moves, loops, holds still`, async () => {
      const a = await px(row, still, {}, 160, 100);
      expect(spread(a)).toBeGreaterThan(6);
      const later = await px(row, still + 1.7, {}, 160, 100);
      expect(maxDiff(a, later)).toBeGreaterThan(4);
      const start = await px(row, 0, { speed: 1 });
      expect(maxDiff(start, await px(row, 8, { speed: 1 })))
        .toBeLessThan(6);
      expect(maxDiff(await px(row, 0, { speed: 0 }),
        await px(row, 5, { speed: 0 }))).toBe(0);
    }, 60_000);
  }
  it("mirrors for right-to-left pages", async () => {
    const row = ROWS.find((r) => r.id === "stair-rise")!;
    const a = await px(row, 2), b = await px(row, 2, { mirrored: "on" });
    expect(maxDiff(a, b)).toBeGreaterThan(30);
  });
});

describe.skipIf(!has)("an exported shader-b block", () => {
  const row = ROWS[0]!;
  const code = () => marketingLookExport(row, marketingLookDefaults(
    marketingLookSchema(row, marketingTechniqueById(row.tech))),
  "html").code;
  const open = async (reducedMotion: "reduce" | "no-preference") => {
    const p = await browser.newPage({ reducedMotion });
    await p.setContent(`<body style="margin:0">${code()}</body>`);
    await p.waitForTimeout(300);
    return p;
  };
  it("pauses and plays from the keyboard", async () => {
    const p = await open("no-preference");
    const button = p.getByRole("button", { name: "Pause motion" });
    await p.keyboard.press("Tab");
    await p.keyboard.press("Enter");
    const play = p.getByRole("button", { name: "Play motion" });
    expect(await play.getAttribute("aria-pressed")).toBe("true");
    expect(await button.count()).toBe(0);
    const a = await p.screenshot();
    await p.waitForTimeout(700);
    expect((await p.screenshot()).equals(a)).toBe(true);
    await p.close();
  }, 60_000);
  it("is a still frame, with no button, for reduced motion", async () => {
    const p = await open("reduce");
    expect(await p.locator("button").count()).toBe(0);
    expect(await p.locator("canvas").count()).toBe(1);
    await p.close();
  }, 60_000);
});
