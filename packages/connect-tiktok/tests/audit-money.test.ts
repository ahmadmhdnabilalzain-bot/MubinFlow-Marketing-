// A daily budget is spent by calendar day, and spend that was not read
// is said.
import { describe, expect, it } from "vitest";
import { at, CLIENT, json, rig, adsSignedIn, signedIn, tokens, user }
  from "./kit";

const AUD = "7d0a0000-0000-4000-8000-000000000001";
const CR = "7d0a0000-0000-4000-8000-0000000000c1";

describe("a daily budget over a schedule", () => {
  it("counts every Dubai day the schedule touches", async () => {
    const r = await rig([tokens().h, user()]);
    await signedIn(r);
    await adsSignedIn(r);
    await r.host.ports.store.create(CLIENT, "audience-spec", { id: AUD,
      client: CLIENT, platform: "tiktok", name: "UAE",
      source: "targeting", targeting: { locations: ["AE"],
        languages: [], interests: [] }, settings: {} });
    const n = r.seen.length;
    // 48 hours from 12:00 Dubai touches three days: 3 x 50 is over 100.
    const a = await r.connector.createCampaign(r.host.capabilities.worker,
      CLIENT, { idempotencyKey: "audit-days-0001", spec: {
        id: "7d0a0000-0000-4000-8000-0000000000e1", client: CLIENT,
        period: "2026-12-01-31d", statusAtCreation: "paused",
        common: { objective: "sales", total: "100.00",
          budget: { amount: "50.00", per: "day" }, schedule: {
            start: "2026-12-10T08:00:00.000Z",
            end: "2026-12-12T08:00:00.000Z" }, audiences: [AUD],
          placements: ["feed"], bidding: { strategy: "lowest-cost" },
          creative: [CR], tracking: { pixel: "P1",
            conversion: "SHOPPING", utm: {} } },
        platform: { platform: "tiktok-ads", settings: { limit: "500.00",
          advertiserId: "7001", locationIds: ["290557"],
          posts: { [CR]: "7100" }, identityType: "TT_USER",
          identityId: "id1", landingUrl: "https://a.example.ae/x" } } }
      } as never);
    expect(a).toMatchObject({ ok: false, code: "invalid-input" });
    expect(r.seen).toHaveLength(n);
  });
});

describe("a report longer than the pages read", () => {
  it("says that later rows were not read", async () => {
    const r = await rig([tokens().h, user(),
      at("GET", "/open_api/v2.0/report/integrated/get/", () => json(200,
        { code: 0, message: "OK", data: { list: [],
          page_info: { total_page: 3 } } }))],
    { extra: () => ({ maxPages: 2 }) });
    await signedIn(r);
    await adsSignedIn(r, "123456");
    const a: any = await r.connector.readSpend(CLIENT, {
      platform: "tiktok", advertiserId: "123456", from: "2026-12-01",
      to: "2026-12-02" } as never);
    expect(a.notRead).toEqual([expect.objectContaining(
      { what: expect.stringContaining("later rows") })]);
  });
});
