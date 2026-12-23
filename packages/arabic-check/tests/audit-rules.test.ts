import { describe, expect, it } from "vitest";
import { runCheck, textFindings } from "../src/check";

const kinds = (t: string) => textFindings(t, "western").map((f) => f.kind);

describe("signs that are not presentation forms", () => {
  it("accepts the honorific, the rial and ornate brackets", () => {
    for (const t of ["قال النبي \uFDFA", "السعر \uFDFC",
      "\uFD3Fالحمد\uFD3E", "\uFEFFمرحبا"]) {
      expect(kinds(t), t).not.toContain("presentation-forms");
    }
  });
  it("still flags letters set in their visual forms", () => {
    expect(kinds("\uFE8D\uFEDF")).toContain("presentation-forms");
    expect(kinds("\uFEFB")).toContain("presentation-forms");
    expect(kinds("\uFB56")).toContain("presentation-forms");
  });
});

describe("a picture with no words to compare", () => {
  it("is refused rather than passed", async () => {
    await expect(runCheck({ png: Buffer.from([0]), pngSize: 32 }))
      .rejects.toThrow(/words it should say/);
  });
});
