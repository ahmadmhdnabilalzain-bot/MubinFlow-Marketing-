// The team page says which senior seat has a matter and since when
// (LEDGER 4er); a person's matter keeps their own name.
import { describe, expect, it } from "vitest";
import { dealingWords } from "../src/lib/team-words";

const at = "2026-12-24T10:00:00.000Z";

describe("who is dealing with a matter", () => {
  it("names the seat and since when, in both languages", () => {
    const by = { id: "account-manager", at };
    expect(dealingWords(by, "en")).toBe(
      "Being dealt with by the account manager since 2026-12-24 10:00");
    expect(dealingWords(by, "ar")).toContain("مدير الحساب");
  });
  it("says nothing of its own for a person", () => {
    expect(dealingWords({ id: "u-1", at }, "en")).toBeNull();
  });
});
