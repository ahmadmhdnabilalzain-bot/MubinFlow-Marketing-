// Lane shader-b without a browser: the designs are declared once, the
// makers' list says when, when not and every prop, and the palettes pass
// the colour bans (docs/standards/ui-bans.md).
import { describe, expect, it } from "vitest";
import { MARKETING_TECHNIQUES } from "../src/looks/techniques";
import { SHADER_B, shaderBRows } from "../src/looks/shader-b";
import { FIT } from "../src/looks/shader-b/kit";
import { BACKDROP_CATALOGUE, backdropFamilies, pickBackdrops }
  from "../src/looks/shader-b/catalogue";
import looks from "../src/looks/looks.json";
import { neonFaults } from "./shader-b-bans";

describe("lane shader-b", () => {
  it("adds 112 designs, each with its own id and name", () => {
    expect(SHADER_B).toHaveLength(112);
    const ids = MARKETING_TECHNIQUES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(looks.map((l) => l.name)).size).toBe(looks.length);
    expect(new Set(SHADER_B.map((o) => o.body)).size).toBe(112);
  });
  it("has every design in looks.json as it is built", () => {
    // by id, not by place: other lanes add rows to the same file
    const own = new Set(SHADER_B.map((o) => o.id));
    expect(looks.filter((l) => own.has(l.id))).toEqual(shaderBRows());
  });
  it("gives a fit only to designs that exist", () => {
    const ids = new Set(SHADER_B.map((o) => o.id));
    expect(Object.keys(FIT).filter((k) => !ids.has(k))).toEqual([]);
  });
  it("tells a maker when, when not and every prop", () => {
    expect(BACKDROP_CATALOGUE).toHaveLength(112);
    BACKDROP_CATALOGUE.forEach((e, i) => {
      const o = SHADER_B[i]!;
      expect(e.summary).toContain(`Use: ${o.use}`);
      expect(e.summary).toContain(`Not when: ${o.avoid}`);
      for (const [label] of o.sliders) expect(e.summary).toContain(label);
      expect(e.summary).toContain("mirrored (Mirrored; off or on; off)");
    });
    expect(backdropFamilies()).toEqual(["fabric", "glass", "light",
      "particles", "water"]);
    expect(pickBackdrops({ family: "glass", mood: "bold" }).length)
      .toBeGreaterThan(0);
  });
  it("writes British words and makes no claim", () => {
    const text = SHADER_B.map((o) => [o.name, o.about, o.use, o.avoid,
      ...o.colourLabels, ...o.sliders.map((s) => s[0])].join(" "))
      .join(" ");
    expect(text).not.toMatch(
      /colorful|\bgray\b|\bcolor\b|complian|certif|AI-powered/i);
  });
  it("carries no neon palette", () => {
    expect(SHADER_B.flatMap((o) => neonFaults(o.id, o.colours)))
      .toEqual([]);
  });
  it("catches a planted neon palette", () => {
    expect(neonFaults("planted", ["#05050a", "#d000ff", "#00f5ff"]))
      .toEqual(["planted: electric purple with cyan"]);
  });
});
