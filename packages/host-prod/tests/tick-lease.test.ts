import { describe, expect, it } from "vitest";
import { runnerTick, type RunnerStep } from "../src";
import { drainOutbox } from "../src/runner-mail";
import { LEASE_MS, oneAtATime, PERIOD_MS, tickWatchStep }
  from "../src/tick-lease";
import { freshDb, hand, host } from "./kit";

// LEDGER 4qp: one service tick at a time across hosts and restarts, the
// team told after two silent periods, missed ticks caught up once.
const TEAM = { MARKETING_OPERATIONS_EMAIL: "team@example.test" };
const NIGHT = Date.UTC(2026, 11, 7, 23); // 03:00 in the Gulf

async function world() {
  const db = await freshDb(), clock = hand(NIGHT);
  const a = await host(db, { now: clock });
  const b = await host(db, { now: clock, migrate: false });
  const mails = async () => (await db.query("select key from host_kv "
    + "where area = 'outbox'")).rows.length;
  return { db, clock, a, b, mails };
}

describe("the service tick lease", () => {
  it("lets one host tick at a time, the next when it is done", async () => {
    const w = await world();
    const a = oneAtATime(w.a, "app-7"), b = oneAtATime(w.b, "app-7");
    const inside = await a(async () => b(async () => "b"));
    expect(inside).toBeNull();
    expect(await b(async () => "b")).toBe("b");
  });

  it("frees the lease of a host that died, after it lapses", async () => {
    const w = await world();
    let die = () => undefined as void;
    const held = oneAtATime(w.a, "a")(() => new Promise<void>((ok) => {
      die = ok;
    }));
    await new Promise((r) => setTimeout(r, 200));
    const b = oneAtATime(w.b, "b");
    expect(await b(async () => "b")).toBeNull();
    w.clock.add(LEASE_MS + 1);
    expect(await b(async () => "b")).toBe("b");
    die();
    await held;
  });

  it("tells the team once, at night too, after two silent periods",
    async () => {
      const w = await world();
      const watch = tickWatchStep(w.a, TEAM);
      await oneAtATime(w.a, "a")(async () => "ticked");
      w.clock.add(2 * PERIOD_MS);
      expect(await watch.run()).toBe("ticking");
      w.clock.add(1);
      expect(await watch.run()).toBe("team told");
      await watch.run();
      expect(await w.mails()).toBe(1);
      const sent: string[] = [];
      await drainOutbox(w.a, { send: async (m: { to: string }) => {
        sent.push(m.to);
        return { ok: true, id: "m1" };
      } } as never);
      expect(sent).toEqual([TEAM.MARKETING_OPERATIONS_EMAIL]);
    });

  it("tells the team about a service that never ticked, and says "
    + "nothing while a long tick runs", async () => {
    const w = await world();
    const watch = tickWatchStep(w.a, TEAM);
    await watch.run();
    await oneAtATime(w.b, "b")(async () => {
      w.clock.add(3 * PERIOD_MS);
      await new Promise((r) => setTimeout(r, 10));
    });
    expect(await watch.run()).toBe("ticking");
    const x = await world();
    const silent = tickWatchStep(x.a, TEAM);
    await silent.run();
    x.clock.add(2 * PERIOD_MS + 1);
    expect(await silent.run()).toBe("team told");
  });

  it("runs a step that missed many turns once, not once for each",
    async () => {
      const w = await world();
      let n = 0;
      const steps: RunnerStep[] = [{ id: "s", agent: "operations-manager",
        everyMs: PERIOD_MS,
        run: async () => { n += 1; } }];
      await runnerTick(w.a, steps, "a");
      w.clock.add(10 * PERIOD_MS);
      await runnerTick(w.a, steps, "a");
      await runnerTick(w.b, steps, "b");
      expect(n).toBe(2);
    });
});
