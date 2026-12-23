// Spend reaches the records: the ad platform's name, the account of
// the plan, and campaign rows summed under the group we recorded.
import { describe, expect, it } from "vitest";
import { createLinkedInConnector } from "../src";
import { ourCampaign, readIntoRecords } from
  "../../marketing/tests/marketing/services/spend-kit";
import { at, CLIENT, healthy, json, link, rig, scripted } from "./kit";

const el = (day: number, id: string, spend: string) => ({
  dateRange: { start: { year: 2026, month: 12, day },
    end: { year: 2026, month: 12, day } },
  pivotValues: [`urn:li:sponsoredCampaign:${id}`], impressions: 9,
  clicks: 3, costInLocalCurrency: spend });

describe("linkedin spend into the records", () => {
  it("keeps one entry a day under our campaign", async () => {
    const r = rig(healthy());
    await link(r);
    const s = scripted(
      at("GET", "adAccounts/502840441", () => json(200,
        { currency: "AED" })),
      at("GET", /adCampaigns\/\d+$/, (u) => json(200, { name: u.pathname,
        campaignGroup: "urn:li:sponsoredCampaignGroup:700" })),
      at("GET", "adAnalytics", () => json(200, { elements: [
        el(1, "11", "10.10"), el(1, "12", "5.05"), el(2, "11", "2.00")] })));
    const c = createLinkedInConnector({ store: r.host.ports.store,
      secrets: r.host.ports.secrets, adapter: r.host.capabilities.adapter,
      clock: r.host.ports.clock, http: s.http } as never).connector;
    const ours = await ourCampaign(r.host.ports.store, CLIENT,
      "linkedin-ads", "700", { adAccount: "502840441" });
    const got = await readIntoRecords(r.host.ports, c, CLIENT);
    expect(got.out).toMatchObject({ read: ["linkedin-ads"], unread: [],
      unconverted: 0, kept: 2 });
    expect(got.entries).toEqual([
      { platform: "linkedin-ads", campaign: ours, day: "2026-12-01",
        aed: "15.15" },
      { platform: "linkedin-ads", campaign: ours, day: "2026-12-02",
        aed: "2.00" }]);
  });
});
