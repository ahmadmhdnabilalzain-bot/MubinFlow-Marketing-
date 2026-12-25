// Three picture models, chosen by the kind of picture (4zm).
import { describe, expect, it } from "vitest";
import craft from "../../../org/craft-handover.json";
import { pictureModelFor } from "../src/gen-models";

describe("the picture model an unnamed picture is made with", () => {
  it("is the people model for a picture of people", () => {
    expect(pictureModelFor("people", {})).toBe("muse_image_2");
  });
  it("is the larger one past what the people model covers", () => {
    expect(pictureModelFor("people", { width: 2048, height: 2048 }))
      .toBe("nano_banana_3");
  });
  it("is Nano Banana 3 for every other kind", () => {
    expect(pictureModelFor("food", {})).toBe("nano_banana_3");
    expect(pictureModelFor(undefined, {})).toBe("nano_banana_3");
  });
  it("agrees with the craft table", () => {
    const p = craft.pictureModels.people;
    expect([pictureModelFor("people", { width: p.coversPixels,
      height: 1 }), pictureModelFor("people", {
      width: p.coversPixels + 1, height: 1 })])
      .toEqual([p.model, p.larger]);
  });
});
