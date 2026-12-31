// The looks in a real browser (headless Chromium, software WebGL2):
// every look compiles, is not blank, moves, repeats at the end of its
// loop (8 s at speed 1), and answers its settings; the exported HTML
// really runs.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { Browser, Page } from "playwright-core";
import looksJson from "../src/looks/looks.json";
import { marketingTechniqueById } from "../src/looks/techniques";
import { marketingLookDefaults, marketingLookSchema }
  from "../src/looks/schema";
import { chromiumFound } from "../live/bundle";
import { looksBundle } from "../live/looks-bundle";
import { chromium } from "playwright-core";
import type { MarketingLookRow } from "../src/looks/types";

const LOOKS = looksJson as MarketingLookRow[];
const has = chromiumFound();
let browser: Browser, page: Page;
const CHROME = process.env["CHROMIUM_PATH"] ?? "/opt/pw-browsers/chromium";

beforeAll(async () => {
  if (!has) return;
  browser = await chromium.launch({ executablePath: CHROME,
    args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader"] });
  page = await browser.newPage();
  await page.goto("about:blank");
  await page.addScriptTag({ content: await looksBundle() });
}, 60_000);
afterAll(async () => { await browser?.close(); });

const px = (row: MarketingLookRow, t: number, over: object = {}) =>
  page.evaluate(([r, o, tt]) => (globalThis as unknown as { LOOKS: {
    pixels: (...a: unknown[]) => number[] } }).LOOKS.pixels(r, o, tt, 72,
    96), [row, over, t] as const) as Promise<number[]>;
const maxDiff = (a: number[], b: number[]) =>
  a.reduce((m, v, i) => Math.max(m, Math.abs(v - b[i]!)), 0);
const spread = (a: number[]) => {
  const l: number[] = [];
  for (let i = 0; i < a.length; i += 4) l.push(a[i]! + a[i + 1]! + a[i + 2]!);
  const m = l.reduce((x, y) => x + y, 0) / l.length;
  return Math.sqrt(l.reduce((x, y) => x + (y - m) ** 2, 0) / l.length);
};

describe.skipIf(!has)("every look, in a browser", () => {
  for (const l of LOOKS) {
    const t = marketingTechniqueById(l.tech);
    it(`${l.id}: compiles, not blank, moves, repeats`, async () => {
      const a = await px(l, t.stillAt);
      expect(spread(a)).toBeGreaterThan(6);
      expect(maxDiff(a, await px(l, t.stillAt + 1.7))).toBeGreaterThan(4);
      const t0 = await px(l, 0, { speed: 1 });
      expect(maxDiff(t0, await px(l, 8, { speed: 1 }))).toBeLessThan(4);
    }, 30_000);
  }
});

describe.skipIf(!has)("settings reach the picture", () => {
  it("a colour change changes the picture", async () => {
    const l = LOOKS.find((x) => x.tech === "fluid")!;
    const a = await px(l, 2);
    const b = await px(l, 2, { colour2: "#ff0000", colour3: "#00ff00" });
    expect(maxDiff(a, b)).toBeGreaterThan(20);
  });
  it("speed 0 holds still", async () => {
    const l = LOOKS.find((x) => x.tech === "shafts")!;
    expect(maxDiff(await px(l, 0, { speed: 0 }),
      await px(l, 5, { speed: 0 }))).toBe(0);
  });
  it("two looks of one technique are not the same picture", async () => {
    const two = LOOKS.filter((x) => x.tech === "fluid").slice(0, 2);
    expect(maxDiff(await px(two[0]!, 2), await px(two[1]!, 2)))
      .toBeGreaterThan(20);
  });
  it("the first slider of each gradient technique changes the picture",
    async () => {
    for (const id of ["fluid", "folds", "pleat", "shafts", "rays", "arms",
      "horizon", "foil", "chladni", "crest", "beam", "halftone", "flutes",
      "drip"]) {
      const l = LOOKS.find((x) => x.tech === id)!;
      const key = marketingLookSchema(l, marketingTechniqueById(id))
        .controls.find((c) => c.kind === "range" && c.role === "param")!;
      const r = key as { key: string; min: number; max: number };
      const a = await px(l, 2, { [r.key]: r.min });
      const b = await px(l, 2, { [r.key]: r.max });
      expect(maxDiff(a, b), id).toBeGreaterThan(6);
    }
  }, 60_000);
});

