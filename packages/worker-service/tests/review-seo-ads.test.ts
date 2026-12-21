// Review of the seo-ads merges (W-REVIEW): each test shows a bug that
// was found by reading the code cold; the fix is named beside it.
import { describe, expect, it } from "vitest";
import { FORM, ORDER, at, own, rig, START, C } from "./ads-kit";
import type { MarketingAdsForm } from "@payroll/contract";

const ticked = (monthlyAed: number): MarketingAdsForm => ({ ...FORM,
  platforms: [{ platform: "tiktok", adAccount: "a" }],
  adBudget: { ...FORM.adBudget, monthlyAed } });

describe("a platform share under its own minimum never spends", () => {
  // OPEN: the lead rules first (the shared fixture splits AED 3001 so
  // TikTok gets AED 50 a day, under its AED 184 minimum; enforcing the
  // refusal in ads-order `build` fails 40 fixture-bound tests).
  it("is not built, not put to the client as money, never started",
    async () => {
      const r = rig({ form: ticked(1500) });
      await r.pay(); r.st.linked = [own("tiktok")];
      await r.tick(START);
      r.act({ kind: "approve-creative", creative: "cr-tiktok" });
      const ran = await r.tick(at(1));
      expect(r.log.filter((l) => l.startsWith("build"))).toEqual([]);
      expect(ran[0]!.state).toBe("held");
      const s = (await r.records.get<{ held: Record<string, string[]>;
        moneyAsked?: string }>("ads-order", `${C}/${ORDER}`))!;
      expect(s.moneyAsked).toBeUndefined();
      expect(JSON.stringify(s.held)).toContain("minimum");
      // an approval of money cannot start it either
      r.act({ kind: "approve-money", plan: `${ORDER}-plan1`,
        totalAed: 1500, at: at(2) });
      await r.tick(at(3));
      expect(r.log.filter((l) => l.startsWith("start"))).toEqual([]);
    });
});

import { newOrder, tick, type SearchPorts } from "../src/search-order";

const RULES = { seat: "performance-lead", escalateTo: "cto",
  maxReturns: 2 };
const NOW = "2026-12-21T09:00:00.000Z";

describe("a retried audit step does not repeat its findings", () => {
  it("audit-geo whose page read failed once adds its findings once",
    async () => {
      const o = newOrder("S1", "c1", "https://x.example/", false,
        { sector: "food", areas: ["dubai"], goals: [] });
      o.done = ["brief", "readback", "payment", "audit-technical",
        "audit-onpage", "audit-local"];
      o.paid = true;
      let reads = 0;
      const p = { audit: async (step: string) => step === "audit-geo"
        ? [{ id: "ai-no-llms", level: "medium" as const, owner: "web",
          count: 1, evidence: [{ url: "https://x.example/" }] }] : [],
      geoRead: async () => {
        reads += 1;
        if (reads === 1) throw new Error("page read failed");
        return { site: "https://x.example/", pages: [], findings: [] };
      }, approve: async () => { throw new Error("stop"); },
      store: async () => {} } as unknown as SearchPorts;
      await tick(o, p, NOW, RULES);
      await tick(o, p, NOW, RULES);
      const ids = o.findings.filter((f) => f.id === "ai-no-llms");
      expect(ids).toHaveLength(1);
    });
});

import { placementsOf } from "../src/search-placements";
describe("a read date must be a real day", () => {
  it("refuses 2026-02-30", () => {
    const l = placementsOf([{ url: "https://dir.example/uae", title:
      "UAE directory", text: "directory Dubai", readAt: "2026-02-30" }],
    { sector: "food", areas: ["dubai"] }, "https://x.example/",
    "2026-12-21");
    expect(l.targets).toHaveLength(0);
    expect(l.skipped[0]!.why).toBe("no read date");
  });
});

describe("a refused platform: told once, re-planned, never started", () => {
  const form = (monthlyAed: number, ps = ["tiktok"]): MarketingAdsForm => ({
    ...FORM, platforms: ps.map((p) => ({ platform: p as "tiktok",
      adAccount: "a" })), adBudget: { ...FORM.adBudget, monthlyAed } });
  it("tells the client what to do, once", async () => {
    const r = rig({ form: form(1500) });
    await r.pay(); r.st.linked = [own("tiktok")];
    await r.tick(START);
    r.act({ kind: "approve-creative", creative: "cr-tiktok" });
    await r.tick(at(1)); await r.tick(at(2));
    const m = (await r.msgs()).filter((x) => x.en.includes("at least"));
    expect(m).toHaveLength(1);
    expect(m[0]!.en).toContain("raise the monthly budget");
    expect(m[0]!.en).not.toMatch(/skills\/|sources\.md/);
  });
  it("makes a new plan when the budget is raised, asks again for it",
    async () => {
      const f = { v: form(1500) };
      const r = rig({ form: f.v });
      await r.pay(); r.st.linked = [own("tiktok")];
      await r.tick(START);
      r.act({ kind: "approve-creative", creative: "cr-tiktok" });
      await r.tick(at(1));
      r.st.form = form(6000);
      await r.tick(at(2));
      const s = (await r.records.get<{ plan: { id: string };
        moneyAsked?: string; held: object }>("ads-order",
        `${C}/${ORDER}`))!;
      expect(s.plan.id).toBe(`${ORDER}-plan2`);
      expect(s.moneyAsked).toBeDefined();
      expect(s.held).toEqual({});
      // the old plan's approval counts for nothing
      r.act({ kind: "approve-money", plan: `${ORDER}-plan1`,
        totalAed: 1500, at: at(3) });
      await r.tick(at(4));
      expect(r.log.filter((l) => l.startsWith("start"))).toEqual([]);
      r.act({ kind: "approve-money", plan: `${ORDER}-plan2`,
        totalAed: 6000, at: at(5) });
      await r.tick(at(6));
      expect(r.log.filter((l) => l.startsWith("start"))).toEqual([
        "start:tiktok"]);
    });
});
