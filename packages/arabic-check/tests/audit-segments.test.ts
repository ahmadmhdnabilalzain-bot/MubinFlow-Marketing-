import { describe, expect, it } from "vitest";
import { segments } from "../src/render";

describe("segments", () => {
  it("keeps Arabic right to left when a line starts with digits", () => {
    const s = segments("50 درهم");
    expect(s.map((x) => [x.text, x.rtl])).toEqual(
      [["50", false], [" درهم", true]]);
  });
  it("keeps Latin left to right at the start of a line", () => {
    expect(segments("VAT مشمولة")[0]).toEqual(
      { text: "VAT", rtl: false });
  });
});
