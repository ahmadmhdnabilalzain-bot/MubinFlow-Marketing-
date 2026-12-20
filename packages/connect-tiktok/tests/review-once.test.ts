// Independent review (LEDGER 4vd): a key held by a running call must
// not hand its answer to a call with another plan.
import { describe, expect, it } from "vitest";
import { marketingOk } from "@payroll/marketing/marketing";
import { memoryLedger, once } from "../src/ledger";
import { CLIENT, mkPost, ready, server } from "./pkit";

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

const go = (x: Awaited<ReturnType<typeof ready>>, post: object,
  key: string) => x.r.connector.publish(x.w, CLIENT,
  { idempotencyKey: key, post } as never) as Promise<any>;

describe("review: two plans at once, through the publish door", () => {
  it("one key, two films: one is made, the other is refused",
    async () => {
      const s1 = server();
      await go(await ready(s1), mkPost("short-video", ["film.mp4"],
        "A #bake"), "key-door-0001");
      const s2 = server();
      const x = await ready(s2);
      const [a, b] = await Promise.all([
        go(x, mkPost("short-video", ["film.mp4"], "A #bake"),
          "key-door-0002"),
        go(x, mkPost("short-video", ["film.mp4"], "Closed today"),
          "key-door-0002")]);
      expect([a.ok, b.ok].sort()).toEqual([false, true]);
      expect(a.ok ? b : a).toMatchObject({ code: "idempotency-conflict" });
      expect(s2.seen.inits).toHaveLength(s1.seen.inits.length);
      expect(s2.seen.inits).toHaveLength(1);
    });
});
