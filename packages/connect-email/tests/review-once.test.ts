// Independent review (LEDGER 4vd): a key held by a running call must
// not hand its answer to a call with another plan.
import { describe, expect, it } from "vitest";
import { marketingOk } from "@payroll/marketing/marketing";
import { memoryLedger } from "../src/ledger";
import { once } from "../src/once";
import { campaign, CLIENT, rig } from "./kit";

const ctx = () => ({ ledger: memoryLedger(), flying: new Map(),
  o: { clock: { now: async () => ({ ok: true,
    instant: "2026-12-20T10:00:00.000Z" }) } } }) as never;

function slow() {
  let go!: () => void, acts = 0;
  const gate = new Promise<void>((r) => { go = r; });
  const act = async () => {
    acts++; await gate; return marketingOk({ id: "first" }) as never;
  };
  return { act, go, acts: () => acts };
}

describe("review: one key, while a call is running", () => {
  it("another plan, at once, is a conflict and acts once", async () => {
    const c = ctx(), s = slow();
    const a = once(c, "cl", "key-00000001", "write", { n: 1 }, s.act);
    const b = once(c, "cl", "key-00000001", "write", { n: 2 }, s.act);
    s.go();
    const [ra, rb] = await Promise.all([a, b]);
    expect(ra.ok).toBe(true);
    expect(rb).toMatchObject({ ok: false, code: "idempotency-conflict" });
    expect(s.acts()).toBe(1);
  });
  it("the same plan, at once, shares the one run", async () => {
    const c = ctx(), s = slow();
    const a = once(c, "cl", "key-00000002", "write", { n: 1 }, s.act);
    const b = once(c, "cl", "key-00000002", "write", { n: 1 }, s.act);
    s.go();
    const [ra, rb] = await Promise.all([a, b]);
    expect(ra.ok).toBe(true);
    expect(rb).toMatchObject({ ok: true, replayed: true });
    expect(s.acts()).toBe(1);
  });
});

describe("review: two plans at once, through the send door", () => {
  it("one key, two campaigns: one is sent, the other is refused",
    async () => {
      const one = await rig();
      await one.email.send(one.cap, CLIENT, campaign());
      const single = one.posts().length;
      const r = await rig();
      const k = "send-door-0002";
      const [a, b]: any[] = await Promise.all([
        r.email.send(r.cap, CLIENT, campaign({ idempotencyKey: k })),
        r.email.send(r.cap, CLIENT, campaign({ idempotencyKey: k,
          subject: "Closed for the holiday" }))]);
      expect([a.ok, b.ok].sort()).toEqual([false, true]);
      expect(a.ok ? b : a).toMatchObject({ code: "idempotency-conflict" });
      expect(r.posts()).toHaveLength(single);
    });
});
