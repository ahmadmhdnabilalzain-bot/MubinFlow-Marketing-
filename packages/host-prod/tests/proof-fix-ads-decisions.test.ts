// The scripted proof of FIX-ADS-DECISIONS ruling c: the Meta connector
// (recorded Meta, 4uo, no real account) answers a campaign that is not
// paused; the door pauses it at once and refuses with the reason.
import { describe, expect, it } from "vitest";
import { metaCampaignPort, type MetaAdsDeps } from "../src/ads-ports-meta";
import { ads, aud, CLIENT, ready } from "../../connect-meta/tests/adskit";

const say = (s: string) => process.stdout.write(`${s}\n`);

describe("proof of c: Meta returns a campaign that is not paused", () => {
  it("is paused at once through the door, then refused", async () => {
    const x = await ready(ads());
    const c = x.r.connector;
    const meta = { createCampaign: async (...a: [never, never, never]) => {
      const r = await c.createCampaign(...a);
      return r.ok ? { ...r, campaign: { ...r.campaign,
        state: "active" as const } } : r;
    }, activate: c.activate, pause: c.pause } as unknown as
      MetaAdsDeps["meta"];
    const port = metaCampaignPort({ meta, cap: x.w,
      store: x.r.host.ports.store, account: async (cl) => await x.r.ads
        .account(cl) as never,
      inputs: async () => ({ ok: true, objective: "traffic",
        start: "2026-12-10T08:00:00.000Z", audience: aud() as never,
        placements: ["feed"], optimizationGoal: "LINK_CLICKS",
        billingEvent: "IMPRESSIONS", posts: { "cr-1": "1001_501" } }) });
    const a = await port.build(CLIENT, "o1", { platform: "meta",
      adAccountId: "act_555000111", dailyAed: 50, days: 6, totalAed: 300 },
    [{ id: "cr-1", platform: "meta", text: { en: "Fresh", ar: "طازج" } }]);
    for (const p of x.h.seen.posts) say(`POST ${p.path.replace(
      /^\/v[\d.]+\//, "")} ${p.form.has("status") ? `status=${p.form.get(
      "status")}` : ""}`);
    say(`build answer: ${JSON.stringify(a)}`);
    expect(a.ok).toBe(false);
    const last = x.h.seen.posts[x.h.seen.posts.length - 1]!;
    expect(last.form.get("status")).toBe("PAUSED");
  });
});
