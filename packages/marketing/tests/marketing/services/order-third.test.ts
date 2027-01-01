// The kind narrows which orders a piece can be of, a slot's calendar says
// it outright, a held filing asks in one row, and only the one reader
// reads paid orders to say whose a piece is.
import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import {
  marketingMemoryStore, marketingRefuse,
} from "../../../src/marketing";
import { marketingSameOrder }
  from "../../../src/marketing/services/order-of";
import { marketingClientOrders, marketingServicesMaking }
  from "../../../src/marketing/services/client-orders";
import { marketingIdsCheck }
  from "../../../src/marketing/services/toolhost-ids";
import { marketingJudged }
  from "../../../src/marketing/services/piece-work";
import { CLIENT, fakeStore, J1, J2, P } from "./fake-kit";
import { paidOrder } from "./paid-kit";

const social = { jobNumber: J1, service: "organic-social" };
const site = { jobNumber: J2, service: "website" };
const copy = { period: P, envelope: { artifact: "copy-deliverable",
  version: 1 } };

describe("a social piece that names no order", () => {
  it("is the social order's, beside a website still running", () => {
    expect(marketingServicesMaking("copy-deliverable"))
      .toEqual(["organic-social", "paid-social"]);
    expect(marketingSameOrder(copy, social, [social, site])).toBe("yes");
  });

  it("is not held for want of a selling service", () => {
    expect(marketingSameOrder(copy, site, [site])).toBe("yes");
  });

  it("is the order's of the one calendar with its slot", async () => {
    const calendar = { jobNumber: J2, period: P, body: { postSlots:
      [{ id: "s_001" }] }, envelope: { artifact: "content-calendar",
      version: 1, date: "2026-12-01" } };
    const store = fakeStore({ document: [calendar] });
    const row = { ...copy, key: "s_001" };
    const judged = (jobNumber: string) => marketingJudged(store, CLIENT,
      [row], { jobNumber, period: P }, "order s-001");
    expect(await judged(J2)).toEqual({ mine: [row] });
    expect(await judged(J1)).toEqual({ mine: [] });
  });
});

async function filing(states: ("paid" | "unpaid")[]) {
  const store = marketingMemoryStore();
  for (const [i, state] of states.entries()) {
    const id = `o-${i + 1}`;
    await paidOrder({ client: CLIENT, host: { ports: { store } } }, { id });
    if (state === "unpaid") {
      const got: any = await store.get(CLIENT, "signup-order", id);
      const { paidAt: _p, briefYes: _y, ...rest } = got.record;
      const w = await store.replace(CLIENT, "signup-order",
        { ...rest, state: "awaiting-payment" }, got.version);
      expect(w.ok ? "" : w.message).toBe("");
    }
    await store.create(CLIENT, "job", { client: CLIENT,
      number: `C-0001-J00${i + 1}`, n: i + 1, kind: "website", order: id,
      title: "Order", openedBy: { kind: "system", id: "test" },
      openedAt: "2026-11-20T00:00:00.000Z" } as never);
  }
  const env: any = { run: { client: CLIENT, task: { id:
    "0a0a0a0a-0000-4000-8000-000000000001", period: P } }, ports: { store,
    clock: { now: async () => ({ ok: true,
      instant: "2026-12-06T09:00:00.000Z" }) } } };
  const input: any = { client: CLIENT, document: { envelope: {
    artifact: "content-calendar", version: 1 }, body: {} } };
  const file = () => store.transaction(CLIENT, async (tx) => {
    const no = await marketingIdsCheck({ ...env, ports: { ...env.ports,
      store: store } }, tx, input);
    return (no ? marketingRefuse("not-found", "held")
      : { ok: true }) as never;
  });
  const rows = async () => (await store.list(CLIENT, "alarm", (a) =>
    a.subject.startsWith("which-order "))) as never as
    { records: unknown[] };
  return { file, rows };
}

describe("a calendar filed with no order", () => {
  it("is held with one which-order row, however often", async () => {
    const f = await filing(["paid", "paid"]);
    expect((await f.file()).ok).toBe(false);
    expect((await f.file()).ok).toBe(false);
    expect((await f.rows()).records).toHaveLength(1);
  });

  it("is not held for a checkout never paid", async () => {
    const f = await filing(["unpaid"]);
    expect((await f.file()).ok).toBe(true);
  });
});

/** Files that read paid orders for money, scope or a job's own opening,
 * never to say whose a piece of work is. */
const OTHER_READERS = ["ads-yes.ts", "orchestrator-paid-gate.ts",
  "pay-period.ts", "revisions.ts", "sync-common.ts",
  "agreed-platforms.ts", "billing-renewal.ts", "billing.ts",
  "client-record.ts", "intake-chat-yes.ts", "job-delivery.ts",
  // a chat's own order by its number: is it paid, so closed to words
  "intake-added.ts", "intake-confirm.ts",
  "list-missing.ts", "meter-position.ts", "orchestrator-brief-yes.ts",
  "orchestrator-facts.ts", "orchestrator-orders.ts", "paid-level.ts",
  "period-at.ts", "queue-list.ts", "talk-door.ts",
  // money, and whether the one order a chat is for is paid
  "billing.ts", "intake-added.ts", "intake-confirm.ts"];

describe("who reads paid orders", () => {
  it("is the one reader, for whose a piece is", async () => {
    // the reader itself: a checkout never paid is no order
    expect(await marketingClientOrders(fakeStore({
      job: [{ number: J1, id: J1, order: "o-1" }],
      "signup-order": [{ id: "o-1", state: "awaiting-payment" }] }),
    CLIENT)).toEqual([]);
    const dir = new URL("../../../src/marketing/services/",
      import.meta.url);
    const found = readdirSync(dir).filter((f) => f.endsWith(".ts")
      && /"signup-order"|marketingPaidOrders?\b/
        .test(readFileSync(new URL(f, dir), "utf8")));
    expect(found.filter((f) => !OTHER_READERS.includes(f)).sort())
      .toEqual(["client-orders.ts", "paid-order.ts"]);
  });
});
