import { describe, expect, it } from "vitest";
import {
  marketingOrchestrator, marketingPeriodPayment, marketingSpendGate,
} from "../../../src/marketing";
import {
  marketingFreeBeforePayment,
} from "../../../src/marketing/services/pre-payment";
import { loadFixture } from "../../../../contract/tests/marketing-fixture";
import { fx } from "../kit";
import {
  CLIENT, PERIOD, approveAsClient, m2aRig, type M2aRig,
} from "./m2a-kit";
import { createCited } from "./inputs-kit";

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
    netFils: 100, grossFils: 100, creditFils: 0, state: "paid",
    notices: [], createdAt: "2026-12-06T08:00:00.000Z" } as never);
  if (!w.ok) throw new Error(w.message);
}

describe("study, recommendation, payment, first paid step", () => {
  it("reaches each in turn, and an unpaid next period makes nothing",
    async () => {
      const r = await m2aRig();
      const free = await walkGated(r);
      expect(await has(r, "agency-recommendation")).toBe(true);
      expect(free).not.toContain("access-checklist");
      await pay(r);
      const paid = await walkGated(r);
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

  it("watches rivals free once only", async () => {
    const r = await m2aRig();
    const free = (period: string) => marketingFreeBeforePayment(
      r.ports.store as never, { client: CLIENT, period,
        artifact: "competitor-watch" });
    expect(await free(PERIOD)).toBe(true);
    const f = loadFixture("competitor-watch") as { envelope: object;
      body: unknown };
    const w = await createCited(r.ports.store, CLIENT, { client:
      CLIENT, period: PERIOD, body: f.body, envelope: { ...f.envelope,
      client: CLIENT,
      status: "signed-off" } } as never);
    if (!w.ok) throw new Error(w.message);
    expect(await free(NEXT)).toBe(false);
  });
});
