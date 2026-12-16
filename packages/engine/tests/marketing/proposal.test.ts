import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  MARKETING_FIXED_PRICES, MARKETING_NOT_OFFERED,
  MARKETING_PROPOSAL_MULTIPLIER, marketingCheckFixedLine,
  marketingMarginFlag, marketingTalentPriceFils, marketingTopUpPrice,

  marketingApplyDiscount, marketingChangeOrderPrice,
  marketingMaxDiscountFils, marketingPieceApiMicros,
  marketingProposalPrice,
} from "../../src/marketing";

const rate = { aedPerUsd: "3.6725" } as never;
const piece = { id: "p1", generateMicros: 1_000_000,
  resizeMicros: 100_000, platforms: 3 };

describe("proposal price", () => {
  it("costs one generation plus resizes per further platform", () => {
    expect(marketingPieceApiMicros(piece)).toBe(1_200_000);
  });
  it("sells at five times API cost with no minimum", () => {
    const r = marketingProposalPrice({ rate, pieces: [
      { id: "tiny", generateMicros: 1_000, resizeMicros: 0, platforms: 1 }] });
    expect(r.ok && r.totalFils).toBe(2); // 0.001 USD x 3.6725 x 5 = 1.84 fils
  });
  it("adds pass-through at cost, not multiplied", () => {
    const r = marketingProposalPrice({ rate, pieces: [piece],
      passThrough: [{ label: "music licence", fils: 5000 }] });
    expect(r.ok && r.passThroughFils).toBe(5000);
    expect(r.ok && r.totalFils).toBe(r.ok ? r.apiPriceFils + 5000 : 0);
  });
  it("refuses bad input", () => {
    expect(marketingProposalPrice({ rate, pieces: [] }))
      .toMatchObject({ ok: false, code: "no-lines" });
    expect(marketingProposalPrice({ rate: { aedPerUsd: "0" } as never,
      pieces: [piece] })).toMatchObject({ code: "bad-rate" });
    expect(marketingProposalPrice({ rate, pieces: [
      { ...piece, platforms: 0 }] })).toMatchObject({ code: "bad-piece" });
  });
});

describe("discount", () => {
  const base = { priceFils: 10_000, costFils: 2_000 };
  it("refuses every discount", () => {
    for (const discountFils of [1, 2_000, 10_000]) {
      expect(marketingApplyDiscount({ ...base, discountFils,
        floorBps: 6_000 })).toMatchObject({ ok: false,
        code: "no-discount" });
    }
  });
  it("returns the price unchanged for no discount", () => {
    expect(marketingApplyDiscount({ ...base, discountFils: 0 }))
      .toMatchObject({ ok: true, newPriceFils: 10_000, marginBps: 8_000 });
  });
  it("allows no discount at any margin", () => {
    expect(marketingMaxDiscountFils(10_000, 2_000, 6_000)).toBe(0);
  });
  it("still refuses bad amounts", () => {
    expect(marketingApplyDiscount({ ...base, discountFils: 10_001 }))
      .toMatchObject({ code: "bad-amount" });
  });
});

describe("change order", () => {
  it("nets added work against a credit", () => {
    const r = marketingChangeOrderPrice({ rate, pieces: [piece],
      creditFils: 1_000 });
    expect(r.ok && r.netFils).toBe(r.ok ? r.addedFils - 1_000 : 0);
  });
});

const table = JSON.parse(readFileSync(
  new URL("../../../../org/prices.json", import.meta.url), "utf8")) as {
  items: { id: string; price: number }[]; notOffered: string[];
  talentMultiplier: number; otherMultiplier: number; vat: string;
};

