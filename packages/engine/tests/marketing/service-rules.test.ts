import { describe, expect, it, vi } from "vitest";
import {
  marketingChangePrice, marketingInquiryGaps, marketingRevisionCheck,
  marketingServiceAmountOk, marketingServiceInForce,
  marketingServicePrice, marketingTermsGate,
} from "../../src/marketing";

// the figures here are a frozen table: the real one holds none (5ca)
vi.mock("../../../../org/prices.json", () =>
  import("./frozen-prices.json"));

const RATE = { aedPerUsd: "3.6725", asOf: "2026-12-11",
  source: "peg" } as any;
const base = { rate: RATE };

describe("service price (4ml: the owner's table, never cost x n)", () => {
  it("is the fixed price of the route, whatever the sheet costs", () => {
    for (const workMicros of [1_000_000, 10_000_000, 900_000_000]) {
      expect(marketingServicePrice({ ...base, route: "website",
        workMicros, roundMicros: 2_000_000 })).toMatchObject({ ok: true,
        price: "2000.00", priceFils: 200_000 });
      expect(marketingServicePrice({ ...base, route: "logo",
        workMicros, roundMicros: 2_000_000 })).toMatchObject({ ok: true,
        price: "1500.00" });
    }
  });
  it("shows the cost, the margin and the half-price flag", () => {
    // $12 = AED 44.07 = 4407 fils
    const p: any = marketingServicePrice({ ...base, route: "website",
      workMicros: 10_000_000, roundMicros: 2_000_000 });
    expect(p).toMatchObject({ costFils: 4407, marginFils: 195_593,
      flag: false });
    const dear: any = marketingServicePrice({ ...base, route: "website",
      workMicros: 300_000_000, roundMicros: 0 });
    expect(dear).toMatchObject({ price: "2000.00", flag: true });
  });
  it("refuses a route not in the table: no price, the owner sets it", () => {
    const p = marketingServicePrice({ ...base, route: "profile",
      workMicros: 10_000_000, roundMicros: 1_000_000 });
    expect(p).toMatchObject({ ok: false, code: "no-price" });
    expect(!p.ok && p.message).toContain("no price: the owner sets it");
  });
  it("refuses a sheet with no work or a bad rate", () => {
    expect(marketingServicePrice({ ...base, route: "website",
      workMicros: 0, roundMicros: 1_000_000 }))
      .toMatchObject({ code: "no-work" });
    expect(marketingServicePrice({ route: "website",
      rate: { ...RATE, aedPerUsd: "0" }, workMicros: 1_000_000,
      roundMicros: 1_000_000 })).toMatchObject({ code: "bad-rate" });
  });
});

describe("change price (4ea, 4ml: open, the owner's)", () => {
  it("is the price given, whatever the work costs", () => {
    for (const workMicros of [10_000_000, 400_000_000]) {
      expect(marketingChangePrice({ ...base, workMicros,
        priceFils: 25_000 })).toMatchObject({ ok: true, price: "250.00",
        priceFils: 25_000 });
    }
  });
  it("flags a cost above half the price and shows the margin", () => {
    expect(marketingChangePrice({ ...base, workMicros: 10_000_000,
      priceFils: 5_000 })).toMatchObject({ costFils: 3_673,
      marginFils: 1_327, flag: true });
  });
  it("refuses a missing or zero price: no price, the owner sets it", () => {
    for (const priceFils of [0, -1, 1.5, undefined as never]) {
      const r = marketingChangePrice({ ...base, workMicros: 10_000_000,
        priceFils });
      expect(r).toMatchObject({ ok: false, code: "no-price" });
      expect(!r.ok && r.message).toContain("no price: the owner sets it");
    }
    // a cost is shown, not required: the owner's price stands alone
    expect(marketingChangePrice({ ...base, workMicros: 0,
      priceFils: 100 })).toMatchObject({ ok: true, costFils: 0,
      flag: false });
  });
});

describe("inquiry gaps", () => {
  it("names what is missing, never guesses", () => {
    expect(marketingInquiryGaps("logo", { markName: "Demo",
      languages: ["en"], colours: ["#112233"] })).toEqual(["usageList"]);
    expect(marketingInquiryGaps("website", {}))
      .toEqual(["pageCount", "languages", "usageList", "colours"]);
    expect(marketingInquiryGaps("logo", { markName: "Demo",
      languages: ["en", "ar"], usageList: ["card"],
      colours: ["#112233"] })).toEqual([]);
    expect(marketingInquiryGaps("film", {})).toEqual(["route"]);
  });
});

describe("terms, force and amount", () => {
  it("terms must be accepted and be the wording shown", () => {
    expect(marketingTermsGate({ accepted: false, shownHash: "a",
      heldHash: "a" })).toBe("not-accepted");
    expect(marketingTermsGate({ accepted: true, shownHash: "a",
      heldHash: "b" })).toBe("terms-changed");
    expect(marketingTermsGate({ accepted: true, shownHash: "a",
      heldHash: "a" })).toBe("ok");
  });
  it("an order is in force only after a charge that succeeded", () => {
    const f = (c?: string) => marketingServiceInForce(
      { hasEstimate: true, chargeState: c });
    expect(f()).toBe(false);
    expect(f("pending")).toBe(false);
    expect(f("failed")).toBe(false);
    expect(f("succeeded")).toBe(true);
    expect(marketingServiceInForce({ hasEstimate: false,
      chargeState: "succeeded" })).toBe(false);
  });
  it("the amount equals the estimate to the fil", () => {
    expect(marketingServiceAmountOk({ charged: "230.00",
      due: "230.00" })).toBe(true);
    expect(marketingServiceAmountOk({ charged: "229.99",
      due: "230.00" })).toBe(false);
  });
});

describe("revision check", () => {
  const delivered = ["logo-primary", "favicon"];
  const chk = (points: any[], roundsLeft = 1) =>
    marketingRevisionCheck({ points, delivered, roundsLeft });
  it("starts the round on specific points within the brief", () => {
    expect(chk([{ target: "logo-primary",
      change: "make the arabic letters 10 percent larger" }]).verdict)
      .toBe("start");
  });
  it("asks again on a vague point or an unnamed item", () => {
    expect(chk([{ target: "logo-primary", change: "make it better" }]))
      .toMatchObject({ verdict: "clarify", vague: ["logo-primary"] });
    expect(chk([{ target: "poster",
      change: "use the darker blue on the mark" }]).verdict)
      .toBe("clarify");
    expect(chk([]).verdict).toBe("clarify");
  });
  it("a new direction is a new order, not a revision", () => {
    expect(chk([{ target: "logo-primary",
      change: "we want a new direction with a lion" }]))
      .toMatchObject({ verdict: "request-routing",
        outside: ["logo-primary"] });
  });
  it("no round left: no revision", () => {
    expect(chk([{ target: "logo-primary",
      change: "make the arabic letters larger please" }], 0).verdict)
      .toBe("no-round");
  });
});
