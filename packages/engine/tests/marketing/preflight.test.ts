import { describe, expect, it } from "vitest";
import {
  marketingPreflightClaims, marketingPreflightConsent,
  marketingPreflightEndorsement, marketingPreflightOffers,
  marketingPreflightPolicy, marketingPreflightRun,
  MARKETING_BANNED_SECTORS, MARKETING_DISCLOSURES,
  MARKETING_FINANCE, MARKETING_HEALTH, MARKETING_SUPERLATIVES,
  MARKETING_OFFER_WORDS, MARKETING_APPROVAL_SECTORS,
  MARKETING_NO_EVIDENCE, MARKETING_PERSON_SECTORS,
} from "../../src/marketing";

const today = "2026-12-10";
const rules = (r: unknown) => (r as { findings: { rule: string }[] })
  .findings.map((f) => f.rule);
const outcome = (r: unknown) => (r as { outcome: string }).outcome;

describe("the word lists", () => {
  it("give every entry a source and a language", () => {
    const all = [MARKETING_SUPERLATIVES, MARKETING_HEALTH,
      MARKETING_FINANCE, MARKETING_NO_EVIDENCE, MARKETING_OFFER_WORDS,
      MARKETING_DISCLOSURES, MARKETING_BANNED_SECTORS,
      MARKETING_APPROVAL_SECTORS, MARKETING_PERSON_SECTORS].flat();
    for (const e of all) {
      expect(e.source.length).toBeGreaterThan(5);
      expect(["en", "ar"]).toContain(e.lang);
    }
    for (const l of [MARKETING_SUPERLATIVES, MARKETING_HEALTH,
      MARKETING_DISCLOSURES, MARKETING_BANNED_SECTORS]) {
      expect(l.some((e) => e.lang === "ar")).toBe(true);
      expect(l.some((e) => e.lang === "en")).toBe(true);
    }
  });
});

describe("the claims gate", () => {
  it("passes plain copy and says it is not a finding of legality", () => {
    const r = marketingPreflightClaims({ text: "Fresh roast, posted "
      + "Tuesday.", today });
    expect(outcome(r)).toBe("pass");
    expect((r as { note: string }).note).toContain("not a finding");
  });
  it("holds a superlative with no evidence, with its place", () => {
    const r = marketingPreflightClaims({ text: "The best coffee in "
      + "Dubai", today }) as { findings: { place?: { excerpt: string } }[] };
    expect(outcome(r)).toBe("hold");
    expect(r.findings[0]!.place!.excerpt).toBe("the best");
  });
  it("clears a claim with live evidence and holds an expired one", () => {
    const ev = (expiresOn: string) => [{ wording: "best coffee in Dubai",
      topic: "superlative", source: "2026 survey", checkedBy: "Sam",
      expiresOn }];
    const text = "The best coffee in Dubai";
    expect(outcome(marketingPreflightClaims({ text, today,
      evidence: ev("2027-06-01") }))).toBe("pass");
    const old = marketingPreflightClaims({ text, today,
      evidence: ev("2026-06-01") });
    expect(rules(old)).toContain("superlative-evidence-expired");
  });
  it("finds Arabic superlatives, with or without the article", () => {
    expect(outcome(marketingPreflightClaims({
      text: "الأفضل في دبي", today }))).toBe("hold");
    expect(outcome(marketingPreflightClaims({
      text: "هذا مضمون ١٠٠٪", today }))).toBe("hold");
  });
  it("holds a figure that is not a price cut", () => {
    expect(rules(marketingPreflightClaims({ text: "98% of customers "
      + "agree", today }))).toContain("number-without-evidence");
    expect(outcome(marketingPreflightClaims({ text: "20% off today",
      today }))).toBe("pass");
  });
  it("holds health and finance words without evidence", () => {
    expect(rules(marketingPreflightClaims({ text: "Detox and lose "
      + "weight", today }))).toContain("health-without-evidence");
    expect(rules(marketingPreflightClaims({ text: "Invest with us",
      today }))).toContain("finance-without-evidence");
  });
  it("sends guaranteed returns to a person, evidence or none", () => {
    const text = "Guaranteed returns of 12 percent";
    const r = marketingPreflightClaims({ text, today, evidence: [{
      wording: "guaranteed returns", topic: "finance", source: "x",
      checkedBy: "Sam", expiresOn: "2027-01-01" }] });
    expect(rules(r)).toContain("claim-needs-evidence");
  });
  it("refuses input that does not fit", () => {
    const r = marketingPreflightClaims({ text: 5, today });
    expect(r).toMatchObject({ ok: false, code: "invalid-input" });
  });
});

