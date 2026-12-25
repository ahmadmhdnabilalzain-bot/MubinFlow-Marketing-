// A phone number in an Arabic line keeps its own left-to-right order.
import { describe, expect, it } from "vitest";
import { phoneRun } from "../src/gate";

describe("the phone number inside Arabic text", () => {
  it("is held left to right on an Arabic page", () => {
    expect(phoneRun({ dir: "rtl" }, "+971 4 555 0182"))
      .toBe("\u200E+971 4 555 0182\u200E");
  });
  it("is untouched on an English page", () => {
    expect(phoneRun({ dir: "ltr" }, "+971 4 555 0182"))
      .toBe("+971 4 555 0182");
  });
});
