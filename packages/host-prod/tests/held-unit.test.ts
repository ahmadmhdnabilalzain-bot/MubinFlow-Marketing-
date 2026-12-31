// A unit held for the day's budget or for payment is still the task's
// own: no second unit is queued beside it, and one take is bought once.
import { describe, expect, it } from "vitest";
import {
  getUnit, releaseHeld, workRound, type Handler,
} from "@payroll/marketing-queue";
import * as queue from "../src/queue-runner";
import { CLIENT, freshDb, hand, host } from "./kit";

async function rig() {
  const db = await freshDb();
  const h = await host(db, { now: hand(undefined, 50) });
  const state = { buys: 0, booked: new Set<string>() };
  const kept = async (_c: string, id: string) => state.booked.has(id);
  const buy: Handler = {
    plan: () => ({ needs: [], costCeilingMicros: 0 }),
    run: async () => ({ ok: true, done: true,
      result: { run: { id: `run-${++state.buys}` } } }) };
  const one = queue.oneBuy(buy, db, kept);
  const handlers = { ...h.queue.handlers, "agent-run": one };
  const pass = () => workRound({ db, now: h.time.ms, handlers, id: "w",
    slots: 2, settings: h.queue.settings });
  const runner = queue.queuedRunner(db, h.queue.enqueue, h.time.ms,
    { pollMs: 10, waitMs: 50, kept });
  const run = () => runner.run(CLIENT, { task: { id: "t1",
    agent: "copywriter" } as never,
    tools: undefined as never });
  const units = async () => (await db.query("select id, unique_key, "
    + "state from queue_units order by seq")).rows as
    { id: string; unique_key: string; state: string }[];
  const hold = (key: string, why: string) => db.query("update "
    + "queue_units set state = 'held', held_reason = $2 where "
    + "unique_key = $1", [key, why]);
  const put = (key: string) => h.queue.enqueue({ client: CLIENT,
    kind: "agent-run", key, payload: { task: { id: "t1",
      agent: "copywriter" } } });
  const release = async () => {
    for (const u of await units()) {
      if (u.state === "held") await releaseHeld(db, h.time.ms, u.id);
    }
  };
  return { db, h, state, pass, runner, run, units, hold, put, release };
}

describe.each(["payment:due", "budget:day"])(
  "a unit held for %s", (why) => {
    it("is handed back: no second unit, one buy on release", async () => {
      const x = await rig();
      await x.put("run:t1");
      await x.hold("run:t1", why);
      const a: any = await x.run();
      expect(a.code).toBe("not-started");
      const b: any = await x.run();
      expect(b.code).toBe("not-started");
      expect((await x.units()).map((u) => u.unique_key))
        .toEqual(["run:t1"]);
      expect(await x.runner.collect!(CLIENT, { id: "t1" } as never))
        .toMatchObject({ ok: false, code: "pending" });
      await x.release();
      await x.pass();
      await x.pass();
      expect(x.state.buys).toBe(1);
      await x.h.close();
    });
  });

describe("a unit ended without a run", () => {
  it.each(["limit: never", "failed"])("is put again: %s", async (how) => {
    const x = await rig();
    await x.put("run:t1");
    if (how === "failed") {
      await x.db.query("update queue_units set state = 'failed'");
    } else await x.hold("run:t1", how);
    await x.run();
    expect((await x.units()).map((u) => u.unique_key))
      .toEqual(["run:t1", "run:t1:r1"]);
    await x.h.close();
  });
  it("ends at five", async () => {
    const x = await rig();
    for (let n = 0; n < 8; n += 1) {
      await x.run();
      await x.db.query("update queue_units set state = 'failed' where "
        + "state = 'queued'");
    }
    expect(await x.units()).toHaveLength(5);
    await x.h.close();
  });
});

describe("a second unit queued beside a held one before this rule", () => {
  const both = async () => {
    const x = await rig();
    await x.put("run:t1");
    await x.put("run:t1:r1");
    await x.hold("run:t1", "payment:due");
    return x;
  };
  it("buys nothing while the first waits, then once", async () => {
    const x = await both();
    await x.pass();
    expect(x.state.buys).toBe(0);
    await x.release();
    await x.pass();
    await x.pass();
    expect(x.state.buys).toBe(1);
    await x.h.close();
  });
  it("buys once when both are free at once, over two passes at once",
    async () => {
      const x = await both();
      await x.release();
      await Promise.all([x.pass(), x.pass()]);
      await x.pass();
      expect(x.state.buys).toBe(1);
      await x.h.close();
    });
  it("lets the next take buy once the first is on the books", async () => {
    const x = await rig();
    await x.put("run:t1");
    await x.pass();
    x.state.booked.add("run-1");
    await x.put("run:t1:r1");
    await x.pass();
    expect(x.state.buys).toBe(2);
    await x.h.close();
  });
});
