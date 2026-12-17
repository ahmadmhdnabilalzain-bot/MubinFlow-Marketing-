import { describe, expect, it } from "vitest";
import {
  boostAction, DUE, postAction, publicPost, release, setBudget, stored,
  workerHost,
} from "./worker-kit";

const results = (r: any) => r.results.map((x: any) =>
  [x.outcome, x.code].filter(Boolean).join(":"));

describe("run what is due", () => {
  it("carries out a released, due post once and stores the turn",
    async () => {
      const h = await workerHost();
      const a = await postAction(h, 1);
      await release(h, 900 + 1, [a]);
      const r = await h.worker.runClient({ client: h.client }) as any;
      expect(results(r)).toEqual(["done"]);
      const s = await stored(h, a.id);
      expect(s).toMatchObject({ state: "done", attempts: 1 });
      expect(s.leaseUntil).toBeUndefined();
      expect(s.answerData.answer.status).toBe("published");
      expect(h.conn.actedCount()).toBe(1);
      const post = await h.s.get(h.client, "post", a.payload.ref) as any;
      expect(post.record.state).toBe("public");
      const trail = await h.host.ports.audit.list(h.client) as any;
      expect(trail.entries.at(-1)).toMatchObject({ kind: "action",
        refersTo: [a.id] });
      const again = await h.worker.runClient({ client: h.client }) as any;
      expect(again.results).toEqual([]);
      expect(h.conn.actedCount()).toBe(1);
    });
  it("leaves an action that is not yet due alone", async () => {
    const h = await workerHost();
    const a = await postAction(h, 1, { dueAt: "2026-12-07T08:00:00Z" });
    await release(h, 901, [a]);
    const r = await h.worker.runClient({ client: h.client }) as any;
    expect(r.results).toEqual([]);
    expect((await stored(h, a.id)).state).toBe("stored");
    expect(h.conn.callLog()).toEqual([]);
  });
  it("holds an action with no release and tells the client", async () => {
    const h = await workerHost();
    const a = await postAction(h, 1);
    const r = await h.worker.runClient({ client: h.client }) as any;
    expect(results(r)).toEqual(["held:no-release"]);
    expect(h.conn.callLog()).toEqual([]);
    const s = await stored(h, a.id);
    expect(s.state).toBe("held");
    expect(s.answerData.code).toBe("no-release");
    const inbox = await h.host.ports.notify.list(h.client,
      { kind: "user", userId: "u-owner-1", role: "client-owner" }) as any;
    expect(inbox.items.map((i: any) => i.kind)).toContain("to-release");
  });
  it("runs every client, and refuses without the capability",
    async () => {
      const h = await workerHost();
      const a = await postAction(h, 1);
      await release(h, 901, [a]);
      const all = await h.worker.runDue({}) as any;
      expect(results(all)).toEqual(["done"]);
      const { marketingWorker } = await import("../../../src/marketing");
      const bare = marketingWorker(h.host.ports, {} as never);
      expect(await bare.runDue({})).toMatchObject({ ok: false,
        code: "not-permitted" });
    });
});

describe("a missing fact carries out nothing", () => {
  it("returns the lease when the switch cannot be read", async () => {
    const h = await workerHost();
    const a = await postAction(h, 1);
    await release(h, 901, [a]);
    const g = await h.s.get(h.client, "switch", h.client) as any;
    await h.s.remove(h.client, "switch", h.client, g.version);
    const r = await h.worker.runClient({ client: h.client }) as any;
    expect(results(r)).toEqual(["put-back:facts-unreadable"]);
    expect((await stored(h, a.id)).state).toBe("stored");
    expect(h.conn.callLog()).toEqual([]);
  });
  it("holds a paid action when the period has no budget", async () => {
    const h = await workerHost();
    const post = await publicPost(h, 5);
    const a = await boostAction(h, 2, post);
    await release(h, 902, [a]);
    const g = await h.s.get(h.client, "period-budget", "2026-12-01-31d") as any;
    await h.s.remove(h.client, "period-budget", "2026-12-01-31d", g.version);
    const r = await h.worker.runClient({ client: h.client }) as any;
    expect(results(r)).toEqual(["held:facts-unreadable"]);
    expect(h.conn.actedCount()).toBe(1); // only the seeding publish
  });
  it("holds an action whose payload is gone or changed", async () => {
    const h = await workerHost();
    const a = await postAction(h, 1);
    await release(h, 901, [a]);
    const g = await h.s.get(h.client, "post", a.payload.ref) as any;
    await h.s.replace(h.client, "post", { ...g.record,
      words: "Something else entirely." }, g.version);
    const r = await h.worker.runClient({ client: h.client }) as any;
    expect(results(r)).toEqual(["refused:payload-changed"]);
    expect(h.conn.callLog()).toEqual([]);
  });
});

describe("today's facts decide, not yesterday's", () => {
  it("does not carry out a release withdrawn since", async () => {
    const h = await workerHost();
    const a = await postAction(h, 1);
    const rel = await release(h, 901, [a]);
    const g = await h.s.get(h.client, "release", rel.id) as any;
    await h.s.replace(h.client, "release", { ...g.record,
      withdrawnAt: "2026-12-06T08:45:00Z" }, g.version);
    const r = await h.worker.runClient({ client: h.client }) as any;
    expect(results(r)).toEqual(["held:release-withdrawn"]);
    expect(h.conn.callLog()).toEqual([]);
  });
  it("does not carry out for a paused client", async () => {
    const h = await workerHost();
    const a = await postAction(h, 1);
    await release(h, 901, [a]);
    const g = await h.s.get(h.client, "switch", h.client) as any;
    const { endedAt: _e, ...open } = g.record.pauses[0];
    await h.s.replace(h.client, "switch", { ...g.record, level: 0,
      pauses: [open] }, g.version);
    const r = await h.worker.runClient({ client: h.client }) as any;
    expect(results(r)).toEqual(["held:level-zero"]);
    expect(h.conn.callLog()).toEqual([]);
  });
  it("holds when the link lapsed, and tells client and operator",
    async () => {
      const h = await workerHost();
      const a = await postAction(h, 1);
      await release(h, 901, [a]);
      const g = await h.s.get(h.client, "connection", "instagram") as any;
      const { secretRef: _s, ...rest } = g.record;
      await h.s.replace(h.client, "connection", { ...rest,
        state: "lapsed", secretRef: g.record.secretRef }, g.version);
      const r = await h.worker.runClient({ client: h.client }) as any;
      expect(results(r)).toEqual(["held:connection-not-linked"]);
      const op = await h.host.ports.notify.list(h.client,
        { kind: "operator" }) as any;
      expect(op.items).toHaveLength(1);
      const own = await h.host.ports.notify.list(h.client, { kind: "user",
        userId: "u-owner-1", role: "client-owner" }) as any;
      expect(own.items).toHaveLength(1);
    });
  it("puts back an action over the platform's day limit", async () => {
    const h = await workerHost();
    const a = await postAction(h, 1);
    await release(h, 901, [a]);
    const caps = await h.s.list(h.client, "capability") as any;
    for (const c of caps.records) {
      await h.s.replace(h.client, "capability", { ...c.record,
        quota: { amount: 1, per: "day", heldBy: "account" } }, c.version);
    }
    const b = await postAction(h, 2);
    await release(h, 902, [b]);
    const r = await h.worker.runClient({ client: h.client }) as any;
    expect(results(r).sort()).toEqual(["done", "put-back:daily-limit"]);
    expect(h.conn.actedCount()).toBe(1);
    void DUE; void setBudget;
  });
});
