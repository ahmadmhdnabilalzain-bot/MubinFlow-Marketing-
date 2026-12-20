// What the FIX-ADS-DECISIONS proofs share: a paid ads order, linked,
// approved, built paused and started (Gulf day 1 December), with a
// recorded run door that logs every call (4uo: no real account).
import type { MarketingAdsForm } from "@payroll/contract";
import type { AdsPlatform } from "../src/ads-ports";
import { adsRunJobs, RUN, type RunState } from "../src/ads-run";
import { at, C, FORM, ORDER, own, rig, START } from "./ads-kit";

export type Spend = (x: AdsPlatform, day: string) => number;
export const day = (n: number) => at(24 * n);

export async function running(platforms: AdsPlatform[] = ["meta", "tiktok"]) {
  const form: MarketingAdsForm = { ...FORM, platforms: platforms.map((p) =>
    ({ platform: p, adAccount: null })) };
  const r = rig({ form, writes: platforms });
  const calls: string[] = [];
  const t = { spend: (() => 0) as Spend, fail: new Set<AdsPlatform>() };
  r.ports.run = {
    spend: async (_c, _o, x, campaign, d) => {
      calls.push(`spend:${x}:${campaign}:${d}`);
      if (t.fail.has(x)) throw new Error("the platform did not answer");
      return { spentAed: t.spend(x, d), results: 0 };
    },
    pause: async (_c, _o, x, k) => { calls.push(`pause:${x}:${k}`); },
    totals: async () => ({ spendAed: 0, reach: 0, clicks: 0, results: 0 }) };
  await r.pay();
  r.st.linked = platforms.map(own);
  await r.tick(START);
  for (const x of platforms) r.act({ kind: "approve-creative",
    creative: `cr-${x}` });
  await r.tick(at(1));
  const s = (await r.records.get<{ plan: { totalAed: number } }>(
    "ads-order", `${C}/${ORDER}`))!;
  r.act({ kind: "approve-money", plan: `${ORDER}-plan1`,
    totalAed: s.plan.totalAed, at: at(3) });
  await r.tick(at(4));
  const run = (when: string, force = true) =>
    adsRunJobs(r.e, r.ports, C, when, force);
  const paused = () => calls.filter((l) => l.startsWith("pause:"));
  const rs = () => r.records.get<RunState>(RUN, `${C}/${ORDER}`);
  const close = () => r.records.put("ads-order-config", `${C}/${ORDER}`,
    { paid: true, paidAt: START, closed: true });
  return { ...r, calls, t, run, paused, rs, close, total: s.plan.totalAed };
}
