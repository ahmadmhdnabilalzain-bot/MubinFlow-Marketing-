// LEDGER 5dp: a manager's ruling on a client's order, in each of the five
// services, shows that order's brief and the client's own words, read
// fresh from the records; never another order's.
import { expect, it } from "vitest";
import { asRuling } from "../../../tools/lib/ruling-model.mjs";
import { ruledTask } from "../../../tools/lib/ruling-case.mjs";
import { chatFirst } from "../../../tools/lib/ruling-case.mjs";
import { withUsage } from "../../../tools/lib/usage.mjs";
import type { ProdHost } from "../src/build";
import { carried, forOrder, watchLostRulings } from "../src/order-words";
import { freshDb, host as kitHost } from "./kit";

const at = "2026-12-20T10:00:00.000Z";
const turn = (from: string, text: string, n: number) =>
  ({ from, text, at: `2026-12-20T10:${String(n).padStart(2, "0")}:00.000Z` });
const SERVICES = ["website", "organic-social", "logo-identity",
  "search-optimisation", "paid-social"];

async function world() {
  const h = await kitHost(await freshDb()) as ProdHost;
  const chats = new Map<string, { turns: object[] }>();
  const lists: Record<string, object[]> = { job: [] };
  for (const [i, service] of SERVICES.entries()) {
    const chat = { client: "c1", service, order: `o-${service}`,
      floor: { goal: { value: `goal of ${service}`, at } },
      turns: [turn("client", `words of ${service}`, i)] };
    chats.set(service, chat);
    lists["job"]!.push({ client: "c1", number: `C-0001-J00${i + 1}`,
      order: `o-${service}` });
  }
  lists["intake-chat"] = [...chats.values()];
  const real = h.ports.store;
  // the chats and jobs are the test's; every other kind is the store's
  const list = async (c: string, kind: string) =>
    /^(job|.*-chat)$/.test(kind) ? { ok: true, records: (lists[kind] ?? [])
      .map((record) => ({ record: structuredClone(record) })) }
      : real.list(c, kind as never);
  const store = new Proxy(h.ports.store, { get: (t, k) =>
    k === "list" ? list : Reflect.get(t, k) });
  const host = () => ({ ...h, ports: { ...h.ports, store } }) as ProdHost;
  return { h: host(), again: host, chats, db: h.db };
}

const rule = () => asRuling(async () =>
  chatFirst(async () => ruledTask("the question")));
const rowsOf = async (h: ProdHost) => {
  const got = await h.ports.store.list("c1", "alarm");
  return got.ok ? got.records.map((r) => r.record as { owner?: string }) : [];
};

it.each(SERVICES)("%s: its own order's words, read at each ruling",
  async (service) => {
    const w = await world();
    const seen: string[] = [];
    const ports = carried(w.h, { make: async (_c: string, _o: string) => {
      seen.push(await rule() as string);
      w.chats.get(service)!.turns.push(turn("client", "a later word", 40));
      seen.push(await rule() as string);
    } }, service);
    await ports.make("c1", `o-${service}`);
    expect(seen[0]).toContain(`Client (${service}): words of ${service}`);
    expect(seen[0]).toContain(`goal of ${service}`);
    expect(seen[0]).not.toContain("a later word");
    expect(seen[1]).toContain(`Client (${service}): a later word`);
    for (const other of SERVICES.filter((s) => s !== service)) {
      expect(seen[1]).not.toContain(`words of ${other}`);
    }
    await w.db.close();
  });

it("a job number stands for its order", async () => {
  const w = await world();
  const got = await forOrder(w.h, "c1", "C-0001-J003", "logo-identity",
    rule);
  expect(got).toContain("words of logo-identity");
  await w.db.close();
});

it.each(SERVICES)("%s: no words on file stops, with one row",
  async (service) => {
    const w = await world();
    w.chats.get(service)!.turns.length = 0;
    const run = (h: ProdHost) =>
      forOrder(h, "c1", `o-${service}`, service, rule);
    await expect(run(w.h)).rejects.toThrow(/no words of the client/);
    // a restart between: the same one row
    await expect(run(w.again())).rejects.toThrow(/no words/);
    const rows = await rowsOf(w.h);
    expect(rows.map((r) => r.owner)).toEqual(["account-manager"]);
    await w.db.close();
  });

it("a ruling of a service with no order in hand is refused", async () => {
  await expect(withUsage({ job: "INT-social-o1", service: "social-content" },
    rule)).rejects.toThrow(/no order in hand/);
});

it("a call is read in every shape, and a bare one is found", async () => {
  const w = await world();
  const seen: string[] = [];
  const see = async () => { seen.push(await rule()); };
  const ports = carried(w.h, { one: (_a: object) => see(),
    two: (_c: string, _o: object) => see(), bare: (_c: string) => see(),
    orders: (_c: string) => "listed" }, "website");
  await ports.one({ client: "c1", orderId: "o-website" });
  await ports.two("c1", { jobNumber: "C-0001-J002" });
  expect(seen[0]).toContain("words of website");
  expect(seen[1]).toContain("words of organic-social");
  expect(() => ports.bare("c1")).toThrow(/names no client and order/);
  expect(ports.orders("c1")).toBe("listed");
});

it("a ruling stopped for want of an order files one row to operations",
  async () => {
    const w = await world();
    watchLostRulings(w.h, "ops");
    const lost = () => withUsage({ role: "quality-reviewer",
      step: "release-gate", service: "website" }, rule);
    for (let i = 0; i < 2; i += 1) {
      await expect(lost()).rejects.toThrow(/no order in hand/);
    }
    await new Promise((r) => setTimeout(r, 300));
    const got = await w.h.ports.store.list("ops", "alarm");
    const rows = got.ok ? got.records.map((r) => r.record as
      { subject: string; owner?: string; figures: string }) : [];
    expect(rows.map((r) => [r.subject, r.owner])).toEqual([[
      "ruling with no order: quality-reviewer at release-gate, job none",
      "operations-manager"]]);
  });
