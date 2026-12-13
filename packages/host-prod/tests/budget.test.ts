import { describe, expect, it } from "vitest";
import { getUnit, spendOf, workRound, gulfDay } from "@payroll/marketing-queue";
import { watchPass } from "@payroll/marketing-watch";
import { queuedRunner } from "../src";
import { budgetWait, releaseBudgetHeld } from "../src/budget";
import { CLIENT, freshDb, hand, host } from "./kit";

const OP = { userId: "u-op", name: "Op", role: "operator" };
const queue = { queue: { slots: 4, idleMs: 100, leaseMs: 120_000,
  dailyBudgetMicros: 9_000_000, runCeilingMicros: 4_000_000 } };

async function rig(tick = 0) {
  const db = await freshDb();
  const h = await host(db, { now: hand(undefined, tick) },
    queue as never);
  const ran: string[] = [];
  const handlers = { ...h.queue.handlers, "agent-run": { plan: () => ({
    needs: [], costCeilingMicros: 4_000_000 }), run: async (u: any) => {
    ran.push(u.id); await new Promise((r) => setTimeout(r, 20));
    return { ok: true as const, result: { run: { id: u.id } },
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
    expect(await budgetWait(h, CLIENT)).toBeNull();
  });
  it("holds a unit over it, never failing it; release lets it go",
    async () => {
      const { db, h, ran, round } = await rig();
      const us = [];
      for (const k of ["a", "b", "c"]) {
        us.push((await h.queue.enqueue({ client: CLIENT, kind:
          "agent-run", key: `run:${k}`, payload: { task: {} } })).unit);
        await round("w");
      }
      expect(ran).toHaveLength(2);
      const third = (await getUnit(db, us[2]!.id))!;
      expect(third.state).toBe("held");
      expect(third.heldReason).toContain("budget:");
      expect((await db.query("select count(*) n from queue_units where "
        + "state = 'failed'")).rows[0]!.n).toBe(0);
      // the walk waits too: its task stays as it was
      expect(await budgetWait(h, CLIENT)).toContain("waiting-for-operator");
      // the day's spend is the whole budget: one alert, once
      const pass = () => watchPass({ port: h.alerts.port,
        book: h.alerts.book, notifiers: h.alerts.notifiers,
        now: h.time.iso });
      const a = await pass(), b = await pass();
      expect(a.ok && a.raised.length).toBeGreaterThan(0);
      expect(b.ok && b.raised.length).toBe(0);
      // nothing fits yet, so nothing is released
      expect(await releaseBudgetHeld(h)).toBe(0);
      // the operator raises the budget: the next pass lets it run
      await h.operator.budget(OP, CLIENT, 20_000_000);
      expect(await releaseBudgetHeld(h)).toBe(1);
      await round("w");
      expect(ran).toHaveLength(3);
      expect((await getUnit(db, third.id))!.state).toBe("done");
    }, 30_000);
  it("lets a unit held yesterday run today", async () => {
    const { db, h, round } = await rig();
    await db.query("insert into budget_spend values ($1, $2, 0, 9000000)",
      [CLIENT, gulfDay(h.time.ms())]);
    const u = (await h.queue.enqueue({ client: CLIENT, kind: "agent-run",
      key: "run:z", payload: { task: {} } })).unit;
    await round("w");
    expect((await getUnit(db, u.id))!.state).toBe("held");
    const tomorrow = h.time.ms() + 24 * 3_600_000;
    expect((await spendOf(db, CLIENT, gulfDay(tomorrow), 9_000_000)).spent)
      .toBe(0);
    expect(await releaseBudgetHeld(h, tomorrow)).toBe(1);
  });
  it("the runner port waits on a unit held for the budget, never fails it",
    async () => {
      const { db, h, round } = await rig(50);
      await db.query("insert into budget_spend values ($1, $2, 0, "
        + "9000000)", [CLIENT, gulfDay(h.time.ms())]);
      // 3 s: the deadline must fall after the round holds the unit,
      // even on a loaded test machine
      const runner = queuedRunner(db, h.queue.enqueue, h.time.ms,
        { pollMs: 10, waitMs: 3000 });
      const p = runner.run(CLIENT, { task: { id: "t-held" } as never,
        tools: undefined as never });
      await new Promise((r) => setTimeout(r, 100));
      await round("w");
      const r: any = await p;
      expect(r.ok).toBe(false);
      expect(r.message).toContain("still waiting");
      expect(r.message).not.toContain("did not finish");
    });
});
