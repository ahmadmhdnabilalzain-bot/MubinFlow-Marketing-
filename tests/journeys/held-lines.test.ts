// A held line is one the walk may read in English (4wa). A held line
// that is only a slot must not make every sentence count as held, or
// the Arabic check of every journey sees nothing.
import { describe, expect, it } from "vitest";
import { isHeldLine } from "./kit";

describe("which lines a journey counts as held", () => {
  it("is not every sentence", () => {
    expect(isHeldLine("A sentence no held file has.")).toBe(false);
  });
  // "{day} at {time}" is held: it must not take any sentence with "at"
  it("is not a sentence that only shares a short word", () => {
    expect(isHeldLine("Your post goes out at noon.")).toBe(false);
    expect(isHeldLine("Page through the results below.")).toBe(false);
  });
});
