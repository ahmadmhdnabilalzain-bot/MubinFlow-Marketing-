// The queue's own cost: statements the database sees for one run, and
// the paths that were folded into fewer statements.
import { describe, expect, it } from "vitest";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import {
  claim, enqueue, getUnit, QUEUE_DEFAULTS, refund, reserve, reserveBudget,
  setBudget, setLimits, settleBudget, spendOf, workRound,
  type Handler,
} from "../src";
import { freshQueue, hand } from "./kit";

function counted(db: SqlRunner) {
  const m = { n: 0 };
  const out: SqlRunner = { ...db,
    query: (t, p) => { m.n += 1; return db.query(t, p); },
    transaction: (fn) => db.transaction((tx) => fn({ ...tx,
      query: (t, p) => { m.n += 1; return tx.query(t, p); } })) };
  return { db: out, m };
}

const dims = ["requests", "input-tokens", "output-tokens"];
const rows = dims.map((dim) => ({ vendor: "model", keyId: "k", dim,
  perMin: 100_000, perDay: 1_000_000, sourceUrl: "https://x.test",
  readOn: "2026-12-07" }));
const handler: Handler = {
  plan: () => ({ costCeilingMicros: 100, needs: [{ vendor: "model",
    keyId: "k", want: { requests: 1, "input-tokens": 900,
      "output-tokens": 400 } }] }),
  run: async () => ({ ok: true, done: true, costMicros: 30, used: [{
    requests: 1,
    "input-tokens": 500, "output-tokens": 100 }] }),
};

describe("statements per run", () => {
  it("takes ten statements at most for a run, claim to done",
    async () => {
      const raw = await freshQueue(), now = hand();
      await setLimits(raw, rows);
      await enqueue(raw, now, { id: "u1", client: "acme-co", kind: "work" });
      const { db, m } = counted(raw);
      const o = { db, now, id: "w1", slots: 1, settings: QUEUE_DEFAULTS,
        handlers: { work: handler } };
      expect(await workRound(o)).toBe(1);
      expect((await getUnit(raw, "u1"))!.state).toBe("done");
      expect(m.n).toBeLessThanOrEqual(10);
    });
});

describe("folded statements", () => {
  it("claims and notes the client's turn in one statement", async () => {
    const raw = await freshQueue(), now = hand();
    await enqueue(raw, now, { id: "u1", client: "acme-co", kind: "work" });
    const got = await claim(raw, now, "w1", 2);
    expect(got.map((u) => u.id)).toEqual(["u1"]);
    expect(got[0]!.attempts).toBe(1);
    const t = await raw.query("select last_ms from queue_client_turns "
      + "where client = 'acme-co'");
    expect(Number(t.rows[0]!.last_ms)).toBe(now());
  });

  it("reserves in one statement and flags, never refuses, past the cap",
    async () => {
      const db = await freshQueue();
      await setBudget(db, "acme-co", 250);
      expect(await reserveBudget(db, "acme-co", "d1", 100)).toBe(true);
      expect(await reserveBudget(db, "acme-co", "d1", 100)).toBe(true);
      expect(await reserveBudget(db, "acme-co", "d1", 100)).toBe(false);
      expect(await reserveBudget(db, "acme-co", "d2", 300)).toBe(false);
      await settleBudget(db, "acme-co", "d1", 100, 40);
      expect(await spendOf(db, "acme-co", "d1")).toMatchObject(
        { reserved: 200, spent: 40 });
      expect(await reserveBudget(db, "other-co", "d1", 20, 20)).toBe(true);
      expect(await reserveBudget(db, "other-co", "d1", 21, 20)).toBe(false);
      expect((await spendOf(db, "other-co", "d1")).reserved).toBe(41);
    });

  it("never lets two asks at once pass the budget", async () => {
    const db = await freshQueue();
    await setBudget(db, "acme-co", 250);
    const r = await Promise.all(Array.from({ length: 6 }, () =>
      reserveBudget(db, "acme-co", "d1", 100)));
    expect(r.filter(Boolean)).toHaveLength(2);
    expect((await spendOf(db, "acme-co", "d1")).reserved).toBe(600);
  });

  it("takes and gives back several dimensions together", async () => {
    const db = await freshQueue(), now = hand();
    await setLimits(db, rows.map((r) => ({ ...r, perMin: 1000 })));
    const a = await reserve(db, now, "model", "k",
      { requests: 10, "input-tokens": 900, "output-tokens": 400 });
    if (!a.ok) throw new Error("not granted");
    expect((await reserve(db, now, "model", "k",
      { "input-tokens": 200 })).ok).toBe(false);
    await refund(db, "model", "k", a.sec,
      { requests: 0, "input-tokens": 400, "output-tokens": 400 });
    expect((await reserve(db, now, "model", "k",
      { "input-tokens": 500 })).ok).toBe(true);
    const u = await db.query("select dim, amount from vendor_usage "
      + "order by dim");
    expect(u.rows.map((x) => [x.dim, Number(x.amount)])).toEqual(
      [["input-tokens", 1000], ["output-tokens", 0], ["requests", 10]]);
  });

  it("refunds nothing, with no statement, when nothing is unused",
    async () => {
      const raw = await freshQueue();
      const { db, m } = counted(raw);
      await refund(db, "model", "k", 1, { requests: 0 });
      expect(m.n).toBe(0);
    });
});
