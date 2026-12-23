// A cursor given up for a slow page puts nothing back when its settings
// change afterwards.
import { afterEach, describe, expect, it, vi } from "vitest";
import { marketingMountCursorDef } from "../src/runtime";
import type { MarketingCursorDef } from "../src/types";

afterEach(() => vi.unstubAllGlobals());

describe("update after the frame budget trips", () => {
  it("does not build the cursor again", () => {
    let made = 0, frame: ((ms: number) => void) | null = null;
    const on = new Map<string, (e: unknown) => void>();
    const stage = { style: { cursor: "", position: "" }, append: () => {},
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 9,
        height: 9 }),
      addEventListener: (t: string, f: (e: unknown) => void) =>
        on.set(t, f),
      removeEventListener: () => {} };
    const g = new Proxy({}, { get: () => () => {}, set: () => true });
    vi.stubGlobal("document", { hidden: false, addEventListener: () => {},
      removeEventListener: () => {}, createElement: () => ({ style: {},
        width: 0, height: 0, setAttribute: () => {}, remove: () => {},
        getContext: () => g }) });
    vi.stubGlobal("getComputedStyle", () => ({ position: "relative" }));
    vi.stubGlobal("devicePixelRatio", 1);
    vi.stubGlobal("requestAnimationFrame", (f: (ms: number) => void) => {
      frame = f; return 1;
    });
    const def: MarketingCursorDef = { id: "t", name: "T", kind: "pointer",
      about: "t", colours: ["#000000", "#111111", "#222222"], extras: [],
      create: () => { made++; return { draw: () => {} }; } };
    const m = marketingMountCursorDef(stage as never, def,
      { hints: { hardwareConcurrency: 8 },
        budget: { window: 1, maxSlow: 1 } });
    for (const t of [0, 500]) {
      on.get("pointermove")!({ pointerType: "mouse", clientX: 1,
        clientY: 1, target: null });
      frame!(t);
    }
    expect(m.reason).toBe("slow");
    m.update({});
    expect(made).toBe(1);
  });
});
