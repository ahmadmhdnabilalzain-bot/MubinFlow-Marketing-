import { describe, expect, it } from "vitest";
import {
  marketingAccountCosts, marketingIsStudy,
} from "../../../src/marketing";
import { rig, uid } from "./kit";

const entry = (r: any, n: number, over: { cost?: number }) => {
  const cost = over.cost ?? 1_000_000;
  return { id: uid(n), client: r.client, period: "2026-12-01-31d",
    provider: "claude", source: { type: "run", id: uid(n + 100) },
    rate: { aedPerUsd: "3.6725", date: "2026-12-07", source: "t" },
    recordedAt: "2026-12-07T09:00:00Z", ...over, cost,
    costAed: (Math.round(cost / 1e6 * 3.6725 * 100) / 100).toFixed(2) };
};

describe("what the work that makes no piece costs", () => {
  it("names the documents of the study", () => {
    expect(marketingIsStudy("client-brief")).toBe(true);
    expect(marketingIsStudy("assessment-social")).toBe(true);
    expect(marketingIsStudy("content-calendar")).toBe(false);
    expect(marketingIsStudy(undefined)).toBe(false);
  });
  it("sums the study by document and each month apart", async () => {
    const r = await rig();
    const s = r.host.ports.store;
    const put = async (n: number, over: object) => {
      const w = await s.create(r.client, "cost-entry", entry(r, n, over));
      if (!w.ok) throw new Error(w.message);
    };
    await put(1, { artifact: "client-brief", cost: 2_000_000 });
    await put(2, { artifact: "assessment-social", cost: 3_000_000 });
    await put(3, { artifact: "assessment-social", cost: 1_000_000 });
    await put(4, { artifact: "content-calendar" });
    await put(5, { artifact: "content-calendar", period: "2027-01-01-31d",
      cost: 4_000_000 });
    await put(6, {});
    await put(7, { source: { type: "job", id: uid(207) }, cost: 9_000_000 });
    const x = await marketingAccountCosts(s, r.client);
    expect(x.study.total).toBe(6_000_000);
    expect(x.study.byDocument).toEqual({ "client-brief": 2_000_000,
      "assessment-social": 4_000_000 });
    expect(x.months).toEqual([{ period: "2026-12-01-31d", total: 2_000_000 },
      { period: "2027-01-01-31d", total: 4_000_000 }]);
    expect(x.unlinked).toBe(1);
    expect(x.runs).toBe(6);
  });
});
