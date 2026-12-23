// A cursor whose pointer is still or gone does not go on moving for
// more than five seconds beside the page's words.
import { afterEach, describe, expect, it, vi } from "vitest";
import { marketingMountCursorDef } from "../src/runtime";
import type { MarketingCursorDef } from "../src/types";

afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

function rig() {
  let clock = 0, queued: ((ms: number) => void) | null = null;
  const on = new Map<string, (e: unknown) => void>();
  const stage = { style: { cursor: "", position: "" }, append: () => {},
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 9, height: 9 }),
    addEventListener: (t: string, f: (e: unknown) => void) => on.set(t, f),
    removeEventListener: () => {} };
  const g = new Proxy({}, { get: () => () => {}, set: () => true });
  vi.stubGlobal("document", { hidden: false, addEventListener: () => {},
    removeEventListener: () => {}, createElement: () => ({ style: {},
      width: 0, height: 0, setAttribute: () => {}, remove: () => {},
      getContext: () => g }) });
  vi.stubGlobal("getComputedStyle", () => ({ position: "relative" }));
  vi.stubGlobal("devicePixelRatio", 1);
  vi.stubGlobal("performance", { now: () => clock });
  vi.stubGlobal("requestAnimationFrame", (f: (ms: number) => void) => {
    queued = f; return 1;
  });
  vi.stubGlobal("cancelAnimationFrame", () => {});
  const point = (t: string) => on.get(t)!({ pointerType: "mouse",
    clientX: 1, clientY: 1, target: null });
  /** Runs frames for `ms`; answers whether one is still asked for. */
  const run = (ms: number) => {
    for (const end = clock + ms; clock < end && queued;) {
      const f = queued; queued = null; clock += 100; f(clock);
    }
    return queued !== null;
  };
  return { stage, point, run };
}

const forever: MarketingCursorDef = { id: "t", name: "T", kind: "field",
  about: "t", colours: ["#000000", "#111111", "#222222"], extras: [],
  create: () => ({ alive: () => true, draw: () => {} }) };

describe("review-rest: a cursor sleeps", () => {
  for (const after of ["pointermove", "pointerleave"]) {
    it(`within five seconds of the last ${after}`, () => {
      const r = rig();
      marketingMountCursorDef(r.stage as never, forever,
        { hints: { hardwareConcurrency: 8 },
          budget: { window: 9999, maxSlow: 9999 } });
      r.point("pointermove");
      r.point(after);
      expect(r.run(3000)).toBe(true);
      expect(r.run(2000)).toBe(false);
      r.point("pointermove");
      expect(r.run(500)).toBe(true);
    });
  }
});
