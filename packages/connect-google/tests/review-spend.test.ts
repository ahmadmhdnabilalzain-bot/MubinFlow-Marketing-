// Spend reaches the records: the customer of the plan and Google's
// campaign id turned into ours.
import { randomUUID } from "node:crypto";
import { marketingMemoryHost } from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import { adsRead, googleReadSpend } from "../src";
import { ourCampaign, readIntoRecords } from
  "../../marketing/tests/marketing/services/spend-kit";
import { json } from "./kit";
import { oauthRig } from "./oauth-kit";

describe("google ads spend into the records", () => {
  it("keeps the day's spend under our campaign", async () => {
    const o = await oauthRig();
    const dev: any = await (o.base.secrets as any).seal("operator",
      { purpose: "google-oauth", value: `dev-${randomUUID()}` });
    const x = o.run((r: any) => r.url.endsWith("/customers/1234567890/"
      + "googleAds:search") ? json(200, { results: [{
      segments: { date: "2026-12-04" }, campaign: { id: "5550" },
      customer: { currencyCode: "AED" },
      metrics: { costMicros: "2500000" } }] }) : undefined);
    const reader = adsRead({ ...x.options,
      developerTokenRef: dev.ref });
    const host = marketingMemoryHost();
    const ours = await ourCampaign(host.ports.store, "demo-bakery",
      "google-ads", "5550", { customer: "1234567890" });
    const got = await readIntoRecords(host.ports,
      { readSpend: googleReadSpend(reader) }, "demo-bakery");
    expect(got.out).toMatchObject({ read: ["google-ads"], unread: [],
      kept: 1 });
    expect(got.entries).toEqual([{ platform: "google-ads",
      campaign: ours, day: "2026-12-04", aed: "2.50" }]);
  });
});
