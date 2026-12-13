import { describe, expect, it } from "vitest";
import { palette, parseHex, toHex } from "../src/colour";
import { choose, cssGradient, lowPowerHint, readHints }
  from "../src/fallback";
import { FrameBudget } from "../src/budget";
import { buildPreset, colourUniform, PRESET_NAMES } from "../src/presets";
import { chromiumPath, renderFrame } from "../src/render";

const ok = { webgl: true, reducedMotion: false };

describe("fallback choices", () => {
  it("runs the shader when nothing argues against it", () => {
    expect(choose(ok)).toEqual({ mode: "shader", reason: null });
  });
  it("falls back without WebGL", () => {
    expect(choose({ ...ok, webgl: false }).reason).toBe("no-webgl");
  });
  it("falls back for reduced motion", () => {
    expect(choose({ ...ok, reducedMotion: true }).reason)
      .toBe("reduced-motion");
  });
  it("falls back on low-power hints", () => {
    for (const h of [{ saveData: true }, { lowPower: true },
      { deviceMemoryGb: 1 }, { hardwareConcurrency: 2 }]) {
      expect(lowPowerHint({ ...ok, ...h })).toBe(true);
      expect(choose({ ...ok, ...h }).reason).toBe("low-power");
    }
    expect(lowPowerHint({ ...ok, deviceMemoryGb: 8 })).toBe(false);
  });
  it("puts no-WebGL before reduced motion", () => {
    expect(choose({ webgl: false, reducedMotion: true }).reason)
      .toBe("no-webgl");
  });
  it("reads hints from a window-like object", () => {
    const h = readHints({
      matchMedia: () => ({ matches: true }),
      navigator: { deviceMemory: 4, hardwareConcurrency: 8,
        connection: { saveData: true } } }, true);
    expect(h).toEqual({ webgl: true, reducedMotion: true,
      saveData: true, deviceMemoryGb: 4, hardwareConcurrency: 8 });
  });
});

describe("colour input", () => {
  it("parses long and short hex", () => {
    expect(parseHex("#ff0000")).toEqual([1, 0, 0]);
    expect(parseHex("0f0")).toEqual([0, 1, 0]);
    expect(toHex(parseHex("#1a2b3c"))).toBe("#1a2b3c");
  });
  it("rejects bad colours", () => {
    expect(() => parseHex("blue")).toThrow();
    expect(() => palette([])).toThrow();
  });
  it("pairs a single colour with a tint", () => {
    const p = palette(["#102030"]);
    expect(p).toHaveLength(2);
    expect(p[1]).not.toEqual(p[0]);
  });
  it("caps at six and pads the uniform", () => {
    const p = palette(Array(9).fill("#ffffff"));
    expect(p).toHaveLength(6);
    expect(colourUniform(p.slice(0, 2))).toHaveLength(18);
  });
  it("builds a CSS gradient from the same colours", () => {
    const css = cssGradient(["#112233", "#ffeedd"]);
    expect(css).toContain("radial-gradient");
    expect(css.endsWith("#112233")).toBe(true);
  });
});

describe("presets", () => {
  it("exists for each name and embeds the colour count", () => {
    for (const n of PRESET_NAMES) {
      const p = buildPreset(n, ["#000000", "#ffffff"]);
      expect(p.fragment).toContain("void main");
      expect(p.colours).toHaveLength(2);
    }
    expect(() => buildPreset("x" as never, ["#fff"])).toThrow();
  });
});

describe("frame budget", () => {
  it("pauses when hidden and resumes without a slow mark", () => {
    const b = new FrameBudget();
    b.frame(0); b.frame(16);
    b.setHidden(true);
    expect(b.state).toBe("paused");
    b.setHidden(false);
    expect(b.frame(60_000)).toBe("running");
    expect(b.frame(60_016)).toBe("running");
  });
  it("trips after sustained slow frames", () => {
    const b = new FrameBudget({ window: 10, maxSlow: 5, frameMs: 20 });
    let t = 0;
    for (let i = 0; i < 12; i++) b.frame(t += 50);
    expect(b.state).toBe("tripped");
  });
  it("stays running on fast frames", () => {
    const b = new FrameBudget({ window: 10, maxSlow: 5 });
    let t = 0;
    for (let i = 0; i < 100; i++) b.frame(t += 16);
    expect(b.state).toBe("running");
  });
});

describe.skipIf(!chromiumPath())("headless frame", () => {
  it("renders the mesh preset in the brand colours", async () => {
    const f = await renderFrame("mesh", ["#ff0000", "#0000ff"]);
    if (!f) return; // no software WebGL on this machine
    const mid = (32 * 64 + 32) * 4;
    expect(f.rgba[mid + 3]).toBe(255);
    const reds = f.rgba.filter((_, i) => i % 4 === 0);
    expect(Math.max(...reds)).toBeGreaterThan(150);
  }, 60000);
});
