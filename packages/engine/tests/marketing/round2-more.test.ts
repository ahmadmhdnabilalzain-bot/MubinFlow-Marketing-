import { describe, expect, it } from "vitest";
import { marketingDue } from "../../src/marketing/due";
import type { MarketingDueInput } from "../../src/marketing/due";
import {
  action, classBy, paidByPerson, publicStanding, spendFacts, uid, usage,
} from "./outward-kit";

const c = classBy((x) => x.kind === "public");
const NOW = "2026-12-20T10:00:00Z";
const at = (min: number) => new Date(Date.parse(NOW) + min * 60_000)
  .toISOString().replace(".000", "");
const item = (n: number, client: string, min: number, extra: object = {}) =>
  action(c, { id: uid(n), client, dueAt: at(min), ...extra });
const pd = paidByPerson();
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
  it("keeps a running record usage: a daily limit", () => {
    const rec = { id: "rec-1", client: "c-a", perDay: 2 };
    const p = publicStanding();
    const items = Array.from({ length: 5 }, (_, n) => action(p, {
      id: uid(n + 1), client: "c-a", dueAt: at(-30 + n),
      allowedBy: { by: "standing", record: "rec-1" } }));
    const u = { ...usage({ id: "rec-1" }), client: "c-a" };
    const r = go(base({ actions: items, records: [rec], usage: [u] }));
    expect(r.now.length).toBe(2);
    expect(r.held.map((h) => h.code)).toEqual(Array(3).fill("record-limit"));
  });
  it("an amount with no spend facts is invalid", () => {
    const i = base({ actions: [money(1, "c-a", -5)] });
    expect(marketingDue(i).ok).toBe(false);
  });
  it("a standing action with no limits row is held", () => {
    const i = base({ actions: [action(publicStanding(), { id: uid(1),
      client: "c-a", dueAt: at(-5),
      allowedBy: { by: "standing", record: "rec-1" } })] });
    expect(go(i).held[0]).toMatchObject({ code: "record-limit" });
  });
});
