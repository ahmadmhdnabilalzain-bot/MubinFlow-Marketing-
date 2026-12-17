import { describe, expect, it } from "vitest";
import { getUnit, workRound } from "@payroll/marketing-queue";
import { marketingFixture } from "@payroll/marketing/marketing";
import { spendGates } from "@payroll/marketing-worker-service";
import { putPasses } from "../src";
import { CLIENT, freshDb, hand, host } from "./kit";

const ID = "00000000-0000-4000-8000-00000000d001";
const CH = "00000000-0000-4000-8000-00000000d002";

describe("a unit held for payment", () => {
  it("waits unpaid, and runs by itself once the month is paid",
    async () => {
      const db = await freshDb();
      const h = await host(db, { now: hand() });
      const ran: string[] = [];
      const handlers = { ...h.queue.handlers, "agent-run": { plan: () => ({
        needs: [], costCeilingMicros: 1000 }), run: async (u: any) => {
        ran.push(u.id); return { ok: true as const,
          result: { run: { id: u.id } }, costMicros: 900 }; } } };
      const gate = spendGates(h.ports.store, h.time.ms).unit;
      const round = () => workRound({ db, now: h.time.ms, handlers,
        id: "w", slots: 6, settings: h.queue.settings, maySpend: gate,
        budgetFallback: h.config.queue.dailyBudgetMicros });
      const u = (await h.queue.enqueue({ client: CLIENT, kind: "agent-run",
        key: "run:x", payload: { task: {} } })).unit;
      await round();
      const held = (await getUnit(db, u.id))!;
      expect(held.state).toBe("held");
      expect(held.heldReason).toMatch(/^payment:/);
      expect(ran).toEqual([]);
      // the plan is approved and its charge paid
      const c = await h.ports.store.create(CLIENT, "charge", {
        ...marketingFixture("charge"), client: CLIENT, id: CH,
        state: "succeeded" } as any);
      expect(c.ok).toBe(true);
      const a = await h.ports.store.create(CLIENT, "plan-approval", {
        ...marketingFixture("plan-approval"), client: CLIENT, id: ID,
        period: "2026-12-01-31d", charge: CH, packageSize: 9 } as any);
      expect(a.ok).toBe(true);
      await putPasses(h);
      expect((await getUnit(db, u.id))!.state).toBe("queued");
      await round();
      expect(ran).toEqual([u.id]);
      expect((await getUnit(db, u.id))!.state).toBe("done");
    }, 30_000);
});
