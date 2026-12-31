import { describe, expect, it } from "vitest";
import { getUnit, workRound } from "@payroll/marketing-queue";
import { paidOrder } from
  "../../marketing/tests/marketing/services/paid-kit";
import { spendGates } from "@payroll/marketing-worker-service";
import { putPasses } from "../src";
import { CLIENT, freshDb, hand, host } from "./kit";

describe("a unit held for payment", () => {
  it("waits unpaid, and runs by itself once the month is paid",
    async () => {
      const db = await freshDb();
      const h = await host(db, { now: hand() });
      const ran: string[] = [];
      const handlers = { ...h.queue.handlers, "agent-run": { plan: () => ({
        needs: [], costCeilingMicros: 1000 }), run: async (u: any) => {
        ran.push(u.id); return { ok: true as const, done: true as const,
          result: { run: { id: u.id } }, costMicros: 900 }; } } };
      const gate = spendGates(h.ports.store, h.time.ms).unit;
      const round = () => workRound({ db, now: h.time.ms, handlers,
        id: "w", slots: 6, settings: h.queue.settings, maySpend: gate,
        budgetFallback: h.config.queue.dailyBudgetMicros });
      const u = (await h.queue.enqueue({ client: CLIENT, kind: "agent-run",
        key: "run:x", payload: { task: { id: "t-1",
          agent: "copywriter" } } })).unit;
      await round();
      const held = (await getUnit(db, u.id))!;
      expect(held.state).toBe("held");
      expect(held.heldReason).toMatch(/^payment:/);
      expect(ran).toEqual([]);
      // the client's one yes, then the paid order (5dw, 5dr)
      await paidOrder({ client: CLIENT, host: { ports: h.ports } } as never,
        { package: 1 });
      await putPasses(h);
      expect((await getUnit(db, u.id))!.state).toBe("queued");
      await round();
      expect(ran).toEqual([u.id]);
      expect((await getUnit(db, u.id))!.state).toBe("done");
    }, 30_000);
});
