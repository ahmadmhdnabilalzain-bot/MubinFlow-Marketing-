import { describe, expect, it } from "vitest";
import { createAppear, createHub } from "../src";
import { envOf, rec, run } from "./helpers";

const spec = { kind: "appear" as const, duration: 400, delay: 100,
  params: [{ param: "scale", from: 0.5, to: 1 },
    { param: "glow", from: 0, to: 1, ease: "out" as const }] };

describe("appear", () => {
  it("holds the first value until the element is in view", () => {
    const t = rec();
    createAppear(t, spec, envOf());
    expect(t.v).toEqual({ scale: 0.5, glow: 0 });
  });

  it("waits out the delay, then plays to the last value", () => {
    const t = rec();
    const a = createAppear(t, spec, envOf());
    a.inView(true);
    run(d => a.tick(d), 90);
    expect(t.v["scale"]).toBe(0.5);
    run(d => a.tick(d), 200);
    expect(t.v["scale"]).toBeGreaterThan(0.5);
    expect(t.v["scale"]).toBeLessThan(1);
    expect(run(d => a.tick(d), 600)).toBe(false);
    expect(t.v).toEqual({ scale: 1, glow: 1 });
  });

  it("stays shown after leaving view unless once is false", () => {
    const t = rec(), a = createAppear(t, spec, envOf());
    a.inView(true); run(d => a.tick(d), 800); a.inView(false);
    expect(t.v["scale"]).toBe(1);
    const u = rec(), b = createAppear(u, { ...spec, once: false },
      envOf());
    b.inView(true); run(d => b.tick(d), 800); b.inView(false);
    expect(u.v["scale"]).toBe(0.5);
    b.inView(true); run(d => b.tick(d), 800);
    expect(u.v["scale"]).toBe(1);
  });

  it("reduced motion shows the end value at once, with no motion", () => {
    const t = rec();
    const a = createAppear(t, spec, envOf({ reducedMotion: true }));
    a.inView(true);
    expect(t.v).toEqual({ scale: 1, glow: 1 });
    expect(a.tick(16)).toBe(false);
  });

  it("a visitor who turns reduced motion on mid-play lands on the end",
    () => {
      const t = rec(), hub = createHub(t);
      const a = hub.add(spec);
      a.inView(true); run(d => hub.tick(d), 150);
      hub.setEnv({ reducedMotion: true });
      expect(t.v["scale"]).toBe(1);
    });
});
