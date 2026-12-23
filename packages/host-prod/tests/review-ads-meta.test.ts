// Review of the Meta door: an input that is not usable is a refusal
// with a reason (and nothing created), never a thrown error halfway.
import { describe, expect, it } from "vitest";
import type {
  AdsCreative, AdsPlatformPlan,
} from "@payroll/marketing-worker-service";
import { ads, aud, CLIENT, ready } from "../../connect-meta/tests/adskit";
import { metaCampaignPort, type MetaAdsDeps } from "../src/ads-ports-meta";

const PLAN: AdsPlatformPlan = { platform: "meta", adAccountId: "act_555000111",
  dailyAed: 50, days: 6, totalAed: 300 };
const CR: AdsCreative = { id: "cr-meta-1", platform: "meta",
  text: { en: "Fresh bread", ar: "خبز طازج" } };

describe("the Meta door with a start day that is not a date", () => {
  it("refuses with a reason and creates nothing", async () => {
    const x = await ready(ads({}));
    const deps: MetaAdsDeps = { meta: x.r.connector, cap: x.w,
      store: x.r.host.ports.store, account: async (c) => await x.r.ads
        .account(c) as never,
      inputs: async () => ({ ok: true, objective: "traffic",
        start: "not a day", audience: aud() as never,
        placements: ["feed"], posts: { "cr-meta-1": "1001_501" } }) };
    const a = await metaCampaignPort(deps).build(CLIENT, "o1", PLAN, [CR]);
    expect(a).toMatchObject({ ok: false });
    expect(x.h.seen.posts).toHaveLength(0);
  });
});
