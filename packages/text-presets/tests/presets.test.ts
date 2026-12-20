import { describe, expect, it } from "vitest";
import { PRESETS, PRESET_IDS, preset, makePlan, stateAt, REST } from "../src";

const EN = "Dubai Marina";

describe("the twenty presets", () => {
  it("are twenty unique kebab-case names, ten in and ten out", () => {
    expect(PRESETS).toHaveLength(20);
    expect(new Set(PRESET_IDS).size).toBe(20);
    for (const id of PRESET_IDS) expect(id).toMatch(/^[a-z]+-(in|out)$/);
    expect(PRESETS.filter((p) => p.kind === "in")).toHaveLength(10);
    expect(PRESETS.filter((p) => p.kind === "out")).toHaveLength(10);
  });

  it("pair every in with an out of the same family", () => {
    for (const p of PRESETS.filter((x) => x.kind === "in")) {
      expect(PRESET_IDS).toContain(`${p.family}-out`);
    }
  });

  it("refuse a name that is not one of them", () => {
    expect(() => preset("bounce-in")).toThrow(/no text preset/);
  });

  it.each(PRESET_IDS)("%s runs per glyph and ends where it should", (id) => {
    const plan = makePlan(EN, id);
    expect(plan.mode).toBe("glyphs");
    expect(plan.units.map((u) => u.text).join("")).toBe("DubaiMarina");
    const kind = preset(id).kind;
    plan.units.forEach((_, i) => {
      const before = stateAt(plan, i, -1);
      const after = stateAt(plan, i, plan.end + 1);
      const shown = (s: typeof REST) => JSON.stringify(s)
        === JSON.stringify(REST);
      expect(shown(kind === "in" ? after : before)).toBe(true);
      expect(shown(kind === "in" ? before : after)).toBe(false);
    });
  });

  it("start each glyph after the one before it, in reading order", () => {
    const plan = makePlan(EN, "rise-in");
    const starts = plan.timings.map((t) => t.start);
    expect(starts).toEqual([...starts].sort((a, b) => a - b));
    expect(new Set(starts).size).toBe(starts.length);
  });

  it("let the order be set: last, centre, edges and random", () => {
    const first = makePlan(EN, "rise-in", { order: "first" });
    const last = makePlan(EN, "rise-in", { order: "last" });
    expect(last.timings[0]!.start).toBeGreaterThan(first.timings[0]!.start);
    const mid = makePlan("abcde", "rise-in", { order: "centre" });
    expect(mid.timings[2]!.start).toBe(0);
    const edge = makePlan("abcde", "rise-in", { order: "edges" });
    expect(edge.timings[2]!.start).toBeGreaterThan(edge.timings[0]!.start);
    const a = makePlan(EN, "fade-in", { order: "random" });
    const b = makePlan(EN, "fade-in", { order: "random" });
    expect(a.timings).toEqual(b.timings);
  });

  it("slide in from the reading-start side, so it flips for Arabic", () => {
    const en = makePlan("ab", "slide-in");
    const ar = makePlan("ab", "slide-in", { rtl: true });
    expect(en.frames[0]!.from.x).toBeLessThan(0);
    expect(ar.frames[0]!.from.x).toBeGreaterThan(0);
  });

  it("refuse empty text", () => {
    expect(() => makePlan("   ", "rise-in")).toThrow(/needs text/);
  });
});
