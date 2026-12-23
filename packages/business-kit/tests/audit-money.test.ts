import { describe, expect, it } from "vitest";
import { lineAmount, money, totals, visual } from "../src/forms-text";
import { parseVcard, vcard } from "../src/vcard";
import { viewOf } from "../src/gate";
import { sheet } from "./fixtures";

describe("invoice figures", () => {
  it("shows each line as the sum counts it", () => {
    const rows = [{ qty: 1.5, unit: 0.67 }, { qty: 0.5, unit: 2.01 }];
    expect(rows.map((r) => money(lineAmount(r))))
      .toEqual(["1.01", "1.01"]);
    expect(totals(rows).sub).toBe(2.02);
  });
});

describe("a phone number in an Arabic line", () => {
  it("keeps its plus sign with the digits", () => {
    expect(visual("هاتف +971 4")).toBe("هاتف 4 179+");
  });
});

describe("a semicolon in a contact card", () => {
  it("is escaped and reads back", () => {
    const v = viewOf(sheet, "en");
    const p = v.people[0]!;
    const card = vcard({ ...v, people: [{ ...p, title: "Owner; chef" }] },
      undefined, 0);
    expect(card).toContain("Owner\\; chef");
    expect(parseVcard(card).find((x) => x.name === "TITLE")!.value)
      .toBe("Owner; chef");
  });
});
