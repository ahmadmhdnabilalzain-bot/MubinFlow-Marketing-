// gu-ads-meta (CAM-08): the Meta door of the ads order, over the
// connector's recorded Meta (no network, no real ad account, 4uo): the
// paid order builds the campaign PAUSED (campaign, ad set, creatives,
// ads) within the approved budget and the account's own limit; a plan
// above the limit is refused and nothing is created; only a signed-in
// approval starts it.
import { describe, expect, it } from "vitest";
import type {
  AdsCreative, AdsMoneyApproval, AdsPlatformPlan,
} from "@payroll/marketing-worker-service";
import {
  ads, aud, CLIENT, ready,
} from "../../connect-meta/tests/adskit";
import {
  at, C, FORM, ORDER, own, rig as orderRig, START,
} from "../../worker-service/tests/ads-kit";
import { metaCampaignPort, type MetaAdsDeps } from "../src/ads-ports-meta";

const PLAN: AdsPlatformPlan = { platform: "meta", adAccountId: "act_555000111",
  dailyAed: 50, days: 6, totalAed: 300 };
const CR = (n: number): AdsCreative => ({ id: `cr-meta-${n}`,
  platform: "meta", text: { en: "Fresh bread", ar: "خبز طازج" } });
const OK_SIGNED: AdsMoneyApproval = { plan: "p1", totalAed: 300, by: "client",
  at: "2026-12-09T08:00:00.000Z", how: "client-signed-in" };
