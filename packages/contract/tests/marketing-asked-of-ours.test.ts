// In the dossier and the strategy, who is asked for a figure not yet
// known is a seat of ours, never the client (5dq).
import { describe, expect, it } from "vitest";
import { MarketingStrategy } from
  "../src/marketing-art-marketing-strategy";
import { MarketingResearchDossier } from
  "../src/marketing-art-research-dossier";
import { loadFixture, withPath } from "./marketing-fixture";

const CASES = [
  [MarketingResearchDossier, "research-dossier",
    "body.summary.goalArithmetic.monthlyBudget"],
  [MarketingResearchDossier, "research-dossier",
    "body.companyOffer.capacityLimits.0.limit"],
  [MarketingStrategy, "marketing-strategy",
    "body.budgetAndForecast.contributionPerSale"],
] as const;

describe.each(CASES)("%#. who is asked", (schema, name, path) => {
  // a provisional document carries no client approval
  const { clientApproval: _a, ...envelope } = loadFixture(name).envelope;
  const takes = (askedOf: string) => schema.safeParse(withPath(
    { ...loadFixture(name), envelope: { ...envelope,
      provisional: [{ field: "figures", basis: "not yet known",
        owner: "account-manager" }] } }, path,
    { notKnown: "the books of last year", askedOf })).success;

  it("takes a seat of ours", () => {
    expect(takes("account-manager")).toBe(true);
  });
  it.each(["the owner", "client-owner", "the client", "Faisal"])(
    "refuses %s", (who) => { expect(takes(who)).toBe(false); });
});
