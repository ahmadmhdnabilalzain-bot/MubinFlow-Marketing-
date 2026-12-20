import { describe, expect, it } from "vitest";
import { checkSpec, createHub, SpecRefused } from "../src";
import { rec, run } from "./helpers";

describe("hub", () => {
  it("refuses bad specs with a reason before anything is written", () => {
    const t = rec(), hub = createHub(t);
    expect(checkSpec({ kind: "hover", duration: 100, params: [] }))
      .toEqual(["no parameter is bound"]);
    expect(() => hub.add({ kind: "appear", duration: -1,
      params: [{ param: "a", from: 0, to: NaN }] }))
      .toThrow(SpecRefused);
    expect(t.n).toBe(0);
  });

  it("ticks every binding and says when all are at rest", () => {
    const t = rec(), hub = createHub(t);
    const a = hub.add({ kind: "appear", duration: 200,
      params: [{ param: "x", from: 0, to: 1 }] });
    const h = hub.add({ kind: "hover", duration: 200,
      params: [{ param: "y", from: 0, to: 1 }] });
    expect(hub.tick(16)).toBe(false);
    a.inView(true); h.enter("mouse");
    expect(run(d => hub.tick(d), 100)).toBe(true);
    expect(run(d => hub.tick(d), 500)).toBe(false);
    expect(t.v).toEqual({ x: 1, y: 1 });
  });

  it("one look takes every kind of event at once", () => {
    const t = rec(), hub = createHub(t, { width: 1440 });
    hub.add({ kind: "breakpoints", base: { size: 1 },
      rules: [{ name: "wide", minWidth: 1000, params: { size: 2 } }] });
    const s = hub.add({ kind: "scrollInView",
      params: [{ param: "turn", from: 0, to: 1 }] });
    const m = hub.add({ kind: "mouseMove",
      params: [{ param: "dx", axis: "x", from: 0, to: 1 }] });
    s.measure(300, 200, 800); m.move(1, 0.5, "mouse");
    run(d => hub.tick(d), 800);
    expect(t.v["size"]).toBe(2);
    expect(t.v["turn"]).toBeCloseTo(0.5, 5);
    expect(t.v["dx"]).toBeCloseTo(1, 2);
  });
});
