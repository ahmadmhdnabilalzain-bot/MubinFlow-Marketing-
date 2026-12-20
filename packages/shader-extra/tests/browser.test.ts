// The extra shaders in a real browser (headless Chromium, software
// WebGL2): each compiles, is not blank, moves, repeats at 12 s, honours
// its settings; the runtime falls back, stills for reduced motion and
// low power, and trips its frame budget.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { EXTRA_SHADERS } from "../src/index";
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

describe.skipIf(!has)("each family, in a browser", () => {
  for (const s of EXTRA_SHADERS) {
    it(`${s.id}: compiles, is not blank, moves, repeats at 12 s`,
      async () => {
      const a = await px(s.id, s.stillAt);
      expect(spread(a)).toBeGreaterThan(6);
      expect(maxDiff(a, await px(s.id, s.stillAt + 1.7))).toBeGreaterThan(8);
      expect(maxDiff(await px(s.id, 0), await px(s.id, 12)))
        .toBeLessThanOrEqual(3);
    }, 30_000);
    it(`${s.id}: its own slider changes the picture`, async () => {
      const lo = await px(s.id, s.stillAt, { [s.extra.key]: s.extra.min });
      const hi = await px(s.id, s.stillAt, { [s.extra.key]: s.extra.max });
      expect(maxDiff(lo, hi)).toBeGreaterThan(20);
    }, 30_000);
    it(`${s.id}: speed 0 holds still, colours change it`, async () => {
      expect(maxDiff(await px(s.id, 0, { speed: 0 }),
        await px(s.id, 5, { speed: 0 }))).toBe(0);
      const base = await px(s.id, s.stillAt);
      const alt = await px(s.id, s.stillAt, { colour1: "#ff0000",
        colour3: "#00ff66" });
      expect(maxDiff(base, alt)).toBeGreaterThan(20);
    }, 30_000);
  }
});

type Out = { mode: string; reason: string | null; early: number;
  late: number; background: string };
const mount = (id: string, o: object, wait = 500) =>
  live<Out>("mount", id, o, wait);

describe.skipIf(!has)("fallback, reduced motion, low power, budget",
  () => {
  for (const s of EXTRA_SHADERS) {
    it(`${s.id}: animates when nothing argues against it`, async () => {
      const r = await mount(s.id, { settings: { budget: false } });
      expect(r.mode).toBe("shader");
      expect(r.late).toBeGreaterThan(r.early);
    }, 30_000);
    it(`${s.id}: no WebGL2 -> the CSS gradient`, async () => {
      const r = await mount(s.id, { hints: { webgl: false } }, 100);
      expect(r.mode).toBe("gradient");
      expect(r.reason).toBe("no-webgl");
      expect(r.background).toContain("gradient");
    }, 30_000);
    it(`${s.id}: reduced motion -> one still frame, no loop`, async () => {
      const r = await mount(s.id, { hints: { reducedMotion: true } });
      expect(r.mode).toBe("still");
      expect(r.reason).toBe("reduced-motion");
      expect(r.early).toBe(1);
      expect(r.late).toBe(1);
    }, 30_000);
    it(`${s.id}: a low-power hint -> still frame`, async () => {
      const r = await mount(s.id, { hints: { saveData: true } });
      expect(r.mode).toBe("still");
      expect(r.reason).toBe("low-power");
    }, 30_000);
  }
  it("stops on the still frame when the frame budget trips",
    async () => {
    const r = await mount(EXTRA_SHADERS[0]!.id, { budget:
      { frameMs: 0.0001, window: 5, maxSlow: 2 } }, 800);
    expect(r).toMatchObject({ mode: "still", reason: "slow" });
    expect(r.late).toBe(r.early);
  }, 30_000);
});
