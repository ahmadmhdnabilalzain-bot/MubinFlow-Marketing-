import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  MARKETING_FIXED_PRICES, MARKETING_NOT_OFFERED, MARKETING_NO_PRICE_TEXT,
  marketingCheckFixedLine, marketingFixedPriceFils,
  marketingMarginFlag, marketingTalentPriceFils,
  marketingApplyDiscount, marketingRequestRoutingPrice,
  marketingMaxDiscountFils, marketingPieceApiMicros,
  marketingProposalPrice,
} from "../../src/marketing";

const rate = { aedPerUsd: "3.6725" } as never;
const piece = { id: "p1", generateMicros: 1_000_000,
  resizeMicros: 100_000, platforms: 3 };

describe("proposal price (4ml: never cost times a number)", () => {
  it("costs one generation plus resizes per further platform", () => {
    expect(marketingPieceApiMicros(piece)).toBe(1_200_000);
  });
  it("sells an item at its fixed price whatever it costs", () => {
    for (const generateMicros of [1_000, 1_000_000, 90_000_000]) {
      const r = marketingProposalPrice({ rate, items: [{ item: "website",
        pieces: [{ id: "p", generateMicros, resizeMicros: 0,
          platforms: 1 }] }] });
      expect(r.ok && r.totalFils).toBe(200_000);
      expect(r.ok && r.fixedPriceFils).toBe(200_000);
    }
  });
  it("shows the cost, the margin and the flag, and sets no price", () => {
    const cheap = marketingProposalPrice({ rate, items: [{
      item: "logo-identity", pieces: [piece] }] });
    // 1.2 USD x 3.6725 = AED 4.41 = 441 fils (half up)
    expect(cheap).toMatchObject({ ok: true, costFils: 441,
      marginFils: 150_000 - 441, totalFils: 150_000 });
    const dear = marketingProposalPrice({ rate, items: [{
      item: "logo-identity", pieces: [{ id: "p",
        generateMicros: 250_000_000, resizeMicros: 0, platforms: 1 }] }] });
    expect(dear.ok && dear.lines[0]!.flag).toBe(true);
    expect(dear.ok && dear.totalFils).toBe(150_000);
  });
  it("multiplies the fixed price by the count, not the cost", () => {
    const r = marketingProposalPrice({ rate, items: [
      { item: "extra-card-name", count: 3 }] });
    expect(r.ok && r.totalFils).toBe(3_000);
  });
  it("adds pass-through at cost", () => {
    const r = marketingProposalPrice({ rate, items: [{ item: "website",
      pieces: [piece] }], passThrough: [{ label: "music licence",
      fils: 5000 }] });
    expect(r.ok && r.passThroughFils).toBe(5000);
    expect(r.ok && r.totalFils).toBe(r.ok ? r.fixedPriceFils + 5000 : 0);
  });
  it("refuses an item not in the table: no price, the owner sets it",
    () => {
      const r = marketingProposalPrice({ rate, items: [{
        item: "poster-print", pieces: [piece] }] });
      expect(r).toMatchObject({ ok: false, code: "no-price" });
      expect(!r.ok && r.message).toContain(MARKETING_NO_PRICE_TEXT);
      expect(marketingFixedPriceFils("poster-print"))
        .toMatchObject({ ok: false, code: "no-price" });
    });
  it("refuses what is not offered", () => {
    expect(marketingProposalPrice({ rate, items: [
      { item: "email-marketing" }] }))
      .toMatchObject({ ok: false, code: "not-offered" });
  });
  it("refuses bad input", () => {
    expect(marketingProposalPrice({ rate, items: [] }))
      .toMatchObject({ ok: false, code: "no-lines" });
    expect(marketingProposalPrice({ rate: { aedPerUsd: "0" } as never,
      items: [{ item: "website" }] })).toMatchObject({ code: "bad-rate" });
    expect(marketingProposalPrice({ rate, items: [{ item: "website",
      pieces: [{ ...piece, platforms: 0 }] }] }))
      .toMatchObject({ code: "bad-piece" });
    expect(marketingProposalPrice({ rate, items: [{ item: "website",
      count: 0 }] })).toMatchObject({ code: "bad-line" });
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

describe("new order (4ea, 4ml: the price is the owner's)", () => {
  it("nets the given price against a credit", () => {
    const r = marketingRequestRoutingPrice({ rate, priceFils: 250_000,
      pieces: [piece], creditFils: 1_000 });
    expect(r).toMatchObject({ ok: true, addedFils: 250_000,
      netFils: 249_000, net: "2490.00", costFils: 441, flag: false });
  });
  it("does not move with the cost", () => {
    const at = (generateMicros: number) => marketingRequestRoutingPrice({
      rate, priceFils: 100_000, pieces: [{ id: "p", generateMicros,
        resizeMicros: 0, platforms: 1 }] });
    expect(at(1_000_000)).toMatchObject({ addedFils: 100_000 });
    expect(at(200_000_000)).toMatchObject({ addedFils: 100_000,
      flag: true });
  });
  it("refuses a missing or zero price: no price, the owner sets it", () => {
    for (const priceFils of [0, -5, 1.5, undefined as never]) {
      const r = marketingRequestRoutingPrice({ rate, priceFils,
        pieces: [piece] });
      expect(r).toMatchObject({ ok: false, code: "no-price" });
      expect(!r.ok && r.message).toContain(MARKETING_NO_PRICE_TEXT);
    }
  });
  it("refuses a credit above the price: no money back (4no)", () => {
    expect(marketingRequestRoutingPrice({ rate, priceFils: 250_000,
      pieces: [piece], creditFils: 250_001 }))
      .toMatchObject({ ok: false, code: "bad-credit" });
    expect(marketingRequestRoutingPrice({ rate, priceFils: 250_000,
      pieces: [piece], creditFils: 250_000 }))
      .toMatchObject({ ok: true, netFils: 0 });
  });
  it("refuses a bad credit", () => {
    expect(marketingRequestRoutingPrice({ rate, priceFils: 100,
      creditFils: -1 })).toMatchObject({ code: "bad-credit" });
  });
});

const table = JSON.parse(readFileSync(
  new URL("../../../../org/prices.json", import.meta.url), "utf8")) as {
  items: { id: string; price: number }[]; notOffered: string[];
  talentMultiplier: number; vat: string;
};

describe("fixed price table (4hj, 4ho, 4hq, 4hs, 4hz)", () => {
  it("engine table equals org/prices.json, no VAT line", () => {
    const fromFile = Object.fromEntries(table.items.map((i) =>
      [i.id, i.price]));
    expect(MARKETING_FIXED_PRICES).toEqual(fromFile);
    expect(table.vat).toBe("none");
    expect([...MARKETING_NOT_OFFERED]).toEqual(table.notOffered);
    expect(table).not.toHaveProperty("otherMultiplier");
  });
  it("accepts the fixed amount, refuses any other amount", () => {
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
    expect(MARKETING_FIXED_PRICES).not.toHaveProperty("paid-ads");
    expect(MARKETING_FIXED_PRICES).not.toHaveProperty("scheduling");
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
    const r = marketingProposalPrice({ rate, items: [], talent });
    expect(r.ok && r.talentFils).toBe(360_000);
    expect(r.ok && r.totalFils).toBe(360_000);
  });
  it("refuses a talent line with no label or a bad amount", () => {
    expect(marketingProposalPrice({ rate, items: [], talent: [
      { label: " ", payoutFils: 100 }] })).toMatchObject({ code: "bad-line" });
    expect(marketingProposalPrice({ rate, items: [], talent: [
      { label: "x", payoutFils: -1 }] })).toMatchObject({ code: "bad-line" });
  });
});

describe("nothing outside the table is guessed (4ml)", () => {
  it("an item not in the table has no price", () => {
    expect(marketingCheckFixedLine("poster-print", 100))
      .toMatchObject({ ok: false, code: "no-price" });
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
