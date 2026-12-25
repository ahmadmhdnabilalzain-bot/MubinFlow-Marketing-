import { describe, expect, it } from "vitest";
import { parseVcard, vcard } from "../src/vcard";
import { viewOf } from "../src/gate";
import { sheet } from "./fixtures";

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
