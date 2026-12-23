import { describe, expect, it } from "vitest";
import { marketingPayloadHash } from "@payroll/contract";
import { marketingSeedClient, marketingWorker } from "../../../src/marketing";
import { fx, uid } from "../kit";
import { marketingStoreFlag }
  from "../../../src/marketing/services/flagger-store";
import {
  boostAction, DUE, postAction, publicPost, release, setBudget, standing,
  stored, workerHost, levelTwo,
} from "./worker-kit";

const out = (r: any) => r.results.map((x: any) =>
  [x.outcome, x.code].filter(Boolean).join(":"));
const run = (h: any, w = h.worker) => w.runClient({ client: h.client });
const MIN = 60_000;
const wrap = (h: any, over: object) => marketingWorker({ ...h.host.ports,
  connector: { ...h.host.ports.connector, ...over } } as never,
h.host.capabilities.worker);

describe("a class carries only its own payloads", () => {
  it("refuses a protective class with a post, before anything else",
    async () => {
      const h = await workerHost();
      const a = await postAction(h, 1, { classId: "pause-own-campaign",
        agent: "ppc-specialist", allowedBy: { by: "protective" } });
      const g = await h.s.get(h.client, "switch", h.client) as any;
      const { endedAt: _e, ...open } = g.record.pauses[0];
      await h.s.replace(h.client, "switch", { ...g.record, level: 0,
        pauses: [open] }, g.version);
      expect(out(await run(h)))
        .toEqual(["refused:payload-not-for-class"]);
      expect(h.conn.callLog()).toEqual([]);
      expect((await stored(h, a.id)).state).toBe("refused");
    });
});

describe("a campaign's money is the action's money", () => {
  async function made(amount: string, total = "5000.00") {
    const h = await workerHost();
    await setBudget(h, "50.00");
    const spec = fx("campaign-spec", h.client, { id: uid(30) });
    spec.common.total = total; spec.common.budget.amount = "20.00";
    await h.s.create(h.client, "campaign-spec", spec);
    const a = fx("action", h.client, { id: uid(31),
      idempotencyKey: "key-make-1", classId: "auto-create-ads-or-targeting",
      agent: "ppc-specialist", platform: "meta-ads", carriesArabic: false,
      amount, payload: { type: "campaign", ref: spec.id,
        hash: marketingPayloadHash("campaign", spec) },
      allowedBy: { by: "person", release: uid(900) }, dueAt: DUE });
    await h.s.create(h.client, "action", a);
    await release(h, 901, [a]);
    return { h, a };
  }
  it("refuses a 5000.00 campaign on a 1.00 action", async () => {
    const { h } = await made("1.00");
    expect(out(await run(h))).toEqual(["refused:amount-mismatch"]);
    expect(h.conn.callLog()).toEqual([]);
  });
  it("carries out the campaign whose total is the amount", async () => {
    const { h } = await made("40.00", "40.00");
    expect(out(await run(h))).toEqual(["done"]);
  });
  it("refuses an amount changed after the release", async () => {
    const { h, a } = await made("40.00", "40.00");
    const g = await h.s.get(h.client, "action", a.id) as any;
    await h.s.replace(h.client, "action", { ...g.record, amount: "41.00" },
      g.version);
    expect(out(await run(h))).toEqual(["refused:amount-mismatch"]);
  });
});