const posted = (h: { seen: { posts: { path: string }[] } }) => h.seen.posts
  .map((p) => p.path.replace(/^\/v[\d.]+\//, ""));

const oneInputs = async (): Promise<any> => ({ ok: true, objective: "traffic",
  start: "2026-12-10T08:00:00.000Z", audience: aud(), placements: ["feed"],
  optimizationGoal: "LINK_CLICKS", billingEvent: "IMPRESSIONS" });

async function rig(o: Parameters<typeof ads>[0] = {}) {
  const x = await ready(ads(o));
  const deps: MetaAdsDeps = { meta: x.r.connector, cap: x.w,
    store: x.r.host.ports.store, account: async (c) => await x.r.ads
      .account(c) as never,
    inputs: async () => ({ ok: true, objective: "traffic",
      start: "2026-12-10T08:00:00.000Z", audience: aud() as never,
      placements: ["feed"], optimizationGoal: "LINK_CLICKS",
      billingEvent: "IMPRESSIONS",
      posts: { "cr-meta-1": "1001_501", "cr-meta-2": "1001_502" } }) };
  return { ...x, deps, port: metaCampaignPort(deps) };
}

describe("the Meta door builds paused", () => {
  it("makes campaign, ad set, creatives and ads, all paused", async () => {
    const { port, h, r } = await rig();
    const a = await port.build(CLIENT, "o1", PLAN, [CR(1), CR(2)]);
    expect(a).toMatchObject({ ok: true, built: { platform: "meta",
      status: "paused", dailyAed: 50, totalAed: 300 } });
    expect(posted(h)).toEqual(["act_555000111/campaigns",
      "act_555000111/adsets", "act_555000111/adcreatives",
      "act_555000111/adcreatives", "act_555000111/ads",
      "act_555000111/ads"]);
    for (const p of h.seen.posts) if (p.form.has("status")) {
      expect(p.form.get("status")).toBe("PAUSED");
    }
    const c = h.seen.posts[0]!.form;
    expect([c.get("daily_budget"), c.get("spend_cap")])
      .toEqual(["5000", "30000"]);
    expect(r.token).toBeTruthy();
  });
  it("keeps the campaign record, so it can be started", async () => {
    const { port, r } = await rig();
    const a: any = await port.build(CLIENT, "o1", PLAN, [CR(1)]);
    const g = await r.host.ports.store.get(CLIENT, "platform-campaign",
      a.built.campaignId);
    expect(g).toMatchObject({ ok: true, record: { state: "paused" } });
  });
  it("a repeat build creates nothing more", async () => {
    const { port, h } = await rig();
    const a: any = await port.build(CLIENT, "o1", PLAN, [CR(1), CR(2)]);
    const n = h.seen.posts.length;
    const b: any = await port.build(CLIENT, "o1", PLAN, [CR(1), CR(2)]);
    expect(b.ok).toBe(true);
    expect(b.built.campaignId).toBe(a.built.campaignId);
    expect(h.seen.posts).toHaveLength(n);
  });
});

describe("a plan outside the budget or the limit is refused", () => {
  it("above the account's own limit: refused, nothing created", async () => {
    const { port, h } = await rig({ acct: { spend_cap: "20000",
      amount_spent: "0" } });
    const a = await port.build(CLIENT, "o1", PLAN, [CR(1), CR(2)]);
    expect(a).toMatchObject({ ok: false });
    expect((a as { why: string }).why).toMatch(/limit/);
    expect(h.seen.posts).toHaveLength(0);
  });
  it("within what the account's limit leaves: built", async () => {
    const { port } = await rig({ acct: { spend_cap: "50000",
      amount_spent: "10000" } });
    expect(await port.build(CLIENT, "o1", PLAN, [CR(1), CR(2)]))
      .toMatchObject({ ok: true });
  });
  it("a daily budget over the days above the total is refused",
    async () => {
      const { port, h } = await rig();
      const a = await port.build(CLIENT, "o1", { ...PLAN, dailyAed: 60 },
        [CR(1)]);
      expect(a).toMatchObject({ ok: false });
      expect(h.seen.posts).toHaveLength(0);
    });
  it("fractions and zero are refused", async () => {
    const { port, h } = await rig();
    for (const bad of [{ dailyAed: 49.5 }, { days: 0 },
      { totalAed: 0 }]) {
      expect((await port.build(CLIENT, "o1", { ...PLAN, ...bad },
        [CR(1)])).ok).toBe(false);
    }
    expect(h.seen.posts).toHaveLength(0);
  });
  it("an account not in dirhams or not active is refused", async () => {
    const usd = await rig({ acct: { currency: "USD" } });
    expect((await usd.port.build(CLIENT, "o1", PLAN, [CR(1)])).ok)
      .toBe(false);
    const off = await rig({ acct: { account_status: 2 } });
    expect((await off.port.build(CLIENT, "o1", PLAN, [CR(1)])).ok)
      .toBe(false);
  });
  it("a plan naming another ad account is refused", async () => {
    const { port, h } = await rig();
    expect((await port.build(CLIENT, "o1", { ...PLAN, adAccountId:
      "act_999" }, [CR(1)])).ok).toBe(false);
    expect(h.seen.posts).toHaveLength(0);
  });
  it("another platform, or a creative with no post, is refused",
    async () => {
      const { port, h } = await rig();
      expect((await port.build(CLIENT, "o1", { ...PLAN, platform:
        "tiktok" }, [CR(1)])).ok).toBe(false);
      expect((await port.build(CLIENT, "o1", PLAN, [CR(1), CR(3)])).ok)
        .toBe(false);
      expect(h.seen.posts).toHaveLength(0);
    });
});

describe("the start needs the client's signed-in approval", () => {
  it("switches the campaign on after the approval", async () => {
    const { port, h } = await rig();
    const a: any = await port.build(CLIENT, "o1", PLAN, [CR(1), CR(2)]);
    const before = h.seen.posts.length;
    await port.start(CLIENT, "o1", a.built, OK_SIGNED);
    const on = h.seen.posts.slice(before).filter((p) =>
      p.form.get("status") === "ACTIVE");
    expect(on.length).toBeGreaterThan(0);
  });
  it("refuses a start with no signed-in approval, sending nothing",
    async () => {
      const { port, h } = await rig();
      const a: any = await port.build(CLIENT, "o1", PLAN, [CR(1)]);
      const before = h.seen.posts.length;
      await expect(port.start(CLIENT, "o1", a.built, { ...OK_SIGNED,
        how: "silence" as never })).rejects.toThrow(/approval/);
      await expect(port.start(CLIENT, "o1", a.built, { ...OK_SIGNED,
        totalAed: 100 })).rejects.toThrow(/approval/);
      expect(h.seen.posts).toHaveLength(before);
    });
});

/** The live proof (4kg): the real order machine, the recorded Meta. */
describe("the order step against the recorded Meta connector", () => {
  it("builds paused, asks, then starts after the signed-in approval",
    async () => {
      const { deps, h } = await rig();
      deps.inputs = async () => ({ ...(await oneInputs()),
        posts: { "cr-meta": "1001_501" } });
      const port = metaCampaignPort(deps);
      const form = { ...FORM, platforms: [{ platform: "meta" as const,
        adAccount: PLAN.adAccountId }] };
      const w = orderRig({ form, writes: [] });
      w.ports.writers.meta = port;
      const say = (t: string) => console.log(`LIVE ${t}`);
      await w.pay();
      w.st.linked = [{ ...own("meta"), accountId: PLAN.adAccountId }];
      await w.tick(START);
      w.act({ kind: "approve-creative", creative: "cr-meta" });
      const ran = await w.tick(at(1));
      say(`step after build: ${JSON.stringify(ran[0])}`);
      say(`Meta calls: ${posted(h).join(", ")}`);
      const states = h.seen.posts.map((p) => p.form.get("status"))
        .filter(Boolean);
      say(`statuses sent: ${JSON.stringify(states)}`);
      expect(states.every((x) => x === "PAUSED")).toBe(true);
      const rec: any = await w.records.get("ads-order", `${C}/${ORDER}`);
      say(`built: ${JSON.stringify(rec.built)}`);
      say(`held: ${JSON.stringify(rec.held)}`);
      expect(rec.built.meta.status).toBe("paused");
      const total = rec.plan.totalAed;
      w.act({ kind: "approve-money", plan: `${ORDER}-plan1`,
        totalAed: total, at: at(3) });
      const done = await w.tick(at(4));
      say(`step after approval: ${JSON.stringify(done[0])}`);
      const on = h.seen.posts.filter((p) => p.form.get("status")
        === "ACTIVE");
      say(`ACTIVE switches after the approval: ${on.length}`);
      expect(on.length).toBeGreaterThan(0);
    });
});
