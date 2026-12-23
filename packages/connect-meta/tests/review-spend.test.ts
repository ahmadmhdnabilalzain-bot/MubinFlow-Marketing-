// Spend reaches the records: Meta's campaign id turned into ours, from
// the ad account the client chose.
import { describe, expect, it } from "vitest";
import { ourCampaign, readIntoRecords } from
  "../../marketing/tests/marketing/services/spend-kit";
import { ads, ready } from "./adskit";
import { CLIENT } from "./kit";

describe("meta spend into the records", () => {
  it("keeps each day's spend under our campaign", async () => {
    const { r } = await ready(ads({ days: ["2026-12-01", "2026-12-02"] }));
    const ours = await ourCampaign(r.host.ports.store, CLIENT,
      "meta-ads", "9001", {});
    const got = await readIntoRecords(r.host.ports, r.connector, CLIENT);
    expect(got.out).toMatchObject({ read: ["meta-ads"], unread: [] });
    expect(got.entries.filter((e: any) => e.campaign === ours).length)
      .toBeGreaterThan(0);
  });
});
