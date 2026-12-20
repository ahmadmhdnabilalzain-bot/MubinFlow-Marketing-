// Independent review (LEDGER 4vd): a key held by a running call must
// not hand its answer to a call with another plan.
import { describe, expect, it } from "vitest";
import { marketingOk } from "@payroll/marketing/marketing";
import { memoryLedger, once } from "../src/ledger";
import { BYTES, CLIENT, link, mkPost, passing, rig, store, writer }
  from "./kit";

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

const FILES = { "a.jpg": BYTES };
async function setup() {
  const w = writer({});
  const r = rig(w.handlers, () => ({ files: store(FILES),
    check: passing, polls: { max: 3, everyMs: 1 } }));
  await link(r);
  const cap = r.host.capabilities.worker;
  const pub = (key: string, post: unknown) => r.connector.publish(cap,
    CLIENT, { idempotencyKey: key, post: post as never });
  return { r, w, pub };
}
const pin = (words: string) => mkPost("image", ["a.jpg"], words,
  { boardId: "300" });

/** How many requests changed something at the platform. */
const writes = (x: { r: { seen: { method: string }[] } }) =>
  x.r.seen.filter((q) => q.method !== "GET").length;

describe("review: two plans at once, through the publish door", () => {
  it("one key, two pieces: one is made, the other is refused",
    async () => {
      const one = await setup();
      await one.pub("key-door-0001",
        pin("Fresh at seven."));
      const single = writes(one);
      const x = await setup();
      const [a, b]: any[] = await Promise.all([
        x.pub("key-door-0002",
          pin("Fresh at seven.")),
        x.pub("key-door-0002", pin("Closed for the holiday."))]);
      expect([a.ok, b.ok].sort()).toEqual([false, true]);
      const bad = a.ok ? b : a;
      expect(bad).toMatchObject({ code: "idempotency-conflict" });
      expect(writes(x)).toBe(single);
    });
});
