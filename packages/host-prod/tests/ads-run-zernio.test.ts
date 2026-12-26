// The ads run door over Zernio's recorded stand-in (LEDGER 4un, 5di):
// an approved plan, the launch, a daily read in dirhams, and a pause
// after three dear days; no start without the approved plan id; no
// reach into another order's campaign. No real ad account is touched.
import { signingMaker } from
  "../../worker-service/tests/ads-sign-kit";
import { describe, expect, it, vi } from "vitest";
import { createZernio, fakeZernio } from "@payroll/marketing-connect-zernio";
import {
  adsOrderJobs, adsRunJobs, ADS_ORDER_STATE, openAdsOrder, queuedMessages,
  type AdsPorts, type AdsState,
} from "@payroll/marketing-worker-service";
import { adsDoorsOf } from "../src";
import { actOver, viewOver } from "../src/ads-doors";
import { adsFormStore } from "../src/ads-form";
import { zernioRunDoor } from "../src/ads-run-door";
import { pgRecords } from "../src/kv";
import { agreedYes } from "./ads-agreed";
import { freshDb, host } from "./kit";

const C = "demo-bakery", O = "o1", KEYED = { client: C, name: "Noor" };
const T0 = Date.parse("2026-12-01T09:00:00.000Z");
const at = (h: number) => new Date(T0 + h * 3_600_000).toISOString();
const FIELDS = { platforms: [{ platform: "meta", adAccount: null }],
  goal: "enquiries", emirates: ["dubai"], languages: ["english"],
  monthlyAdBudgetAed: 3000, tier: null,
  accounts: { "meta-page": "yes" },
  destination: { kind: "instant-form", pageId: "100200300",
    formId: "400500600", link: "https://bakery.example/enquire" } };

async function world(maySpend = true) {
  const h = await host(await freshDb());
  const z = h.config.vendors.zernio as { on: boolean; keySecret?: string };
  z.on = true; z.keySecret = "k";
  vi.spyOn(h.vault, "open").mockResolvedValue("test-key" as never);
  const fz = fakeZernio([]);
  const log: string[] = [];
  const writer = { build: async (_c: string, _o: string, p: { platform:
    string; dailyAed: number; totalAed: number }) => {
    const id = `camp-${fz.campaigns.size + 1}`;
    fz.campaigns.set(id, { paused: true, spent: 0, body: {} });
    log.push(`build:${id}`);
    return { ok: true as const, built: { platform: "meta" as const,
      campaignId: id, status: "paused" as const, dailyAed: p.dailyAed,
      totalAed: p.totalAed } };
  }, start: async (_c: string, _o: string, b: { campaignId: string }) => {
    log.push(`start:${b.campaignId}`);
    fz.campaigns.get(b.campaignId)!.paused = false;
  } };
  const ads = await adsDoorsOf(h, { http: fz.http,
    accounts: { linked: async () => [{ platform: "meta", accountId: "acc-1",
      username: "bakery", owned: true, adAccountId: "z1" }],
      connectUrl: async () => "u" },
    writers: { meta: writer },
    creatives: signingMaker(pgRecords(h.db, h.time.iso),
      async (_c, _o, plan) => plan.platforms.map((p) => ({
        id: `cr-${p.platform}`, platform: p.platform,
        text: { en: "Fresh bread", ar: "خبز" } }))),
    maySpend: async () => maySpend ? { ok: true }
      : { ok: false, reason: "unpaid" } });
  const rec = pgRecords(h.db, h.time.iso);
  await adsFormStore(h.db, h.time.iso).save(C, O, FIELDS);
  await agreedYes(h, O, FIELDS.monthlyAdBudgetAed, C);
  await openAdsOrder(ads.env(), { client: C, order: O, at: at(0),
    event: { id: "evt-1", amountFils: 1 } }, false);
  const act = (a: object, when: number) => actOver(rec, at(when), KEYED,
    O, a as never);
  const state = () => rec.get<AdsState>(ADS_ORDER_STATE, `${C}/${O}`);
  const tick = (when: number) => adsOrderJobs(ads.env(), ads.ports, C,
    at(when));
  const run = (when: number) => adsRunJobs(ads.env(), ads.ports, C,
    at(when), true);
  // as the page does: the version it shows is the one approved
  const approve = async (when: number, plan = "o1-plan1") => act({
    kind: "approve-creative", creative: "cr-meta", shown: (await viewOver(
      rec, C, O, plan))!.creatives.find((c) => c.id === "cr-meta")!.mark },
    when);
  return { h, ads, fz, log, act, approve, state, tick, run, rec };
}

