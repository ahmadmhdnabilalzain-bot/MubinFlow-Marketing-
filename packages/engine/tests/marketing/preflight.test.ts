import { describe, expect, it } from "vitest";
import {
  
  marketingPreflightOffers,
  marketingPreflightPolicy, 
  MARKETING_BANNED_SECTORS, MARKETING_DISCLOSURES,
  
  MARKETING_OFFER_WORDS, MARKETING_APPROVAL_SECTORS,
  MARKETING_PERSON_SECTORS,
} from "../../src/marketing";

const today = "2026-12-10";
const rules = (r: unknown) => (r as { findings: { rule: string }[] })
  .findings.map((f) => f.rule);
const outcome = (r: unknown) => (r as { outcome: string }).outcome;




describe("the offers gate", () => {
  const offer = { price: "AED 99", termsShown: true, endsOn: "2026-12-31" };
  it("passes a piece with no offer words", () => {
    expect(outcome(marketingPreflightOffers({ text: "New beans",
      today }))).toBe("pass");
  });
  it("holds an offer with no record", () => {
    expect(rules(marketingPreflightOffers({ text: "30% off all beans",
      today }))).toEqual(["offer-without-record"]);
  });
  it("passes a complete offer", () => {
    expect(outcome(marketingPreflightOffers({ text: "Save, only AED 99",
      today, offer }))).toBe("pass");
  });
  it("holds a missing price, terms and end date", () => {
    const r = marketingPreflightOffers({ text: "Big sale", today,
      offer: {} });
    expect(rules(r)).toEqual(["offer-price-not-shown",
      "offer-terms-not-shown", "offer-end-date-missing"]);
  });
  it("holds an ended offer and accepts stock in place of a date", () => {
    expect(rules(marketingPreflightOffers({ text: "Sale AED 5", today,
      offer: { ...offer, endsOn: "2026-12-01" } }))).toContain(
      "offer-ended");
    expect(outcome(marketingPreflightOffers({
      text: "Sale AED 5 while stock lasts", today,
      offer: { price: "AED 5", termsShown: true, stockCount: 40 },
    }))).toBe("pass");
  });
  it("holds an earlier price with no record, in Arabic too", () => {
    expect(rules(marketingPreflightOffers({ text: "خصم 99 درهم بدلا "
      + "من 150 درهم", today, offer }))).toContain(
      "earlier-price-not-recorded");
  });
});



describe("the policy gate", () => {
  it("passes ordinary copy", () => {
    expect(outcome(marketingPreflightPolicy({ text: "New beans",
      today }))).toBe("pass");
  });
  it("holds a banned sector in either language", () => {
    expect(rules(marketingPreflightPolicy({ text: "Cheap vodka night",
      today }))).toEqual(["banned-sector"]);
    expect(outcome(marketingPreflightPolicy({ text: "عرض الشيشة",
      today }))).toBe("hold");
  });
  it("turns a banned sector into a read with a written "
    + "exception", () => {
    const r = marketingPreflightPolicy({ text: "wine list", today,
      exceptions: [{ sector: "alcohol", by: "Director" }] });
    expect(outcome(r)).toBe("read");
  });
  it("holds a sector until its approval is on record and in date", () => {
    const text = "Villa for sale";
    expect(rules(marketingPreflightPolicy({ text, today }))).toEqual([
      "approval-missing"]);
    const a = { sector: "real-estate", authority: "RERA", ref: "R-9" };
    expect(outcome(marketingPreflightPolicy({ text, today,
      approvals: [a] }))).toBe("pass");
    expect(rules(marketingPreflightPolicy({ text, today, approvals: [{
      ...a, expiresOn: "2026-01-01" }] }))).toEqual(["approval-expired"]);
  });
  it("uses the client record when the words do not show the sector", () => {
    expect(rules(marketingPreflightPolicy({ text: "Book today", today,
      declaredSectors: ["health"] }))).toEqual(["approval-missing"]);
  });
  it("needs an adult audience for weight loss", () => {
    const text = "Weight loss plan";
    expect(rules(marketingPreflightPolicy({ text, today,
      audienceMinAge: 16 }))).toContain("weight-loss-audience-age");
    expect(rules(marketingPreflightPolicy({ text, today,
      audienceMinAge: 18 }))).not.toContain("weight-loss-audience-age");
  });
  it("sends gambling to a blind reader", () => {
    expect(outcome(marketingPreflightPolicy({ text: "Win in our raffle",
      today }))).toBe("read");
  });
});

