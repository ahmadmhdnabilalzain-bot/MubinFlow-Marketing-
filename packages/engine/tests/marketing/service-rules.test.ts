import { describe, expect, it } from "vitest";
import {
  marketingChangePrice, marketingInquiryGaps, marketingRevisionCheck,
  marketingServiceAmountOk, marketingServiceInForce,
  marketingServicePrice, marketingTermsGate,
} from "../../src/marketing";

const RATE = { aedPerUsd: "3.6725", asOf: "2026-12-11",
  source: "peg" } as any;
const base = { rate: RATE, multiplier: 5 };

describe("service price", () => {
  it("is cost times five, rounded up to AED 10, rounds apart", () => {
    // $10.00 work = 36.725 AED x 5 = 183.625 -> 190; $2.00 round
    // = 7.345 x 5 = 36.725 -> 40.
    const p: any = marketingServicePrice({ ...base,
      workMicros: 10_000_000, roundMicros: 2_000_000 });
    expect(p).toMatchObject({ ok: true, price: "230.00",
      roundsPrice: "40.00" });
  });
  it("refuses a sheet with no work or a bad multiplier", () => {
    expect(marketingServicePrice({ ...base, workMicros: 0,
      roundMicros: 1_000_000 })).toMatchObject({ code: "no-work" });
    expect(marketingServicePrice({ ...base, multiplier: 0,
      workMicros: 1_000_000, roundMicros: 1_000_000 }))
      .toMatchObject({ ok: false });
  });
  it("a round with no cost is refused: the round is always sold", () => {
    expect(marketingServicePrice({ ...base, workMicros: 1_000_000,
      roundMicros: 0 })).toMatchObject({ ok: false });
  });
});

describe("change price", () => {
  it("is cost times five up to AED 10, with no rounds line", () => {
    expect(marketingChangePrice({ ...base, workMicros: 10_000_000 }))
      .toMatchObject({ ok: true, price: "190.00" });
    expect(marketingChangePrice({ ...base, workMicros: 0 }))
      .toMatchObject({ code: "no-work" });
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
  it("a new direction is a change order, not a revision", () => {
    expect(chk([{ target: "logo-primary",
      change: "we want a new direction with a lion" }]))
      .toMatchObject({ verdict: "change-order",
        outside: ["logo-primary"] });
  });
  it("no round left: no revision", () => {
    expect(chk([{ target: "logo-primary",
      change: "make the arabic letters larger please" }], 0).verdict)
      .toBe("no-round");
  });
});
