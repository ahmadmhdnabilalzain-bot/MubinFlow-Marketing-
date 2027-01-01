// LEDGER 5dp/5dr: a top-up may only add money for a service whose
// list is full and confirmed.
import { marketingChatKey } from "@payroll/contract";
import { describe, expect, it, vi } from "vitest";
import { giveList } from "./list-kit";
import { rig, uid } from "./kit";

vi.mock("../../../../../org/prices.json", () =>
  import("../../../../engine/tests/marketing/frozen-prices.json"));

const PERIOD = "2026-12-01-31d";
const topUp = async (r: any) => r.billing.topUp({ session: r.owner,
  client: r.client, id: uid(2), period: PERIOD,
  cardRef: await r.card(),
  pieces: [{ id: uid(3), item: "extra-card-name" }],
  reason: "More posts, please." });
const give = (r: any, service: string, without: string[] = []) =>
  giveList(r.host.ports.store, r.client, "order-1", service, without);
const shut = { ok: false, code: "list-not-complete" };

describe("billing asks the list before it takes money", () => {
  it("top-up: nothing is charged while the list is short", async () => {
    const r = await rig({}, false);
    expect(await topUp(r)).toMatchObject(shut);
    await give(r, "organic-social", ["approver"]);
    await give(r, "paid-social");
    const no: any = await topUp(r);
    expect(no).toMatchObject(shut);
    expect(no.message).toMatch(/approv/i);
    expect(r.host.test.payments.effects()).toBe(0);
    await give(r, "organic-social");
    expect(await topUp(r)).toMatchObject({ ok: true });
    expect(r.host.test.payments.effects()).toBe(1);
  });
  // a paid order keeps running; a top-up on it is new money
  it("top-up: none on a paid order with no licence", async () => {
    const r = await rig({}, false);
    await give(r, "organic-social");
    const s = r.host.ports.store;
    const key = marketingChatKey(r.client, "organic-social");
    const had = await s.get(r.client, "intake-chat", key);
    if (!had.ok) throw new Error(had.message);
    const licence = { value: "We have none.",
      at: "2026-12-07T09:00:00.000Z", said: "0" };
    await s.replace(r.client, "intake-chat", { ...had.record,
      sector: "food-drink",
      floor: { ...had.record.floor, licence } }, had.version);
    const no: any = await topUp(r);
    expect(no).toMatchObject(shut);
    expect(no.message).toMatch(/trade licence/i);
    expect(r.host.test.payments.effects()).toBe(0);
  });
});

// a top-up is for the order that runs; a paid order never blocks itself
describe("billing and the order that runs", () => {
  const paid = async (r: any, id: string, period = PERIOD) => {
    const w = await r.host.ports.store.create(r.client, "signup-order", {
      id, client: r.client, service: "organic-social",
      period: { start: "2026-12-01", end: "2026-12-31", days: 31 },
      lines: [{ kind: "service", description: "Posts", quantity: 1,
        unitFils: 100, netFils: 100 }], netFils: 100, grossFils: 100,
      state: "paid", notices: [],
      createdAt: "2026-12-01T08:00:00.000Z" } as never);
    expect(w.ok ? period : w.message).toBe(PERIOD);
  };
  const chat = async (r: any, change: (st: any) => any) => {
    const key = marketingChatKey(r.client, "organic-social");
    const had = await r.host.ports.store.get(r.client, "intake-chat", key);
    await r.host.ports.store.replace(r.client, "intake-chat",
      change(had.record), had.version);
  };
  it("takes a top-up on a paid chat whose print no longer matches",
    async () => {
      const r = await rig({}, false);
      await give(r, "organic-social");
      await paid(r, "order-1");
      await chat(r, (st) => ({ ...st,
        review: { ...st.review, print: "0".repeat(64) } }));
      expect(await topUp(r)).toMatchObject({ ok: true });
    });
  it("takes it while a new order of the service is still unpaid",
    async () => {
      const r = await rig({}, false);
      await give(r, "organic-social");
      await paid(r, "order-1");
      await chat(r, ({ confirmedAt: _c, briefYes: _y, ...st }) =>
        ({ ...st, order: "order-2", status: "open" }));
      expect(await topUp(r)).toMatchObject({ ok: true });
    });
});
