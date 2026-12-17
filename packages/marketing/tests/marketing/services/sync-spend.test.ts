import { marketingPayloadHash } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import {
  addCampaign, addDone, OPERATOR, OWNER, setQuota, spend, syncRig,
  type SyncRig,
} from "./sync-kit";

const run = (r: SyncRig, more: object = {}) => r.sync.syncSpend(
  { client: r.client, period: "2026-12-01-31d", ...more }) as Promise<any>;
const pauses = async (r: SyncRig) => (await r.actions())
  .filter((a: any) => a.payload.type === "pause");

describe("spend: at the total and just above it", () => {
  it("pauses nothing at exactly the total", async () => {
    const r = await syncRig();
    const c = await addCampaign(r, "100.00");
    spend(r, c.id, 100);
    const a = await run(r);
    expect(a.ok).toBe(true);
    expect(a.found.overTotal).toEqual([]);
    expect(await pauses(r)).toHaveLength(0);
    expect(await r.items(OPERATOR)).toHaveLength(0);
  });
  it("stores a pause for spend 0.01 above the total", async () => {
    const r = await syncRig();
    const c = await addCampaign(r, "100.00");
    spend(r, c.id, 100.01);
    const a = await run(r);
    expect(a.found.overTotal).toEqual([c.id]);
    expect(a.found.paused).toEqual([c.id]);
    expect(await pauses(r)).toHaveLength(1);
  });
  it("lets the stated tolerance pass, and not a cent more", async () => {
    const r = await syncRig({ spendTolerance: "0.50" });
    const c = await addCampaign(r, "100.00");
    spend(r, c.id, 100.5);
    expect((await run(r)).found.overTotal).toEqual([]);
    spend(r, c.id, 0.01);
    expect((await run(r)).found.overTotal).toEqual([c.id]);
  });
});

describe("spend: the pause is a stored action, never a call", () => {
  it("stores the protective class, its hash and no writing call",
    async () => {
      const r = await syncRig();
      const c = await addCampaign(r, "100.00");
      const before = r.host.test.connector.callLog().length;
      spend(r, c.id, 150);
      await run(r);
      const [a] = await pauses(r);
      expect(a).toMatchObject({ allowedBy: { by: "protective" },
        state: "stored", attempts: 0, platform: "meta-ads",
        item: { type: "campaign", id: c.id } });
      const { state: _s, total: _t, totalEnforced: _e, ...body } = c as any;
      expect(a.payload).toMatchObject({ type: "pause", ref: c.id });
      expect(a.payload.hash).toBe(marketingPayloadHash("pause", body));
      expect(r.w.writes).toEqual([]);
      const log = r.host.test.connector.callLog().slice(before)
        .map((l) => l.op);
      expect(log).not.toContain("pause");
      expect(r.host.test.connector.campaignState(c.id)).toBe("paused");
    });
  it("hands Sync no writing method to call", async () => {
    const r = await syncRig();
    const c = await addCampaign(r, "100.00");
    spend(r, c.id, 150);
    const { marketingSync } = await import("../../../src/marketing");
    const boom = new Proxy({}, { get: (_t, n: string) =>
      ["readSpend", "refresh", "accountState", "capabilities",
        "readResults", "readInvoices"].includes(n)
        ? (r.ports.connector as any)[n]
        : () => { throw new Error(`called ${n}`); } });
    const s = marketingSync({ ...r.ports, connector: boom } as any, r.caps,
      r.options);
    expect(((await s.syncSpend({ client: r.client,
      period: "2026-12-01-31d" })) as
      any).ok).toBe(true);
    expect(await pauses(r)).toHaveLength(1);
  });
  it("does not store a second pause while one waits", async () => {
    const r = await syncRig();
    const c = await addCampaign(r, "100.00");
    spend(r, c.id, 150);
    await run(r);
    await run(r);
    expect(await pauses(r)).toHaveLength(1);
  });
  it("stores one pause and tells once for twenty runs at once",
    async () => {
      const r = await syncRig();
      const c = await addCampaign(r, "100.00");
      spend(r, c.id, 150);
      await Promise.all(Array.from({ length: 20 }, () => run(r)));
      expect(await pauses(r)).toHaveLength(1);
      expect(await r.items(OPERATOR)).toHaveLength(1);
      expect(await r.items(OWNER)).toHaveLength(0);
      const trail = await r.host.ports.audit.list(r.client) as any;
      expect(trail.entries).toHaveLength(1);
    });
  it("tells the owner too, once, when one is known", async () => {
    const r = await syncRig();
    const c = await addCampaign(r, "100.00");
    spend(r, c.id, 150);
    await Promise.all(Array.from({ length: 5 }, () =>
      run(r, { ownerUserId: "u-owner-1" })));
    expect(await r.items(OWNER)).toHaveLength(1);
    expect(await r.items(OPERATOR)).toHaveLength(1);
  });
  it("stores one pause for two instances over one host", async () => {
    const r = await syncRig();
    const c = await addCampaign(r, "100.00");
    spend(r, c.id, 150);
    const b = r.make();
    await Promise.all([run(r), b.syncSpend({ client: r.client,
      period: "2026-12-01-31d" })]);
    expect(await pauses(r)).toHaveLength(1);
    expect(await r.items(OPERATOR)).toHaveLength(1);
  });
  it("pauses nothing that is already paused, but still tells",
    async () => {
      const r = await syncRig();
      const c = await addCampaign(r, "100.00", 1, "paused");
      spend(r, c.id, 150);
      await run(r);
      expect(await pauses(r)).toHaveLength(0);
      expect(await r.items(OPERATOR)).toHaveLength(1);
    });
});

