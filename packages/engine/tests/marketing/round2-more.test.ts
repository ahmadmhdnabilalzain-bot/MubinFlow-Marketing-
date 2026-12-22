import { describe, expect, it } from "vitest";
import { MARKETING_SCREENS } from "@payroll/contract";
import { marketingDue } from "../../src/marketing/due";
import type { MarketingDueInput } from "../../src/marketing/due";
import {
  marketingOnSwitch,
  marketingStandingFromPlan,
} from "../../src/marketing/standing-plan";
import {
  action, classBy, CLIENT, spendFacts, uid, usage,
} from "./outward-kit";

const c = classBy((x) => x.kind === "public");
const NOW = "2026-12-20T10:00:00Z";
const at = (min: number) => new Date(Date.parse(NOW) + min * 60_000)
  .toISOString().replace(".000", "");
const item = (n: number, client: string, min: number, extra: object = {}) =>
  action(c, { id: uid(n), client, dueAt: at(min), ...extra });
const pd = classBy((x) => x.kind === "paid" && x.level2 === "standing"
  && x.owner !== "all");
const money = (n: number, client: string, min: number, rec?: string) =>
  action(pd, { id: uid(n), client, dueAt: at(min), amount: "10.00",
    ...(rec ? { allowedBy: { by: "standing", record: rec } } : {}) });
const base = (over: object = {}): MarketingDueInput => ({ now: NOW,
  today: "2026-12-20",
  actions: [], lastServed: [], shared: [],
  connections: ["c-a", "c-b", "c-c"].map((client) => ({ client,
    platform: "instagram", state: "linked" })),
  daily: ["c-a", "c-b", "c-c"].map((client) => ({ client,
    platform: "instagram", limit: 99, doneToday: 0 })),
  ...over }) as MarketingDueInput;
const go = (i: MarketingDueInput) => {
  const r = marketingDue(i);
  if (!r.ok) throw new Error(r.message);
  return r;
};

describe("9. due", () => {
  it("refuses the same action id twice", () => {
    const i = base({ actions: [item(1, "c-a", -5), item(1, "c-a", -4)] });
    expect(marketingDue(i)).toMatchObject({ ok: false,
      code: "invalid-request" });
  });
  it("holds a platform action with no daily-limit row", () => {
    const r = go(base({ actions: [item(1, "c-a", -5)], daily: [] }));
    expect(r.now).toEqual([]);
    expect(r.held[0]).toMatchObject({ code: "no-limit-known" });
  });
  it("serves the least recently served client first when short", () => {
    const items = [item(1, "c-a", -50), item(2, "c-b", -10),
      item(3, "c-c", -5)];
    const r = go(base({ actions: items, shared: [{ platform: "instagram",
      remaining: 2 }], lastServed: [
      { client: "c-a", at: "2026-12-20T09:55:00Z" },
      { client: "c-b", at: "2026-12-20T08:00:00Z" }] }));
    expect(r.now).toEqual([uid(2), uid(3)]);
    expect(r.held[0]).toMatchObject({ action: uid(1),
      code: "shared-quota" });
  });
  it("a client never served goes before one served", () => {
    const items = [item(1, "c-a", -50), item(2, "c-b", -5)];
    const r = go(base({ actions: items, shared: [{ platform: "instagram",
      remaining: 1 }], lastServed: [{ client: "c-a",
      at: "2026-12-19T08:00:00Z" }] }));
    expect(r.now).toEqual([uid(2)]);
  });
  it("keeps a running spend: ten of 10.00 against 50.00 take five", () => {
    const items = Array.from({ length: 10 }, (_, n) => money(n + 1, "c-a",
      -30 + n));
    const r = go(base({ actions: items,
      spend: spendFacts({ budget: "50.00" }) }));
    expect(r.now.length).toBe(5);
    expect(r.held.every((h) => h.code === "above-budget")).toBe(true);
  });
  it("keeps a running record usage: a cap and a daily limit", () => {
    const rec = { id: "rec-1", client: "c-a", budgetCap: "30.00",
      perDay: 2 };
    const items = Array.from({ length: 5 }, (_, n) => money(n + 1, "c-a",
      -30 + n, "rec-1"));
    const u = { ...usage({ id: "rec-1" }), client: "c-a" };
    const r = go(base({ actions: items, records: [rec], usage: [u],
      spend: spendFacts({ budget: "900.00" }) }));
    expect(r.now.length).toBe(2);
    expect(r.held.map((h) => h.code)).toEqual(Array(3).fill("record-limit"));
  });
  it("an amount with no spend facts is invalid", () => {
    const i = base({ actions: [money(1, "c-a", -5)] });
    expect(marketingDue(i).ok).toBe(false);
  });
  it("a standing action with no limits row is held", () => {
    const i = base({ actions: [money(1, "c-a", -5, "rec-1")],
      spend: spendFacts() });
    expect(go(i).held[0]).toMatchObject({ code: "record-limit" });
  });
});

