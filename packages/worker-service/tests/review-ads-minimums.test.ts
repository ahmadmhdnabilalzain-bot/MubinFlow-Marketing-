// What the till takes, the build must start: the smallest budget the
// ads form accepts for a platform is never one the plan then refuses.
import {
  adsBudgetRefusal, ADS_PLATFORMS, type MarketingAdsForm,
} from "@payroll/contract";
import { describe, expect, it } from "vitest";
import { makePlan } from "../src/ads-core";

const accepted = (p: string) => {
  let m = 30;
  while (adsBudgetRefusal(m, [p])) m += 30;
  return m;
};

describe("the till's smallest budget is one the build starts", () => {
  it.each(ADS_PLATFORMS)("%s", (platform) => {
    const monthlyAed = accepted(platform);
    const form = { platforms: [{ platform, adAccount: null }],
      emirates: ["dubai"], adBudget: { monthlyAed } };
    const plan = makePlan("o1", form as unknown as MarketingAdsForm, [],
      "2026-12-26");
    expect(plan.forecast!.platforms[0]!.refused).toBeUndefined();
  });
});