/** A client not known to be unregulated: a person releases the words. */
async function release(w: Awaited<ReturnType<typeof world>>) {
  const [held] = await w.rec.list<{ at: string }>("senior-queue",
    `${C}/${O}/ads-release/`);
  await w.rec.put("senior-queue-work", held!.key,
    { of: held!.value.at, done: { by: "team" } });
  await w.tick(2);
}

/** Paid, linked, creatives approved, built paused, money asked. */
async function toMoney(w: Awaited<ReturnType<typeof world>>) {
  await w.tick(0);
  await w.tick(1); // linked, the ads are shown
  await w.approve(1);
  await w.tick(2);
  await release(w);
  return (await w.state())!;
}

describe("the run door is Zernio's when the connector is on", () => {
  it("is not the throwing door", async () => {
    const w = await world();
    await w.tick(0);
    expect(await w.ads.ports.run.pause(C, O, "meta", "nope")
      .catch((e: Error) => e.message)).toMatch(/not a campaign of this/);
  });
});

describe("approved plan, launch, daily read, pause after 3 dear days", () => {
  it("starts only after the approval of this plan id", async () => {
    const w = await world();
    const s = await toMoney(w);
    expect(w.log.filter((l) => l.startsWith("start"))).toEqual([]);
    // an approval naming another plan id counts for nothing
    await w.act({ kind: "approve-money", plan: "o1-plan9",
      totalAed: s.plan!.totalAed }, 3);
    await w.tick(4);
    expect(w.log.filter((l) => l.startsWith("start"))).toEqual([]);
    await w.act({ kind: "approve-money", plan: s.plan!.id,
      totalAed: s.plan!.totalAed }, 5);
    await w.tick(6);
    expect(w.log.filter((l) => l.startsWith("start"))).toEqual([
      "start:camp-1"]);
  });
  it("does not start when the spend gate says no", async () => {
    const w = await world(false);
    const s = await toMoney(w);
    await w.act({ kind: "approve-money", plan: s.plan!.id,
      totalAed: s.plan!.totalAed }, 3);
    await w.tick(4);
    expect(w.log.filter((l) => l.startsWith("start"))).toEqual([]);
  });
  it("reads each day in dirhams and pauses after 3 dear days", async () => {
    const w = await world();
    const s = await toMoney(w);
    await w.act({ kind: "approve-money", plan: s.plan!.id,
      totalAed: s.plan!.totalAed }, 3);
    await w.tick(4);
    const id = "camp-1", launched = Date.parse((await w.state())!
      .launched.meta!.at);
    expect(launched).toBeGreaterThan(0);
    // 80 AED a day, 5 clicks a day: AED 16 a click, far above the range
    w.fz.campaigns.get(id)!.spent = 80;
    w.fz.insights.set(id, { clicks: 5, impressions: 6000 });
    await w.run(24 + 5); // two days read: too early to judge
    expect(w.fz.campaigns.get(id)!.paused).toBe(false);
    await w.run(24 * 2 + 5); // the third day
    expect(w.fz.campaigns.get(id)!.paused).toBe(true);
    const said = (await queuedMessages(w.rec, C)).filter((m) =>
      m.en.includes("each click"));
    expect(said).toHaveLength(1);
    // nothing started again, nothing deleted
    expect(w.log.filter((l) => l.startsWith("start"))).toEqual([
      "start:camp-1"]);
    expect(w.fz.campaigns.has(id)).toBe(true);
  });
  it("pauses at the approved total whatever the cost", async () => {
    const w = await world();
    const s = await toMoney(w);
    await w.act({ kind: "approve-money", plan: s.plan!.id,
      totalAed: s.plan!.totalAed }, 3);
    await w.tick(4);
    w.fz.campaigns.get("camp-1")!.spent = 3000;
    w.fz.insights.set("camp-1", { clicks: 3000, impressions: 90000 });
    await w.run(30);
    expect(w.fz.campaigns.get("camp-1")!.paused).toBe(true);
  });
  it("refuses a day priced in another currency: spend is unknown, so "
    + "the third failed read pauses it", async () => {
    const w = await world();
    const s = await toMoney(w);
    await w.act({ kind: "approve-money", plan: s.plan!.id,
      totalAed: s.plan!.totalAed }, 3);
    await w.tick(4);
    w.fz.currency.v = "USD";
    for (const h of [30, 31, 32]) await w.run(h);
    expect(w.fz.campaigns.get("camp-1")!.paused).toBe(true);
  });
});

