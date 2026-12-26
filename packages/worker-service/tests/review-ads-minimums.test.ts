// What the till takes, the build must start: the smallest budget the
// ads form accepts for a platform is never one the plan then refuses.
import {
  adsBudgetRefusal, ADS_GOAL_PLATFORMS, ADS_MINIMUMS, ADS_PLATFORMS,
  type MarketingAdsForm,
} from "@payroll/contract";
import { describe, expect, it } from "vitest";
import { makePlan } from "../src/ads-core";

const accepted = (p: string) => {
  let m = 1;
  while (adsBudgetRefusal(m, [p])) m += 1;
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

const planOf = (names: string[], monthlyAed: number) => makePlan("o1",
  { platforms: names.map((platform) => ({ platform, adAccount: null })),
    emirates: ["dubai"], adBudget: { monthlyAed } } as unknown as
  MarketingAdsForm, [], "2026-12-26");

describe("no budget the till takes is refused or empty after", () => {
  const sets = ADS_PLATFORMS.flatMap((a, i) => [[a],
    ...ADS_PLATFORMS.slice(i + 1).map((b) => [a, b])]);
  it.each(sets.map((s) => [s.join("+"), s] as const))("%s", (_, names) => {
    for (let m = 1; m <= 12_000; m += 1) {
      if (adsBudgetRefusal(m, names)) continue;
      const plan = planOf(names, m);
      expect(plan.platforms, `${m}`).toHaveLength(names.length);
      for (const x of plan.platforms) {
        expect(x.days, `${m}`).toBeGreaterThanOrEqual(1);
        expect(x.dailyAed, `${m}`)
          .toBeGreaterThanOrEqual(ADS_MINIMUMS[x.platform]?.aed ?? 1);
      }
      for (const f of plan.forecast!.platforms) {
        expect(f.refused, `${m}`).toBeUndefined();
        if (f.clicks) expect(f.clicks.low).toBeGreaterThanOrEqual(1);
      }
      if (m % 97) m += 96 - (m % 97);
    }
  });
});

describe("every platform and goal the form offers", () => {
  const pairs = Object.entries(ADS_GOAL_PLATFORMS).flatMap(([goal, on]) =>
    (on as readonly string[]).map((p) => [goal, p] as const));
  it.each(pairs)("%s on %s: the least the form takes is built", (_, p) => {
    const plan = planOf([p], accepted(p));
    expect(plan.platforms.map((x) => x.platform)).toEqual([p]);
    expect(plan.forecast!.platforms[0]!.refused).toBeUndefined();
    expect(plan.platforms[0]!.dailyAed)
      .toBeGreaterThanOrEqual(ADS_MINIMUMS[p]?.aed ?? 1);
  });
});
