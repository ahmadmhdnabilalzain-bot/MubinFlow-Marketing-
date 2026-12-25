// The still-mockup settings: refusals say what to change, and two
// poses of one recipe are two different sets of numbers.
import { describe, expect, it } from "vitest";
import { MARKETING_MODELS, MARKETING_WEB_BLOCKS, marketingStill }
  from "../src/index";

describe("marketingStill", () => {
  it("refuses a recipe outside the 42", () => {
    expect(MARKETING_MODELS).toHaveLength(42);
    expect(() => marketingStill("teapot", "hero", "4:5", 800))
      .toThrow(/not one of the 42 recipes/);
  });
  it("refuses a pose the recipe does not offer, naming its poses", () => {
    expect(() => marketingStill("device", "flat", "4:5", 800))
      .toThrow(/device has no pose "flat"; it offers standing/);
  });
  it("refuses a frame outside the four", () => {
    expect(() => marketingStill("device", "standing", "3:2", 800))
      .toThrow(/frame "3:2"/);
  });
  it("gives two poses of one recipe different settings", () => {
    const m = MARKETING_MODELS.find((x) => x.id === "cube-box")!;
    const [a, b] = [m.poses[0]!, m.poses[1]!];
    const x = marketingStill(m.id, a, "4:5", 800);
    const y = marketingStill(m.id, b, "4:5", 800);
    expect(x.settings).not.toEqual(y.settings);
    expect([x.width, x.height]).toEqual([640, 800]);
  });
  it("every recipe paints in each of its own poses", () => {
    for (const m of MARKETING_MODELS) for (const p of m.poses) {
      expect(() => marketingStill(m.id, p, "1:1", 400)).not.toThrow();
    }
  });
  it("lists a bake block whose recipe choice is the 42", () => {
    const d = MARKETING_WEB_BLOCKS[0]!;
    expect(d.id).toBe("mockup-still");
    expect(d.kind).toBe("bake");
    expect(d.props.properties!["recipe"]!.enum).toHaveLength(42);
  });
});
