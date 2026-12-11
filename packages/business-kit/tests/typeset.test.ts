import { describe, expect, it } from "vitest";
import { runs, setLine, width, wrap, paragraph } from "../src/typeset";
import { tokensOf } from "../src/design";
import { identity } from "./fixtures";

const t = tokensOf(identity);

describe("runs", () => {
  it("keeps digits apart from Arabic letters", () => {
    const r = runs("الرخصة 123456");
    expect(r.map((x) => x.arabic)).toEqual([true, false]);
    expect(r[1]!.text).toBe("123456");
  });
  it("keeps spaces between Arabic words in the Arabic run", () => {
    expect(runs("من نحن")).toEqual([{ text: "من نحن", arabic: true }]);
  });
  it("starts a neutral lead with the first strong script", () => {
    expect(runs("(hello)")[0]!.arabic).toBe(false);
  });
});

describe("lines", () => {
  it("measures wider text wider", () => {
    expect(width(t.body, "Contracting company", 10))
      .toBeGreaterThan(width(t.body, "Contract", 10));
  });
  it("wraps within the box, never splits a word", () => {
    const lines = wrap(t.body, "one two three four five six", 10, 60);
    expect(lines.length).toBeGreaterThan(1);
    for (const l of lines) expect(width(t.body, l, 10)).toBeLessThan(61);
    expect(lines.join(" ")).toBe("one two three four five six");
  });
  it("sets an Arabic line right to left with paths", () => {
    const items = setLine(t.body, "خدماتنا ٢٠٢٦", 12, "#000000", 200, 50,
      "right", "rtl");
    expect(items.length).toBe(1);
    const xs = items.flatMap((i) => i.cmds.flatMap((c) =>
      "x" in c ? [c.x] : []));
    expect(Math.max(...xs)).toBeLessThanOrEqual(200.5);
  });
  it("reports a paragraph that does not fit", () => {
    const p = paragraph(t.body, "word ".repeat(40), 10, "#000000", 0, 0,
      80, 14, "ltr", 3);
    expect(p.fits).toBe(false);
  });
});
