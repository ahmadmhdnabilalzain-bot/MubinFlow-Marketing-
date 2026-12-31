// The database away while a unit ends, or while its end is told: the
// finished run is written when it is back and never run again, and a
// telling that failed is made at a later sweep.
import { describe, expect, it } from "vitest";
import { enqueue, getUnit, workRound, type Handler } from "../src";
import { claim } from "../src/claim";
import { QUEUE_DEFAULTS as s } from "../src/types";
import { freshQueue, hand } from "./kit";

type Db = Awaited<ReturnType<typeof freshQueue>>;

/** The database with a switch: while down, every call fails. */
function switched(db: Db) {
  const state = { down: false };
  const gate = <A extends unknown[], R>(f: (...a: A) => Promise<R>) =>
    async (...a: A): Promise<R> => {
      if (state.down) throw new Error("connection refused");
      return f(...a);
    };
  const through: Db = { ...db, query: gate(db.query), exec: gate(db.exec),
    transaction: gate(db.transaction) as Db["transaction"] };
  return { state, db: through };
}

const free = { needs: [], costCeilingMicros: 1000 };

async function world() {
  const real = await freshQueue(), now = hand();
  await enqueue(real, now, { id: "u1", client: "acme-co", kind: "work" });
  return { real, now, ...switched(real) };
}

describe("the database away when a unit finishes", () => {
  it("writes its end once it is back, and never runs it twice", async () => {
    const w = await world();
    let runs = 0;
    let waits = 0;
    const work: Handler = { plan: () => free,
      run: async () => {
        runs++;
        w.state.down = true;
        return { ok: true, done: true, result: { made: 1 }, costMicros: 700 };
      } };
    const sleep = async () => {
      // longer than a lease by the time it is back
      w.now.add(s.leaseMs);
      if (++waits === 3) w.state.down = false;
    };
    await workRound({ db: w.db, now: w.now, id: "w", slots: 1, settings: s,
      handlers: { work }, sleep });
    expect((await getUnit(w.real, "u1"))?.state).toBe("done");
    expect((await getUnit(w.real, "u1"))?.result).toEqual({ made: 1 });
    expect(await claim(w.real, w.now, "other", 1, s)).toEqual([]);
    expect(runs).toBe(1);
    const spent = await w.real.query("select reserved, spent from "
      + "budget_spend where client = 'acme-co'");
    expect([Number(spent.rows[0]!.reserved), Number(spent.rows[0]!.spent)])
      .toEqual([0, 700]);
  });
});

describe("a telling that fails", () => {
  it("is made at the next sweep, and only then counted told", async () => {
    const w = await world();
    const told: string[] = [];
    let broken = 1;
    const work: Handler = { plan: () => ({ needs: [],
      costCeilingMicros: 0 }),
    run: async () => ({ ok: false, cause: "no", retryable: false }) };
    const round = () => workRound({ db: w.real, now: w.now, id: "w",
      slots: 1, settings: s, handlers: { work },
      onStopped: async (u) => {
        if (broken-- > 0) throw new Error("the item could not be filed");
        told.push(u.id);
      } });
    await round();
    expect(told).toEqual([]);
    w.now.add(1);
    await round();
    await round();
    expect(told).toEqual(["u1"]);
  });
});
