// FIX-ADS-DECISIONS c and d (the lead's rulings): a Meta campaign that
// comes back not paused is paused at once and refused with the reason;
// the Meta build's start comes from the order's stored start, never the
// clock, so a retry builds under the same key. Recorded Meta only (4uo).
import { describe, expect, it } from "vitest";
import type {
  AdsCreative, AdsPlatformPlan,
} from "@payroll/marketing-worker-service";
import { ADS_ORDERS, openAdsOrder } from "@payroll/marketing-worker-service";
import { adsDoorsOf, adsOrderPort, metaInputsOf } from "../src";
import { adsFormStore } from "../src/ads-form";
import { metaCampaignPort, type MetaAdsDeps } from "../src/ads-ports-meta";
import { pgRecords } from "../src/kv";
import { ads, aud, CLIENT, ready } from "../../connect-meta/tests/adskit";
import { freshDb, host } from "./kit";

const PLAN: AdsPlatformPlan = { platform: "meta", adAccountId: "act_555000111",
  dailyAed: 50, days: 6, totalAed: 300 };
const CR: AdsCreative = { id: "cr-meta-1", platform: "meta",
  text: { en: "Fresh bread", ar: "خبز طازج" } };

async function rig(live: boolean, pauseFails = false) {
  const x = await ready(ads());
  const calls: string[] = [];
  const c = x.r.connector;
  const meta = { createCampaign: async (...a: [never, never, never]) => {
    const r = await c.createCampaign(...a);
    if (live && r.ok) return { ...r, campaign: { ...r.campaign,
      state: "active" as const } };
    return r;
  }, activate: c.activate, pause: async (...a: [never, never, never]) => {
    calls.push(`pause:${(a[2] as { campaignId: string }).campaignId}`);
    return pauseFails ? { ok: false as const, code: "refused",
      message: "Meta said no" } : c.pause(...a);
  } } as unknown as MetaAdsDeps["meta"];
  const deps: MetaAdsDeps = { meta, cap: x.w,
    store: x.r.host.ports.store, account: async (cl) => await x.r.ads
      .account(cl) as never,
    inputs: async () => ({ ok: true, objective: "traffic",
      start: "2026-12-10T08:00:00.000Z", audience: aud() as never,
      placements: ["feed"], optimizationGoal: "LINK_CLICKS",
      billingEvent: "IMPRESSIONS", posts: { "cr-meta-1": "1001_501" } }) };
  return { calls, port: metaCampaignPort(deps) };
}

describe("ruling c: a Meta campaign that is not paused", () => {
  it("is paused at once through the door, then refused", async () => {
    const { calls, port } = await rig(true);
    const a = await port.build(CLIENT, "o1", PLAN, [CR]);
    expect(a.ok).toBe(false);
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatch(/^pause:./);
    if (!a.ok) expect(a.why).toMatch(/paused it/);
  });
  it("a pause that fails is said in the refusal", async () => {
    const { calls, port } = await rig(true, true);
    const a = await port.build(CLIENT, "o1", PLAN, [CR]);
    expect(calls).toHaveLength(1);
    expect(a).toMatchObject({ ok: false });
    if (!a.ok) expect(a.why).toMatch(/could not be paused/);
  });
  it("a campaign left paused is not paused again", async () => {
    const { calls, port } = await rig(false);
    expect(await port.build(CLIENT, "o1", PLAN, [CR])).toMatchObject({
      ok: true });
    expect(calls).toEqual([]);
  });
});

describe("ruling d: the build key does not move with the clock", () => {
  const cr = { id: "cr-meta", platform: "meta" as const,
    text: { en: "Fresh", ar: "طازج" } };
  const p = { platform: "meta" as const, adAccountId: "act_1",
    dailyAed: 50, days: 6, totalAed: 300 };
  const FIELDS = { platforms: [{ platform: "meta", adAccount: null }],
    goal: "enquiries", emirates: ["dubai"], languages: ["english"],
    monthlyAdBudgetAed: 3000, tier: null,
  accounts: { "meta-page": "yes" },
  destination: { kind: "instant-form", pageId: "100200300",
    formId: "400500600", link: "https://bakery.example/enquire" } };
  it("takes the start from the order's stored start on every try",
    async () => {
      const h = await host(await freshDb());
      const rec = pgRecords(h.db, h.time.iso);
      const env = (await adsDoorsOf(h)).env();
      await openAdsOrder(env, { client: CLIENT, order: "o1",
        at: h.time.iso(), event: { id: "evt-1" } }, false);
      await adsFormStore(h.db, h.time.iso).save(CLIENT, "o1", FIELDS);
      await rec.put("ads-posts", `${CLIENT}/o1`, { "cr-meta": "1001_501" });
      await rec.put("ads-images", `${CLIENT}/o1`,
        { "cr-meta": "b".repeat(32) });
      expect(await rec.get(ADS_ORDERS, `${CLIENT}/o1`)).toBeDefined();
      const stored = (await adsOrderPort(h).config(CLIENT, "o1"))
        .periodStart;
      const later = { ...h, time: { ...h.time, iso: () =>
        new Date(Date.parse(h.time.iso()) + 3 * 864e5).toISOString() } };
      const a = await metaInputsOf(h)(CLIENT, "o1", p, [cr]);
      const b = await metaInputsOf(later as typeof h)(CLIENT, "o1", p, [cr]);
      expect(a).toMatchObject({ ok: true });
      expect(b).toMatchObject({ ok: true });
      if (a.ok && b.ok) {
        expect(a.start).toBe(b.start);
        expect(a.start.slice(0, 10)).toBe(stored);
      }
    });
});
