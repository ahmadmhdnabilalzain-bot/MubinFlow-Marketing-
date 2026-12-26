import { describe, expect, it } from "vitest";
import {
  marketingOrchestrator, marketingPeriodPayment, marketingSpendGate,
  marketingStepGate,
} from "../../../src/marketing";
import { fx } from "../kit";
import {
  CLIENT, PERIOD, approveAsClient, m2aRig, type M2aRig,
} from "./m2a-kit";

const NEXT = "2027-01-01-31d";

/** Walks with the gate the host wires, the client approving what waits,
 * until nothing more is made. */
async function walkGated(r: M2aRig, period = PERIOD) {
  const ran: string[] = [];
  for (let i = 0; i < 12; i += 1) {
    const w = await marketingOrchestrator(r.ports, { run:
      r.host.capabilities.run, tools: r.tools, meter: r.meter,
      maySpend: marketingSpendGate(r.ports.store as never) })
      .runClient({ client: CLIENT, period });
    if (!w.ok) throw new Error(w.message);
    ran.push(...w.walk.ran.map((x) => x.artifact));
    const mine = w.walk.waiting.filter((s) => s.by === "client"
      && s.kind === "approve");
    if (mine.length === 0) break;
    await approveAsClient(r, mine);
  }
  return ran;
}

const has = async (r: M2aRig, artifact: string) => {
  const l = await r.ports.store.list(CLIENT, "document",
    (d) => d.envelope.artifact === artifact);
  return l.ok && l.records.length > 0;
};

async function pay(r: M2aRig) {
  const w = await r.ports.store.create(CLIENT, "signup-order", { id: "o1",
    client: CLIENT, tier: "standard", period: { start: "2026-12-01",
      end: "2026-12-31", days: 31 }, lines: [{ kind: "service",
      description: "Period", quantity: 1, unitFils: 100, netFils: 100 }],
    netFils: 100, grossFils: 100, state: "paid",
    notices: [], createdAt: "2026-12-06T08:00:00.000Z" } as never);
  if (!w.ok) throw new Error(w.message);
}

describe("payment, then the study, then the first paid step", () => {
  it("makes nothing before payment, nor in an unpaid next period",
    async () => {
      const r = await m2aRig();
      expect(await walkGated(r)).toEqual([]);
      expect(await has(r, "agency-recommendation")).toBe(false);
      const runs = await r.ports.store.list(CLIENT, "agent-run");
      expect(runs.ok && runs.records).toEqual([]);
      await pay(r);
      const paid = await walkGated(r);
      expect(await has(r, "agency-recommendation")).toBe(true);
      expect(paid).toContain("access-checklist");
      expect(await walkGated(r, NEXT)).toEqual([]);
    }, 120_000);
});

describe("the charge of the plan and the rivals watch", () => {
  it("is not paid when its own charge failed, order or not", async () => {
    const r = await m2aRig();
    await pay(r);
    const store = r.ports.store;
    const plan = fx("plan-approval", CLIENT);
    const charge = fx("charge", CLIENT, { state: "failed",
      invoice: undefined });
    for (const [col, rec] of [["charge", charge], ["plan-approval",
      { ...plan, period: PERIOD, charge: charge.id }]] as const) {
      const w = await store.create(CLIENT, col, rec as never);
      if (!w.ok) throw new Error(w.message);
    }
    expect((await marketingPeriodPayment(store as never, CLIENT, PERIOD))
      .paid).toBe(false);
  });

  it("does not watch rivals before payment either", async () => {
    const r = await m2aRig();
    const gate = marketingSpendGate(r.ports.store as never);
    for (const artifact of ["competitor-watch", "agency-recommendation",
      "win-plan"]) {
      expect((await marketingStepGate(r.ports.store as never, gate,
        { client: CLIENT, period: PERIOD, artifact })).ok, artifact)
        .toBe(false);
    }
  });
});
