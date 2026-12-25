// The mail that shows the ads passes the client-message rules for every
// platform sold, however small the budget: a platform's own daily
// minimum is a money figure the rules refuse beside an estimate.
import { describe, expect, it } from "vitest";
import { forecastPlan } from "../src/ads-forecast";
import { belowMinimum } from "../src/ads-order-texts";
import type { AdsPlan, AdsPlatform } from "../src/ads-ports";
import { adsPreviewOver } from "../src/ads-preview";
import { queueClientMessage } from "../src/client-messages";
import { C, ORDER, rig, START } from "./ads-kit";

const SOLD: AdsPlatform[] = ["meta", "tiktok", "google", "youtube",
  "snapchat", "linkedin", "x", "reddit"];
const plan = (platform: AdsPlatform, dailyAed: number): AdsPlan => {
  const p: AdsPlan = { id: `o-${platform}`, monthlyAed: dailyAed * 30,
    totalAed: dailyAed * 30, startDate: "2026-12-26", platforms: [
      { platform, adAccountId: "a", dailyAed, days: 30,
        totalAed: dailyAed * 30 }] };
  return { ...p, forecast: forecastPlan(p, START) };
};

describe.each(SOLD)("the plan mail for %s", (x) => {
  it.each([1, 200])("is sent at AED %i a day", async (daily) => {
    const r = rig();
    const port = adsPreviewOver(r.e as never);
    await port.show(C, ORDER, plan(x, daily));
    const sent = await r.msgs();
    expect(sent.some((m) => m.en.includes("AED"))).toBe(true);
  });
  it("says a share under the minimum in words the rules take",
    async () => {
      const r = rig();
      await expect(queueClientMessage(r.e, { client: C, key: "k",
        kind: "stage", at: START, ...belowMinimum(x, 1, 37) }))
        .resolves.toBe(true);
    });
});