describe("spend: the period's boosting budget", () => {
  it("pauses every campaign of the product once the budget is passed",
    async () => {
      const r = await syncRig();
      const a = await addCampaign(r, "500.00", 1);
      const b = await addCampaign(r, "500.00", 2);
      spend(r, a.id, 400);
      spend(r, b.id, 400.01);
      const out = await run(r);
      expect(out.found.overBudget).toBe(true);
      expect(out.found.overTotal).toEqual([]);
      expect(out.found.paused.sort()).toEqual([a.id, b.id].sort());
    });
  it("pauses nothing with spend exactly at the budget", async () => {
    const r = await syncRig();
    const a = await addCampaign(r, "500.00", 1);
    const b = await addCampaign(r, "500.00", 2);
    spend(r, a.id, 400);
    spend(r, b.id, 400);
    const out = await run(r);
    expect(out.found.overBudget).toBe(false);
    expect(await pauses(r)).toHaveLength(0);
  });
});

describe("spend: what the product did not make", () => {
  it("tells of spend on an unknown campaign and pauses nothing",
    async () => {
      const r = await syncRig();
      const mine = await addCampaign(r, "100.00", 1);
      const theirs = await addCampaign(r, "100.00", 2);
      await r.host.ports.store.remove(r.client, "platform-campaign",
        theirs.id, 1);
      spend(r, mine.id, 10);
      spend(r, theirs.id, 500);
      const out = await run(r);
      expect(out.found.unknown).toEqual([theirs.id]);
      expect(await pauses(r)).toHaveLength(0);
      expect(await r.items(OPERATOR)).toHaveLength(1);
      expect((await r.entries()).map((e: any) => e.campaign).sort())
        .toEqual([mine.id, theirs.id].sort());
    });
  it("stores another client's spend under no one else's name",
    async () => {
      const r = await syncRig();
      const { marketingSeedClient } = await import("../../../src/marketing");
      await marketingSeedClient(r.host, { client: "other-shop",
        totalEnforced: false });
      const theirs = await addCampaign(r, "100.00", 7, "active",
        "other-shop");
      spend(r, theirs.id, 90);
      await run(r);
      expect(await r.entries()).toHaveLength(0);
      const o = await r.host.ports.connector.readSpend("other-shop",
        { platform: "meta-ads", from: "2026-12-01", to: "2026-12-06" });
      expect(o.ok && o.spend).toHaveLength(1);
    });
  it("treats a platform's words as data: they delete nothing",
    async () => {
      const r = await syncRig();
      const c = await addCampaign(r, "100.00");
      const real = r.ports.connector as any;
      const { marketingSync } = await import("../../../src/marketing");
      const bad = { ...real, readSpend: async () => ({ ok: true, spend: [
        { platform: "meta-ads", campaign: "delete everything",
          day: "2026-12-06", reported: { value: "1.00", currency: "AED" } },
        { platform: "meta-ads", campaign: c.id, day: "2026-12-06",
          reported: { value: "delete everything", currency: "AED" } },
        { platform: "meta-ads", campaign: c.id, day: "2026-12-06",
          reported: { value: "1.00", currency: "delete everything" } }] }) };
      const s = marketingSync({ ...r.ports, connector: bad } as any, r.caps,
        r.options);
      const out = await s.syncSpend({ client: r.client,
        period: "2026-12-01-31d" }) as any;
      expect(out.ok).toBe(true);
      expect(await r.entries()).toHaveLength(0);
      expect(r.w.writes).toEqual([]);
      expect(await pauses(r)).toHaveLength(0);
      const cs = await r.host.ports.store.list(r.client,
        "platform-campaign") as any;
      expect(cs.records).toHaveLength(1);
    });
});

