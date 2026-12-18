// The shaders in a real browser (headless Chromium, software WebGL2):
// every one compiles, draws something, repeats at 12 s, honours its
// settings; the runtime falls back, stills for reduced motion and low
// power, and trips its frame budget.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { MARKETING_SHADERS } from "../src/index";
import { bundle, chromiumFound, openPage } from "../live/bundle";

const has = chromiumFound();
let browser: Browser, page: Page;

beforeAll(async () => {
  if (!has) return;
  ({ browser, page } = await openPage(await bundle()));
}, 60_000);
afterAll(async () => { await browser?.close(); });

type Px = number[];
const live = <T,>(fn: string, ...a: unknown[]) =>
  page.evaluate(([f, args]) => (globalThis as unknown as {
    LIVE: Record<string, (...x: unknown[]) => unknown> })
    .LIVE[f as string]!(...(args as unknown[])), [fn, a] as const) as
    Promise<T>;
const px = (id: string, t: number, s: object = {}) =>
  live<Px>("pixels", id, t, s, 128, 72);
const maxDiff = (a: Px, b: Px) =>
  a.reduce((m, v, i) => Math.max(m, Math.abs(v - b[i]!)), 0);
const spread = (a: Px) => {
  const l: number[] = [];
  for (let i = 0; i < a.length; i += 4) l.push(a[i]! + a[i + 1]! + a[i + 2]!);
  const m = l.reduce((x, y) => x + y, 0) / l.length;
  return Math.sqrt(l.reduce((x, y) => x + (y - m) ** 2, 0) / l.length);
};

describe.skipIf(!has)("every shader, in a browser", () => {
  for (const s of MARKETING_SHADERS) {
    it(`${s.id}: compiles, is not blank, moves, repeats at 12 s`,
      async () => {
      const a = await px(s.id, s.stillAt);
      expect(spread(a)).toBeGreaterThan(6);
      expect(maxDiff(a, await px(s.id, s.stillAt + 1.7))).toBeGreaterThan(8);
      const t0 = await px(s.id, 0);
      expect(maxDiff(t0, await px(s.id, 12))).toBeLessThanOrEqual(3);
    }, 30_000);
  }
});

describe.skipIf(!has)("settings reach the picture", () => {
  it("speed 0 holds still, speed 1 moves", async () => {
    const id = "caustic-lagoon";
    expect(maxDiff(await px(id, 0, { speed: 0 }),
      await px(id, 5, { speed: 0 }))).toBe(0);
    expect(maxDiff(await px(id, 0), await px(id, 5)))
      .toBeGreaterThan(8);
  });
  it("colours change the picture", async () => {
    const base = await px("depth-lagoon", 2);
    const alt = await px("depth-lagoon", 2, { colour1: "#ff0000" });
    expect(maxDiff(base, alt)).toBeGreaterThan(20);
  });
  it("intensity 0 is quieter than intensity 1", async () => {
    const lo = await px("solar-flare", 2, { intensity: 0 });
    const hi = await px("solar-flare", 2, { intensity: 1 });
    expect(spread(lo)).toBeLessThan(spread(hi));
  });
});

type Out = { mode: string; reason: string | null; early: number;
  late: number; background: string };
const mount = (o: object, wait = 500) =>
  live<Out>("mount", "wave-tank", o, wait);

describe.skipIf(!has)("fallback, reduced motion, low power, budget",
  () => {
  it("animates when nothing argues against it", async () => {
    const r = await mount({ settings: { budget: false } });
    expect(r.mode).toBe("shader");
    expect(r.late).toBeGreaterThan(r.early);
  });
  it("shows one still frame for reduced motion", async () => {
    const r = await mount({ hints: { reducedMotion: true } });
    expect(r).toMatchObject({ mode: "still", reason: "reduced-motion",
      early: 1, late: 1 });
  });
  it("shows one still frame on a low-power hint", async () => {
    for (const h of [{ saveData: true }, { lowPower: true },
      { deviceMemoryGb: 1 }, { hardwareConcurrency: 2 }]) {
      const r = await mount({ hints: h });
      expect(r).toMatchObject({ mode: "still", reason: "low-power",
        late: 1 });
    }
  });
  it("falls back to the CSS gradient without WebGL", async () => {
    const r = await mount({ hints: { webgl: false } });
    expect(r.mode).toBe("gradient");
    expect(r.reason).toBe("no-webgl");
    expect(r.background).toContain("gradient");
  });
  it("trips the frame budget and stops on the still", async () => {
    const r = await mount({ budget: { frameMs: 0.0001, window: 5,
      maxSlow: 2 } }, 800);
    expect(r).toMatchObject({ mode: "still", reason: "slow" });
    expect(r.late).toBe(r.early);
  });
  it("ignores the budget when the budget setting is off", async () => {
    const r = await mount({ settings: { budget: false },
      budget: { frameMs: 0.0001, window: 5, maxSlow: 2 } }, 800);
    expect(r.mode).toBe("shader");
  });
});
