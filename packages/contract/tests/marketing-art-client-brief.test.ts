import { describe, expect, it } from "vitest";
import { MarketingClientBrief } from "../src/marketing-art-client-brief";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("client-brief");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingClientBrief, withPath(good, p, v));

describe("client-brief", () => {
  it("accepts the pack's example", () => {
    const r = MarketingClientBrief.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });

  it("puts an account linked from the site to the client", () => {
    const row = "body.channelsAndHistory.accounts.0";
    const at = `${row}.confirmation`;
    expect(path(at, undefined)).toBe(at);
    expect(path(`${row}.origin`, undefined)).toBe(at);
    expect(path(at, "not-the-clients")).toBe("");
    expect(path(`${row}.origin`, "seen-once")).toBe(`${row}.origin`);
  });

  it.each([
    ["a missing cost ceiling",
      "body.goalTargetCeilingLeadDefinition.costCeiling", undefined],
    ["a media budget that is not Money", "body.budget.mediaMonthly",
      "25000"],
    ["a competitor kind outside the list", "body.competitors.0.kind",
      "friend"],
    ["a verdict outside the list", "body.budget.verdict", "conditional"],
    ["an evidence word outside the three", "body.competitors.0.evidence",
      "Search"],
    ["a source of claims outside the three",
      "body.customers.sourceOfClaims", "told"],
    ["no one named as having stated the claims",
      "body.customers.statedBy", []],
    ["a person stated with no role",
      "body.customers.statedBy.0.role", undefined],
    ["a VAT basis outside the list", "body.budget.vatBasis", "in"],
    ["no day-to-day language",
      "body.people.dayToDayContact.languages", []],
    ["a tracking class outside the list",
      "body.baseline.numbers.0.trackingClass", "ok"],
    ["buyer versus user as a yes", "body.customers.buyerVersusUser",
      "yes"],
    ["a target date that is not a date",
      "body.goalTargetCeilingLeadDefinition.targetDate", "June 2027"],
    ["a missing capacity ceiling",
      "body.goalTargetCeilingLeadDefinition.capacityCeiling", undefined],
    ["an author who is not the producer", "envelope.author",
      "copywriter"],
    ["an owner who is a bare name", "envelope.openItems.0.owner",
      "Faisal"],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });

  it("rejects a not-known without its how, at the how", () => {
    expect(path("body.snapshot.phone", { notKnown: "" }))
      .toBe("body.snapshot.phone.notKnown");
  });
  it("accepts a not-known with its how, where the template allows", () => {
    const v = { notKnown: "The analyst copies it from the footer" };
    expect(path("body.snapshot.phone", v)).toBe("");
    expect(path("body.snapshot.licenceNumber", v)).toBe("");
  });
  it("accepts a category with no site address", () => {
    const v = { notApplicable: "A category" };
    expect(path("body.competitors.2.siteAddress", v)).toBe("");
  });
  it("accepts 'none' for conversion events", () => {
    expect(path("body.channelsAndHistory.conversionEvents", "none"))
      .toBe("");
  });

  describe("the optional business-understanding fields", () => {
    const fields: [string, unknown][] = [
      ["body.snapshot.businessModel", "Clinic fees; repeat programmes"],
      ["body.snapshot.revenueDrivers", ["Consultations", "Programmes"]],
      ["body.offerAndSalesProcess.offerTerms", {
        eligibility: "Adults; a doctor decides",
        limits: "One offer a patient",
        commercialTerms: "Paid in full at booking",
      }],
      ["body.offerAndSalesProcess.competitivePosition",
        "Mid-priced; doctor-led"],
      ["body.offerAndSalesProcess.categoryConventions",
        "Clinics show a doctor's face and credentials"],
      ["body.brandAndAssets.reputation", "4.3 from 212 reviews"],
      ["body.brandAndAssets.strategicPriorities", ["Fill weekday slots"]],
      ["body.brandAndAssets.forbiddenClaims", ["No cure claims"]],
    ];
    it.each(fields)("accepts %s, and accepts its absence", (p, v) => {
      expect(path(p, v)).toBe("");
      expect(path(p, undefined)).toBe("");
    });
    it.each([
      ["an empty revenue-driver list", "body.snapshot.revenueDrivers", []],
      ["an offer-terms object missing a part",
        "body.offerAndSalesProcess.offerTerms", { eligibility: "x" }],
      ["a forbidden claim that is empty",
        "body.brandAndAssets.forbiddenClaims", [""]],
    ])("rejects %s", (_n, p, v) => {
      expect(path(p, v).startsWith(p)).toBe(true);
    });
  });
});
