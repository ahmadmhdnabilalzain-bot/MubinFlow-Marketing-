// Review of the Meta door's dates: nothing runs past the approved last
// day, counted in Gulf days (UTC+4).
import { describe, expect, it } from "vitest";
import { ads, aud, CLIENT, ready } from "../../connect-meta/tests/adskit";
import { metaCampaignPort, type MetaAdsDeps } from "../src/ads-ports-meta";

describe("the Meta campaign's end", () => {
  it("is the end of the plan's last Gulf day, not the morning after",
    async () => {
      const x = await ready(ads({}));
      let end = "";
      const deps: MetaAdsDeps = { cap: x.w, store: x.r.host.ports.store,
        meta: { ...x.r.connector, createCampaign: (cap, c, i) => {
          end = i.spec.common.schedule.end!;
          return x.r.connector.createCampaign(cap, c, i);
        } },
        account: async (c) => await x.r.ads.account(c) as never,
        inputs: async () => ({ ok: true, objective: "traffic",
          start: "2026-12-10T04:00:00.000Z", audience: aud() as never,
          placements: ["feed"], posts: { "cr-meta-1": "1001_501" } }) };
      await metaCampaignPort(deps).build(CLIENT, "o1", { platform: "meta",
        adAccountId: "act_555000111", dailyAed: 50, days: 6,
        totalAed: 300 }, [{ id: "cr-meta-1", platform: "meta",
        text: { en: "Fresh bread", ar: "خبز طازج" } }]);
      // days 10 to 15 December: the last ends at 23:59:59 in the UAE
      expect(end).toBe("2026-12-15T19:59:59.000Z");
    });
});