describe("a platform's answer never ends the run", () => {
  it("puts back a wait of 1e15 seconds and goes on", async () => {
    const h = await workerHost();
    const a = await postAction(h, 1), b = await postAction(h, 2);
    await release(h, 901, [a, b]);
    const real = h.host.ports.connector;
    let n = 0;
    const w = wrap(h, { publish: async (...x: [any, any, any]) => n++ === 0
      ? { ok: false, code: "rate-limited", message: "x",
        retryAfterSeconds: 1e15 } : real.publish(...x) });
    const r = out(await run(h, w)).sort();
    expect(r).toEqual(["done", "put-back:rate-limited"]);
    const s = await stored(h, a.id);
    expect(Date.parse(s.dueAt) - Date.parse(h.host.test.clock.peek()))
      .toBeLessThanOrEqual(24 * 60 * MIN);
  });
  it("survives a connector that throws or answers rubbish", async () => {
    const h = await workerHost();
    const as = [];
    for (let n = 1; n <= 3; n++) as.push(await postAction(h, n));
    await release(h, 901, as);
    const real = h.host.ports.connector;
    let n = 0;
    const w = wrap(h, { publish: async (...x: [any, any, any]) => {
      const i = n++;
      if (i === 0) throw new Error("boom");
      if (i === 1) return { ok: true, platformPostId: 42, status: "?" };
      return real.publish(...x);
    } });
    const r = out(await run(h, w));
    expect(r.filter((x: string) => x === "done")).toHaveLength(1);
    expect(r).toHaveLength(3);
    for (const a of as) {
      expect((await stored(h, a.id)).state).not.toBe("leased");
    }
  });
  it("reaches the next client when one client's facts break", async () => {
    const h = await workerHost();
    await marketingSeedClient(h.host, { client: "demo-cafe" });
    const a = await postAction(h, 1);
    await release(h, 901, [a]);
    const cafe = { ...h, client: "demo-cafe" };
    const b = await postAction(cafe, 2);
    await release(cafe, 902, [b]);
    const real = h.host.ports.store;
    const bad = { ...real, list: (c: string, ...x: [any]) => c === "demo-bakery"
      ? Promise.reject(new Error("store down")) : real.list(c, ...x) };
    const w = marketingWorker({ ...h.host.ports, store: bad } as never,
      h.host.capabilities.worker);
    const r = await w.runDue({}) as any;
    expect(r.ok).toBe(true);
    // the other client's own due action was judged and ended
    expect((await stored(cafe, b.id)).state).not.toBe("stored");
  });
});

describe("one run per client, and usage that adds", () => {
  it("two workers on one client pass a standing cap together never",
    async () => {
      const h = await workerHost();
      const post = await publicPost(h, 5);
      await levelTwo(h);
      await h.s.create(h.client, "standing-release",
        standing("released-paid-plan", h.client, { level: 2,
          limits: { perActionCap: "50.00", budgetCap: "20.00" } }));
      await h.s.create(h.client, "standing-usage", { record: "rec-1",
        client: h.client, period: "2026-12-01-31d", amountSpent: "0.00",
        actionsPerDay: [] });
      const mk = (n: number) => boostAction(h, n, post, "15.00", {
        classId: "send-boost-brief", agent: "social-media-manager",
        item: { type: "campaign", id: uid(77) },
        allowedBy: { by: "standing", record: "rec-1" } });
      await mk(1); await mk(2);
      const other = marketingWorker(h.host.ports,
        h.host.capabilities.worker);
      await Promise.all([run(h), run(h, other)]);
      const u = await h.s.get(h.client, "standing-usage",
        "rec-1/2026-12-01-31d") as any;
      expect(u.record).toMatchObject({ amountSpent: "15.00" });
      expect(h.conn.callLog().filter((l: any) => l.op === "boost"))
        .toHaveLength(1);
    });
});

describe("what is already done is not done again", () => {
  it("ends a second publish of a public post without a call", async () => {
    const h = await workerHost();
    const a = await postAction(h, 1);
    await release(h, 901, [a]);
    await run(h);
    const post = await h.s.get(h.client, "post", a.payload.ref) as any;
    const b = await postAction(h, 2);
    const g = await h.s.get(h.client, "post", b.payload.ref) as any;
    await h.s.replace(h.client, "post", { ...g.record, state: "public",
      platformPostId: post.record.platformPostId }, g.version);
    await release(h, 902, [b]);
    expect(out(await run(h))).toEqual(["done:already-done"]);
    expect(h.conn.actedCount()).toBe(1);
  });
});

describe("a hold is judged again until it runs out", () => {
  it("carries a held action once its reason is gone", async () => {
    const h = await workerHost();
    const a = await postAction(h, 1);
    expect(out(await run(h))).toEqual(["held:no-release"]);
    await release(h, 901, [a]);
    h.host.test.clock.advance(MIN);
    expect(out(await run(h))).toEqual(["done"]);
  });
  it("tells the client once, then expires it when its time passes",
    async () => {
      const h = await workerHost();
      const a = await postAction(h, 1, { notAfter: "2026-12-06T14:00:00Z" });
      await run(h);
      h.host.test.clock.advance(MIN);
      await run(h);
      const inbox = () => h.host.ports.notify.list(h.client, { kind: "user",
        userId: "u-owner-1", role: "client-owner" }) as any;
      expect((await inbox()).items).toHaveLength(1);
      h.host.test.clock.advance(7 * 60 * MIN);
      const r = out(await run(h));
      expect(r).toEqual(["expired:expired"]);
      const s = await stored(h, a.id);
      expect(s.answerData.code).toBe("expired");
      expect((await inbox()).items).toHaveLength(2);
      h.host.test.clock.advance(60 * MIN);
      expect(out(await run(h))).toEqual([]);
    });
});

