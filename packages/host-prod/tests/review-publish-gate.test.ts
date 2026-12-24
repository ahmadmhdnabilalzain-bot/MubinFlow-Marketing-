// A client who moves the start date at payment gets a new order under
// the same plan key; the old one can never be paid (LEDGER 4kv).
import { describe, expect, it, vi } from "vitest";
import { deliveryGate } from "../src/publish-gate";

const JUNE = "2026-06-01-30d";
type Order = { id: string; planned?: string; replacedBy?: string;
  tier?: string; state: string; period: object };
const order = (id: string, state: string, extra: Partial<Order> = {}):
  Order => ({ id, state, tier: "standard",
  period: { start: "2026-06-01", end: "2026-06-30", days: 30 },
  ...extra });
const moved = { planned: JUNE,
  period: { start: "2026-06-10", end: "2026-07-09", days: 30 } };

async function sent(orders: Order[], periods = [JUNE],
  dueAt = "2026-06-15T08:00:00Z") {
  const rows: Record<string, unknown[]> = { "signup-order": orders,
    document: periods.map((period) => ({ period, envelope: {
      status: "released", artifact: "content-calendar", version: 1 } })),
    action: [{ payload: { type: "post", ref: "p1" },
      allowedBy: { by: "silence-rule", hours: 48 } }] };
  const publish = vi.fn(async () => ({ ok: true }));
  await deliveryGate({ publish } as never, {
    list: async (_c: string, kind: string, keep: (r: any) => boolean) =>
      ({ ok: true, records: (rows[kind] ?? []).filter(keep as never)
        .map((record) => ({ record })) }),
    get: async (_c: string, _k: string, id: string) => {
      const record = orders.find((o) => o.id === id);
      return record ? { ok: true, record } : { ok: false };
    },
  } as never).publish({} as never, "c", { post: { id: "p1",
    dueAt, builtFrom: [{
      artifact: "content-calendar", version: 1 }] } } as never);
  return publish.mock.calls.length;
}

describe("orders that share one plan key", () => {
  it("sends when the order replacing the old one is paid", async () => {
    expect(await sent([order("old", "awaiting-payment",
      { replacedBy: "new" }), order("new", "paid", moved)])).toBe(1);
  });
  it("sends when a later order paid for the filed plan", async () => {
    expect(await sent([order("old", "awaiting-payment"),
      order("new", "paid", moved)])).toBe(1);
  });
  it("is not held by an unpaid study fee", async () => {
    expect(await sent([order("new", "paid"), order("c-study",
      "awaiting-payment", { tier: "study" })])).toBe(1);
  });
  it("refuses while the replacing order is unpaid", async () => {
    expect(await sent([order("old", "paid", { replacedBy: "new" }),
      order("new", "awaiting-payment", moved)])).toBe(0);
  });
  it("refuses when only the study is paid", async () => {
    expect(await sent([order("new", "awaiting-payment"),
      order("c-study", "paid", { tier: "study" })])).toBe(0);
  });
});

// two plans that both hold the post's day: two keys, two orders
describe("two orders behind one post", () => {
  const WIDE = "2026-06-01-60d";
  const wide = { period: { start: "2026-06-01", end: "2026-07-30",
    days: 60 } };
  it("refuses while either is unpaid", async () => {
    expect(await sent([order("a", "paid"),
      order("b", "awaiting-payment", wide)], [JUNE, WIDE])).toBe(0);
  });
  it("sends once both are paid", async () => {
    expect(await sent([order("a", "paid"), order("b", "paid", wide)],
      [JUNE, WIDE])).toBe(1);
  });
});

describe("the month's edge is Dubai's", () => {
  const july = { period: { start: "2026-07-01", end: "2026-07-30",
    days: 30 } };
  const two = [order("june", "paid"),
    order("july", "awaiting-payment", july)];
  const both = [JUNE, "2026-07-01-30d"];
  it("holds 20:30 UTC on 30 June: it is 1 July in Dubai", async () => {
    expect(await sent(two, both, "2026-06-30T20:30:00Z")).toBe(0);
  });
  it("sends 19:30 UTC on 30 June: still June in Dubai", async () => {
    expect(await sent(two, both, "2026-06-30T19:30:00Z")).toBe(1);
  });
});