describe("the claims gate for baby and child products", () => {
  const run = (text: string, extra: object = {}) =>
    marketingPreflightClaims({ text, today, ...extra });
  const held = [
    ["The safest sleep for your newborn. Doctor approved.",
      ["safety-without-evidence", "endorsement-without-evidence"]],
    ["Safe sleep for your newborn.", ["safety-without-evidence"]],
    ["Paediatrician approved basket.", ["endorsement-without-evidence"]],
    ["Reduces the risk of SIDS.", ["risk-reduction-without-evidence"]],
    ["Meets all safety standards.", ["safety-without-evidence"]],
  ] as const;
  for (const [text, want] of held) {
    it(`holds "${text}", naming the evidence needed`, () => {
      const r = run(text) as { findings: { rule: string;
        reason: string }[] };
      expect(outcome(r)).toBe("hold");
      for (const w of want) expect(rules(r)).toContain(w);
      expect(r.findings.every((f) => f.reason.includes("needs"))).toBe(true);
    });
  }
  it("passes an ordinal first, holds the first and first ever", () => {
    expect(outcome(run("Made for the first weeks"))).toBe("pass");
    expect(outcome(run("Kind to skin in the first year"))).toBe("pass");
    expect(outcome(run("Ready for her first birthday"))).toBe("pass");
    expect(outcome(run("The first basket of its kind"))).toBe("hold");
    expect(outcome(run("A first ever for Dubai"))).toBe("hold");
  });
  it("raises the level for children: weak words hold there only", () => {
    expect(outcome(run("Organic cotton throw"))).toBe("pass");
    expect(outcome(run("Organic cotton for your baby"))).toBe("hold");
    expect(outcome(run("Organic cotton", { audience: "babies-children" })))
      .toBe("hold");
  });
  it("clears a claim with live evidence", () => {
    const evidence = [{ wording: "meets all safety standards",
      topic: "safety", source: "report 12", checkedBy: "Sam",
      expiresOn: "2027-06-01" }];
    expect(outcome(run("Meets all safety standards.", { evidence })))
      .toBe("pass");
  });
  it("holds the Arabic forms", () => {
    expect(outcome(run("نوم آمن لطفلك"))).toBe("hold");
    expect(outcome(run("موصى به من الأطباء"))).toBe("hold");
    expect(outcome(run("يقلل خطر متلازمة موت الرضيع المفاجئ")))
      .toBe("hold");
  });
});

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

describe("the endorsement gate", () => {
  const permit = { number: "AP-1", expiresOn: "2027-03-01" };
  it("passes an unpaid post", () => {
    expect(outcome(marketingPreflightEndorsement({ text: "Loved it",
      today, return: "none" }))).toBe("pass");
  });
  it("accepts any clear wording and never prescribes one", () => {
    for (const text of ["#ad Loved it", "برعاية القهوة", "Sponsored: "
      + "loved it", "Paid partnership with Acme"]) {
      expect(outcome(marketingPreflightEndorsement({ text, today,
        return: "paid", permit }))).toBe("pass");
    }
  });
  it("holds a paid post with no disclosure and no permit", () => {
    const r = marketingPreflightEndorsement({ text: "Loved it", today,
      return: "paid" });
    expect(rules(r)).toEqual(["disclosure-missing", "permit-missing"]);
  });
  it("accepts a platform label and holds an expired permit", () => {
    const r = marketingPreflightEndorsement({ text: "Loved it", today,
      return: "gifted", labelOutsideText: true,
      permit: { number: "AP-1", expiresOn: "2026-11-01" } });
    expect(rules(r)).toEqual(["permit-expired"]);
  });
  it("reads a buried disclosure and holds an unknown return", () => {
    const text = `${"Loved it. ".repeat(20)}#ad`;
    expect(outcome(marketingPreflightEndorsement({ text, today,
      return: "paid", permit }))).toBe("read");
    expect(outcome(marketingPreflightEndorsement({ text: "#ad", today,
      return: "unknown", permit }))).toBe("hold");
  });
  it("asks no permit of a creator promoting their own products", () => {
    expect(outcome(marketingPreflightEndorsement({ text: "#ad mine",
      today, return: "paid", ownProducts: true }))).toBe("pass");
  });
});

