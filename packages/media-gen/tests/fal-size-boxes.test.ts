// fal's object fields: an exact output size and Flux layout boxes must
// pass the plan as fal takes them, and nothing else under those names.
import { describe, expect, it } from "vitest";
import { validateFal } from "../src/fal-ops";

const edit = "meta/muse-image-2/edit";
const ask = (image_size: unknown) => validateFal(edit, { prompt: "x",
  image_urls: ["https://example.com/a.png"], image_size });

describe("image_size", () => {
  it("takes exact pixels or a preset", () => {
    expect(ask({ width: 2560, height: 1792 }).ok).toBe(true);
    expect(ask("portrait_4_3").ok).toBe(true);
    expect(ask(null).ok).toBe(true);
  });
  it("refuses anything else", () => {
    for (const bad of ["huge", { width: 1024 }, { width: 0, height: 10 },
      { width: 1.5, height: 10 }, { width: 10, height: 10, x: 1 }, 5]) {
      expect(ask(bad).ok).toBe(false);
    }
  });
});

describe("bounding_boxes", () => {
  const draw = (bounding_boxes: unknown) => validateFal(
    "blackforestlabs/flux-3.1/text-to-image", { prompt: "x",
      bounding_boxes });
  it("takes a list of box objects, not of text", () => {
    expect(draw([{ description: "a tin", box: { x_min: 0 } }]).ok)
      .toBe(true);
    expect(draw(["a tin"]).ok).toBe(false);
  });
});
