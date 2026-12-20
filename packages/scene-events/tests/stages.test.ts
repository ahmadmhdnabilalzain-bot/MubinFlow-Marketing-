import { describe, expect, it } from "vitest";
import { createHub, createStages, valueAt } from "../src";
import type { StagesSpec } from "../src";
import { envOf, rec, run } from "./helpers";

const mk = (extra: Partial<StagesSpec> = {}): StagesSpec => ({
  kind: "stages", start: { opacity: 0, lift: 40 },
  stages: [
    { name: "intro", at: 0, duration: 500, params: { opacity: 1 } },
    { name: "settle", at: 500, duration: 500, params: { lift: 0 } },
    { name: "outro", at: 2000, duration: 400, params: { opacity: 0 },
      ease: "in" },
  ], ...extra });

describe("stage timeline", () => {
  it("valueAt is a fold over the stages", () => {
    const s = mk();
    expect(valueAt(s, "opacity", 0)).toBe(0);
    expect(valueAt(s, "opacity", 250)).toBeCloseTo(0.5, 5);
    expect(valueAt(s, "opacity", 1500)).toBe(1);
    expect(valueAt(s, "opacity", 2400)).toBe(0);
    expect(valueAt(s, "lift", 750)).toBeCloseTo(20, 5);
  });

  it("plays once, names each stage as it starts, then stops", () => {
    const seen: string[] = [], t = rec();
    const s = createStages(t, mk({ onStage: n => seen.push(n) }),
      envOf());
    expect(s.playing).toBe(true);
    run(d => s.tick(d), 3000);
    expect(seen).toEqual(["intro", "settle", "outro"]);
    expect(s.playing).toBe(false);
    expect(s.time).toBe(2400);
    expect(t.v["opacity"]).toBe(0);
  });

  it("loops and wraps when loopMs is set", () => {
    const t = rec();
    const s = createStages(t, mk({ loopMs: 2600 }), envOf());
    run(d => s.tick(d), 2700);
    expect(s.playing).toBe(true);
    expect(s.time).toBeLessThan(200);
  });

  it("pause, seek and play are exact", () => {
    const t = rec();
    const s = createStages(t, mk({ autoplay: false }), envOf());
    expect(s.tick(16)).toBe(false);
    s.seek(1000);
    expect(s.stage).toBe("settle");
    expect(t.v).toEqual({ opacity: 1, lift: 0 });
    s.play(); s.tick(16);
    expect(s.time).toBe(1016);
    s.pause();
    expect(s.tick(500)).toBe(false);
    expect(s.time).toBe(1016);
  });

  it("reduced motion lands on the last stage and never plays", () => {
    const seen: string[] = [], t = rec();
    const s = createStages(t, mk({ onStage: n => seen.push(n) }),
      envOf({ reducedMotion: true }));
    expect(s.playing).toBe(false);
    expect(t.v["opacity"]).toBe(0);
    expect(seen).toEqual(["outro"]);
    s.play();
    expect(s.playing).toBe(false);
  });

  it("the hub refuses a timeline that cannot run, with the reason", () => {
    const hub = createHub(rec());
    const bad = mk({ stages: [
      { name: "a", at: 100, params: { opacity: 1 } },
      { name: "a", at: 50, params: { missing: 1 } }] });
    expect(() => hub.add(bad)).toThrow(/named twice/);
    expect(() => hub.add(bad)).toThrow(/out of order/);
    expect(() => hub.add(bad)).toThrow(/missing has no start/);
  });
});