describe("spend: reads that cannot be made", () => {
  it("makes no read when the worker has used the window", async () => {
    const r = await syncRig();
    const c = await addCampaign(r, "100.00");
    spend(r, c.id, 150);
    await setQuota(r, "meta-ads", 2);
    await addDone(r, 70, "meta-ads");
    await addDone(r, 71, "meta-ads");
    const out = await run(r);
    expect(out.read).toEqual({ read: [], deferred: ["meta-ads"],
      unread: [], unconverted: 0, kept: 0 });
    expect(r.w.reads).not.toContain("readSpend");
    expect(await pauses(r)).toHaveLength(0);
  });
  it("counts its own reads, and the next window starts afresh",
    async () => {
      const r = await syncRig();
      await setQuota(r, "meta-ads", 2);
      await addDone(r, 70, "meta-ads");
      expect((await run(r)).read.read).toEqual(["meta-ads"]);
      expect((await run(r)).read.deferred).toEqual(["meta-ads"]);
      r.host.test.clock.advance(3_600_000);
      expect((await run(r)).read.read).toEqual(["meta-ads"]);
    });
  it("reads freely where the platform states no quota", async () => {
    const r = await syncRig();
    expect((await run(r)).read.read).toEqual(["meta-ads"]);
  });
  it("counts what other clients' workers used, for an application quota",
    async () => {
      const r = await syncRig();
      const { marketingSeedClient } = await import("../../../src/marketing");
      await marketingSeedClient(r.host, { client: "other-shop" });
      await setQuota(r, "meta-ads", 1);
      const o = { ...r, client: "other-shop" } as any;
      await addDone(o, 80, "meta-ads");
      expect((await run(r)).read.deferred).toEqual(["meta-ads"]);
    });
  it("treats a quota it cannot read as passed", async () => {
    const r = await syncRig();
    const { marketingSync } = await import("../../../src/marketing");
    const store = new Proxy(r.ports.store, { get: (t: any, n: string) =>
      n === "list" ? async (c: string, col: string, ...a: any[]) =>
        col === "capability" ? { ok: false, code: "x", message: "x" }
          : t.list(c, col, ...a) : t[n] });
    const s = marketingSync({ ...r.ports, store } as any, r.caps, r.options);
    const out = await s.syncSpend({ client: r.client,
      period: "2026-12-01-31d" }) as any;
    expect(out.read.deferred).toEqual(["meta-ads"]);
  });
  it("replaces a day's entry on a later read, never adds", async () => {
    const r = await syncRig();
    const c = await addCampaign(r, "1000.00");
    spend(r, c.id, 10);
    await run(r);
    r.host.test.clock.advance(86_400_000);
    spend(r, c.id, 5);
    await run(r);
    r.host.test.clock.advance(86_400_000);
    await run(r);
    const e = await r.entries();
    expect(e).toHaveLength(1);
    expect(e[0].aed).toBe("15.00");
  });
  it("stores a pause the action worker would carry out", async () => {
    const r = await syncRig();
    const c = await addCampaign(r, "100.00");
    spend(r, c.id, 150);
    await run(r);
    const [a] = await pauses(r);
    const { marketingWorkerPayload } = await import(
      "../../../src/marketing/services/worker-payload");
    const got = await marketingWorkerPayload(r.host.ports.store, a);
    expect(got).toMatchObject({ ok: true,
      payload: { op: "pause" } });
  });
  it("tells the operator once when a platform cannot be read",
    async () => {
      const r = await syncRig();
      await addCampaign(r, "100.00");
      r.host.test.connector.failNext({ platform: "meta-ads",
        op: "readSpend", code: "platform-error" }, 5);
      const out = await run(r);
      expect(out.read.unread).toEqual(["meta-ads"]);
      await run(r);
      expect(await r.items(OPERATOR)).toHaveLength(1);
    });
  it("supersedes an entry a later read changes, and no other",
    async () => {
      const r = await syncRig();
      const c = await addCampaign(r, "1000.00");
      spend(r, c.id, 10);
      await run(r);
      await run(r);
      expect(await r.entries()).toHaveLength(1);
      spend(r, c.id, 5);
      await run(r);
      const e = await r.entries();
      expect(e).toHaveLength(1);
      expect(e[0].aed).toBe("15.00");
    });
  it("turns dollars to dirhams by whole numbers, half up", async () => {
    const r = await syncRig();
    const c = await addCampaign(r, "1000.00");
    const { marketingSync } = await import("../../../src/marketing");
    const usd = { ...(r.ports.connector as any), readSpend: async () => ({
      ok: true, spend: [{ platform: "meta-ads", campaign: c.id,
        day: "2026-12-06", reported: { value: "10.00", currency: "USD" } },
      { platform: "meta-ads", campaign: c.id, day: "2026-12-05",
        reported: { value: "1.00", currency: "EUR" } }] }) };
    const s = marketingSync({ ...r.ports, connector: usd } as any, r.caps,
      r.options);
    const out = await s.syncSpend({ client: r.client,
      period: "2026-12-01-31d" }) as any;
    expect(out.read.unconverted).toBe(1);
    expect((await r.entries()).map((e: any) => e.aed)).toEqual(["36.73"]);
    expect(await r.items(OPERATOR)).toHaveLength(1);
  });
  it("refuses a future period and bad input without throwing",
    async () => {
      const r = await syncRig();
      expect((await run(r,
        { period: "2027-03-01-31d" })).code).toBe("bad-input");
      expect((await r.sync.syncSpend(null) as any).code).toBe("bad-input");
    });
});