describe("the consent gate", () => {
  const record = { identity: "a@b.ae", capturedOn: "2026-10-01",
    wording: "Send me offers", source: "checkout" };
  const ok = { today, channel: "email", basis: "opt-in", record,
    withdrawnRemoved: true, unsubscribeInPiece: true };
  it("passes a recorded opt-in with an unsubscribe", () => {
    expect(outcome(marketingPreflightConsent(ok))).toBe("pass");
  });
  it("holds a bought list and a half-filled record", () => {
    expect(rules(marketingPreflightConsent({ ...ok,
      basis: "purchased" }))).toContain("no-usable-basis");
    const r = marketingPreflightConsent({ ...ok, record: {
      capturedOn: "2026-10-01" } });
    expect(rules(r)).toEqual(["consent-record-incomplete"]);
  });
  it("holds a missing unsubscribe and withdrawn contacts", () => {
    const r = marketingPreflightConsent({ ...ok,
      unsubscribeInPiece: false, withdrawnRemoved: undefined });
    expect(rules(r)).toEqual(["withdrawn-not-removed", "no-unsubscribe"]);
  });
  it("holds an SMS or WhatsApp send outside 09:00 to 18:00", () => {
    for (const channel of ["sms", "whatsapp"]) {
      const at = (sendTime: string) => outcome(
        marketingPreflightConsent({ ...ok, channel, sendTime,
          record: { ...record, channel } }));
      expect([at("08:59"), at("09:00"), at("17:59"), at("18:00")])
        .toEqual(["hold", "pass", "pass", "hold"]);
    }
    expect(rules(marketingPreflightConsent({ ...ok, channel: "sms",
      record: { ...record, channel: "sms" } })))
      .toContain("send-time-missing");
  });
  it("widens to 07:00 to 21:00, never beyond, confirmed in writing",
    () => {
      const at = (sendTime: string) => outcome(marketingPreflightConsent({
        ...ok, channel: "sms", record: { ...record, channel: "sms" },
        sendTime, widerWindowConfirmed: true }));
      expect([at("06:59"), at("07:00"), at("20:59"), at("21:00")])
        .toEqual(["hold", "pass", "pass", "hold"]);
    });
  it("holds customers and event contacts until the record is on file", () => {
    expect(outcome(marketingPreflightConsent({ ...ok,
      basis: "existing-customer" }))).toBe("hold");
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

describe("the run", () => {
  it("passes a plain post", () => {
    const r = marketingPreflightRun({ kind: "post", text: "New beans "
      + "in store", today }) as { outcome: string; gates: unknown[] };
    expect(r.outcome).toBe("pass");
    expect(r.gates).toHaveLength(3);
  });
  it("holds a creator post given no endorsement facts", () => {
    const r = marketingPreflightRun({ kind: "creator-post",
      text: "Loved it", today });
    expect(outcome(r)).toBe("hold");
    expect((r as { gates: { findings: { rule: string }[] }[] }).gates
      .flatMap((g) => g.findings.map((x) => x.rule))).toContain(
      "facts-missing");
  });
  it("holds a message with no consent facts, and runs the gate with "
    + "them", () => {
    expect(outcome(marketingPreflightRun({ kind: "message",
      text: "Hello", today }))).toBe("hold");
    const r = marketingPreflightRun({ kind: "message", text: "Hello",
      today, consent: { channel: "email", basis: "opt-in",
        record: { identity: "x", capturedOn: "2026-10-01", wording: "w",
          source: "s" }, withdrawnRemoved: true,
        unsubscribeInPiece: true } });
    expect(outcome(r)).toBe("pass");
  });
  it("lets a hold win over a person", () => {
    const r = marketingPreflightRun({ kind: "ad", today,
      text: "The best raffle, 30% off" });
    expect(outcome(r)).toBe("hold");
  });
  it("refuses an input with an unknown kind", () => {
    expect(marketingPreflightRun({ kind: "tweet", text: "x", today }))
      .toMatchObject({ ok: false });
  });
});
