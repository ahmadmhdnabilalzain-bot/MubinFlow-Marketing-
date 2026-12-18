// LEDGER 4og: a picture made for one business is refused on another's
// post. Planted fault: with the check off, the dental picture would be
// laid under the tea-house copy; here it throws.
import { describe, expect, it } from "vitest";
import { assertPictureTag, tagPicture } from "../src/tag";
import { pageOf } from "../src/page";
import { input, photo, tmp } from "./kit";

const pic = () => photo(tmp("tag"));
const slide = (f: string, business: string) =>
  pageOf(input({ photo: f, business, family: "atelier" }));

describe("picture tags (4og)", () => {
  it("accepts a picture made for the business", () => {
    const f = pic();
    tagPicture(f, "Bright Smile Dental");
    expect(() => assertPictureTag(f, "Bright Smile Dental")).not.toThrow();
  });
  it("refuses a dental picture on a tea-house post", () => {
    const f = pic();
    tagPicture(f, "Bright Smile Dental");
    expect(() => slide(f, "Majlis Tea House")).toThrow(
      /made for Bright Smile Dental, not for Majlis Tea House/);
  });
  it("refuses an untagged picture when the sample names its business", () => {
    expect(() => slide(pic(), "Majlis Tea House")).toThrow(/no business tag/);
  });
});
