// What a LinkedIn campaign declares, and spend that could not be read.
import { describe, expect, it } from "vitest";
import {
  at, CLIENT, dec, empty, healthy, json, link, rig,
} from "./kit";

const ACCT = "512352200";
const AUD = "7d0a0000-0000-4000-8000-0000000000a1";

describe("a campaign", () => {
  it("states that it is not political, as the schema asks", async () => {
    let campaign: any;
    const r = rig([...healthy(),
      at("GET", `adAccounts/${ACCT}`, () => json(200, { currency: "AED",
        status: "ACTIVE" })),
      at("POST", `adAccounts/${ACCT}/adCampaignGroups`, () => empty(201,
        { "x-restli-id": "11" })),
      at("POST", `adAccounts/${ACCT}/adCampaigns`, (_u, q) => {
        campaign = JSON.parse(dec(q.body));
        return empty(201, { "x-restli-id": "12" });
      }),
      at("GET", `adAccounts/${ACCT}/adCampaignGroups/11`, () => json(200,
        { status: "DRAFT" })),
      at("GET", `adAccounts/${ACCT}/adCampaigns/12`, () => json(200,
        { status: "PAUSED" }))]);
    await link(r);
    await r.host.ports.store.create(CLIENT, "audience-spec", { id: AUD,
      client: CLIENT, platform: "linkedin-ads", name: "UAE",
      source: "targeting", targeting: { locations: ["AE"],
        languages: [], interests: [] }, settings: {} } as never);
    await r.connector.createCampaign(r.host.capabilities.worker, CLIENT,
      { idempotencyKey: "audit-camp-0001", spec: {
        id: "7d0a0000-0000-4000-8000-0000000000e1", client: CLIENT,
        period: "2026-12-01-31d", statusAtCreation: "paused",
        common: { objective: "awareness", total: "300.00",
          budget: { amount: "50.00", per: "day" }, schedule: {
            start: "2026-12-10T08:00:00.000Z",
            end: "2026-12-17T08:00:00.000Z" }, audiences: [AUD],
          placements: ["feed"], bidding: { strategy: "lowest-cost" },
          creative: ["7d0a0000-0000-4000-8000-0000000000c1"],
          tracking: { utm: {} } },
        platform: { platform: "linkedin-ads", settings: {
          adAccount: ACCT, limit: "500.00",
          uaeGeo: "urn:li:geo:104305776" } } } } as never);
    expect(campaign.politicalIntent).toBe("NOT_POLITICAL");
  });
});

describe("spend with a row that has no cost", () => {
  it("names what was left out, never drops it silently", async () => {
    const day = { year: 2026, month: 12, day: 1 };
    const r = rig([...healthy(),
      at("GET", "adAccounts/502840441", () => json(200,
        { currency: "AED" })),
      at("GET", /adCampaigns\/\d+$/, () => json(200, { name: "C" })),
      at("GET", "adAnalytics", () => json(200, { elements: [{
        dateRange: { start: day, end: day },
        pivotValues: ["urn:li:sponsoredCampaign:11"] }] }))]);
    await link(r);
    const a: any = await r.connector.readSpend(CLIENT, {
      platform: "linkedin", account: "502840441", from: "2026-12-01",
      to: "2026-12-01" } as never);
    expect(a.spend).toEqual([]);
    expect(a.notRead).toHaveLength(1);
  });
});
