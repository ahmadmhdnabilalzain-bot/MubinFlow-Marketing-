import { describe, expect, it } from "vitest";
import { MARKETING_CONTROLS, marketingExportSize, marketingFrameTimes,
  marketingMotion, marketingNormalise, marketingPose, marketingSample,
  marketingTimeline, MARKETING_MOTIONS, marketingDefaults } from "../src/index";

describe("controls", () => {
  it("carries the reference ranges", () => {
    const r = (k: string) => MARKETING_CONTROLS.find((c) => c.key === k)!;
    expect(r("tilt")).toMatchObject({ min: -90, max: 90, step: 1 });
    expect(r("turn")).toMatchObject({ min: -180, max: 180 });
    expect(r("x")).toMatchObject({ min: -1, max: 1, step: 0.01 });
    expect(r("zoom")).toMatchObject({ min: 0.4, max: 2.5 });
    expect(r("perspective")).toMatchObject({ min: 8, max: 60 });
  });
  it("clamps ranges and throws on anything else wrong", () => {
    expect(marketingNormalise({ tilt: 500 })["tilt"]).toBe(90);
    expect(() => marketingNormalise({ nope: 1 })).toThrow(/no control/);
    expect(() => marketingNormalise({ backdrop: "red" })).toThrow(/colour/);
    expect(() => marketingNormalise({ frame: "3:2" })).toThrow(/one of/);
    expect(() => marketingNormalise({ tilt: "1" })).toThrow(/number/);
  });
  it("sizes exports: 4:5 is 1080x1350 class, 2x doubles, 4096 cap", () => {
    expect(marketingExportSize("4:5", 1)).toEqual({ width: 1080,
      height: 1350 });
    expect(marketingExportSize("16:9", 2).width).toBe(2700);
    expect(marketingExportSize("1:1", 2).height).toBeLessThanOrEqual(4096);
  });
  it("knows its poses", () => {
    expect(marketingPose("hero").turn).toBe(31);
    expect(() => marketingPose("nope")).toThrow(/no pose/);
  });
});

describe("timeline", () => {
  const base = marketingDefaults();
  it("runs 1 to 30 seconds with two keys at least", () => {
    const k = [{ t: 0, values: {} }, { t: 1, values: {} }];
    expect(() => marketingTimeline({ seconds: 31, keys: k, loop: false }))
      .toThrow(/1 to 30/);
    expect(() => marketingTimeline({ seconds: 5, keys: k.slice(0, 1),
      loop: false })).toThrow(/two keys/);
    expect(() => marketingTimeline({ seconds: 5, keys: [{ t: 9,
      values: {} }, k[0]!], loop: false })).toThrow(/off the timeline/);
  });
  it("samples between keys and holds at the ends", () => {
    const line = marketingTimeline({ seconds: 4, loop: false, keys: [
      { t: 0, values: { turn: 0 }, ease: "linear" },
      { t: 4, values: { turn: 80 }, ease: "linear" }] });
    expect(marketingSample(line, base, 2)["turn"]).toBe(40);
    expect(marketingSample(line, base, 99)["turn"]).toBe(80);
  });
  it("every motion preset moves something", () => {
    for (const m of MARKETING_MOTIONS) {
      const line = marketingMotion(m, base, 6);
      const a = marketingSample(line, base, 0);
      const b = marketingSample(line, base, 3);
      expect(JSON.stringify(a)).not.toBe(JSON.stringify(b));
    }
  });
  it("video: 30 or 60 fps, 3 to 15 seconds", () => {
    expect(marketingFrameTimes(3, 30)).toHaveLength(90);
    expect(() => marketingFrameTimes(3, 24)).toThrow(/fps/);
    expect(() => marketingFrameTimes(16, 30)).toThrow(/3 to 15/);
  });
});
