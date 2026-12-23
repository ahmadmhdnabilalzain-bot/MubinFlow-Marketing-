import { describe, expect, it } from "vitest";
import {
  marketingPeriodAt, marketingPeriodPayment, marketingSetup,
} from "../../../src/marketing";
import { peopleRig } from "./people-kit";

// LEDGER 4nr: the period of a client is found from what it chose and
// what was approved; there is no calendar month to fall back on.
const rigged = async () => {
  const r = await peopleRig();
  return { ...r, setup: marketingSetup(r.ports as any),
    store: r.host.ports.store as any };
};
const order = (client: string, start: string, end: string, days: number) =>
  ({ id: `${client}-${start}-${days}d`, client, tier: "standard",
    period: { start, end, days }, lines: [{ kind: "service", quantity: 1,
      description: "x", unitFils: 100, netFils: 100 }], netFils: 100,
    grossFils: 100, creditFils: 0,
    state: "awaiting-payment", notices: [],
    createdAt: "2026-12-06T09:00:00Z" });

describe("the period a client is in on a day", () => {
  it("is the one of its order that holds the day, and none outside",
    async () => {
      const r = await rigged();
      const o = await r.store.create("lone-client", "signup-order",
        order("lone-client", "2026-12-20", "2027-02-02", 45));
      expect(o.ok).toBe(true);
      const at = (d: string) => marketingPeriodAt(r.store, "lone-client", d);
      expect(await at("2026-12-20")).toBe("2026-12-20-45d");
      expect(await at("2027-02-02")).toBe("2026-12-20-45d");
      expect(await at("2027-02-03")).toBeNull();
      expect(await at("2026-12-19")).toBeNull();
    });
  it("takes the latest start when two periods hold the day", async () => {
    const r = await rigged();
    for (const [s, e, d] of [["2026-12-01", "2026-12-31", 31],
      ["2026-12-20", "2027-02-02", 45]] as const) {
      await r.store.create("two-client", "signup-order",
        order("two-client", s, e, d));
    }
    expect(await marketingPeriodAt(r.store, "two-client", "2026-12-25"))
      .toBe("2026-12-20-45d");
  });
  it("reads a payment by the period's key, and a month is unpaid",
    async () => {
      const r = await rigged();
      expect(await marketingPeriodPayment(r.store, r.client,
        "2026-12-01-31d")).toMatchObject({ paid: false });
      expect(await marketingPeriodPayment(r.store, r.client, "2026-12"))
        .toMatchObject({ paid: false });
    });
});

/** The rig's own period removed: the client has chosen none yet. */
async function bare() {
  const r = await rigged();
  const l = await r.store.list(r.client, "period-budget");
  for (const x of l.records) {
    await r.store.remove(r.client, "period-budget", x.record.period,
      x.version);
  }
  const p = await r.store.list(r.client, "plan-approval");
  for (const x of p.records) {
    await r.store.remove(r.client, "plan-approval", x.record.id, x.version);
  }
  const sc = await r.store.list(r.client, "scope");
  for (const x of sc.records) {
    await r.store.remove(r.client, "scope", x.record.period, x.version);
  }
  const tk = await r.store.list(r.client, "task");
  for (const x of tk.records) {
    await r.store.remove(r.client, "task", x.record.id, x.version);
  }
  return r;
}

describe("the set-up budget step has no month to fall back on", () => {
  it("opens the period from the start and days the client states",
    async () => {
      const r = await bare();
      const o: any = await r.setup.saveBudgets({ session: r.owner,
        client: r.client, contentCreating: "900.00", start: "2027-03-01",
        days: 45 });
      expect(o.ok).toBe(true);
      const b = await r.store.get(r.client, "period-budget",
        "2027-03-01-45d");
      expect(b.ok && b.record.budgets.contentCreating).toBe("900.00");
    });
  it("opens the stated days after a step that filed under today alone",
    async () => {
      const r = await bare();
      const c: any = await r.setup.saveContentChoice({ session: r.owner,
        client: r.client, choice: { mode: "boxes", kinds: ["image"] } });
      expect(c.ok).toBe(true);
      const o: any = await r.setup.saveBudgets({ session: r.owner,
        client: r.client, contentCreating: "900.00", start: "2027-03-01",
        days: 45 });
      expect(o.ok).toBe(true);
      const l = await r.store.list(r.client, "period-budget");
      expect(l.records.map((x: any) => x.record.period))
        .toEqual(["2027-03-01-45d"]);
    });
  it("says so when there is no period and no days", async () => {
    const r = await bare();
    const o: any = await r.setup.saveBudgets({ session: r.owner,
      client: r.client, contentCreating: "900.00" });
    expect(o).toMatchObject({ ok: false, code: "facts-missing" });
    expect(o.message).toMatch(/choose the period/);
    const l = await r.store.list(r.client, "period-budget");
    expect(l.records).toHaveLength(0);
  });
});

describe("a budget from before the period was asked", () => {
  it("reads a budget row saved with no period as 30 days from its date",
    async () => {
      const r = await bare();
      const made = await r.store.create(r.client, "period-budget", {
        client: r.client, period: "2026-12-01-1d",
        enteredAt: "2026-12-01T09:00:00.000Z", budgets: {
          contentCreating: "900.00", boostingAndOthers: "0.00" } });
      expect(made.ok).toBe(true);
      const at = (d: string) => marketingPeriodAt(r.store, r.client, d);
      expect(await at("2026-12-30")).toBe("2026-12-01-1d");
      expect(await at("2026-12-31")).toBeNull();
    });
});
