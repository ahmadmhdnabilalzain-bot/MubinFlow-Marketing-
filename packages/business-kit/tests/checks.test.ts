import { describe, expect, it } from "vitest";
import { arabicCheck, colourCheck, glyphCheck, heldValues, insideCheck,
  linkCheck, secretCheck } from "../src/checks";
import { viewOf } from "../src/gate";
import { rect } from "../src/page";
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
  it("flags a colour outside the palette", () => {
    const page = { w: 100, h: 100, items: [rect(0, 0, 10, 10, "#FF0000"),
      rect(0, 0, 10, 10, "#0B4F6C")] };
    const c = colourCheck(identity, [page]);
    expect(c.ok).toBe(false);
    expect(c.detail).toEqual(["#FF0000 is not in the palette"]);
  });
  it("flags ink outside the margin box, not a full-width band", () => {
    const page = { w: 400, h: 400, items: [rect(0, 0, 400, 20, "#000000"),
      rect(2, 100, 30, 10, "#000000")] };
    expect(insideCheck("fit", [page], 20).ok).toBe(false);
    page.items.pop();
    expect(insideCheck("fit", [page], 20).ok).toBe(true);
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
