import { describe, expect, it } from "vitest";
import {
  marketingPreflightClaims, marketingPreflightOffers, marketingPreflightPolicy,
  marketingPreflightRun,
} from "../../src/marketing";

const today = "2026-12-10";
const rules = (r: unknown) => (r as { findings: { rule: string }[] })
  .findings.map((f) => f.rule);
const outcome = (r: unknown) => (r as { outcome: string }).outcome;
const reasons = (r: unknown) => (r as { findings: { reason: string }[] })
  .findings.map((f) => f.reason).join(" | ");

const refund = { kind: "refund", source: "shop terms page",
  recordedOn: "2026-12-01", faultyOnly: true, withinDays: 3,
  text: "Refunds are given for faulty items only, within 3 days." };

describe("promises against the client's own terms", () => {
  it("holds a money back guarantee when the refund is faulty-only", () => {
    const r = marketingPreflightOffers({ text: "Money Back Guarantee",
      today, terms: [refund] });
    expect(outcome(r)).toBe("hold");
    expect(rules(r)).toContain("promise-beyond-terms");
    expect(reasons(r)).toContain("money back guarantee");
    expect(reasons(r)).toContain("faulty items only");
  });
  it("holds a satisfaction guarantee the same way, in Arabic too", () => {
    expect(rules(marketingPreflightOffers({
      text: "Satisfaction guarantee on every basket", today,
      terms: [refund] }))).toContain("promise-beyond-terms");
    expect(rules(marketingPreflightOffers({ text: "ضمان استرجاع المال",
      today, terms: [refund] }))).toContain("promise-beyond-terms");
  });
  it("holds a longer window than the terms allow", () => {
    const t = { ...refund, faultyOnly: false };
    expect(rules(marketingPreflightOffers({
      text: "30-day refund", today, terms: [t] })))
      .toContain("promise-beyond-terms");
    expect(outcome(marketingPreflightOffers({
      text: "Refund within 3 days", today, terms: [t] }))).toBe("pass");
  });
  it("holds wording with no terms on record: terms needed", () => {
    const r = marketingPreflightOffers({
      text: "Money back guarantee", today });
    expect(rules(r)).toEqual(["terms-needed"]);
    expect(rules(marketingPreflightOffers({ text: "Easy returns",
      today, terms: [] }))).toEqual(["terms-needed"]);
  });
  it("needs the right kind of terms", () => {
    const d = { kind: "delivery", source: "s", recordedOn: "2026-12-01",
      text: "Delivery in 3 to 5 days.", deliveryDays: 5 };
    expect(rules(marketingPreflightOffers({ text: "Full refund",
      today, terms: [d] }))).toEqual(["terms-needed"]);
  });
  it("holds delivery faster than the terms, and free delivery that "
    + "has conditions", () => {
    const d = { kind: "delivery", source: "s", recordedOn: "2026-12-01",
      text: "Delivery in 3 to 5 days; free over AED 200.",
      deliveryDays: 5, freeDelivery: "conditional" };
    const r = marketingPreflightPolicy({
      text: "Same day delivery. Free delivery.", today, terms: [d] });
    expect(rules(r)).toEqual(["promise-beyond-terms",
      "promise-beyond-terms"]);
    expect(outcome(marketingPreflightPolicy({
      text: "Delivered in 3-5 days. Free delivery over AED 200.",
      today, terms: [d] }))).toBe("pass");
  });
  it("holds a warranty longer than the terms", () => {
    const w = { kind: "warranty", source: "s", recordedOn: "2026-12-01",
      text: "12 months against defects.", warrantyMonths: 12 };
    expect(rules(marketingPreflightPolicy({ text: "2 year warranty",
      today, terms: [w] }))).toEqual(["promise-beyond-terms"]);
    expect(rules(marketingPreflightPolicy({ text: "Lifetime warranty",
      today, terms: [w] }))).toEqual(["promise-beyond-terms"]);
    expect(outcome(marketingPreflightPolicy({ text: "1 year warranty",
      today, terms: [w] }))).toBe("pass");
    expect(rules(marketingPreflightPolicy({ text: "1 year warranty",
      today }))).toEqual(["terms-needed"]);
  });
  it("passes plain copy and a promise the terms support", () => {
    expect(outcome(marketingPreflightOffers({ text: "New baskets",
      today }))).toBe("pass");
    expect(outcome(marketingPreflightOffers({
      text: "Refund if faulty, within 3 days", today,
      terms: [refund] }))).toBe("pass");
  });
  it("holds terms with a future or missing record, and sends old "
    + "terms to a person", () => {
    const bad = marketingPreflightOffers({ text: "Full refund", today,
      terms: [{ ...refund, recordedOn: "2027-01-01" }] });
    expect(rules(bad)).toContain("terms-record-invalid");
    const old = marketingPreflightOffers({ text: "Refund if faulty",
      today, terms: [{ ...refund, recordedOn: "2025-01-01" }] });
    expect(outcome(old)).toBe("person");
    expect(rules(old)).toContain("terms-out-of-date");
    expect(outcome(marketingPreflightOffers({ text: "Full refund",
      today, terms: [{ kind: "refund" }] }))).toBe("hold");
  });
  it("holds a plain guarantee beside a limiting refund policy", () => {
    for (const text of ["Guaranteed freshness, or else", "100% guarantee",
      "ضمان على كل سلة"]) {
      const r = marketingPreflightOffers({ text, today, terms: [refund] });
      expect(rules(r)).toContain("promise-beyond-terms");
      expect(reasons(r)).toContain("faulty items only");
    }
    expect(rules(marketingPreflightOffers({ text: "Our guarantee",
      today }))).toEqual(["terms-needed"]);
  });
  it("passes a stated, limited warranty that the terms support", () => {
    const w = { kind: "warranty", source: "s", recordedOn: "2026-12-01",
      text: "12 months against defects.", warrantyMonths: 12 };
    const t = { today, terms: [refund, w] };
    expect(outcome(marketingPreflightOffers({
      text: "1-year manufacturer warranty", ...t }))).toBe("pass");
    expect(outcome(marketingPreflightPolicy({
      text: "1-year manufacturer guarantee", ...t }))).toBe("pass");
    expect(rules(marketingPreflightPolicy({
      text: "3-year manufacturer guarantee", ...t })))
      .toEqual(["promise-beyond-terms"]);
  });
  it("lets a marked quote of the client's badge pass", () => {
    const quote = "Client material: the site shows a Money Back "
      + "Guarantee badge.";
    expect(outcome(marketingPreflightOffers({ text: quote, today,
      terms: [refund] }))).toBe("pass");
    expect(rules(marketingPreflightOffers({ today, terms: [refund],
      text: "The site shows a Money Back Guarantee badge." })))
      .toContain("promise-beyond-terms");
    expect(rules(marketingPreflightOffers({ today, terms: [refund],
      text: "Client material: Money Back Guarantee for you." })))
      .toContain("promise-beyond-terms");
  });
  it("treats origin and invitation uses of first as no claim", () => {
    for (const text of ["The first one we made", "Our first basket",
      "Be the first to know"])
      expect(outcome(marketingPreflightClaims({ text, today })))
        .toBe("pass");
    for (const text of ["The first and only", "First ever basket"])
      expect(outcome(marketingPreflightClaims({ text, today })))
        .toBe("hold");
  });
  it("reads save as keeping a post, not an offer, in both languages", () => {
    for (const text of ["Save this for later.", "Save it", "Save for later",
      "احفظوه لاحقًا", "احفظ المنشور"])
      expect(outcome(marketingPreflightOffers({ text, today })))
        .toBe("pass");
    for (const text of ["Save 20%", "Save AED 100", "Save up to 20% today",
      "وفّر 20%", "وفر 100 درهم", "خصم 20%"])
      expect(rules(marketingPreflightOffers({ text, today })))
        .toContain("offer-without-record");
  });
  it("runs through the whole pre-flight run", () => {
    const r = marketingPreflightRun({ kind: "post", today,
      text: "Money back guarantee", terms: [refund] });
    expect(outcome(r)).toBe("hold");
  });
});
