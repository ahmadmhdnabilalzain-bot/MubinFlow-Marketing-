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
