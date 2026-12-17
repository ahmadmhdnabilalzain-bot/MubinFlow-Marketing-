import { describe, expect, it } from "vitest";
import { MARKETING_STANDING_RELEASES } from "@payroll/contract";
import { marketingDue } from "../../src/marketing/due";
import type { MarketingDueInput } from "../../src/marketing/due";
import { marketingMayCarryOutBatch } from "../../src/marketing/carry-out";
import {
  MARKETING_ITEM_WORDS,
  MARKETING_OTHER_WORDS,
  MARKETING_PLATFORM_WORDS,
} from "../../src/marketing/standing-cover";
import { action, classBy, record, request, spendFacts, uid, usage } from
  "./outward-kit";

const pd = classBy((x) => x.kind === "paid" && x.level2 === "standing"
  && x.owner !== "all");
const NOW = "2026-12-20T22:30:00Z";
const mk = (n: number) => action(pd, { id: uid(n), amount: "10.00",
  dueAt: "2026-12-20T20:00:00Z",
  allowedBy: { by: "standing", record: "rec-1" } });
const due = (today: string, day: string, count: number): MarketingDueInput =>
  ({ now: NOW, today, lastServed: [], shared: [],
    actions: [1, 2, 3].map(mk),
    connections: [{ client: "test-client", platform: "instagram",
      state: "linked" }],
    daily: [{ client: "test-client", platform: "instagram", limit: 99,
      doneToday: 0 }],
    records: [{ id: "rec-1", client: "test-client", perDay: 2 }],
    usage: [{ record: "rec-1", client: "test-client", period: "2026-12-01-31d",
      amountSpent: "0.00", actionsPerDay: [{ day, count }] }],
    spend: spendFacts() }) as never;

describe("14. the local day", () => {
  it("22:30 UTC is already the next day in the Gulf: the count is "
    + "of the local day", () => {
    const local = marketingDue(due("2026-12-21", "2026-12-20", 2));
    expect(local).toMatchObject({ ok: true });
    expect(local.ok && local.now.length).toBe(2);
    const utc = marketingDue(due("2026-12-20", "2026-12-20", 2));
    expect(utc.ok && utc.now.length).toBe(0);
  });
  it("is invalid without a local date", () => {
    const i = { ...due("2026-12-21", "2026-12-21", 0) } as
      Record<string, unknown>;
    delete i.today;
    expect(marketingDue(i as never).ok).toBe(false);
  });
  it("the batch counts the action on the local day given", () => {
    const rec = record(pd, { limits: { budgetCap: "900.00", perDay: 2 } });
    const item = (n: number) => { const a = request(pd, { level: 2,
      record: rec, today: "2026-12-21" });
    const { action: _a, agent: _g, client: _c, flags: _f, platform: _p,
      item: _i, arabic: _r, amount: _m, usage: _u, spend: _s, ...facts } = a;
    return { action: mk(n), facts, flags: [], releases: [] }; };
    const r = marketingMayCarryOutBatch({ items: [1, 2, 3].map(item),
      usage: [usage(rec, { period: "2026-12-01-31d", actionsPerDay: [
        { day: "2026-12-20", count: 2 }] })], spend: spendFacts() });
    if (!r.ok) throw new Error(r.message);
    expect(r.results.filter((x) => x.answer.ok).length).toBe(2);
    expect(r.usage[0]!.actionsPerDay).toContainEqual(
      { day: "2026-12-21", count: 2 });
  });
});

describe("16. the stated words", () => {
  const all = new Set<string>(MARKETING_STANDING_RELEASES
    .flatMap((k) => [...k.mustState]));
  const lists = [MARKETING_PLATFORM_WORDS, MARKETING_ITEM_WORDS,
    MARKETING_OTHER_WORDS];
  it("every word the data asks for is in exactly one list", () => {
    for (const w of all) {
      expect(lists.filter((l) => l.includes(w)).length, w).toBe(1);
    }
  });
  it("no word is in a list that the data never asks for", () => {
    for (const l of lists) for (const w of l) expect(all.has(w), w).toBe(true);
  });
});
