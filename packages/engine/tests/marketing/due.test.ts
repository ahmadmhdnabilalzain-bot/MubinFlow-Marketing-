import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { marketingDue } from "../../src/marketing/due";
import type { MarketingDueInput } from "../../src/marketing/due";
import { action, classBy, uid } from "./outward-kit";

const c = classBy((x) => x.kind === "public");
const NOW = "2026-12-20T10:00:00Z";
const at = (min: number) => new Date(Date.parse(NOW) + min * 60_000)
  .toISOString().replace(".000", "");
const internal = classBy((x) => x.kind === "internal"
  && x.level2 === "alone");
const item = (n: number, client: string, min: number, platform = "instagram",
  state = "stored") => action(platform === "" ? internal : c,
  { id: uid(n), client, dueAt: at(min), state,
    attempts: state === "stored" ? 0 : 1,
    ...(platform === "" ? {} : { platform }),
    ...(state === "leased" ? { leaseUntil: at(60) } : {}) });
const linked = (client: string, platform = "instagram", state = "linked") =>
  ({ client, platform, state }) as never;
type Row = { client: string; platform: string; limit?: number;
  doneToday?: number };
const rows = (over: Row[] = []) =>
  ["c-a", "c-b", "c-c"].flatMap((client) => ["instagram", "x"].map(
    (platform) => over.find((o) => o.client === client
      && o.platform === platform) ?? { client, platform, limit: 99,
      doneToday: 0 }));
const input = (over: { daily?: Row[]; actions?: object[]; shared?: object[] }
  = {}): MarketingDueInput => ({ now: NOW, today: "2026-12-20",
  actions: [], lastServed: [],
  connections: ["c-a", "c-b", "c-c"].flatMap((c1) => ["instagram", "x"]
    .map((p) => linked(c1, p))), shared: [], ...over,
  daily: rows(over.daily) }) as MarketingDueInput;
const go = (i: MarketingDueInput) => {
  const r = marketingDue(i);
  if (!r.ok) throw new Error(r.message);
  return r;
};
const ids = (...n: number[]) => n.map(uid);

describe("what is due", () => {
  it("lists due stored actions in order of time, then id", () => {
    const r = go(input({ actions: [item(3, "c-a", -5), item(1, "c-a", -30),
      item(2, "c-a", -30)] }));
    expect(r.now).toEqual(ids(1, 2, 3));
    expect(r.held).toEqual([]);
  });
  it("leaves out what is not yet due and what is not stored", () => {
    const r = go(input({ actions: [item(1, "c-a", 1), item(2, "c-a", -1),
      item(3, "c-a", -1, "instagram", "held"),
      item(4, "c-a", -1, "instagram", "leased"),
      item(5, "c-a", -1, "instagram", "done")] }));
    expect(r.now).toEqual(ids(2));
    expect(r.held).toEqual([]);
  });
  it("an action due exactly now is due", () => {
    expect(go(input({ actions: [item(1, "c-a", 0)] })).now).toEqual(ids(1));
  });
  it("an action with no platform is not limited", () => {
    const r = go(input({ actions: [item(1, "c-a", -1, "")],
      shared: [{ platform: "instagram", remaining: 0 }] }));
    expect(r.now).toEqual(ids(1));
  });
});

describe("the daily limit of a client on a platform", () => {
  const items = [item(1, "c-a", -5), item(2, "c-a", -4), item(3, "c-a", -3)];
  it("takes no more than the day has left, the earliest first", () => {
    const r = go(input({ actions: items, daily: [{ client: "c-a",
      platform: "instagram", limit: 3, doneToday: 1 }] }));
    expect(r.now).toEqual(ids(1, 2));
    expect(r.held).toEqual([expect.objectContaining({ action: uid(3),
      code: "daily-limit" })]);
  });
  it("holds all when the day is full", () => {
    const r = go(input({ actions: items, daily: [{ client: "c-a",
      platform: "instagram", limit: 2, doneToday: 2 }] }));
    expect(r.now).toEqual([]);
    expect(r.held.map((h) => h.code)).toEqual(Array(3).fill("daily-limit"));
  });
  it("is the client's own, not another's", () => {
    const r = go(input({ actions: [item(1, "c-a", -5), item(2, "c-b", -4)],
      daily: [{ client: "c-a", platform: "instagram", limit: 0,
        doneToday: 0 }] }));
    expect(r.now).toEqual(ids(2));
  });
});