describe("the door reaches only the order's own campaigns", () => {
  it("refuses another order's or client's campaign id", async () => {
    const w = await world();
    const s = await toMoney(w);
    await w.act({ kind: "approve-money", plan: s.plan!.id,
      totalAed: s.plan!.totalAed }, 3);
    await w.tick(4);
    w.fz.campaigns.set("camp-other", { paused: false, spent: 1, body: {} });
    const p: AdsPorts["run"] = w.ads.ports.run;
    await expect(p.pause(C, O, "meta", "camp-other")).rejects.toThrow();
    await expect(p.spend(C, O, "meta", "camp-other", "2026-12-02"))
      .rejects.toThrow();
    await expect(p.pause("another", O, "meta", "camp-1")).rejects.toThrow();
    expect(w.fz.campaigns.get("camp-other")!.paused).toBe(false);
  });
  it("a pause the platform did not make is an error, not a pause",
    async () => {
      const door = zernioRunDoor({ ...createZernio({ apiKey: "k",
        http: fakeZernio([]).http }), pauseCampaign: async () => false },
      { state: async () => ({ built: { meta: { campaignId: "c" } },
        linked: [] } as never) });
      await expect(door.pause(C, O, "meta", "c")).rejects.toThrow(
        /not paused/);
    });
});

describe("a re-plan retires the old paused campaign, never deletes it",
  () => {
    it("keeps it on the record and shows it as stopped in the view",
      async () => {
        const w = await world();
        await w.tick(0);
        await w.tick(1); // linked, the ads are shown
        await w.approve(1);
        await w.tick(2);
        await release(w);
        const first = (await w.state())!;
        expect(first.built.meta?.campaignId).toBe("camp-1");
        // the client raises the budget: a new plan, a new campaign
        await adsFormStore(w.h.db, w.h.time.iso).save(C, O,
          { ...FIELDS, monthlyAdBudgetAed: 6000 });
        await agreedYes(w.h, O, 6000, C); // a higher figure needs a new yes
        await w.tick(3); await w.tick(4);
        const s = (await w.state())!;
        expect(s.plan!.id).toBe("o1-plan2");
        expect(s.retired).toEqual([{ platform: "meta", campaignId:
          "camp-1", plan: "o1-plan1", replacedBy: "o1-plan2",
        at: expect.any(String) }]);
        expect(w.fz.campaigns.has("camp-1")).toBe(true);
        expect(w.fz.campaigns.get("camp-1")!.paused).toBe(true);
        const v = await viewOver(w.rec, C, O, "o1-plan2");
        expect(v!.retired).toEqual([{ platform: "meta", status: "stopped",
          replacedBy: "o1-plan2", words: expect.objectContaining({
            en: expect.stringContaining("replaced by the new plan") }) }]);
        expect(JSON.stringify(v)).not.toMatch(/camp-1/);
      });
  });

describe("the account's totals use the Zernio ad account id", () => {
  const door = (adAccountId?: string) => {
    const f = fakeZernio([]);
    f.accountRows.set("z1", [{ date: "2026-11-01", currency: "AED",
      spend: 12, reach: 90, clicks: 4, conversions: 1 }]);
    return zernioRunDoor(createZernio({ apiKey: "k", http: f.http }),
      { state: async () => ({ built: {}, linked: [{ platform: "meta",
        accountId: "social-acc", owned: true, username: "b",
        ...(adAccountId ? { adAccountId } : {}) }] } as never) });
  };
  it("reads the account by that id, not the linked account's", async () => {
    expect(await door("z1").totals(C, O, "meta", "2026-11-01",
      "2026-11-30")).toEqual({ spendAed: 12, reach: 90, clicks: 4,
      results: 1 });
  });
  it("is an error when the ad account is not known", async () => {
    await expect(door().totals(C, O, "meta", "2026-11-01", "2026-11-30"))
      .rejects.toThrow(/not known/);
  });
});

describe("the month's totals of a built campaign", () => {
  it("count this order's campaigns a day at a time, no reach",
    async () => {
      const day = async () => ({ spentAed: 5, results: 1 });
      const read: string[] = [];
      const door = zernioRunDoor({ campaignSpend: day,
        campaignInsights: async (id: string) => {
          read.push(id);
          return { clicks: 3, impressions: 10 };
        }, pauseCampaign: async () => true,
        accountTotals: async () => { throw new Error("whole account"); } },
      { state: async () => ({ built: { meta: { campaignId: "camp-2" } },
        retired: [{ platform: "meta", campaignId: "camp-1" }],
        plan: { startDate: "2026-11-01" }, linked: [] } as never) });
      expect(await door.totals(C, O, "meta", "2026-11-01", "2026-11-02"))
        .toEqual({ spendAed: 10, results: 2, clicks: 6 });
      // a retired campaign never ran: nothing is asked of it
      expect(new Set(read)).toEqual(new Set(["camp-2"]));
    });
});