describe("7. standing releases and a switch", () => {
  const docs = [...new Set(MARKETING_SCREENS.plan.standing)].length > 0
    ? ["content-calendar", "lifecycle-map", "community-rules",
      "budget-allocation", "paid-media-plan"].map((artifact) =>
      ({ artifact, version: 1 })) : [];
  const approval = { id: uid(1), client: CLIENT, period: "2026-12-01-31d",
    approvedBy: { userId: "u", name: "Faisal", role: "client-owner" },
    approvedAt: "2026-12-03T08:00:00Z", budgets: { contentCreating:
      "3000.00", boostingAndOthers: "1500.00" },
    documents: docs, standingReleases: [], charge: uid(2) };
  const plan = { approval: approval as never, replies: "agents" as const,
    releasedOn: "2026-12-03" };
  const made = (level: 1 | 2) => {
    const r = marketingStandingFromPlan({ ...plan, level });
    if (!r.ok) throw new Error(r.message);
    return r.create;
  };
  const sw = (usages: object[], from: 1 | 2 = 2, to: 1 | 2 = 1) =>
    marketingOnSwitch({ plan, from, to, today: "2026-12-10",
      records: made(from), usage: usages as never });
  const spent = (rs: ReturnType<typeof made>, over: object = {}) => rs
    .filter((r) => r.limits?.budgetCap).map((r) => usage(r, over));
  it("a re-issued record has a new id, never the ended one's", () => {
    const old = made(2);
    const r = sw(spent(old));
    if (!r.ok) throw new Error(r.message);
    expect(r.issue.length).toBeGreaterThan(0);
    for (const n of r.issue) {
      expect(old.map((o) => o.id)).not.toContain(n.id);
      expect(n.id).toMatch(/-l1-\d+$/);
    }
    expect(new Set(r.issue.map((n) => n.id)).size).toBe(r.issue.length);
  });
  it("a second switch gets a further id", () => {
    const first = made(2);
    const r1 = sw(spent(first));
    if (!r1.ok) throw new Error(r1.message);
    const all = [...first, ...r1.issue];
    const r2 = marketingOnSwitch({ plan, from: 1, to: 2,
      today: "2026-12-11", records: all, usage: spent(all) });
    if (!r2.ok) throw new Error(r2.message);
    for (const n of r2.issue) {
      expect(all.map((o) => o.id)).not.toContain(n.id);
    }
  });
  it("usage of every ended paid record is required", () => {
    const old = made(2);
    const some = spent(old).slice(1);
    expect(sw(some)).toMatchObject({ ok: false, code: "usage-missing" });
    expect(sw([])).toMatchObject({ ok: false, code: "usage-missing" });
    expect(marketingOnSwitch({ plan, from: 2, to: 0, today: "2026-12-10",
      records: old, usage: [] })).toMatchObject({ ok: false,
      code: "usage-missing" });
  });
  it("usage is matched on record, client and period", () => {
    const old = made(2);
    for (const over of [{ client: "other-client" },
      { period: "2026-11-01-30d" },
      { record: "another" }]) {
      expect(sw(spent(old, over))).toMatchObject({ ok: false,
        code: "usage-missing" });
    }
  });
  it("what was spent is never reset by a switch", () => {
    const old = made(2);
    const r = sw(spent(old, { amountSpent: "400.00" }));
    if (!r.ok) throw new Error(r.message);
    for (const n of r.issue.filter((x) => x.limits?.budgetCap)) {
      expect(n.limits?.budgetCap).toBe("1100.00");
    }
  });
  it("a record that would not be valid has its own skip code", () => {
    const r = marketingStandingFromPlan({ ...plan, level: 2,
      stated: { "released-content-calendar": {
        platforms: "x".repeat(100_001) } } });
    if (!r.ok) throw new Error(r.message);
    expect(r.skipped).toContainEqual(expect.objectContaining({
      kind: "released-content-calendar", code: "record-invalid" }));
  });
});
