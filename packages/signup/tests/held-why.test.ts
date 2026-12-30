// A held paid order says why it waits, under the one sentence.
import { describe, expect, it } from "vitest";
import { heldWhy } from "../src/held";

describe("why a paid order is held", () => {
  it("carries the reason given for a wait with no list", () => {
    expect(heldWhy({ code: "form-not-filled",
      message: "We still need your logo file." }))
      .toBe("We have your payment. Work starts by itself once what your "
        + "order still needs is in. We still need your logo file.");
  });
});
