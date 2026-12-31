import { describe, expect, it } from "vitest";
import { spendOf, workRound, gulfDay } from "@payroll/marketing-queue";
import { watchPass } from "@payroll/marketing-watch";
import { CLIENT, freshDb, hand, host } from "./kit";

const queue = { queue: { slots: 4, idleMs: 100, leaseMs: 120_000,
  dailyBudgetMicros: 9_000_000, runCeilingMicros: 4_000_000 } };

async function rig() {
  const db = await freshDb();
  const h = await host(db, { now: hand() },
    queue as never);
  const ran: string[] = [];
  const handlers = { ...h.queue.handlers, "agent-run": { plan: () => ({
    needs: [], costCeilingMicros: 4_000_000 }), run: async (u: any) => {
    ran.push(u.id); await new Promise((r) => setTimeout(r, 20));
    return { ok: true as const, done: true as const, result: { run: {
      id: u.id } },
      costMicros: 3_900_000 }; } } };
  const round = (id: string) => workRound({ db, now: h.time.ms,
    handlers, id, slots: 1, settings: h.queue.settings,
    budgetFallback: h.config.queue.dailyBudgetMicros });
  return { db, h, ran, round };
}

describe("the day's budget", () => {
  it("is the configured one, and the run ceiling is data", async () => {
    const { h } = await rig();
    expect(h.config.queue.runCeilingMicros).toBe(4_000_000);
  });
  it("runs past it, never holding work: it is told, not stopped (4ys)",
    async () => {
      const { db, h, ran, round } = await rig();
      for (const k of ["a", "b", "c"]) {
        await h.queue.enqueue({ client: CLIENT, kind: "agent-run",
          key: `run:${k}`, payload: { task: { id: "t-1",
            agent: "copywriter" } } });
        await round("w");
      }
      expect(ran).toHaveLength(3);
      expect((await db.query("select count(*) n from queue_units where "
        + "state <> 'done'")).rows[0]!.n).toBe(0);
      expect((await spendOf(db, CLIENT, gulfDay(h.time.ms()))).spent)
        .toBe(11_700_000);
      // the day's spend is over the expected figure: one alert, once
      const pass = () => watchPass({ port: h.alerts.port,
        book: h.alerts.book, notifiers: h.alerts.notifiers,
        now: h.time.iso });
      const a = await pass(), b = await pass();
      expect(a.ok && a.raised.length).toBeGreaterThan(0);
      expect(b.ok && b.raised.length).toBe(0);
    }, 30_000);
});
