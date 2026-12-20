import { describe, expect, it } from "vitest";
import { createHover, createMouseMove } from "../src";
import { envOf, rec, run } from "./helpers";

const hover = { kind: "hover" as const, duration: 200,
  params: [{ param: "glow", from: 0, to: 1 }] };

describe("hover", () => {
  it("eases to the hover value and back", () => {
    const t = rec(), h = createHover(t, hover, envOf());
    h.enter("mouse");
    run(d => h.tick(d), 100);
    expect(t.v["glow"]).toBeGreaterThan(0.3);
    expect(t.v["glow"]).toBeLessThan(0.8);
    expect(run(d => h.tick(d), 400)).toBe(false);
    expect(t.v["glow"]).toBe(1);
    h.leave("mouse");
    run(d => h.tick(d), 400);
    expect(t.v["glow"]).toBe(0);
  });

  it("touch: a tap toggles it by default, a second tap undoes it", () => {
    const t = rec(), h = createHover(t, hover, envOf({ touch: true }));
    h.enter("touch"); run(d => h.tick(d), 400);
    expect(t.v["glow"]).toBe(1);
    h.leave("touch"); run(d => h.tick(d), 400);
    expect(t.v["glow"]).toBe(1);       // lifting the finger is not leaving
    h.enter("touch"); run(d => h.tick(d), 400);
    expect(t.v["glow"]).toBe(0);
  });

  it("touch ignored leaves the look at rest", () => {
    const t = rec();
    const h = createHover(t, { ...hover, touch: "ignore" },
      envOf({ touch: true }));
    h.enter("touch"); run(d => h.tick(d), 400);
    expect(t.v["glow"]).toBe(0);
    h.enter("mouse"); run(d => h.tick(d), 400);
    expect(t.v["glow"]).toBe(1);
  });

  it("reduced motion switches at once, no travel", () => {
    const t = rec();
    const h = createHover(t, hover, envOf({ reducedMotion: true }));
    h.enter("mouse");
    expect(t.v["glow"]).toBe(1);
    expect(h.tick(16)).toBe(false);
  });
});

const mm = { kind: "mouseMove" as const, smoothMs: 60,
  params: [{ param: "shiftX", axis: "x" as const, from: -20, to: 20 },
    { param: "shiftY", axis: "y" as const, from: 10, to: -10 }] };

describe("mouse move", () => {
  it("starts centred, follows the pointer and returns when it leaves",
    () => {
      const t = rec(), m = createMouseMove(t, mm, envOf());
      expect(t.v).toEqual({ shiftX: 0, shiftY: 0 });
      m.move(1, 0, "mouse");
      run(d => m.tick(d), 600);
      expect(t.v["shiftX"]).toBeCloseTo(20, 2);
      expect(t.v["shiftY"]).toBeCloseTo(10, 2);
      m.leave();
      run(d => m.tick(d), 800);
      expect(t.v["shiftX"]).toBeCloseTo(0, 2);
    });

  it("smooths: one frame after a jump it has not arrived", () => {
    const t = rec(), m = createMouseMove(t, mm, envOf());
    m.move(1, 0.5, "mouse"); m.tick(16);
    expect(t.v["shiftX"]).toBeGreaterThan(0);
    expect(t.v["shiftX"]).toBeLessThan(20);
  });

  it("touch is ignored unless it asks to track; reduced stays at rest",
    () => {
      const t = rec(), m = createMouseMove(t, mm, envOf({ touch: true }));
      m.move(1, 1, "touch"); run(d => m.tick(d), 400);
      expect(t.v["shiftX"]).toBe(0);
      const u = rec();
      const k = createMouseMove(u, { ...mm, touch: "track" },
        envOf({ touch: true }));
      k.move(1, 1, "touch"); run(d => k.tick(d), 600);
      expect(u.v["shiftX"]).toBeCloseTo(20, 2);
      const r = rec();
      const q = createMouseMove(r, mm, envOf({ reducedMotion: true }));
      q.move(1, 1, "mouse"); run(d => q.tick(d), 600);
      expect(r.v["shiftX"]).toBe(0);
    });
});
