import { describe, expect, it } from "vitest";
import {
  marketingOrchestrator, marketingPeriodPayment, marketingSpendGate,
} from "../../../src/marketing";
import {
  MARKETING_PRE_PAYMENT,
} from "../../../src/marketing/services/pre-payment";
import { CLIENT, PERIOD, m2aRig } from "./m2a-kit";
import { callIdeas, meetingRig } from "./mt1-kit";

const gated = (r: Awaited<ReturnType<typeof m2aRig>>, paid: boolean) =>
  marketingOrchestrator(r.ports, { run: r.host.capabilities.run,
    tools: r.tools, meter: r.meter,
    maySpend: async () => paid ? { ok: true }
      : { ok: false, reason: "payment: not paid" } })
    .runClient({ client: CLIENT, period: PERIOD });

const runsOf = async (r: Awaited<ReturnType<typeof m2aRig>>) => {
  const l = await r.ports.store.list(CLIENT, "agent-run");
  return l.ok ? l.records.length : -1;
};

const studyOrder = (state: "paid" | "awaiting-payment") => ({
  id: `${CLIENT}-study`, client: CLIENT, tier: "study",
  period: { start: "2026-12-06", end: "2026-12-06", days: 1 },
  lines: [{ kind: "study", quantity: 1, description: "Study",
    unitFils: 100, netFils: 100 }], netFils: 100, grossFils: 100,
  creditFils: 0, state, notices: [],
  createdAt: "2026-12-06T08:00:00.000Z" });

async function order(r: Awaited<ReturnType<typeof m2aRig>>,
  o: Record<string, unknown>) {
  const w = await r.ports.store.create(CLIENT, "signup-order", o as never);
  if (!w.ok) throw new Error(w.message);
}

describe("no agent step runs for an unpaid period", () => {
  it("holds plans and reports, but not the free study", async () => {
    const r = await m2aRig();
    const w = await gated(r, false);
    expect(w.ok).toBe(true);
    if (!w.ok) return;
    for (const x of w.walk.ran) {
      expect(MARKETING_PRE_PAYMENT.has(x.artifact)
        || x.artifact === "competitor-watch").toBe(true);
    }
    expect(w.walk.stopped.some((s) => /payment/.test(s.why))
      || w.walk.ran.length > 0).toBe(true);
  });

  it("holds the study while its fee is unpaid, and goes on from the "
    + "same step once paid", async () => {
    const r = await m2aRig();
    await order(r, studyOrder("awaiting-payment"));
    const first = await gated(r, false);
    expect(first.ok && first.walk.ran).toEqual([]);
    expect(await runsOf(r)).toBe(0);
    const tasks = await r.ports.store.list(CLIENT, "task");
    const held = tasks.ok ? tasks.records.filter((t) =>
      t.record.blockedReason === "payment") : [];
    expect(held.length).toBeGreaterThan(0);
    const second = await gated(r, true);
    expect(second.ok && second.walk.ran.map((x) => x.task))
      .toContain(held[0]!.record.id);
  });

  it("holds a meeting for an unpaid period, then runs it", async () => {
    const r = await meetingRig();
    await callIdeas(r);
    const w = await gated(r, false);
    expect(w.ok && w.walk.ran.filter((x) =>
      x.artifact === "meeting-notes")).toEqual([]);
    const after = await gated(r, true);
    expect(after.ok && after.walk.ran.some((x) =>
      x.artifact === "meeting-notes")).toBe(true);
  });

  it("counts a paid order of the period as paid", async () => {
    const r = await m2aRig();
    const gate = marketingSpendGate(r.ports.store as never);
    expect((await gate(CLIENT, PERIOD)).ok).toBe(false);
    await order(r, { ...studyOrder("paid"), id: "o1", tier: "standard",
      period: { start: "2026-12-01", end: "2026-12-31", days: 31 } });
    expect((await marketingPeriodPayment(r.ports.store as never, CLIENT,
      PERIOD)).paid).toBe(true);
    expect((await gate(CLIENT, PERIOD)).ok).toBe(true);
  });
});
