// A cell that a spreadsheet would run as a formula is written as text.
import { describe, expect, it } from "vitest";
import { toCsv } from "../src";

const row = (text: string) => toCsv([{ productId: text, channel: "google",
  answer: { en: { title: text, description: "A box of bread" },
    ar: { title: text, description: "x" } } } as never], "google", "en");

describe("a CSV we write", () => {
  for (const start of ["=", "+", "-", "@", "\t", "\r", " =", "\n@"]) {
    it(`holds text that starts ${JSON.stringify(start)} as text`, () => {
      const csv = row(`${start}HYPERLINK("x")`);
      expect(csv).toContain(`"'${start}HYPERLINK(""x"")",`);
    });
  }
  it("leaves ordinary words as they are", () => {
    expect(row("Rye - 2 loaves")).toContain('"Rye - 2 loaves",');
  });
});
