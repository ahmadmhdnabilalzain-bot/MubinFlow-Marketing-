// The second copy of a label in a swap effect is decoration: a screen
// reader must not say the label twice.
import { describe, expect, it } from "vitest";
import { CSS_BTN_B } from "../src/elements/bank-press/css-buttons-b";
import { CSS_LINKS } from "../src/elements/bank-press/css-links";

describe("review-bank", () => {
  it.each([["buttons", CSS_BTN_B], ["links", CSS_LINKS]])(
    "%s give the repeated label an empty spoken form", (_, css) => {
      expect(css).toContain("content:attr(data-t)/\"\";");
    });
});
