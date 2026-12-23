import { describe, expect, it } from "vitest";
import { MARKETING_SHADERS, MARKETING_SHADER_LOOKS, marketingShaderLooks,
  marketingShaderLookSettings, marketingShaderById, WEB_BLOCKS }
  from "../src/index";

const sum = (h: string) => parseInt(h.slice(1, 3), 16)
  + parseInt(h.slice(3, 5), 16) + parseInt(h.slice(5, 7), 16);

const NEW = ["particles", "lines", "ripples", "waves"];

describe("the four new families", () => {
  it("each has three shaders, in the library and in a web block", () => {
    for (const f of NEW) {
      expect(MARKETING_SHADERS.filter((s) => s.family === f)).toHaveLength(3);
      expect(WEB_BLOCKS.some((b) => b.id === `shader-${f}`)).toBe(true);
    }
  });
  it("keeps every colour set dark to light", () => {
    for (const s of MARKETING_SHADERS.filter((x) => NEW.includes(x.family)))
      for (let i = 1; i < 5; i++)
        expect(sum(s.colours[i]!)).toBeGreaterThanOrEqual(
          sum(s.colours[i - 1]!));
  });
});

describe("named looks", () => {
  it("gives every new shader three looks with unique ids", () => {
    const ids = MARKETING_SHADER_LOOKS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toHaveLength(36);
    for (const s of MARKETING_SHADERS.filter((x) => NEW.includes(x.family)))
      expect(marketingShaderLooks(s.id)).toHaveLength(3);
  });
  it("turns each look into settings the schema accepts", () => {
    for (const l of MARKETING_SHADER_LOOKS) {
      const set = marketingShaderLookSettings(l.id);
      expect(set["colour0"]).toBe(l.colours[0]!.toLowerCase());
      const key = marketingShaderById(l.shader).extra.key;
      expect(set[key]).toBe(l.own);
    }
  });
  it("refuses an unknown look", () => {
    expect(() => marketingShaderLookSettings("nope")).toThrow(/no such/);
  });
});

describe("the look catalogue", () => {
  it("lists the 36 looks by family and mood", async () => {
    const m = await import("../src/index");
    const looks = (await import("../src/looks/looks.json")).default;
    const designs = new Set(looks.map((r) => `look.${r.id}`));
    const named = m.LOOK_CATALOGUE.filter((e) => !designs.has(e.id));
    expect(named).toHaveLength(36);
    expect(m.LOOK_CATALOGUE).toHaveLength(36 + looks.length);
    const own = [...new Set(named.map((e) => e.family))].sort();
    expect(own).toEqual(["lines", "particles", "ripples", "waves"]);
    expect(m.pickLooks({ family: "waves" })).toHaveLength(9);
    expect(m.pickLooks({ mood: "precise" })
      .filter((e) => !designs.has(e.id))
      .every((e) => e.family === "lines")).toBe(true);
  });
  it("lists each design once, with when to use it and when not",
    async () => {
      const m = await import("../src/index");
      const { SPECS_A } = await import("../src/looks/shader-a");
      for (const s of SPECS_A) {
        const hit = m.LOOK_CATALOGUE.filter((e) => e.id === `look.${s.id}`);
        expect(hit, s.id).toHaveLength(1);
        expect(hit[0]!.summary).toContain(`Use: ${s.use} Not: ${s.avoid}`);
        expect(hit[0]!.tune).toContain("textSide");
      }
    });
});
