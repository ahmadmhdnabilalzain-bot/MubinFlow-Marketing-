import { describe, expect, it } from "vitest";
import { marketingBuildCatalogue, marketingCopyPrompt } from "../src";

const cat = marketingBuildCatalogue();
const COL = ["#101820", "#2d6bff", "#ffee2d"];

describe("copy prompt", () => {
  it("writes an effect's setup in words with its code", () => {
    const r = marketingCopyPrompt(cat, { id: "effect/tilt", colours: COL,
      elementId: "hero-fx", atlas: "atlas.jpg" });
    if (!r.ok) throw new Error(r.error.message);
    expect(r.prompt).toContain('Add the "Tilt effect" to my page.');
    expect(r.prompt).toContain("#101820, #2d6bff, #ffee2d");
    expect(r.prompt).toContain("Element id: hero-fx");
    expect(r.prompt).toMatch(/```html\n[\s\S]*hero-fx[\s\S]*```/);
    expect(r.prompt).toContain("it shows pictures");
  });
  it("says a picture effect needs an atlas", () => {
    const r = marketingCopyPrompt(cat, { id: "effect/gallery",
      colours: COL, atlas: "cards.webp" });
    if (!r.ok) throw new Error(r.error.message);
    expect(r.prompt).toContain("give it a picture atlas");
    expect(r.prompt).toContain("Picture atlas: cards.webp");
  });
  it("takes the user's own task in place of the default", () => {
    const r = marketingCopyPrompt(cat, { id: "effect/wobble",
      colours: COL, task: "Put it behind the pricing table.",
      atlas: "atlas.jpg" });
    if (!r.ok) throw new Error(r.error.message);
    expect(r.prompt).toContain("Put it behind the pricing table.");
    expect(r.prompt).not.toContain("Put it where it fits");
  });
  it("wraps a text entry with its full text", () => {
    const r = marketingCopyPrompt(cat, { id: "design/design-md-guide" });
    if (!r.ok) throw new Error(r.error.message);
    expect(r.prompt).toContain("Apply this guidance:");
    expect(r.prompt).toContain("```markdown");
  });
  it("refuses a missing colour set, a bad colour and an unknown id", () => {
    const code = (a: Parameters<typeof marketingCopyPrompt>[1]) => {
      const r = marketingCopyPrompt(cat, a);
      return r.ok ? "ok" : r.error.code;
    };
    expect(code({ id: "effect/tilt" })).toBe("colours_needed");
    expect(code({ id: "effect/tilt", colours: ["red", "#000000"] }))
      .toBe("bad_colour");
    expect(code({ id: "effect/nope" })).toBe("unknown_id");
  });
});
