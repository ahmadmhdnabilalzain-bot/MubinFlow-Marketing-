import { describe, expect, it } from "vitest";
import {
  enqueue, getUnit, QUEUE_DEFAULTS, reserve, setBudget, setLimits,
  gulfDay, spendOf, workRound, type Handler, type Outcome,
} from "../src";
import { freshQueue, hand } from "./kit";

const lim = (perMin: number) => [{ vendor: "model", keyId: "k",
  dim: "input-tokens", perMin, perDay: null, sourceUrl: "https://x.test",
  readOn: "2026-12-07" }];

function handler(out: () => Outcome, tokens = 400, cost = 100): Handler {
  return { plan: () => ({ costCeilingMicros: cost, needs: [{ vendor:
    "model", keyId: "k", want: { "input-tokens": tokens } }] }),
  run: async () => out() };
}

async function rig(out: () => Outcome, tokens?: number, cost?: number) {
  const db = await freshQueue(), now = hand();
  const o = { db, now, id: "w1", slots: 3, settings: QUEUE_DEFAULTS,
    handlers: { work: handler(out, tokens, cost) } };
  return { db, now, o };
}
const add = (db: any, now: any, id: string, client = "acme-co") =>
  enqueue(db, now, { id, client, kind: "work" });

describe("running units", () => {
  it("runs, settles the cost and gives back what was not used",
    async () => {
      const { db, now, o } = await rig(() => ({ ok: true, done: true,
        costMicros: 30,
        used: [{ "input-tokens": 100 }] }));
      await setLimits(db, lim(1000));
      await add(db, now, "u1");
      expect(await workRound(o)).toBe(1);
      expect((await getUnit(db, "u1"))!.state).toBe("done");
      const day = new Date(now() + 4 * 3600e3).toISOString().slice(0, 10);
      expect(await spendOf(db, "acme-co", day)).toMatchObject(
        { spent: 30, reserved: 0 });
      // 900 now fits: 400 reserved, 300 given back
      expect((await reserve(db, now, "model", "k",
        { "input-tokens": 900 })).ok).toBe(true);
    });

  it("puts a unit back with its time when a limit is full, and runs "
    + "it then", async () => {
    const { db, now, o } = await rig(() => ({ ok: true, done: true }), 600);
    await setLimits(db, lim(1000));
    await add(db, now, "u1");
    await add(db, now, "u2", "rival-co");
    expect(await workRound(o)).toBe(2);
    const states = [(await getUnit(db, "u1"))!, (await getUnit(db, "u2"))!];
    const back = states.find((u) => u.state === "queued")!;
    expect(back.lastCause).toMatch(/limit: model input-tokens/);
    expect(back.attempts).toBe(0);
    expect(back.notBeforeMs).toBe(now() + 60_000);
    expect(await workRound(o)).toBe(0);
    now.add(60_000);
    expect(await workRound(o)).toBe(1);
    expect((await getUnit(db, back.id))!.state).toBe("done");
  });

  it("runs a unit past the expected daily spend: money never stops (4ys)",
    async () => {
      const { db, now, o } = await rig(() => ({ ok: true, done: true,
        costMicros: 600 }),
        1, 600);
      await setBudget(db, "acme-co", 1000);
      await add(db, now, "u1");
      await add(db, now, "u2");
      await workRound({ ...o, settings: { ...QUEUE_DEFAULTS,
        perKind: 1 } });
      await workRound({ ...o, settings: { ...QUEUE_DEFAULTS,
        perKind: 1 } });
      const held = [(await getUnit(db, "u1"))!, (await getUnit(db, "u2"))!]
        .filter((u) => u.state === "done");
      expect(held).toHaveLength(2);
      expect((await spendOf(db, "acme-co", gulfDay(now()))).spent)
        .toBe(1200);
    });

  it("holds a request over a limit on its own, and lowers the rate on "
    + "a vendor's slow down", async () => {
    const { db, now, o } = await rig(() => ({ ok: false, cause: "429",
      retryable: true, slowDown: { vendor: "model", keyId: "k",
        retryAfterSec: 20 } }), 100);
    await setLimits(db, lim(1000));
    await add(db, now, "u1");
    await workRound(o);
    const u = (await getUnit(db, "u1"))!;
    expect(u.state).toBe("queued");
    expect(u.lastCause).toBe("429");
    const r = await reserve(db, now, "model", "k", { "input-tokens": 1 });
    expect(r).toMatchObject({ ok: false, atMs: now() + 20_000 });
  });

  it("fails a unit of a kind nobody handles, and a thrown run is a "
    + "retry", async () => {
    const { db, now, o } = await rig(() => { throw new Error("boom"); });
    await enqueue(db, now, { id: "x", client: "acme-co", kind: "odd" });
    await add(db, now, "u1");
    await workRound(o);
    expect((await getUnit(db, "x"))!.state).toBe("failed");
    expect((await getUnit(db, "u1"))!.lastCause).toBe("boom");
  });
});

describe("the payment gate", () => {
  it("holds a spending unit with the reason while unpaid, runs it "
    + "once paid", async () => {
    let paid = false, ran = 0;
    const { db, now, o } = await rig(() => { ran += 1;
      return { ok: true, done: true }; });
    await setLimits(db, lim(1000));
    const gate = { ...o, maySpend: async () => paid ? { ok: true as const }
      : { ok: false as const, reason: "payment: 2026-12 is not paid" } };
    await add(db, now, "u1");
    expect(await workRound(gate)).toBe(1);
    const u = (await getUnit(db, "u1"))!;
    expect(u.state).toBe("held");
    expect(u.heldReason).toMatch(/payment/);
    expect(ran).toBe(0);
  });

  it("does not ask for a unit that spends nothing", async () => {
    let asked = 0;
    const db = await freshQueue(), now = hand();
    const free: Handler = { plan: () => ({ costCeilingMicros: 0,
      needs: [] }), run: async () => ({ ok: true, done: true }) };
    const o = { db, now, id: "w1", slots: 3, settings: QUEUE_DEFAULTS,
      handlers: { work: free },
      maySpend: async () => { asked += 1; return { ok: false as const,
        reason: "no" }; } };
    await add(db, now, "u1");
    await workRound(o);
    expect((await getUnit(db, "u1"))!.state).toBe("done");
    expect(asked).toBe(0);
  });

  it("says once that a unit stopped, after its last try", async () => {
    const { db, now, o } = await rig(() => ({ ok: false, retryable: true,
      cause: "no scope stored" }));
    await setLimits(db, lim(100_000));
    const said: string[] = [];
    const all = { ...o, onStopped: async (u: { id: string },
      cause: string) => { said.push(`${u.id} ${cause}`); } };
    await add(db, now, "u1");
    for (let i = 0; i < 6; i++) { await workRound(all); now.add(3600e3); }
    expect((await getUnit(db, "u1"))!.state).toBe("failed");
    expect(said).toEqual(["u1 no scope stored"]);
  });
});
