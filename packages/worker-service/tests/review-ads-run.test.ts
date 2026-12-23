// Review of the ads daily run: a pause that cannot be made must not
// leave another platform over its total, one order's failure must not
// stop the client's other orders, and a half-started order is watched.
import { describe, expect, it } from "vitest";
import type { MarketingAdsForm } from "@payroll/contract";
import type { AdsState } from "../src/ads-core";
import type { AdsPlatform } from "../src/ads-ports";
import { adsRunJobs, RUN, type RunState } from "../src/ads-run";
import { at, C, FORM, ORDER, own, rig, START } from "./ads-kit";

const PLAN = `${ORDER}-plan1`;
const KEY = `${C}/${ORDER}`;

async function running() {
  const platforms: AdsPlatform[] = ["meta", "tiktok"];
  const form: MarketingAdsForm = { ...FORM, platforms: platforms.map((p) =>
    ({ platform: p, adAccount: null })) };
  const r = rig({ form, writes: platforms });
  const calls: string[] = [];
  const t = { spend: 0, failPause: new Set<AdsPlatform>(),
    badConfig: new Set<string>() };
  r.ports.run = {
    spend: async () => ({ spentAed: t.spend, results: 0 }),
    pause: async (_c, _o, x, k) => {
      if (t.failPause.has(x)) throw new Error("pause refused");
      calls.push(`pause:${x}:${k}`);
    },
    totals: async () => ({ spendAed: 0, reach: 0, clicks: 0, results: 0 }) };
  const config = r.ports.order.config;
  r.ports.order.config = async (c, o) => {
    if (t.badConfig.has(o)) throw new Error("settings unreadable");
    return config(c, o);
  };
  await r.pay();
  r.st.linked = platforms.map(own);
  await r.tick(START);
  for (const x of platforms) r.act({ kind: "approve-creative",
    creative: `cr-${x}` });
  await r.tick(at(1));
  const s = (await r.records.get<AdsState>("ads-order", KEY))!;
  r.act({ kind: "approve-money", plan: PLAN, totalAed: s.plan!.totalAed,
    at: at(3) });
  await r.tick(at(4));
  const run = (when: string, force = true) =>
    adsRunJobs(r.e, r.ports, C, when, force);
  return { ...r, calls, t, run };
}

describe("a pause that fails", () => {
  it("does not stop the other platforms being paused, and is kept to "
    + "be tried again at once", async () => {
    const r = await running();
    r.t.spend = 6000;
    r.t.failPause.add("meta");
    const ran = await r.run(at(24));
    expect(r.calls).toContain("pause:tiktok:tiktok-c1");
    expect(ran[0]!.state).toBe("retrying");
    const rs = (await r.records.get<RunState>(RUN, KEY))!;
    expect(Object.keys(rs.days).sort()).toEqual(["meta", "tiktok"]);
    expect(rs.paused.meta).toBeUndefined();
    // The platform recovers: the very next pass (not six hours on)
    // pauses it.
    r.t.failPause.clear();
    const again = await r.run(at(25), false);
    expect(r.calls).toContain("pause:meta:meta-c1");
    expect(again[0]!.state).toBe("done");
  });
});

describe("one order failing", () => {
  it("does not stop the client's other started orders being read",
    async () => {
      const r = await running();
      const s = (await r.records.get<AdsState>("ads-order", KEY))!;
      await r.records.put("ads-order", `${C}/o2`, s);
      await r.records.put("ads-order-config", `${C}/o2`,
        { paid: true, paidAt: START });
      r.ports.order.orders = async () => ["o1", "o2"];
      r.t.badConfig.add("o1");
      r.t.spend = 6000;
      const ran = await r.run(at(24));
      expect(ran.map((x) => x.job)).toContain("ads-run:o2");
      expect(r.calls).toContain("pause:meta:meta-c1");
    });
});

describe("an order started in part", () => {
  it("is still read and paused at its total", async () => {
    const r = await running();
    const s = (await r.records.get<AdsState>("ads-order", KEY))!;
    // The tiktok start failed: the order is still at `launch`.
    s.step = "launch";
    delete s.launched.tiktok;
    await r.records.put("ads-order", KEY, s);
    // and the platform says it is still paused
    const held = await r.records.get<object>("ads-switch",
      `${KEY}/tiktok-c1`);
    await r.records.put("ads-switch", `${KEY}/tiktok-c1`,
      { ...held, observed: "paused", starting: undefined, ran: undefined,
        approval: undefined });
    r.t.spend = 6000;
    await r.run(at(24));
    expect(r.calls).toEqual(["pause:meta:meta-c1"]);
  });
});
