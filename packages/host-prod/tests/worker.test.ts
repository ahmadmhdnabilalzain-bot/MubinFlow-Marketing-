import { describe, expect, it } from "vitest";
import { getUnit, workRound, type Handler } from "@payroll/marketing-queue";
import { migrateAll, putPasses, queuedRunner } from "../src";
import { CLIENT, freshDb, hand, host } from "./kit";

describe("the migrations", () => {
  it("apply in order, once, and say what they applied", async () => {
    const db = await freshDb();
    const first = await migrateAll(db);
    expect(first.host).toContain("001_records.sql");
    expect(first.queue).toEqual(["001_queue.sql", "002_batches.sql",
      "003_untold.sql", "004_told.sql", "005_owed.sql"]);
    expect(first.own).toEqual(["101_host.sql", "102_secrets.sql"]);
    expect(first.isolated).toContain("queue_units");
    const again = await migrateAll(db);
    expect(again.host).toEqual([]);
    expect(again.queue).toEqual([]);
    expect(again.own).toEqual([]);
  });
  it("are safe from two processes at once", async () => {
    const db = await freshDb();
    const [a, b] = await Promise.all([migrateAll(db), migrateAll(db)]);
    expect([a.own.length, b.own.length].sort()).toEqual([0, 2]);
  });
});

describe("every agent run is a unit", () => {
  it("the runner port queues the run, waits, and hands the run back",
    async () => {
      const db = await freshDb();
      const h = await host(db);
      const handlers: Record<string, Handler> = { ...h.queue.handlers,
        "agent-run": { plan: () => ({ needs: [], costCeilingMicros: 0 }),
          run: async (u) => ({ ok: true, done: true, result: { run: {
            id: "run-1",
            task: (u.payload as any).task.id } } }) } };
      const stop = new AbortController();
      const loop = (async () => {
        while (!stop.signal.aborted) {
          await workRound({ db, now: h.time.ms, handlers, id: "w",
            slots: 2, settings: h.queue.settings });
          await new Promise((r) => setTimeout(r, 20));
        }
      })();
      const runner = queuedRunner(db, h.queue.enqueue, h.time.ms,
        { pollMs: 20, waitMs: 20_000 });
      const task = { id: "task-1", agent: "copywriter", client: CLIENT };
      const r: any = await runner.run(CLIENT, { task: task as never,
        tools: undefined as never });
      expect(r.ok).toBe(true);
      expect(r.run).toEqual({ id: "run-1", task: "task-1" });
      stop.abort(); await loop;
      await h.close();
    });
  it("a run that failed is put again under a new key", async () => {
    const db = await freshDb();
    const h = await host(db, { now: hand(undefined, 50) });
    const first = await h.queue.enqueue({ client: CLIENT, kind:
      "agent-run", key: "run:t2", payload: { task: { id: "t2",
        agent: "copywriter" } } });
    await db.query("update queue_units set state = 'failed', "
      + "last_cause = 'x' where id = $1", [first.unit.id]);
    const runner = queuedRunner(db, h.queue.enqueue, h.time.ms,
      { pollMs: 10, waitMs: 100 });
    const r: any = await runner.run(CLIENT, { task: { id: "t2",
      agent: "copywriter" } as never,
      tools: undefined as never });
    expect(r.ok).toBe(false);
    expect((await getUnit(db, first.unit.id))!.state).toBe("failed");
    const all = await db.query("select unique_key from queue_units "
      + "order by seq");
    expect(all.rows.map((x) => x.unique_key)).toEqual(["run:t2",
      "run:t2:r1"]);
    await h.close();
  });
});

describe("a unit whose run is on record", () => {
  it("is not handed back for a take that placed none, and settles a "
    + "task asked with no take", async () => {
    const db = await freshDb();
    const h = await host(db, { now: hand(undefined, 50) });
    const first = await h.queue.enqueue({ client: CLIENT, kind:
      "agent-run", key: "run:t3", payload: { task: { id: "t3",
        agent: "copywriter" } } });
    await db.query("update queue_units set state = 'done', result = $2 "
      + "where id = $1", [first.unit.id,
      JSON.stringify({ run: { id: "run-9", task: "t3" } })]);
    const booked = new Set<string>();
    const runner = queuedRunner(db, h.queue.enqueue, h.time.ms,
      { kept: async (_c, id) => booked.has(id) });
    const task = { id: "t3", agent: "copywriter" } as never;
    const since = new Date(h.time.ms()).toISOString();
    expect(await runner.collect!(CLIENT, task, since))
      .toMatchObject({ ok: true });
    booked.add("run-9");
    expect(await runner.collect!(CLIENT, task, since)).toBeUndefined();
    expect(await runner.collect!(CLIENT, task)).toMatchObject({ ok: true });
    await h.close();
  });
});

