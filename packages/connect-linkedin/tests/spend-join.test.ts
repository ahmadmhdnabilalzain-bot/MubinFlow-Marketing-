// `readSpend` of the connector reads ad spend through the ad reader and
// gives the port's entries. The stand-in answers; nothing here calls
// LinkedIn.
import { describe, expect, it } from "vitest";
import { at, CLIENT, healthy, json, link, rig } from "./kit";

const el = (day: number, id: string) => ({ dateRange: {
  start: { year: 2026, month: 12, day }, end: { year: 2026, month: 12,
    day } }, pivotValues: [`urn:li:sponsoredCampaign:${id}`],
impressions: 900, clicks: 30, costInLocalCurrency: "19.5",
externalWebsiteConversions: 2 });
const ask = { platform: "linkedin", account: "502840441",
  from: "2026-12-01", to: "2026-12-02" };

async function ready() {
  const r = rig([...healthy(),
    at("GET", "adAccounts/502840441", () => json(200,
      { currency: "AED", name: "Acct" })),
    at("GET", /^adAccounts\/502840441\/adCampaigns\/\d+$/, () => json(
      200, { name: "Camp" })),
    at("GET", "adAnalytics", () => json(200, { elements: [
      el(1, "11"), el(2, "11")] }))]);
  await link(r);
  return r;
}

describe("linkedin readSpend", () => {
  it("gives the port's entries", async () => {
    const r = await ready();
    const a: any = await r.connector.readSpend(CLIENT, ask as never);
    expect(a.ok).toBe(true);
    expect(a.spend).toEqual([{ platform: "linkedin-ads",
      campaign: "11", day: "2026-12-01",
      reported: { value: "19.5", currency: "AED" } },
    { platform: "linkedin-ads", campaign: "11", day: "2026-12-02",
      reported: { value: "19.5", currency: "AED" } }]);
  });
  it("refuses another platform and a bad account", async () => {
    const r = await ready();
    expect(await r.connector.readSpend(CLIENT, { ...ask,
      platform: "x" } as never)).toMatchObject({ ok: false,
      code: "invalid-input" });
    expect(await r.connector.readSpend(CLIENT, { ...ask,
      account: "no" } as never)).toMatchObject({ ok: false,
      code: "invalid-input" });
  });
});
