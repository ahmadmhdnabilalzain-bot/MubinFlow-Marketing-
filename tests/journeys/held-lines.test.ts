// A held line is one the walk may read in English (4wa). A held line
// that is only a slot must not make every sentence count as held, or
// the Arabic check of every journey sees nothing.
import { describe, expect, it } from "vitest";
import { isHeldLine } from "./kit";

describe("which lines a journey counts as held", () => {
  it("is not every sentence", () => {
    expect(isHeldLine("A sentence no held file has.")).toBe(false);
  });
});
