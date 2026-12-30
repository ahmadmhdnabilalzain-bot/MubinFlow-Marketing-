// A queued agent run whose seat gave nothing back, or refused our key,
// goes back on the queue with no try counted. The team has one row after
// the third silence, at once for a refused key, closed by the answer.
import { describe, expect, it } from "vitest";
import { claim, enqueue, execute, migrateQueue, type Unit }
  from "@payroll/marketing-queue";
import { accountFault, noAnswer }
  from "../../../tools/lib/seat-silence.mjs";
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { agentHandler } from "../src/handlers";
import { unheardRow } from "../src/job-usage";
import { freshDb } from "./kit";

const HOUR = 3_600_000;

async function world() {
  const db = await freshDb();
  await migrateQueue(db, () => "2026-12-20T09:00:00.000Z");
  let at = Date.parse("2026-12-20T09:00:00.000Z"), fault: Error | null = null;
  const rows: (string | null)[] = [];
  const runner = { run: async () => fault ? { ok: false,
    code: "unavailable", message: fault.message, cause: fault }
    : { ok: true, run: { id: "r1", actualCost: 0,
      usage: { inputTokens: 1, outputTokens: 1 } } } } as never;
  const h = agentHandler(runner, () => ({}) as never,
    () => ({ needs: [], costCeilingMicros: 0 }),
    async (_u, why) => { rows.push(why); });
  const d = { db, now: () => at, handlers: { "agent-run": h } };
  await enqueue(db, d.now, { id: "u1", client: "demo-shop",
    kind: "agent-run", priority: 1,
    payload: { task: { id: "t1", agent: "copywriter" } } });
  const pass = async () => {
    at += 7 * HOUR;
    const [u] = await claim(db, d.now, "w1");
    return u ? execute(d, u as Unit) : null;
  };
  const unit = async () => (await db.query(
    "select state, attempts from queue_units where id = 'u1'")).rows[0];
  return { pass, unit, rows, set: (f: Error | null) => { fault = f; } };
}

describe("a silent agent run", () => {
  it("is asked ten times with no try counted; one row at 3", async () => {
    const w = await world();
    w.set(noAnswer("nothing came back"));
    for (let i = 0; i < 10; i += 1) expect(await w.pass()).toBe("put-back");
    expect(await w.unit()).toMatchObject({ state: "queued", attempts: 0 });
    expect(w.rows.length).toBe(8);
    w.set(null);
    expect(await w.pass()).toBe("done");
    expect(w.rows.at(-1)).toBeNull();
  });

  it("a refused key raises the row at once", async () => {
    const w = await world();
    w.set(accountFault("the key was refused"));
    expect(await w.pass()).toBe("put-back");
    expect(w.rows).toEqual([expect.stringContaining("refused")]);
    expect(await w.unit()).toMatchObject({ attempts: 0 });
  });

  it("any other refusal is a counted try, as before", async () => {
    const w = await world();
    w.set(new Error("odd"));
    expect(await w.pass()).toBe("retry");
    expect(w.rows).toEqual([]);
  });
});

it("the team's row is one, and closes with the answer", async () => {
  const store = marketingMemoryStore();
  const row = unheardRow(store, () => "2026-12-20T09:00:00.000Z");
  const u = { client: "demo-shop",
    payload: { task: { agent: "copywriter" } } };
  const open = async () => {
    const l = await store.list("demo-shop", "alarm", (a) => !a.closedAt);
    return l.ok ? l.records.length : -1;
  };
  await row(u, "nothing came back");
  await row(u, "nothing came back");
  expect(await open()).toBe(1);
  await row(u, null);
  expect(await open()).toBe(0);
});
