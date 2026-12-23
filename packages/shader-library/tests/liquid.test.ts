// The liquid looks in a real browser (headless Chromium, software
// WebGL2): each seals its 12 s loop, gives a still for reduced motion,
// stays inside the frame budget, and trips it when it is squeezed.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { MARKETING_SHADERS, LOOP_SECONDS } from "../src/index";
import { LIQUID_SHADERS } from "../src/shaders/liquid";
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
const meanDiff = (a: Px, b: Px) =>
  a.reduce((m, v, i) => m + Math.abs(v - b[i]!), 0) / a.length;
const IDS = LIQUID_SHADERS.map((s) => s.id);

describe("the liquid looks are in the library", () => {
  it("registers four with unique ids, after the others", () => {
    expect(IDS).toHaveLength(4);
    const at = MARKETING_SHADERS.findIndex((s) => s.id === IDS[0]);
    expect(MARKETING_SHADERS.slice(at, at + 4).map((s) => s.id))
      .toEqual(IDS);
    expect(new Set(MARKETING_SHADERS.map((s) => s.id)).size)
      .toBe(MARKETING_SHADERS.length);
  });
  it("keeps every still inside the loop", () => {
    for (const s of LIQUID_SHADERS) {
      expect(s.stillAt).toBeGreaterThanOrEqual(0);
      expect(s.stillAt).toBeLessThan(LOOP_SECONDS);
    }
  });
});

describe.skipIf(!has)("seamless 12 s loop", () => {
  for (const id of IDS) {
    it(`${id}: first and last frame match, mid frames differ`,
      async () => {
      const first = await px(id, 0);
      expect(maxDiff(first, await px(id, LOOP_SECONDS)))
        .toBeLessThanOrEqual(3);
      expect(maxDiff(first, await px(id, LOOP_SECONDS / 2)))
        .toBeGreaterThan(8);
      // The step into the seam is no bigger than a step inside the loop.
      const dt = 1 / 24;
      const inside = meanDiff(await px(id, 5), await px(id, 5 + dt));
      const seam = meanDiff(await px(id, LOOP_SECONDS - dt), first);
      expect(seam).toBeLessThanOrEqual(inside * 2 + 1);
    }, 30_000);
  }
});

describe.skipIf(!has)("the loop holds at both ends of its slider", () => {
  for (const sh of LIQUID_SHADERS) {
    it(`${sh.id}: seals the loop and draws a picture at min and max`,
      async () => {
        for (const v of [sh.extra.min, sh.extra.max]) {
          const s = { [sh.extra.key]: v };
          const first = await px(sh.id, 0, s);
          expect(maxDiff(first, await px(sh.id, LOOP_SECONDS, s)))
            .toBeLessThanOrEqual(3);
          const mean = first.reduce((a, b) => a + b, 0) / first.length;
          expect(mean).toBeGreaterThan(10);
          expect(mean).toBeLessThan(250);
        }
      }, 30_000);
  }
});

type Out = { mode: string; reason: string | null; early: number;
  late: number };
const mount = (id: string, o: object, wait = 500) =>
  live<Out>("mount", id, o, wait);

describe.skipIf(!has)("reduced motion and the frame budget", () => {
  for (const id of IDS) {
    it(`${id}: one still for reduced motion`, async () => {
      const r = await mount(id, { hints: { reducedMotion: true } });
      expect(r).toMatchObject({ mode: "still", reason: "reduced-motion",
        early: 1, late: 1 });
    }, 30_000);
    it(`${id}: runs inside the default budget`, async () => {
      const r = await mount(id, {}, 1200);
      expect(r.mode).toBe("shader");
      expect(r.late).toBeGreaterThan(r.early);
    }, 30_000);
  }
  it("trips a squeezed budget and holds the still", async () => {
    const r = await mount(IDS[0]!, { budget: { frameMs: 0.0001,
      window: 5, maxSlow: 2 } }, 800);
    expect(r).toMatchObject({ mode: "still", reason: "slow" });
    expect(r.late).toBe(r.early);
  }, 30_000);
});
