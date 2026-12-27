// Review of the ads order machine (w-review, ads-host): each test
// shows one bug found reading the code cold.
import { describe, expect, it } from "vitest";
import type { MarketingAdsForm } from "@payroll/contract";
import { makePlan } from "../src/ads-core";
import { at, C, FORM, ORDER, own, rig, START, type Rig } from "./ads-kit";

const linkBoth = (r: Rig) => { r.st.linked = [own("meta"), own("tiktok")]; };
const starts = (r: Rig) => r.log.filter((l) => l.startsWith("start:"));
const state = async (r: Rig) => (await r.records.get<{ step: string;
  plan: { id: string; totalAed: number }; held: object;
  failures: object }>("ads-order", `${C}/${ORDER}`))!;
async function toMoney(r: Rig) {
  await r.pay(); linkBoth(r);
  await r.tick(START);
  r.act({ kind: "approve-creative", creative: "cr-meta" });
  r.act({ kind: "approve-creative", creative: "cr-tiktok" });
  return r.tick(at(1));
}

describe("creatives that were never made", () => {
  it("does not go on to build and ask for money with none shown",
    async () => {
      const r = rig();
      r.ports.preview.show = async (_c, _o, plan) => ({
        link: `https://app.example/preview/${plan.id}`, creatives: [] });
      await r.pay(); linkBoth(r);
      await r.tick(START); await r.tick(at(1));
      expect(r.log.filter((l) => l.startsWith("build"))).toEqual([]);
      expect((await state(r)).step).not.toBe("money");
    });
});

describe("an approval of the money is only one given after the ask", () => {
  it("compares instants, not text: an offset time before the ask is "
    + "refused", async () => {
    const r = rig();
    await toMoney(r);
    const total = (await state(r)).plan.totalAed;
    // 13:00 at +04:00 is 09:00 UTC, an hour BEFORE the ask at 10:00 UTC
    r.act({ kind: "approve-money", plan: `${ORDER}-plan1`,
      totalAed: total, at: "2026-12-01T13:00:00+04:00" });
    await r.tick(at(2));
    expect(starts(r)).toEqual([]);
  });
  it("does not count an act whose time cannot be read", async () => {
    const r = rig();
    await toMoney(r);
    const total = (await state(r)).plan.totalAed;
    r.act({ kind: "approve-money", plan: `${ORDER}-plan1`,
      totalAed: total, at: "not-a-time" });
    await r.tick(at(2));
    expect(starts(r)).toEqual([]);
  });
});

describe("a step that recovers leaves no hold or failure behind", () => {
  it("clears the hold and the count once the step passes", async () => {
    const r = rig();
    const w = r.ports.writers.meta!, build = w.build.bind(w);
    let boom = true;
    // as every writer of ours: it looks first, so it is tried again
    w.looksFirst = true;
    w.build = async (...a) => {
      if (boom) { boom = false; throw new Error("platform down"); }
      return build(...a);
    };
    await r.pay(); linkBoth(r);
    await r.tick(START);
    r.act({ kind: "approve-creative", creative: "cr-meta" });
    r.act({ kind: "approve-creative", creative: "cr-tiktok" });
    expect((await r.tick(at(1)))[0]!.state).toBe("retrying");
    await r.tick(at(2));
    const s = await state(r);
    expect(s.step).toBe("money");
    expect(s.held).toEqual({});
    expect(s.failures).toEqual({});
  });
});

describe("a plan never funds a platform with nothing", () => {
  const form = (monthlyAed: number): MarketingAdsForm => ({ ...FORM,
    adBudget: { monthlyAed, paidTo: "platforms" } });
  it("leaves out a platform whose share is zero dirhams", () => {
    const p = makePlan("o", form(1), [own("meta"), own("tiktok")],
      "2026-12-02");
    for (const x of p.platforms) {
      expect(x.dailyAed > 0 && x.totalAed === 0).toBe(false);
    }
    expect(p.totalAed).toBeLessThanOrEqual(1);
    expect(p.platforms.map((x) => x.platform)).toEqual(["meta"]);
  });
  it("keeps every share within the client's own month", () => {
    for (const m of [1, 2, 7, 29, 30, 59, 61, 3001, 9999]) {
      const p = makePlan("o", form(m), [own("meta"), own("tiktok")],
        "2026-12-02");
      expect(p.totalAed).toBeLessThanOrEqual(m);
      for (const x of p.platforms) {
        expect(x.days).toBeLessThanOrEqual(30);
        expect(x.dailyAed * x.days).toBeGreaterThanOrEqual(x.totalAed);
      }
    }
  });
});
