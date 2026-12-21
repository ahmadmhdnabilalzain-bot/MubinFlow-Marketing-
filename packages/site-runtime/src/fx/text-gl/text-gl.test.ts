import { describe, expect, it } from "vitest";
import { RAMP, asciiRows, density, noise } from "./ascii";
import { autoStep, inkCount, makeSwarm, samplePoints, spread, stepSwarm }
  from "./assemble";
import { baselineY, fontShorthand, lineHeightPx, sideOf, transformText,
  wrapLines } from "./rasterise";
import { textGlWanted } from "./index";
import { WARP_FRAG } from "./warp";

const env = { reducedMotion: false, coarsePointer: false, saveData: false,
  webgl: true, lowMemory: false, width: 1440, dpr: 1 };

// A w by h picture with a filled box of ink.
function ink(w: number, h: number, box: [number, number, number, number]) {
  const d = new Uint8ClampedArray(w * h * 4);
  for (let y = box[1]; y < box[3]; y++) for (let x = box[0]; x < box[2]; x++) {
    d[(y * w + x) * 4 + 3] = 255;
  }
  return d;
}

describe("raster layout", () => {
  it("wraps whole words at the box width", () => {
    const m = (s: string) => s.length * 10;
    expect(wrapLines("Dubai Marina Residences", m, 130))
      .toEqual(["Dubai Marina", "Residences"]);
    expect(wrapLines("   ", m, 100)).toEqual([]);
  });
  it("keeps an Arabic phrase as words, never split to glyphs", () => {
    const m = (s: string) => s.length * 10;
    const lines = wrapLines("مرحبا بكم في دبي", m, 80);
    expect(lines.join(" ")).toBe("مرحبا بكم في دبي");
  });
  it("places the baseline as CSS does", () => {
    expect(baselineY(0, 40, 30, 10)).toBe(30);
    expect(baselineY(10, 60, 30, 10)).toBe(10 + 10 + 30);
  });
  it("reads computed line height, normal, px and bare numbers", () => {
    expect(lineHeightPx("normal", 20)).toBe(24);
    expect(lineHeightPx("32px", 20)).toBe(32);
    expect(lineHeightPx("1.5", 20)).toBe(30);
  });
  it("scales the font to the canvas", () => {
    expect(fontShorthand({ fontStyle: "normal", fontWeight: "700",
      fontSize: "40px", fontFamily: "Serif" }, 1.5))
      .toBe("normal 700 60px Serif");
  });
  it("follows text-transform and writing direction", () => {
    expect(transformText("Dubai", "uppercase")).toBe("DUBAI");
    expect(sideOf("start", "rtl")).toBe("right");
    expect(sideOf("start", "ltr")).toBe("left");
    expect(sideOf("end", "rtl")).toBe("left");
    expect(sideOf("center", "rtl")).toBe("center");
  });
});

describe("ascii", () => {
  it("reads density from alpha and picks ramp characters", () => {
    const d = density(ink(20, 20, [0, 0, 10, 20]), 20, 20, 2, 1);
    expect(d[0]).toBe(1); expect(d[1]).toBe(0);
    expect(asciiRows(d, 2, 1)).toEqual([RAMP[RAMP.length - 1]! + " "]);
  });
  it("is steady without the pointer and boils near it", () => {
    const dens = new Float32Array(40 * 10).fill(0);
    dens.fill(1, 0, 40);
    const still = asciiRows(dens, 40, 10);
    expect(asciiRows(dens, 40, 10, RAMP, null, 0, 3)).toEqual(still);
    const hot = asciiRows(dens, 40, 10, RAMP, { x: 0.5, y: 0.1 }, 1, 3);
    expect(hot).not.toEqual(still);
    // far from the pointer nothing changes
    expect(hot[9]).toBe(still[9]);
  });
  it("noise is the same for the same cell and tick", () => {
    expect(noise(3, 4, 5)).toBe(noise(3, 4, 5));
    expect(noise(3, 4, 5)).not.toBe(noise(3, 4, 6));
  });
});

describe("assemble", () => {
  const px = ink(200, 100, [20, 20, 180, 80]);
  it("never samples past the cap", () => {
    expect(inkCount(px, 200, 100)).toBe(160 * 60);
    for (const max of [50, 500, 5000]) {
      expect(samplePoints(px, 200, 100, max).length / 2)
        .toBeLessThanOrEqual(max);
    }
    expect(autoStep(9600, 5000)).toBe(2);
  });
  it("samples only inked pixels", () => {
    const p = samplePoints(px, 200, 100, 800);
    for (let i = 0; i < p.length; i += 2) {
      expect(p[i]).toBeGreaterThanOrEqual(20);
      expect(p[i]).toBeLessThan(180);
    }
  });
  it("starts scattered and settles into the letters", () => {
    const s = makeSwarm(samplePoints(px, 200, 100, 800), 200, 100);
    const first = spread(s);
    expect(first).toBeGreaterThan(30);
    for (let i = 0; i < 90; i++) stepSwarm(s, 1 / 60, null);
    expect(spread(s)).toBeLessThan(0.5);
  });
  it("is pushed by the pointer and returns", () => {
    const s = makeSwarm(samplePoints(px, 200, 100, 800), 200, 100);
    for (let i = 0; i < 120; i++) stepSwarm(s, 1 / 60, null);
    for (let i = 0; i < 20; i++) {
      stepSwarm(s, 1 / 60, { x: 100, y: 50, radius: 60, force: 5000 });
    }
    expect(spread(s)).toBeGreaterThan(2);
    for (let i = 0; i < 180; i++) stepSwarm(s, 1 / 60, null);
    expect(spread(s)).toBeLessThan(0.5);
  });
});

describe("gating and shader", () => {
  it("wants WebGL and motion", () => {
    expect(textGlWanted(env)).toBe(true);
    expect(textGlWanted({ ...env, webgl: false })).toBe(false);
    expect(textGlWanted({ ...env, reducedMotion: true })).toBe(false);
  });
  it("the warp shader reads the texture and the pointer", () => {
    for (const u of ["tex", "m", "a", "k", "t"]) {
      expect(WARP_FRAG).toContain(u);
    }
  });
});

describe("review: a ramp that is empty or holds emoji", () => {
  it("an empty ramp falls back to the default, never prints undefined", () => {
    const rows = asciiRows(Float32Array.from([0, 0.5, 1]), 3, 1, "");
    expect(rows[0]).not.toContain("undefined");
    expect(rows[0]!.length).toBe(3);
  });
  it("an emoji ramp is cut by character, not by UTF-16 half", () => {
    const rows = asciiRows(Float32Array.from([0, 1]), 2, 1, "·🔥");
    expect([...rows[0]!].every((c) => "·🔥".includes(c))).toBe(true);
    expect(rows[0]).toBe("·🔥");
  });
});
