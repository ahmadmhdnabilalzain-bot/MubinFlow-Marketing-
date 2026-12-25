import { describe, expect, it } from "vitest";
import { arabicCheck, glyphCheck, heldValues,
  linkCheck, secretCheck } from "../src/checks";
import { viewOf } from "../src/gate";
import { edit, identity, sheet } from "./fixtures";
import { parseSheet } from "../src/types";

describe("writer checks", () => {
  it("accepts text both fonts can set", () => {
    expect(glyphCheck(identity, ["Kuthban 123", "كثبان ١٢٣"]).ok).toBe(true);
  });
  it("flags a character the font cannot draw", () => {
    const c = glyphCheck(identity, ["Kuthban 中文"]);
    expect(c.ok).toBe(false);
    expect(c.detail[0]).toMatch(/no glyph/);
  });
  it("accepts Arabic that joins and runs right to left", () => {
    expect(arabicCheck(identity, ["من نحن", "خدماتنا"]).ok).toBe(true);
  });
  it("flags a web address that is not https and a local phone", () => {
    const v = viewOf(parseSheet(edit((r) => {
      r.web = "http://kuthban.example";
      r.phones = ["04 000 0000"];
    })), "en");
    const c = linkCheck(v);
    expect(c.ok).toBe(false);
    expect(c.detail.join(" ")).toMatch(/not https/);
    expect(c.detail.join(" ")).toMatch(/not international/);
    expect(linkCheck(viewOf(sheet, "en")).ok).toBe(true);
  });
  it("lists only unconfirmed values as held, and finds them in text", () => {
    const held = heldValues(sheet);
    expect(held).toContain("100000000000003");
    expect(held).toContain("QM-0000");
    expect(held).not.toContain("000000");
    expect(secretCheck("a.html", "TRN 100000000000003", held).ok).toBe(false);
    expect(secretCheck("a.html", "Licence 000000", held).ok).toBe(true);
  });
});