describe("the application's shared quota", () => {
  it("is shared fairly between clients, not by who is first", () => {
    const items = [item(1, "c-a", -50), item(2, "c-a", -49),
      item(3, "c-a", -48), item(4, "c-b", -10), item(5, "c-b", -9),
      item(6, "c-c", -8)];
    const r = go(input({ actions: items,
      shared: [{ platform: "instagram", remaining: 3 }] }));
    expect(r.now).toEqual(ids(1, 4, 6));
    expect(r.held.map((h) => h.code)).toEqual(Array(3).fill("shared-quota"));
  });
  it("gives the rest to a client that is still waiting", () => {
    const items = [item(1, "c-a", -50), item(2, "c-a", -49),
      item(3, "c-a", -48), item(4, "c-b", -10)];
    const r = go(input({ actions: items,
      shared: [{ platform: "instagram", remaining: 3 }] }));
    expect(r.now).toEqual(ids(1, 2, 4));
  });
  it("holds everything when none is left", () => {
    const r = go(input({ actions: [item(1, "c-a", -5)],
      shared: [{ platform: "instagram", remaining: 0 }] }));
    expect(r.now).toEqual([]);
    expect(r.held[0]).toMatchObject({ code: "shared-quota" });
  });
  it("is kept apart per platform", () => {
    const r = go(input({ actions: [item(1, "c-a", -5, "instagram"),
      item(2, "c-a", -4, "x")], shared: [{ platform: "instagram",
      remaining: 0 }] }));
    expect(r.now).toEqual(ids(2));
  });
});

describe("a platform that is not linked", () => {
  it.each(["not-linked", "lapsed", "revoked", "restricted"])(
    "holds the actions of a %s connection", (state) => {
      const r = go({ ...input({ actions: [item(1, "c-a", -5)] }),
        connections: [linked("c-a", "instagram", state)] });
      expect(r.now).toEqual([]);
      expect(r.held[0]).toMatchObject({ code: "connection-not-linked" });
    });
  it("holds an action whose connection is not known", () => {
    const r = go({ ...input({ actions: [item(1, "c-a", -5)] }),
      connections: [] });
    expect(r.held[0]).toMatchObject({ code: "connection-not-linked" });
  });
});

describe("invalid input", () => {
  it("is refused, not thrown", () => {
    for (const bad of [null, {}, { ...input(), now: "soon" },
      { ...input(), actions: [{ action: { id: "x" } }] }]) {
      expect(marketingDue(bad as never)).toMatchObject({ ok: false,
        code: "invalid-request" });
    }
  });
});

describe("properties", () => {
  const clients = ["c-a", "c-b", "c-c"];
  const gen = fc.record({
    list: fc.array(fc.record({ client: fc.constantFrom(...clients),
      min: fc.integer({ min: -90, max: 30 }),
      platform: fc.constantFrom("instagram", "x") }), { maxLength: 30 }),
    shared: fc.integer({ min: 0, max: 8 }),
    limit: fc.integer({ min: 0, max: 5 }),
    done: fc.integer({ min: 0, max: 5 }),
  });
  it("never more than a limit allows, and every action accounted for", () => {
    fc.assert(fc.property(gen, (g) => {
      const items = g.list.map((x, n) => item(n + 1, x.client, x.min,
        x.platform));
      const r = go(input({ actions: items,
        shared: [{ platform: "instagram", remaining: g.shared }],
        daily: clients.map((client) => ({ client, platform: "x",
          limit: g.limit, doneToday: g.done })) }));
      const of = (id: string) => items.find((i) => i.id === id)!;
      const taken = r.now.map(of);
      expect(taken.filter((i) => i.platform === "instagram").length)
        .toBeLessThanOrEqual(g.shared);
      for (const cl of clients) {
        const n = taken.filter((i) => i.platform === "x"
          && i.client === cl).length;
        expect(n + g.done).toBeLessThanOrEqual(Math.max(g.limit, g.done));
        if (g.done >= g.limit) expect(n).toBe(0);
      }
      const due = items.filter((i) => Date.parse(i.dueAt)
        <= Date.parse(NOW)).length;
      expect(r.now.length + r.held.length).toBe(due);
      expect(new Set([...r.now, ...r.held.map((h) => h.action)]).size)
        .toBe(due);
      const times = taken.map((i) => Date.parse(i.dueAt));
      expect([...times].sort((a, b) => a - b)).toEqual(times);
    }), { numRuns: 300 });
  });
  it("the same input gives the same answer", () => {
    const i = input({ actions: [item(1, "c-a", -5), item(2, "c-b", -6)] });
    expect(marketingDue(i)).toEqual(marketingDue(structuredClone(i)));
  });
});
