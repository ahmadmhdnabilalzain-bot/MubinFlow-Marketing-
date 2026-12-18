import { describe, expect, it } from "vitest";
import { MarketingClientBrief } from "../src/marketing-art-client-brief";
import { marketingKnownValue } from "../src/marketing-fields";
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

  describe("not known, where a number is asked of a new client", () => {
    const nk = { notKnown: "The client's last twelve months of invoices",
      askedOf: "Faisal, the decision-maker" };
    const numbers = [
      "body.goalTargetCeilingLeadDefinition.baselineValue",
      "body.goalTargetCeilingLeadDefinition.targetValue",
      "body.goalTargetCeilingLeadDefinition.targetDate",
      "body.goalTargetCeilingLeadDefinition.costCeiling",
      "body.goalTargetCeilingLeadDefinition.valueFirstVisit",
      "body.goalTargetCeilingLeadDefinition.valueTwelveMonth",
      "body.goalTargetCeilingLeadDefinition.closeRates.0.rate",
      "body.budget.mediaMonthly",
      "body.budget.agencyFee",
      "body.budget.resultsBoughtAtCeiling.results",
      "body.budget.extraResultsNeeded.results",
      "body.budget.coverage.value",
      "body.budget.verdict",
      "body.offerAndSalesProcess.marginPercent",
      "body.offerAndSalesProcess.responseTime.typical",
      "body.people.approver.turnaroundWorkingDays",
    ];
    it.each(numbers)("takes not known at %s", (p) => {
      expect(path(p, nk)).toBe("");
    });
    it.each(numbers)("refuses a not known with no one asked at %s", (p) => {
      const bad = { notKnown: nk.notKnown };
      const top = p.startsWith("body.people.approver")
        ? "body.people.approver" : p;
      expect(path(p, bad).startsWith(top)).toBe(true);
    });
    it("refuses a placeholder zero's stand-in text", () => {
      expect(path("body.budget.mediaMonthly", "placeholder"))
        .toBe("body.budget.mediaMonthly");
    });
    it("never reads a not known as zero", () => {
      expect(marketingKnownValue(nk)).toBeUndefined();
      expect(marketingKnownValue("0.00")).toBe("0.00");
      expect(marketingKnownValue(0)).toBe(0);
    });
  });

  describe("an assumed value, graded and never the client's word", () => {
    const G = "body.goalTargetCeilingLeadDefinition";
    const mark = { basis: "Benchmark for clinics, UAE, pack source",
      source: "skills/measurement/benchmarks.md", date: "2026-12-01" };
    const fields: [string, unknown][] = [
      [`${G}.baselineValue`, 40], [`${G}.targetValue`, 60],
      [`${G}.targetDate`, "2027-06-30"], [`${G}.costCeiling`, "90.00"],
      ["body.budget.mediaMonthly", "9000.00"],
      ["body.budget.agencyFee", "3000.00"],
    ];
    it.each(fields)("takes an assumed value at %s", (p, v) => {
      expect(path(p, { assumed: v, ...mark })).toBe("");
    });
    it.each(fields)("refuses an assumption with no basis at %s", (p, v) => {
      const bad = { assumed: v, source: mark.source, date: mark.date };
      expect(path(p, bad).startsWith(p)).toBe(true);
    });
    it("refuses an assumption with no dated source", () => {
      const p = "body.budget.mediaMonthly";
      expect(path(p, { assumed: "9000.00", basis: mark.basis })
        .startsWith(p)).toBe(true);
    });
    it("never reads an assumed value as known", () => {
      expect(marketingKnownValue({ assumed: "9000.00", ...mark }))
        .toBeUndefined();
    });
    it("does not take an assumed payer or approver", () => {
      const v = { assumed: "client-card", ...mark };
      expect(path("body.budget.platformPayer", v))
        .toBe("body.budget.platformPayer");
    });
  });

  describe("the offer records stock, and the business a paragraph", () => {
    const at = "body.offerAndSalesProcess.heroStock";
    const row = { product: "Infant sleep basket", inStock: false,
      source: "the store's stock sheet", date: "2026-12-10" };
    it("takes a stock row with its source and date", () => {
      expect(path(at, [row])).toBe("");
      expect(path(at, undefined)).toBe("");
    });
    it("refuses a stock row with no date", () => {
      expect(path(at, [{ ...row, date: undefined }]).startsWith(at))
        .toBe(true);
    });
    it("takes a stock row for a business that sells no goods", () => {
      expect(path(at, { notApplicable: "Services only" })).toBe("");
    });
    it("takes a business of a short paragraph", () => {
      const para = "An online store for baby products in the UAE. ".repeat(
        12).trim();
      expect(path("body.snapshot.business", para)).toBe("");
    });
  });

  it("rejects a not-known without its how, at the how", () => {
    expect(path("body.snapshot.phone",
      { notKnown: "", askedOf: "Faisal" }))
      .toBe("body.snapshot.phone.notKnown");
  });
  it("accepts a not-known with its how, where the template allows", () => {
    const v = { notKnown: "The analyst copies it from the footer",
      askedOf: "the marketing analyst" };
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

describe("client-brief: stored briefs replay (am-13)", () => {
  // The counted-line rule is made at the make gate, not here: a brief
  // signed before the rule must still open.
  it("accepts a counted service line and hero stock row", () => {
    const line = "body.snapshot.serviceLines.0";
    expect(path(line, "Six sector products (coming soon)")).toBe("");
    const at = "body.offerAndSalesProcess.heroStock";
    const row = { product: "3 packages", inStock: false,
      source: "the store's stock sheet", date: "2026-12-10" };
    expect(path(at, [row])).toBe("");
  });
});