describe("a run that never left the queue", () => {
  it("is not started; one that began and ran long is a failure",
    async () => {
      const db = await freshDb();
      const h = await host(db, { now: hand(undefined, 50) });
      const q = await h.queue.enqueue({ client: CLIENT, kind: "agent-run",
        key: "run:t3", payload: { task: { id: "t3", agent: "copywriter" } } });
      const runner = queuedRunner(db, h.queue.enqueue, h.time.ms,
        { pollMs: 10, waitMs: 100 });
      const go = () => runner.run(CLIENT, { task: { id: "t3",
        agent: "copywriter" } as never,
        tools: undefined as never }) as Promise<any>;
      const r = await go();
      expect(r.ok === false && r.code).toBe("not-started");
      expect((await getUnit(db, q.unit.id))!.state).toBe("queued");
      await db.query("update queue_units set state = 'running', "
        + "started_ms = 1 where id = $1", [q.unit.id]);
      const r2 = await go();
      expect(r2.ok === false && r2.code).toBe("unavailable");
      await h.close();
    });
});

describe("a run placed in the background", () => {
  it("answers pending at once, and collect hands the run back later",
    async () => {
      const db = await freshDb();
      const h = await host(db, { now: hand(undefined, 50) });
      const runner = queuedRunner(db, h.queue.enqueue, h.time.ms,
        { pollMs: 10, waitMs: 100, background: true });
      const task = { id: "t4", agent: "copywriter", client: CLIENT };
      const ask = () => runner.run(CLIENT, { task: task as never,
        tools: undefined as never }) as Promise<any>;
      const first = await ask();
      expect(first.ok === false && first.code).toBe("pending");
      // placed again, it is the same unit, never a second
      const again = await ask();
      expect(again.ok === false && again.code).toBe("pending");
      const n = await db.query("select count(*) as n from queue_units "
        + "where unique_key = 'run:t4'");
      expect(Number(n.rows[0]!.n)).toBe(1);
      const gone = await runner.collect!(CLIENT, { id: "none" } as never);
      expect(gone).toBeUndefined();
      const going: any = await runner.collect!(CLIENT, task as never);
      expect(going.ok === false && going.code).toBe("pending");
      await db.query("update queue_units set state = 'done', result = "
        + "'{\"run\":{\"id\":\"run-4\"}}' where unique_key = 'run:t4'");
      const done: any = await runner.collect!(CLIENT, task as never);
      expect(done.ok).toBe(true);
      expect(done.run).toEqual({ id: "run-4" });
      await h.close();
    });
});

describe("the passes by the clock", () => {
  it("an alert pass for the host, an alarm pass for each client once",
    async () => {
      const db = await freshDb();
      const h = await host(db);
      await h.ports.files.put(CLIENT, { purpose: "other", bytes:
        new Uint8Array([1]), extension: "txt" });
      await h.ports.audit.append(CLIENT, { actor: "test", action: "x",
        subject: "y" } as never).catch(() => undefined);
      // a client the operator view knows: one with a record
      await db.query("insert into records (client, collection, key, "
        + "version, record) values ($1, 'note', 'n1', 1, '{}')", [CLIENT]);
      const at = Date.UTC(2026, 11, 7, 6);
      await putPasses(h, at);
      await putPasses(h, at);
      const r = await db.query("select kind, client from queue_units "
        + "order by seq");
      expect(r.rows.filter((x) => x.kind === "alert-pass")).toHaveLength(1);
      const alarms = r.rows.filter((x) => x.kind === "alarm-pass")
        .map((x) => x.client);
      expect(alarms).toEqual([...new Set(alarms)]);
      expect(alarms).toContain(CLIENT);
      await h.close();
    });
});

describe("units set aside for an earlier one", () => {
  const ASIDE = "an earlier unit of this run stands";
  /** `causes`, one failed unit each, then one run over them. */
  async function over(causes: string[]) {
    const db = await freshDb();
    const h = await host(db, { now: hand(undefined, 50) });
    for (const [i, cause] of causes.entries()) {
      const { unit } = await h.queue.enqueue({ client: CLIENT,
        kind: "agent-run", key: i ? `run:t9:r${i}` : "run:t9",
        payload: { task: { id: "t9", agent: "copywriter" } } });
      await db.query("update queue_units set state = 'failed', "
        + "last_cause = $2 where id = $1", [unit.id, cause]);
    }
    let passes = 0;
    const runner = queuedRunner(db, (w) => {
      passes += 1;
      return h.queue.enqueue(w);
    }, h.time.ms, { pollMs: 10, waitMs: 100 });
    const got: any = await runner.run(CLIENT, { task: { id: "t9",
      agent: "copywriter" } as never,
      tools: undefined as never });
    const n = await db.query("select count(*)::int as n from queue_units");
    await h.close();
    return { passes, units: n.rows[0]!.n, code: got.code };
  }

  it("every earlier one aside: one pass each, one new unit, and an end",
    async () => {
      expect(await over(Array(7).fill(ASIDE)))
        .toEqual({ passes: 8, units: 8, code: "not-started" });
    });
  it("an aside one is no try: four real ones still leave a fifth",
    async () => {
      expect(await over([...Array(3).fill(ASIDE), ...Array(4).fill("x")]))
        .toMatchObject({ passes: 8, units: 8 });
    });
  it("five real ones end it, and no new unit is made", async () => {
    expect(await over([...Array(3).fill(ASIDE), ...Array(5).fill("x")]))
      .toMatchObject({ passes: 8, units: 8 });
  });
});