describe("fixed price table (4hj, 4ho, 4hq, 4hs, 4hz)", () => {
  it("engine table equals org/prices.json, no VAT line", () => {
    const fromFile = Object.fromEntries(table.items.map((i) =>
      [i.id, i.price]));
    expect(MARKETING_FIXED_PRICES).toEqual(fromFile);
    expect(table.vat).toBe("none");
    expect([...MARKETING_NOT_OFFERED]).toEqual(table.notOffered);
    expect(table.otherMultiplier).toBe(MARKETING_PROPOSAL_MULTIPLIER);
  });
  it("accepts the fixed amount, refuses x 5 and x 20 of the cost", () => {
    for (const [id, aed] of Object.entries(MARKETING_FIXED_PRICES)) {
      expect(marketingCheckFixedLine(id, aed * 100)).toEqual({ ok: true });
      for (const wrong of [aed * 5, aed * 20, aed - 1, aed + 1, 0]) {
        expect(marketingCheckFixedLine(id, wrong * 100))
          .toMatchObject({ ok: false, code: "bad-price" });
      }
    }
  });
  it("refuses email and WhatsApp at any amount", () => {
    for (const id of MARKETING_NOT_OFFERED) {
      expect(marketingCheckFixedLine(id, 100_000))
        .toMatchObject({ ok: false, code: "not-offered" });
    }
  });
  it("says what the pack says: no VAT, five items in the table", () => {
    expect(MARKETING_FIXED_PRICES["social-package-1"]).toBe(5000);
    expect(MARKETING_FIXED_PRICES["social-package-2"]).toBe(8000);
    expect(MARKETING_FIXED_PRICES["paid-ads"]).toBe(3000);
    expect(MARKETING_FIXED_PRICES.hosting).toBe(500);
    expect(MARKETING_FIXED_PRICES["extra-card-name"]).toBe(10);
  });
});

describe("talent at x 1.2 (4hp, 4fz)", () => {
  it("is the same rate at every payout, no bands", () => {
    for (const aed of [300, 500, 2500, 5000, 10000, 20000]) {
      expect(marketingTalentPriceFils(aed * 100)).toBe(aed * 120);
    }
    expect(table.talentMultiplier).toBe(1.2);
  });
  it("joins the quote total for every talent type", () => {
    const talent = ["ugc creator", "photographer", "videographer"].map(
      (label) => ({ label, payoutFils: 100_000 }));
    const r = marketingProposalPrice({ rate, pieces: [], talent });
    expect(r.ok && r.talentFils).toBe(360_000);
    expect(r.ok && r.totalFils).toBe(360_000);
  });
  it("refuses a talent line with no label or a bad amount", () => {
    expect(marketingProposalPrice({ rate, pieces: [], talent: [
      { label: " ", payoutFils: 100 }] })).toMatchObject({ code: "bad-line" });
    expect(marketingProposalPrice({ rate, pieces: [], talent: [
      { label: "x", payoutFils: -1 }] })).toMatchObject({ code: "bad-line" });
  });
});

describe("one multiplier for what is not in the table (4ch)", () => {
  it("the proposal path agrees with the plan path", () => {
    for (const generateMicros of [1_000, 250_000, 1_000_000, 7_654_321]) {
      const a = marketingProposalPrice({ rate, pieces: [
        { id: "p", generateMicros, resizeMicros: 0, platforms: 1 }] });
      const b = marketingTopUpPrice({ rate,
        multiplier: table.otherMultiplier,
        pieces: [{ id: "p", estimate: generateMicros }] });
      expect(a.ok && b.ok && a.apiPriceFils === b.priceFils).toBe(true);
    }
  });
  it("an item not in the table is sent to the x 5 path", () => {
    expect(marketingCheckFixedLine("poster-print", 100))
      .toMatchObject({ ok: false, code: "bad-price" });
  });
});

describe("margin flag at half the price (4hj, 4ho)", () => {
  it("flags a cost over half the price, not at or under it", () => {
    expect(marketingMarginFlag("website", 100_000))
      .toMatchObject({ flag: false });
    expect(marketingMarginFlag("website", 100_001))
      .toMatchObject({ flag: true, marginFils: 99_999 });
    expect(marketingMarginFlag("social-package-1", 217_500))
      .toMatchObject({ flag: false });
    expect(marketingMarginFlag("seo-geo", -1)).toMatchObject({ ok: false });
  });
});
