import { describe, expect, it } from "vitest";
import { CLIENT, consents, freshDb, host, post, scriptedX } from "./kit";

/** Two worker processes: two hosts over one database. */
async function two() {
  const db = await freshDb(), x = scriptedX();
  const deps = { http: { x: x.http }, sleep: async () => {} };
  const a = await host(db, deps);
  const b = await host(db, { ...deps, migrate: false });
  const l: any = await a.ports.connector.link(a.capabilities.link, CLIENT,
    { platform: "x", wayIn: "operator-app", credential: "USER-token-1234",
      accountLabelData: "Bakery", consents });
  expect(l.ok).toBe(true);
  return { a, b, x, db };
}

describe("each connector acts once across two processes", () => {
  it("a client token sealed by one process opens in the other",
    async () => {
      const { b, x } = await two();
      const r: any = await b.ports.connector.read(CLIENT,
        { platform: "x" } as never);
      expect(x.n.reads).toBeGreaterThan(0);
      expect(r.code).not.toBe("not-linked");
    });
  it("two processes publishing one key post once", async () => {
    const { a, b, x } = await two();
    const p = post();
    const go = (h: typeof a) => h.ports.connector.publish(
      h.capabilities.worker, CLIENT, { idempotencyKey: "key-once-0001",
        post: p as never });
    const first = await Promise.all([go(a), go(b)]);
    expect(first.some((r: any) => r.ok)).toBe(true);
    // the call that lost the claim may be told to repeat shortly
    const again: any = await go(b);
    expect(again).toMatchObject({ ok: true, replayed: true });
    expect(x.n.posts).toBe(1);
    const once: any = await go(a);
    expect(once.platformPostId).toBe(again.platformPostId);
    expect(x.n.posts).toBe(1);
  });
  it("one key for another post is refused, in either process",
    async () => {
      const { a, b, x } = await two();
      const send = (h: typeof a, words: string) => h.ports.connector
        .publish(h.capabilities.worker, CLIENT, { idempotencyKey:
          "key-once-0002", post: { ...post(), words } as never });
      expect((await send(a, "One.") as any).ok).toBe(true);
      const other: any = await send(b, "Something else.");
      expect(other).toMatchObject({ ok: false,
        code: "idempotency-conflict" });
      expect(x.n.posts).toBe(1);
    });
});