describe("secrets are taken out of words, ids are kept", () => {
  it("scrubs strings and keeps the ids of a cut answer", async () => {
    const h = await workerHost();
    const a = await postAction(h, 1);
    await release(h, 901, [a]);
    const real = h.host.ports.connector;
    const w = wrap(h, { publish: async (...x: [any, any, any]) => ({
      ...(await real.publish(...x)),
      a: "Authorization: Bearer abc", b: "https://x/?access_token=zzz&k=1",
      c: "sk-live-abc123", d: "eyJhbGciOi.eyJzdWIiOi.sig-nature",
      e: "x".repeat(10) + "A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q7",
      f: "code=9f8e&state=1 secret=hush signature=abcd",
      big: Array(500).fill("y".repeat(300)) }) });
    expect(out(await run(h, w))).toEqual(["done"]);
    const s = await stored(h, a.id);
    const text = JSON.stringify(s);
    expect(text).not.toMatch(/abc"|Bearer|zzz|sk-live|eyJ|hush|9f8e|A1b2C3/);
    expect(s.answerData.answer.platformPostId).toMatch(/^instagram-post-/);
    expect(s.state).toBe("done");
  });
});

describe("no done without an audit entry", () => {
  it("owes the entry and appends it on the next run", async () => {
    const h = await workerHost();
    const a = await postAction(h, 1);
    await release(h, 901, [a]);
    const real = h.host.ports.audit;
    let fail = 2;
    const audit = { ...real, append: (...x: [any, any]) => fail-- > 0
      ? Promise.resolve({ ok: false, code: "invalid-entry", message: "x" })
      : real.append(...x) };
    const w = marketingWorker({ ...h.host.ports, audit } as never,
      h.host.capabilities.worker);
    expect(out(await run(h, w))).toEqual(["done"]);
    expect((await stored(h, a.id)).answerData.auditOwed).toBe(true);
    expect((await real.list(h.client) as any).entries).toHaveLength(0);
    await run(h, w);
    expect((await real.list(h.client) as any).entries).toHaveLength(1);
    expect((await stored(h, a.id)).answerData.auditOwed).toBeUndefined();
  });
});

describe("level and link are read before each action", () => {
  it("holds the second action when the first run paused the client",
    async () => {
      const h = await workerHost();
      const a = await postAction(h, 1), b = await postAction(h, 2);
      await release(h, 901, [a, b]);
      const real = h.host.ports.connector;
      const w = wrap(h, { publish: async (...x: [any, any, any]) => {
        const g = await h.s.get(h.client, "switch", h.client) as any;
        const { endedAt: _e, ...open } = g.record.pauses[0];
        await h.s.replace(h.client, "switch", { ...g.record, level: 0,
          pauses: [open] }, g.version);
        return real.publish(...x);
      } });
      expect(out(await run(h, w)).sort())
        .toEqual(["done", "held:level-zero"]);
    });
});

describe("an owed audit entry is chased", () => {
  it("tells the operator after three failures", async () => {
    const h = await workerHost();
    const a = await postAction(h, 1);
    await release(h, 901, [a]);
    const real = h.host.ports.audit;
    const audit = { ...real, append: () => Promise.resolve({ ok: false,
      code: "invalid-entry", message: "x" }) };
    const w = marketingWorker({ ...h.host.ports, audit } as never,
      h.host.capabilities.worker);
    await run(h, w);
    for (let i = 0; i < 3; i++) await run(h, w);
    const op = await h.host.ports.notify.list(h.client,
      { kind: "operator" }) as any;
    expect(op.items.map((x: any) => x.refersTo[1])).toContain("audit-owed");
    expect((await stored(h, a.id)).state).toBe("done");
  });
});

describe("a quota is counted in its own window", () => {
  it("lets a per-minute quota through again a minute later", async () => {
    const h = await workerHost();
    const caps = await h.s.list(h.client, "capability") as any;
    for (const c of caps.records) {
      await h.s.replace(h.client, "capability", { ...c.record,
        quota: { amount: 1, per: "minute", heldBy: "account" } }, c.version);
    }
    for (const n of [1, 2]) {
      const a = await postAction(h, n);
      await release(h, 900 + n, [a]);
    }
    expect(out(await run(h)).sort()).toEqual(["done", "put-back:daily-limit"]);
    h.host.test.clock.advance(61 * 1000);
    expect(out(await run(h))).toEqual(["done"]);
  });
});

describe("the operator's schedule and an action with no latest time", () => {
  it("retries on the operator's retryMinutes", async () => {
    const h = await workerHost();
    const rec = fx("operator-settings-record", "marketing-operator");
    delete rec.client;
    rec.settings.retryMinutes = [2];
    await h.s.create("marketing-operator", "operator-settings", rec);
    const a = await postAction(h, 1);
    await release(h, 901, [a]);
    h.conn.failNext({ platform: "instagram", op: "publish",
      code: "platform-error" }, 5);
    expect(out(await run(h))).toEqual(["put-back:platform-error"]);
    h.host.test.clock.advance(3 * MIN);
    expect(out(await run(h))).toEqual(["held:retries-exhausted"]);
  });
  it("does not expire an action that has no notAfter", async () => {
    const h = await workerHost();
    await postAction(h, 1);
    await run(h);
    h.host.test.clock.advance(48 * 60 * MIN);
    expect(out(await run(h))).toEqual(["held:no-release"]);
  });
});

describe("what a claim took is given back", () => {
  type Code = "rate-limited" | "platform-error" | "token-lapsed";
  async function claimed(code: Code) {
    const h = await workerHost();
    const post = await publicPost(h, 5);
    await levelTwo(h);
    await h.s.create(h.client, "standing-release",
      standing("released-paid-plan", h.client, { level: 2 }));
    await h.s.create(h.client, "standing-usage", { record: "rec-1",
      client: h.client, period: "2026-12-01-31d", amountSpent: "0.00",
      actionsPerDay: [] });
    const a = await boostAction(h, 1, post, "15.00", {
      classId: "send-boost-brief", agent: "social-media-manager",
      item: { type: "campaign", id: uid(77) },
      allowedBy: { by: "standing", record: "rec-1" } });
    h.conn.failNext({ platform: "meta-ads", op: "boost", code });
    return { h, a };
  }
  const usage = async (h: any) => ((await h.s.get(h.client,
    "standing-usage", "rec-1/2026-12-01-31d")) as any).record;
  it.each(["rate-limited", "platform-error", "token-lapsed"] as const)(
    "returns the usage after a %s past the claim", async (code) => {
      const { h, a } = await claimed(code);
      expect(out(await run(h))[0]).toMatch(/^(put-back|held)/);
      expect(await usage(h)).toMatchObject({ amountSpent: "0.00",
        actionsPerDay: [] });
      expect((await stored(h, a.id)).state).not.toBe("done");
    });
  it("keeps the usage when the action goes out", async () => {
    const { h } = await claimed("rate-limited");
    await run(h);
    h.host.test.clock.advance(16 * MIN);
    expect(out(await run(h))).toEqual(["done"]);
    expect(await usage(h)).toMatchObject({ amountSpent: "15.00" });
  });
});

describe("one run per client, through the lock", () => {
  it("lets one of two workers run the client and skips for the other",
    async () => {
      const h = await workerHost();
      const as = [];
      for (let n = 1; n <= 4; n++) as.push(await postAction(h, n));
      await release(h, 901, as);
      const other = marketingWorker(h.host.ports,
        h.host.capabilities.worker);
      const [x, y] = await Promise.all([run(h), run(h, other)]) as any[];
      const sizes = [x.results.length, y.results.length].sort();
      expect(sizes).toEqual([0, 4]);
      expect(h.conn.actedCount()).toBe(4);
      const again = await run(h) as any;
      expect(again.results).toEqual([]);
    });
});

describe("the run lease across worker instances", () => {
  const cap = (h: any) => h.host.capabilities.worker;
  it("skips a client another owner holds, and runs it after release",
    async () => {
      const h = await workerHost();
      const a = await postAction(h, 1);
      await release(h, 901, [a]);
      const store = h.host.ports.store;
      await store.acquireRunLease(cap(h), h.client,
        { owner: "someone-else", ttlSeconds: 60 });
      expect((await run(h) as any).results).toEqual([]);
      await store.releaseRunLease(cap(h), h.client,
        { owner: "someone-else" });
      expect(out(await run(h))).toEqual(["done"]);
      const again = await store.acquireRunLease(cap(h), h.client,
        { owner: "third", ttlSeconds: 60 });
      expect(again.ok).toBe(true);
    });
  it("stops before its next action when it has lost the lease",
    async () => {
      const h = await workerHost();
      const as = [];
      for (let n = 1; n <= 3; n++) as.push(await postAction(h, n));
      await release(h, 901, as);
      const real = h.host.ports.connector;
      const w = marketingWorker({ ...h.host.ports, connector: { ...real,
        publish: async (...x: [any, any, any]) => {
          h.host.test.clock.advance(60 * 1000);
          await h.host.ports.store.acquireRunLease(cap(h), h.client,
            { owner: "usurper", ttlSeconds: 600 });
          return real.publish(...x);
        } } } as never, cap(h), { leaseSeconds: 30 });
      const r = out(await run(h, w));
      expect(r.filter((x: string) => x === "done")).toHaveLength(1);
      expect(r.filter((x: string) => x === "put-back:run-lease-lost"))
        .toHaveLength(2);
      expect(h.conn.actedCount()).toBe(1);
      for (const a of as) {
        expect((await stored(h, a.id)).state).not.toBe("leased");
      }
    });
});

describe("the audit entry of a turn is written once", () => {
  it("does not repeat an entry when the debt is chased again",
    async () => {
      const h = await workerHost();
      const a = await postAction(h, 1);
      await release(h, 901, [a]);
      await run(h);
      const g = await h.s.get(h.client, "action", a.id) as any;
      await h.s.replace(h.client, "action", { ...g.record,
        answerData: { ...g.record.answerData, auditOwed: true } },
      g.version);
      h.host.test.clock.advance(MIN);
      await run(h);
      const trail = await h.host.ports.audit.list(h.client) as any;
      expect(trail.entries).toHaveLength(1);
      expect((await stored(h, a.id)).answerData.auditOwed).toBeUndefined();
    });
});

describe("flags stand against an action", () => {
  const flag = (h: any, a: any, at: string) => marketingStoreFlag(
    h.host.ports.store, h.client, { type: "action", id: a.id },
    { id: "spend-above-a-limit", evidence: "over-budget-cap" }, "rule", at);
  it("needs a release made after the flag", async () => {
    const h = await workerHost();
    const a = await postAction(h, 1);
    await release(h, 901, [a]); // at 08:30
    const f = await flag(h, a, "2026-12-06T08:45:00Z");
    expect(f.ok).toBe(true);
    expect(out(await run(h))).toEqual(["held:release-before-flag"]);
    expect(h.conn.callLog()).toEqual([]);
    await release(h, 902, [a], { at: "2026-12-06T08:50:00Z" });
    h.host.test.clock.advance(MIN);
    expect(out(await run(h))).toEqual(["done"]);
  });
  it("counts a flag that cannot be read as a flag", async () => {
    const h = await workerHost();
    const a = await postAction(h, 1);
    await release(h, 901, [a]);
    const real = h.host.ports.store;
    const store = { ...real, get: (c: string, col: string, ...x: [any]) =>
      col === "flag" ? Promise.resolve({ ok: false,
        code: "transaction-failed", message: "x" })
        : (real.get as any)(c, col, ...x) };
    const w = marketingWorker({ ...h.host.ports, store } as never,
      h.host.capabilities.worker);
    expect(out(await run(h, w))[0]).toMatch(/^held:release-before-flag/);
    expect(h.conn.callLog()).toEqual([]);
  });
});

describe("an id is lower case", () => {
  it("refuses an upper-case action id at confirmHolder", async () => {
    const h = await workerHost();
    const a = await postAction(h, 1);
    const up = a.id.toUpperCase();
    expect(up).not.toBe(a.id);
    expect(await h.worker.confirmHolder({ client: h.client, action: up }))
      .toMatchObject({ ok: false, code: "invalid-input" });
    expect(await h.worker.confirmHolder({ client: h.client, action: a.id }))
      .toMatchObject({ ok: false, code: "not-waiting" });
  });
  it("refuses an upper-case client at every method", async () => {
    const h = await workerHost();
    for (const call of [
      () => h.worker.runClient({ client: "DEMO-BAKERY" }),
      () => h.worker.confirmHolder({ client: "DEMO-BAKERY",
        action: uid(1) })]) {
      expect(await call()).toMatchObject({ ok: false,
        code: "invalid-input" });
    }
  });
});
