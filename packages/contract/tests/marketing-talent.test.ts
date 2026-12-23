import { describe, expect, it } from "vitest";
import { MarketingTalent } from "../src";

const at = "2026-12-21T08:00:00.000Z";
const creator = {
  id: "5b7f1c3e-0d3a-4c1e-8a55-2f0f6a7b9c10", client: "operator-own",
  role: "talent", kind: "creator", email: "noor@example.test",
  name: "Noor Example", age: 27, nationality: "Jordanian",
  languages: ["English"], availability: "weekdays",
  address: { line: "Flat 4", city: "Dubai", emirate: "Dubai" },
  accounts: [{ platform: "Instagram", handle: "noor", followers: 10,
    engagement: 2 }], statedNotChecked: true,
  prices: [{ option: "story-only", aed: "100.00" }],
  ibanRef: "secret:talent-iban:abc", ibanLast4: "3456",
  permit: "licence/p.pdf", samples: [], consentAt: at, createdAt: at };

describe("the talent record", () => {
  it("holds a whole creator record", () => {
    expect(MarketingTalent.safeParse(creator).success).toBe(true);
  });
  it("refuses a creator with no permit, no account or under 18", () => {
    const { permit: _p, ...nopermit } = creator;
    for (const bad of [nopermit, { ...creator, accounts: [] },
      { ...creator, age: 17 }]) {
      expect(MarketingTalent.safeParse(bad).success).toBe(false);
    }
  });
  it("refuses a price of zero, and a clear IBAN field", () => {
    expect(MarketingTalent.safeParse({ ...creator, prices:
      [{ option: "story-only", aed: "0.00" }] }).success).toBe(false);
    expect(MarketingTalent.safeParse({ ...creator,
      iban: "AE070331234567890123456" }).success).toBe(false);
  });
  it("needs a shooter to show sample work", () => {
    const { permit: _p, ...rest } = creator;
    const shooter = { ...rest, kind: "shooter", accounts: [] };
    expect(MarketingTalent.safeParse(shooter).success).toBe(false);
    expect(MarketingTalent.safeParse({ ...shooter, samples: [{
      ref: "media/a.jpg", category: "food", media: "photo" }] }).success)
      .toBe(true);
  });
});
