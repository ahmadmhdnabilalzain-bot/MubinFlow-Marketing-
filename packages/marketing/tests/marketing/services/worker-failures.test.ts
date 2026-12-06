import { describe, expect, it } from "vitest";
import {
  postAction, release, stored, workerHost,
} from "./worker-kit";

const out = (r: any) => r.results.map((x: any) =>
  [x.outcome, x.code].filter(Boolean).join(":"));
const run = (h: any) => h.worker.runClient({ client: h.client });
const MIN = 60_000;

async function ready(retry?: number[], more = {}) {
  const h = await workerHost(retry ? { retry } : {});
  const a = await postAction(h, 1, more);
  await release(h, 901, [a]);
  return { h, a };
}

describe("a platform that says no", () => {
  it("puts back a rate limit, not counted as a failure", async () => {
    const { h, a } = await ready();
    h.conn.failNext({ platform: "instagram", op: "publish",
      code: "rate-limited" });
    expect(out(await run(h))).toEqual(["put-back:rate-limited"]);
    const s = await stored(h, a.id);
    expect(s).toMatchObject({ state: "stored", attempts: 0 });
    expect(Date.parse(s.dueAt)).toBeGreaterThan(
      Date.parse(h.host.test.clock.peek()));
    expect(h.conn.actedCount()).toBe(0);
    h.host.test.clock.advance(16 * MIN);
    expect(out(await run(h))).toEqual(["done"]);
    expect(h.conn.actedCount()).toBe(1);
  });
  it("holds a lapsed token and tells client and operator", async () => {
    const { h, a } = await ready();
    h.conn.failNext({ platform: "instagram", op: "publish",
      code: "token-lapsed" });
    expect(out(await run(h))).toEqual(["held:token-lapsed"]);
    expect(await stored(h, a.id)).toMatchObject({ state: "held",
      attempts: 0 });
    const op = await h.host.ports.notify.list(h.client,
      { kind: "operator" }) as any;
    expect(op.items.map((i: any) => i.refersTo[1])).toEqual(["token-lapsed"]);
    h.host.test.clock.advance(60 * MIN); // the link is judged again
    expect(out(await run(h))).toEqual(["done"]);
  });
  it("retries a platform error on a schedule, then holds it", async () => {
    const { h, a } = await ready([5, 10]);
    h.conn.failNext({ platform: "instagram", op: "publish",
      code: "platform-error" }, 5);
    expect(out(await run(h))).toEqual(["put-back:platform-error"]);
    expect((await stored(h, a.id)).attempts).toBe(1);
    expect(out(await run(h))).toEqual([]); // not due yet
    h.host.test.clock.advance(6 * MIN);
    expect(out(await run(h))).toEqual(["put-back:platform-error"]);
    h.host.test.clock.advance(11 * MIN);
    expect(out(await run(h))).toEqual(["held:retries-exhausted"]);
    expect(await stored(h, a.id)).toMatchObject({ state: "held",
      attempts: 3 });
    h.host.test.clock.advance(600 * MIN);
    expect(out(await run(h))).toEqual([]);
    const op = await h.host.ports.notify.list(h.client,
      { kind: "operator" }) as any;
    expect(op.items).toHaveLength(1);
  });
  it("holds, and never retries, what the platform does not offer",
    async () => {
      const { h, a } = await ready(undefined, {});
      const g = await h.s.get(h.client, "post", a.payload.ref) as any;
      void g;
      const b = await postAction(h, 2, {}, { kind: "long-video" });
      await release(h, 902, [b]);
      const r = out(await run(h));
      expect(r.sort()).toEqual(["done", "held:operation-not-offered"]);
      expect(await stored(h, b.id)).toMatchObject({ state: "held",
        attempts: 0 });
      h.host.test.clock.advance(600 * MIN);
      expect(out(await run(h))).toEqual([]);
    });
});

describe("a holder who must confirm", () => {
  async function waiting() {
    const h = await workerHost();
    const a = await postAction(h, 1, {}, { platform: "tiktok",
      kind: "short-video" });
    await release(h, 901, [a]);
    return { h, a };
  }
  it("waits in its own state and the client is told", async () => {
    const { h, a } = await waiting();
    expect(out(await run(h))).toEqual(["awaiting-holder"]);
    const s = await stored(h, a.id);
    expect(s).toMatchObject({ state: "awaiting-holder", attempts: 1 });
    expect(s.awaitingSince).toBeDefined();
    expect(s.answerData.outcome).toBe("awaiting-holder");
    const post = await h.s.get(h.client, "post", a.payload.ref) as any;
    expect(post.record.state).toBe("publishing");
    const inbox = await h.host.ports.notify.list(h.client,
      { kind: "user", userId: "u-owner-1", role: "client-owner" }) as any;
    expect(inbox.items.map((i: any) => i.refersTo[1]))
      .toContain("awaiting-holder");
    h.host.test.clock.advance(600 * MIN);
    expect(out(await run(h))).toEqual([]);
    expect(h.conn.actedCount()).toBe(1);
  });
  it("is confirmed later by a read, and not before", async () => {
    const { h, a } = await waiting();
    await run(h);
    const pid = (await stored(h, a.id)).answerData.answer.platformPostId;
    const ask = () => h.worker.confirmHolder({ client: h.client,
      action: a.id });
    expect(await ask()).toMatchObject({ ok: true, confirmed: false });
    h.conn.setReadData("tiktok", "structure",
      { posts: { [pid]: { state: "public" } } });
    expect(await ask()).toMatchObject({ ok: true, confirmed: true });
    expect((await stored(h, a.id)).state).toBe("done");
    const post = await h.s.get(h.client, "post", a.payload.ref) as any;
    expect(post.record).toMatchObject({ state: "public",
      platformPostId: pid });
    expect(await ask()).toMatchObject({ ok: false, code: "not-waiting" });
  });
  it("refuses to confirm an action that is not waiting", async () => {
    const { h, a } = await ready();
    expect(await h.worker.confirmHolder({ client: h.client,
      action: a.id })).toMatchObject({ ok: false, code: "not-waiting" });
    expect(await h.worker.confirmHolder({ client: h.client,
      action: "00000000-0000-4000-8000-0000000000ff" }))
      .toMatchObject({ ok: false, code: "not-found" });
  });
});
