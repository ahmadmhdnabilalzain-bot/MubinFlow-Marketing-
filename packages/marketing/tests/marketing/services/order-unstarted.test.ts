// A paid order the walk has no step for, because an earlier order of the
// client already has the documents: one row to the account manager, on
// the first pass, once, closed when a step of that order starts.
import { describe, expect, it } from "vitest";
import { marketingAnswerAlarm } from "../../../src/marketing";
import { marketingOrdersUnstarted }
  from "../../../src/marketing/services/orchestrator-orders";
import { CLIENT, PERIOD, RIG, m2aRig, storeDoc } from "./m2a-kit";

const AT = "2026-12-06T09:00:00.000Z";
const J2 = "C-0001-J002";

async function world(paid: boolean, more: object = {}) {
  RIG.job = "C-0001-J001";
  const r = await m2aRig();
  await storeDoc(r, "research-dossier", 1, "signed-off",
    { signOff: { by: "account-manager", date: "2026-12-06" } });
  delete RIG.job;
  const s = r.ports.store;
  const made = await s.create(CLIENT, "job", { client: CLIENT, number: J2,
    n: 2, kind: "other", title: "Second", order: "order-2",
    openedBy: { kind: "system", id: "test" }, openedAt: AT } as never);
  const line = { kind: "service", description: "Work", quantity: 1,
    unitFils: 100, netFils: 100 };
  const order = await s.create(CLIENT, "signup-order", { id: "order-2",
    client: CLIENT, period: { start: "2026-12-01", end: "2026-12-31",
      days: 31 },
    tier: "standard", lines: [line], netFils: 100, grossFils: 100,
    state: paid ? "paid" : "awaiting-payment", notices: [],
    createdAt: AT, ...more } as never);
  if (!made.ok || !order.ok) {
    throw new Error(`${made.ok || made.message} ${
      order.ok || order.message}`);
  }
  return r;
}
const rows = async (r: Awaited<ReturnType<typeof world>>) => {
  const l = await r.ports.store.list(CLIENT, "alarm");
  return l.ok ? l.records.map((x) => x.record)
    .filter((a) => a.subject === `no-step ${J2}`) : [];
};

describe("a paid order with no step", () => {
  it("is one row, told once, and closed when a step starts", async () => {
    const r = await world(true);
    await marketingOrdersUnstarted(r.ports.store, CLIENT, AT);
    await marketingOrdersUnstarted(r.ports.store, CLIENT, AT);
    const [row, ...more] = await rows(r);
    expect(more).toEqual([]);
    expect(row!.figures).toContain(
      `order ${J2} of this client: no step starts by itself`);
    expect(row!.closedAt).toBeUndefined();
    await r.ports.store.create(CLIENT, "task", { id: crypto.randomUUID(),
      client: CLIENT, jobNumber: J2, agent: "account-manager",
      artifact: "client-brief", step: "start", version: 1, todo: "Start.",
      period: PERIOD, createdAt: AT, state: "queued", builtFrom: [] });
    await marketingOrdersUnstarted(r.ports.store, CLIENT, AT);
    expect((await rows(r))[0]!.closedAt).toBe(AT);
  });
  it("comes back a day after an answer while no step starts", async () => {
    const r = await world(true);
    const pass = (at: string) =>
      marketingOrdersUnstarted(r.ports.store, CLIENT, at);
    await pass(AT);
    await marketingAnswerAlarm(r.ports.store, CLIENT, "talk-held",
      `no-step ${J2}`, AT, "account-manager",
      { kind: "reason", words: "I will look" });
    await pass("2026-12-06T10:00:00.000Z");
    expect((await rows(r))[0]!.answer).toBeDefined();
    await pass("2026-12-07T10:00:00.000Z");
    const [row] = await rows(r);
    expect(row!.answer).toBeUndefined();
    expect(row!.figures).toContain("answered: \"I will look\"");
  });
  it("is not raised for an order that is not paid", async () => {
    const r = await world(false);
    await marketingOrdersUnstarted(r.ports.store, CLIENT, AT);
    expect(await rows(r)).toEqual([]);
  });
  it.each(["organic-social", "search-optimisation", "logo-identity"])(
    "gives a %s order's own machine an hour before it cries", async (of) => {
      const r = await world(true, { service: of,
        paidAt: "2026-12-06T08:30:00.000Z" });
      await marketingOrdersUnstarted(r.ports.store, CLIENT, AT);
      expect(await rows(r)).toEqual([]);
      await marketingOrdersUnstarted(r.ports.store, CLIENT,
        "2026-12-06T09:30:00.000Z");
      expect(await rows(r)).toHaveLength(1);
    });
  it("is begun where the order's own machine says so, and then ends",
    async () => {
      const r = await world(true, { service: "organic-social" });
      const later = "2026-12-06T11:00:00.000Z";
      await marketingOrdersUnstarted(r.ports.store, CLIENT, later);
      expect(await rows(r)).toHaveLength(1);
      await marketingOrdersUnstarted(r.ports.store, CLIENT, later,
        async (order) => order === "order-2");
      expect((await rows(r))[0]!.closedAt).toBe(later);
      const x = await world(true, { service: "organic-social" });
      await marketingOrdersUnstarted(x.ports.store, CLIENT, later,
        async () => true);
      expect(await rows(x)).toEqual([]);
    });
});
