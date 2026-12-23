// Spend reaches the records: the ad platform's name, the advertiser of
// the plan and TikTok's campaign id turned into ours.
import { describe, expect, it } from "vitest";
import { createTikTokConnector } from "../src";
import { ourCampaign, readIntoRecords } from
  "../../marketing/tests/marketing/services/spend-kit";
import { at, CLIENT, json, rig, scripted, adsSignedIn, signedIn, tokens, user }
  from "./kit";

const PATH = "/open_api/v2.0/report/integrated/get/";

describe("tiktok spend into the records", () => {
  it("keeps the day's spend under our campaign", async () => {
    const r = await rig([tokens().h, user()]);
    await signedIn(r);
    await adsSignedIn(r);
    const s = scripted(at("GET", PATH, (_q, u) => {
      expect(u.searchParams.get("advertiser_ids")).toContain("7001");
      return json(200, { code: 0, message: "OK", data: { list: [{
        dimensions: { campaign_id: "88001",
          stat_time_day: "2026-12-02 00:00:00" },
        metrics: { spend: "12.50", currency: "AED" } }],
      page_info: { total_page: 1 } } });
    }));
    const c = createTikTokConnector({ store: r.host.ports.store,
      secrets: r.host.ports.secrets, adapter: r.host.capabilities.adapter,
      clock: r.host.ports.clock, http: s.http } as never).connector;
    const ours = await ourCampaign(r.host.ports.store, CLIENT,
      "tiktok-ads", "88001", { advertiserId: "7001" });
    const got = await readIntoRecords(r.host.ports, c, CLIENT);
    expect(got.out).toMatchObject({ read: ["tiktok-ads"], unread: [],
      kept: 1 });
    expect(got.entries).toEqual([{ platform: "tiktok-ads",
      campaign: ours, day: "2026-12-02", aed: "12.50" }]);
  });
});
