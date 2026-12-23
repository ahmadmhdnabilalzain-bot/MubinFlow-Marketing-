import { describe, expect, it } from "vitest";
import { createHub } from "../src";
import { blockFaults, specFromBlock, type BlockSpec } from "../src/block-spec";
import { envOf, rec, run } from "./helpers";

const add = (h: any, s: unknown): any => h.add(s);
const base: BlockSpec = { kind: "appear", param: "amount", from: 0, to: 1,
  duration: 300 };

describe("block spec: the order's flat spec becomes the package's", () => {
  it("mouseMove carries axis, smoothing and touch", () => {
    const s = specFromBlock({ ...base, kind: "mouseMove", axis: "y",
      smoothMs: 50, touch: "track" });
    expect(s).toMatchObject({ kind: "mouseMove", smoothMs: 50,
      touch: "track", params: [{ param: "amount", axis: "y" }] });
  });
  it("stages run in order and end on the last value", () => {
    const spec = specFromBlock({ ...base, kind: "stages", steps: [
      { name: "in", at: 0, duration: 200, to: 1 },
      { name: "out", at: 600, duration: 200, to: 0.25 }] });
    expect(blockFaults({ ...base, kind: "stages", steps: [
      { name: "in", at: 0, duration: 200, to: 1 },
      { name: "out", at: 600, duration: 200, to: 0.25 }] })).toEqual([]);
    const t = rec(), seen: string[] = [];
    const hub = createHub(t, envOf());
    if (spec.kind === "stages") spec.onStage = (n) => seen.push(n);
    const b = add(hub, spec);
    run((dt) => b.tick(dt), 1000);
    expect(seen).toEqual(["in", "out"]);
    expect(t.v.amount).toBeCloseTo(0.25, 5);
  });
  it("breakpoints take the widest rule that fits", () => {
    const f: BlockSpec = { ...base, kind: "breakpoints", from: 1,
      rules: [{ name: "wide", minWidth: 900, value: 3 }] };
    const narrow = rec(), wide = rec();
    add(createHub(narrow, envOf({ width: 390 })), specFromBlock(f));
    add(createHub(wide, envOf({ width: 1280 })), specFromBlock(f));
    expect(narrow.v.amount).toBe(1);
    expect(wide.v.amount).toBe(3);
  });
  it("scrub writes frame position as 0 to 1 and holds under reduced "
    + "motion", () => {
    const s = specFromBlock({ ...base, kind: "scrub", frames: 11 });
    const t = rec();
    const hub = createHub(t, envOf());
    const b = add(hub, s);
    b.move(1, 0.5, "mouse"); run((dt) => b.tick(dt), 1000);
    expect(t.v.amount).toBe(1);
    const r = rec();
    const held = add(createHub(r, envOf({ reducedMotion: true })), s);
    held.move(1, 0.5, "mouse"); run((dt) => held.tick(dt), 500);
    expect(r.v.amount).toBe(0);
  });
  it("mouseMove ignores touch unless the order says track", () => {
    const mk = (touch: string) => {
      const t = rec();
      const b = add(createHub(t, envOf({ touch: true })),
        specFromBlock({ ...base, kind: "mouseMove", touch }));
      b.move(1, 1, "touch"); run((dt) => b.tick(dt), 800);
      return t.v.amount ?? 0.5;
    };
    expect(mk("ignore")).toBe(0.5); // stays at the centre
    expect(mk("track")).toBeGreaterThan(0.9);
  });
});

describe("block spec: faults are sentences", () => {
  it("names each mistake", () => {
    expect(blockFaults({ ...base, kind: "stages" }))
      .toContain("stages: give at least one step");
    expect(blockFaults({ ...base, kind: "scrub", frames: 1 }).join())
      .toMatch(/2 or more whole frames/);
    expect(blockFaults({ ...base, kind: "breakpoints" }).join())
      .toMatch(/at least one rule/);
    expect(blockFaults({ ...base, kind: "hover", touch: "drag" }).join())
      .toMatch(/touch is one of ignore, tap/);
    expect(blockFaults({ ...base, kind: "nope" })[0]).toMatch(/not an event/);
    expect(blockFaults(base)).toEqual([]);
  });
});
