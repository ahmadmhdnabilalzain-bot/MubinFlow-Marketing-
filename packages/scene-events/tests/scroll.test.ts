import { describe, expect, it } from "vitest";
import { createScrollInView, createWhileScrolling } from "../src";
import { envOf, rec, run } from "./helpers";

const ranges = [{ param: "turn", from: 0, to: 90 }];

describe("scroll in view", () => {
  const spec = { kind: "scrollInView" as const, params: ranges };

  it("runs 0 to 1 as the element crosses the viewport", () => {
    const t = rec(), s = createScrollInView(t, spec, envOf());
    s.measure(800, 200, 800);          // just below the fold
    expect(s.progress).toBe(0);
    s.measure(300, 200, 800);          // 500 of 1000 travelled
    expect(s.progress).toBeCloseTo(0.5, 5);
    expect(t.v["turn"]).toBeCloseTo(45, 4);
    s.measure(-200, 200, 800);         // fully gone off the top
    expect(s.progress).toBe(1);
    s.measure(-900, 200, 800);
    expect(t.v["turn"]).toBe(90);      // clamped, never past the end
  });

  it("start and end move where the pass begins and finishes", () => {
    const t = rec();
    const s = createScrollInView(t, { ...spec, start: 0.8, end: 0.2 },
      envOf());
    s.measure(640, 100, 800);          // top at 80% of the viewport
    expect(s.progress).toBe(0);
    s.measure(60, 100, 800);           // bottom at 20%
    expect(s.progress).toBe(1);
  });

  it("reduced motion holds the end value whatever the scroll", () => {
    const t = rec();
    const s = createScrollInView(t, spec, envOf({ reducedMotion: true }));
    s.measure(800, 200, 800);
    expect(t.v["turn"]).toBe(90);
  });
});

describe("while scrolling", () => {
  const spec = { kind: "whileScrolling" as const, params: ranges,
    fullSpeed: 1000, settleMs: 200 };

  it("rises with scroll speed and settles when scrolling stops", () => {
    const t = rec(), w = createWhileScrolling(t, spec, envOf());
    w.scroll(0, 0);
    w.scroll(8, 16);                   // 500 px/s: half of full speed
    expect(w.level).toBeCloseTo(0.5, 5);
    expect(t.v["turn"]).toBeCloseTo(45, 4);
    w.scroll(40, 32);                  // 2000 px/s: capped at full
    expect(w.level).toBe(1);
    expect(run(d => w.tick(d), 400)).toBe(false);
    expect(w.level).toBe(0);
    expect(t.v["turn"]).toBe(0);
  });

  it("a slow drift stays low and reduced motion stays at rest", () => {
    const t = rec(), w = createWhileScrolling(t, spec, envOf());
    w.scroll(0, 0); w.scroll(1, 100);
    expect(w.level).toBeCloseTo(0.01, 5);
    const r = rec();
    const q = createWhileScrolling(r, spec, envOf({ reducedMotion: true }));
    q.scroll(0, 0); q.scroll(500, 16);
    expect(q.level).toBe(0);
    expect(r.v["turn"]).toBe(0);
  });
});
