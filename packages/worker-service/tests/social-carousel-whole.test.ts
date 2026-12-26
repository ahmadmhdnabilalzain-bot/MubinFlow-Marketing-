// One rule says a carousel is whole, for the making check and the count
// at delivery: a cover and at least one slide, as drawn, however many
// languages (design spec: one to nine slides).
import { describe, expect, it } from "vitest";
import { wholeCarousel } from "../src/social-carousel-whole";
import { madeForm } from "../src/social-mix-delivered";

const files = (frames: number, langs: string[]) => langs.flatMap((l) =>
  Array.from({ length: frames }, (_x, i) => `p${i + 1}${l}.png`));

describe.each([[[""]], [["", "-ar"]]])("languages %j", (langs) => {
  it.each([2, 3, 10])("%i frames drawn are a carousel", (frames) => {
    const design = { slides: frames };
    expect(wholeCarousel(design)).toBe(true);
    expect(madeForm({ kind: "carousel", design,
      files: files(frames, langs) })).toBe("carousel");
  });

  it("a layout counts its frames", () => {
    expect(wholeCarousel({ frames: 2 })).toBe(true);
  });

  it("a cover alone is none, in any number of files", () => {
    expect(wholeCarousel({ family: "monolith" })).toBe(false);
    expect(madeForm({ kind: "carousel", design: {},
      files: files(1, langs) })).toBeNull();
  });

  it("a single static stays a static", () => {
    expect(madeForm({ kind: "post", files: files(1, langs) }))
      .toBe("static");
  });
});
