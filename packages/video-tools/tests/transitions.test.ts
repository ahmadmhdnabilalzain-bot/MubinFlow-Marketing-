import { describe, expect, it } from "vitest";
import { join } from "node:path";
import {
  buildFilter, ease, EASINGS, offsets, renderTransitions,
} from "../src";
import { clip, meanLuma, tmp } from "./media";

describe("easing", () => {
  it("every curve runs from 0 to 1", () => {
    for (const e of EASINGS) {
      expect(ease(e, 0)).toBeCloseTo(0, 6);
      expect(ease(e, 1)).toBeCloseTo(1, 6);
    }
  });
  it("in is slow first, out is fast first", () => {
    expect(ease("quadIn", 0.5)).toBeLessThan(0.5);
    expect(ease("quadOut", 0.5)).toBeGreaterThan(0.5);
  });
});

describe("filter plan", () => {
  it("offsets overlap each join", () => {
    expect(offsets([4, 4, 4], [1, 0.5])).toEqual([3, 6.5]);
  });
  it("builds a chain and the output length", () => {
    const { script, length } = buildFilter({
      clips: [{ path: "a", duration: 4 }, { path: "b", duration: 4 }],
      joins: [{ type: "wipeleft", duration: 1 }],
    });
    expect(script).toContain("xfade=transition=custom");
    expect(script).toContain("offset=3");
    expect(length).toBe(7);
  });
  it("refuses a join longer than a clip", () => {
    expect(() => buildFilter({
      clips: [{ path: "a", duration: 1 }, { path: "b", duration: 4 }],
      joins: [{ duration: 2 }],
    })).toThrow(/longer/);
  });
  it("refuses a missing join", () => {
    expect(() => buildFilter({
      clips: [{ path: "a", duration: 2 }, { path: "b", duration: 2 }],
      joins: [],
    })).toThrow(/one join/);
  });
});

describe("render", () => {
  const dir = tmp();
  const a = clip(join(dir, "a.mp4"), "color=c=white", 2);
  const b = clip(join(dir, "b.mp4"), "color=c=black", 2);
  const base = { width: 320, height: 180, fps: 30,
    clips: [{ path: a, duration: 2 }, { path: b, duration: 2 }] };

  async function mid(type: "fade" | "wipeleft" | "slideleft" |
    "slideright" | "wiperight", easing: "linear" | "quadIn" | "quadOut") {
    const out = join(dir, `${type}-${easing}.mp4`);
    await renderTransitions({ ...base,
      joins: [{ type, duration: 1, easing }] }, out);
    return meanLuma(out, 1.5);
  }

  it("fade: easing changes the middle of the join", async () => {
    const lin = await mid("fade", "linear");
    const slowStart = await mid("fade", "quadIn");
    const fastStart = await mid("fade", "quadOut");
    expect(lin).toBeGreaterThan(90);
    expect(lin).toBeLessThan(165);
    expect(slowStart).toBeGreaterThan(lin);
    expect(fastStart).toBeLessThan(lin);
  }, 60_000);

  it("wipes and slides render to a clip of the planned length",
    async () => {
      for (const t of ["wipeleft", "wiperight", "slideleft",
        "slideright"] as const) {
        const v = await mid(t, "linear");
        expect(v).toBeGreaterThan(20);
        expect(v).toBeLessThan(235);
      }
    }, 120_000);
});
