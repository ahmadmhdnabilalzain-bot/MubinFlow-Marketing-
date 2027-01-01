import { describe, expect, it } from "vitest";
import {
  enqueue, getUnit, QUEUE_DEFAULTS, releasePaidHeld, workRound,
  type Handler,
} from "../src";
import { freshQueue, hand } from "./kit";

const spender: Handler = { plan: () => ({ costCeilingMicros: 100,
  needs: [] }), run: async () => ({ ok: true, done: true }) };

async function rig() {
  const db = await freshQueue(), now = hand();
  let paid = false;
  const gate = async () => paid ? { ok: true as const }
    : { ok: false as const, reason: "payment: 2026-12 is not paid; the "
      + "unit waits for payment" };
  const o = { db, now, id: "w1", slots: 3, settings: QUEUE_DEFAULTS,
    handlers: { work: spender }, maySpend: gate };
  return { db, now, o, pay: () => { paid = true; }, gate };
}

describe("a unit held for payment", () => {
  it("is held with the reason, and goes by itself once paid", async () => {
    const { db, now, o, pay, gate } = await rig();
    await enqueue(db, now, { id: "u1", client: "acme-co", kind: "work" });
    expect(await workRound(o)).toBe(1);
    const held = (await getUnit(db, "u1"))!;
    expect(held.state).toBe("held");
    expect(held.heldReason).toMatch(/^payment:/);
    // still unpaid: the pass lets nothing go
    expect(await releasePaidHeld(db, now, gate)).toBe(0);
    expect((await getUnit(db, "u1"))!.state).toBe("held");
    // paid: the pass lets it go and the next round runs it
    pay();
    expect(await releasePaidHeld(db, now, gate)).toBe(1);
    expect(await workRound(o)).toBe(1);
    expect((await getUnit(db, "u1"))!.state).toBe("done");
  });
  it("frees only the unit the gate says yes to", async () => {
    const { db, now, o } = await rig();
    for (const id of ["u3", "u4"]) {
      await enqueue(db, now, { id, client: "acme-co", kind: "work" });
    }
    await workRound(o);
    expect(await releasePaidHeld(db, now, async (u) => ({
      ok: u.id === "u4" }))).toBe(1);
    expect((await getUnit(db, "u3"))!.state).toBe("held");
  });
  it("leaves a unit held for another reason alone", async () => {
    const { db, now, pay, gate } = await rig();
    await enqueue(db, now, { id: "u2", client: "acme-co", kind: "work" });
    await db.query("update queue_units set state = 'held', held_reason = "
      + "'budget: spent' where id = 'u2'");
    pay();
    expect(await releasePaidHeld(db, now, gate)).toBe(0);
    expect((await getUnit(db, "u2"))!.state).toBe("held");
  });
});
