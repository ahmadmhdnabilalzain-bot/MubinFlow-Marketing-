import { describe, expect, it } from "vitest";
import {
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
