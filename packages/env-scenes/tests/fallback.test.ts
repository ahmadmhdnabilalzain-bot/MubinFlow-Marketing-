import { describe, expect, it } from "vitest";
import { stillFallbackSvg } from "../src/fallback";
import { FAMILY_IDS, TIME_IDS } from "../src/types";

describe("still fallback", () => {
  it("is a well-formed SVG for every family and time", () => {
    for (const f of FAMILY_IDS) for (const t of TIME_IDS) {
      const svg = stillFallbackSvg(f, { time: t }, 390, 844);
      expect(svg.startsWith("<svg ")).toBe(true);
      expect(svg.endsWith("</svg>")).toBe(true);
      expect(svg).toContain(`aria-label="${f} scene`);
      expect(svg).not.toMatch(/NaN|undefined/);
      expect((svg.match(/<(rect|path|circle|polygon|ellipse)/g) ?? [])
        .length).toBeGreaterThan(1);
    }
  });
  it("shows the hour: noon and night differ", () => {
    expect(stillFallbackSvg("sky", { time: "noon" }))
      .not.toBe(stillFallbackSvg("sky", { time: "night" }));
  });
  it("shows the family: one different picture each", () => {
    const all = new Set(FAMILY_IDS.map((f) => stillFallbackSvg(f)));
    expect(all.size).toBe(FAMILY_IDS.length);
    expect(FAMILY_IDS.length).toBe(9);
  });
  it("is the same every time it is asked", () => {
    expect(stillFallbackSvg("terrain", { time: 7 }))
      .toBe(stillFallbackSvg("terrain", { time: 7 }));
  });
});
