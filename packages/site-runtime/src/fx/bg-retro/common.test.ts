import { describe, expect, it } from "vitest";
import {
  LOOP_SECONDS, PALETTES, POSTER_PHASE, RETRO_KINDS, TAU, paletteOf,
  phaseAt, settingsOf,
} from "./common";

describe("the loop clock", () => {
  it("is the shader library's 12 second loop", () => {
    expect(LOOP_SECONDS).toBe(12);
  });
  it("starts at 0, reaches a whole turn at the loop, then repeats", () => {
    expect(phaseAt(0)).toBe(0);
    expect(phaseAt(LOOP_SECONDS)).toBe(0);
    expect(phaseAt(LOOP_SECONDS * 7 + 3)).toBeCloseTo(phaseAt(3), 9);
    expect(phaseAt(LOOP_SECONDS / 2)).toBeCloseTo(Math.PI, 9);
  });
  it("stays in [0, 2pi) for any input, even bad ones", () => {
    for (const s of [-1, -13.5, 5e6, NaN, Infinity]) {
      const p = phaseAt(s);
      expect(p).toBeGreaterThanOrEqual(0);
      expect(p).toBeLessThan(TAU);
    }
  });
  it("puts the poster inside the loop, away from the seam", () => {
    expect(POSTER_PHASE).toBeGreaterThan(0.2);
    expect(POSTER_PHASE).toBeLessThan(TAU - 0.2);
  });
});

describe("settings", () => {
  it("lists the four backgrounds and gives each a palette", () => {
    expect([...RETRO_KINDS].sort()).toEqual(
      ["crt", "dither", "glyphs", "radar"]);
    for (const k of RETRO_KINDS) expect(PALETTES[k]).toHaveLength(5);
  });
  it("clamps every number and falls back for a bad kind", () => {
    const s = settingsOf({ kind: "nope" as never, intensity: 9, x: -2,
      cell: NaN, centre: [4, -1] });
    expect(s.kind).toBe("crt");
    expect(s.intensity).toBe(1);
    expect(s.x).toBe(0);
    expect(s.cell).toBe(2);
    expect(s.centre).toEqual([1, 0]);
  });
  it("gives glyphs a bigger cell than the line-based looks", () => {
    expect(settingsOf({ kind: "glyphs" }).cell)
      .toBeGreaterThan(settingsOf({ kind: "crt" }).cell);
  });
  it("takes a five-colour palette and refuses a malformed one", () => {
    const own = ["#000000", "#111111", "#222222", "#333333", "#444444"];
    expect(paletteOf(own, "crt")).toEqual(own);
    expect(paletteOf(["red", "#111111", "#222222", "#333333", "#444444"],
      "crt")).toEqual(PALETTES.crt);
    expect(paletteOf(["#000000"], "radar")).toEqual(PALETTES.radar);
  });
});
