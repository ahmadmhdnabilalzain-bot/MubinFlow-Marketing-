// A lower ad budget the client says yes to after the start counts from
// then: what runs is paused at it, not at the older, higher approval.
import { describe, expect, it } from "vitest";
import { adsRunJobs } from "../src/ads-run";
import { at, C, FORM, own, rig, START } from "./ads-kit";

describe("a lower budget agreed after the start", () => {
  it("pauses what runs at the new figure", async () => {
    const form = { ...FORM, adBudget: { ...FORM.adBudget },
      platforms: [{ platform: "meta" as const, adAccount: null }] };
    const r = rig({ form, writes: ["meta"] });
    const paused: string[] = [];
    r.ports.run = {
      spend: async () => ({ spentAed: 40, results: 0 }),
      insights: async () => { throw new Error("no insights"); },
      pause: async (_c, _o, x) => { paused.push(x); },
      totals: async () => ({ spendAed: 0, reach: 0, clicks: 0,
        results: 0 }) };
    await r.pay();
    r.st.linked = [own("meta")];
    await r.tick(START);
    r.act({ kind: "approve-creative", creative: "cr-meta" });
    await r.tick(at(1));
    const s = (await r.records.get<{ plan: { id: string;
      totalAed: number } }>("ads-order", `${C}/${form.order}`))!;
    r.act({ kind: "approve-money", plan: s.plan.id,
      totalAed: s.plan.totalAed, at: at(3) });
    await r.tick(at(4));
    await adsRunJobs(r.e, r.ports, C, at(48), true);
    expect(paused).toEqual([]);
    form.adBudget.monthlyAed = 100;
    await adsRunJobs(r.e, r.ports, C, at(49), true);
    expect(paused).toEqual(["meta"]);
  });
});
