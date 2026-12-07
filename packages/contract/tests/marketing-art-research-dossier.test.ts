import { describe, expect, it } from "vitest";
import { MarketingResearchDossier } from
  "../src/marketing-art-research-dossier";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("research-dossier");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingResearchDossier, withPath(good, p, v));

describe("research-dossier", () => {
  it("accepts the pack's example", () => {
    const r = MarketingResearchDossier.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing binding limit", "body.summary.bindingLimit", undefined],
    ["a product price that is a number",
      "body.companyOffer.products.0.priceAed", 290],
    ["a grade outside the four", "body.funnelBaseline.stages.0.grade",
      "guessed"],
    ["a segment choice outside the list",
      "body.audience.segments.0.choice", "primary"],
    ["an index of eleven months", "body.marketDemand.seasonality." +
      "monthlyIndex", [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });

  it("rejects two findings, at the list", () => {
    const two = good.body.summary.findings.slice(0, 2);
    expect(path("body.summary.findings", two))
      .toBe("body.summary.findings");
  });

  it("rejects a volume whose low end is above its high end", () => {
    const row = { ...good.body.marketDemand.searchDemand[0],
      low: 900, high: 100 };
    expect(path("body.marketDemand.searchDemand.0", row))
      .toBe("body.marketDemand.searchDemand.0.high");
  });

  it("rejects a sign-off by the wrong agent, at its path", () => {
    const signed = withPath(good, "envelope.signOff",
      { by: "managing-director", date: "2026-12-09" });
    expect(firstIssuePath(MarketingResearchDossier, signed))
      .toBe("envelope.signOff.by");
  });
});

describe("research-dossier: client-only values may be not known", () => {
  const nk = { notKnown: "The owner states it", askedOf: "the owner" };
  const fields = [
    "body.summary.goalArithmetic.date",
    "body.summary.goalArithmetic.monthlyBudget",
    "body.summary.bindingLimit",
    "body.companyOffer.products.0.priceAed",
    "body.companyOffer.products.0.contributionAed",
    "body.companyOffer.capacityLimits.0.limit",
    "body.funnelBaseline.stages.0.volume",
    "body.funnelBaseline.stages.0.rate",
    "body.claimsLimits.approval.leadTime",
    "body.claimsLimits.claimSignOff",
    "body.claimsLimits.complianceOwner",
  ];
  it.each(fields)("takes not known, with who is asked, at %s", (p) => {
    expect(path(p, nk)).toBe("");
  });
  it.each(fields)("refuses a not known with no one asked at %s", (p) => {
    expect(path(p, { notKnown: nk.notKnown })).not.toBe("");
  });
});

