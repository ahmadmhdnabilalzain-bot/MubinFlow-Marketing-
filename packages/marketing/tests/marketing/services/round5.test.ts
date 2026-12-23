import { describe, expect, it } from "vitest";
import { rig, uid } from "./kit";

const input = (r: any, cardRef: string, id = uid(1)) => ({
  session: r.owner, client: r.client, id, period: "2026-12-01-31d", cardRef,
  documents: [{ artifact: "budget-allocation", version: 1 }],
  standingReleases: [] });
const card = async (r: any, ref: string) => ((await r.host.ports.payments
  .saveCard(r.client, { providerRef: ref })) as any).cardRef as string;
const charges = async (r: any) => ((await r.host.ports.store.list(
  r.client, "charge")) as any).records.map((x: any) => x.record);
const states = async (r: any) =>
  (await charges(r)).map((c: any) => c.state).sort();

/** A store whose transactions fail from the `from`th onward. */
function breakStore(r: any, from: number) {
  const real = r.host.ports.store;
  let calls = 0;
  let down = true;
  r.ports.store = { ...real, transaction: (c: string, f: any) =>
    ++calls >= from && down ? Promise.resolve({ ok: false,
      code: "transaction-failed", message: "down" })
      : real.transaction(c, f) } as any;
  return { up: () => { down = false; } };
}

describe("a decline whose close failed", () => {
  async function setup() {
    const r = await rig();
    const first = await card(r, "pm_demo_a1");
    const brk = breakStore(r, 2);
    r.host.test.payments.script(["fail"]);
    const a: any = await r.billing.approvePlan(input(r, first));
    expect(a).toMatchObject({ ok: false, code: "declined" });
    brk.up();
    expect(await states(r)).toEqual(["pending"]);
    return { r, other: await card(r, "pm_demo_b2") };
  }
  it("answers in progress while the claim is young, charging nothing",
    async () => {
      const { r, other } = await setup();
      expect(await r.billing.approvePlan(input(r, other, uid(2))))
        .toMatchObject({ ok: false, code: "charge-pending" });
      expect(r.host.test.payments.effects()).toBe(0);
    });
  it("then, with a new card, gives the claim up and charges once",
    async () => {
      const { r, other } = await setup();
      r.host.test.clock.advance(5 * 60_000);
      const b: any = await r.billing.approvePlan(input(r, other, uid(2)));
      expect(b).toMatchObject({ ok: true, already: false });
      expect(r.host.test.payments.effects()).toBe(1);
      expect(await states(r)).toEqual(["failed", "succeeded"]);
      expect(await r.billing.planInForce({ client: r.client,
        period: "2026-12-01-31d" })).toMatchObject({ inForce: true });
    });
});

describe("a time-out whose charge succeeded at the provider", () => {
  async function setup() {
    const r = await rig();
    const first = await card(r, "pm_demo_a1");
    r.host.test.payments.script(["timeout"]);
    expect(await r.billing.approvePlan(input(r, first))).toMatchObject(
      { ok: false, code: "timeout" });
    return { r, first, other: await card(r, "pm_demo_b2") };
  }
  it("is recorded by a new approval with a new card, no second charge",
    async () => {
      const { r, other } = await setup();
      const b: any = await r.billing.approvePlan(input(r, other, uid(2)));
      expect(b).toMatchObject({ ok: false, code: "period-already-charged" });
      expect(r.host.test.payments.effects()).toBe(1);
      expect(await states(r)).toEqual(["succeeded"]);
      expect((await charges(r))[0].invoice).toBeDefined();
      expect(r.books).toHaveLength(1);
    });
  it("puts the first approval in force whoever settles it", async () => {
    const { r, first, other } = await setup();
    await r.billing.approvePlan(input(r, other, uid(2)));
    expect(await r.billing.planInForce({ client: r.client,
      period: "2026-12-01-31d" })).toMatchObject({ inForce: true,
      approval: uid(1) });
    expect(await r.billing.approvePlan(input(r, first))).toMatchObject(
      { ok: true, already: true });
    expect(await r.billing.planInForce({ client: r.client,
      period: "2026-12-01-31d" })).toMatchObject({ inForce: true,
      approval: uid(1) });
    expect(r.host.test.payments.effects()).toBe(1);
  });
  it("twenty approvals at once record it once", async () => {
    const { r } = await setup();
    const cards: string[] = [];
    for (let n = 0; n < 20; n++) {
      cards.push(await card(r, `pm_demo_m${n}`));
    }
    const all: any[] = await Promise.all(cards.map((c, n) =>
      r.billing.approvePlan(input(r, c, uid(100 + n)))));
    expect(all.every((x) => !x.ok && x.code === "period-already-charged"))
      .toBe(true);
    expect(r.host.test.payments.effects()).toBe(1);
    expect(await states(r)).toEqual(["succeeded"]);
    expect(r.books).toHaveLength(1);
    const t: any = await r.host.ports.audit.list(r.client);
    expect(t.entries.filter((e: any) => e.kind === "charge")
      .length).toBeLessThanOrEqual(2);
  });
});

describe("the age of a claim", () => {
  async function young() {
    const r = await rig();
    const brk = breakStore(r, 2);
    r.host.test.payments.script(["fail"]);
    await r.billing.approvePlan(input(r, await card(r, "pm_demo_a1")));
    brk.up();
    return { r, other: await card(r, "pm_demo_b2") };
  }
  it("is still in progress just under five minutes", async () => {
    const { r, other } = await young();
    r.host.test.clock.advance(5 * 60_000 - 1);
    expect(await r.billing.approvePlan(input(r, other, uid(2))))
      .toMatchObject({ ok: false, code: "charge-pending" });
    expect(await states(r)).toEqual(["pending"]);
    expect(r.host.test.payments.effects()).toBe(0);
  });
  it("is given up at five minutes", async () => {
    const { r, other } = await young();
    r.host.test.clock.advance(5 * 60_000);
    expect(await r.billing.approvePlan(input(r, other, uid(2))))
      .toMatchObject({ ok: true });
    expect(await states(r)).toEqual(["failed", "succeeded"]);
  });
  it("takes the age from an option", async () => {
    const r = await rig();
    const { marketingBilling } = await import("../../../src/marketing");
    r.billing = marketingBilling(r.ports, r.host.capabilities.billing,
      r.settings, { claimMinutes: 1 }) as any;
    const brk = breakStore(r, 2);
    r.host.test.payments.script(["fail"]);
    await r.billing.approvePlan(input(r, await card(r, "pm_demo_a1")));
    brk.up();
    const other = await card(r, "pm_demo_b2");
    r.host.test.clock.advance(59_999);
    expect(await r.billing.approvePlan(input(r, other, uid(2))))
      .toMatchObject({ code: "charge-pending" });
    r.host.test.clock.advance(1);
    expect(await r.billing.approvePlan(input(r, other, uid(2))))
      .toMatchObject({ ok: true });
  });
  it("tells the operator of a claim it cannot read at all", async () => {
    const { r, other } = await young();
    r.ports.payments = { ...r.ports.payments, readByKey: async () => ({
      ok: false, code: "invalid-input", message: "down" }) } as any;
    expect(await r.billing.approvePlan(input(r, other, uid(2))))
      .toMatchObject({ ok: false, code: "charge-pending" });
    const n: any = await r.host.ports.notify.list(r.client,
      { kind: "operator" });
    expect(n.items.some((x: any) => x.refersTo.includes("claim-unreadable")))
      .toBe(true);
  });
});
