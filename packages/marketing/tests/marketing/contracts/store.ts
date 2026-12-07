import { describe, expect, it } from "vitest";
import type { MarketingStore } from "../../../src/marketing";
import { action, fx, job, uid } from "../kit";

const A = "demo-bakery", B = "demo-cafe";
const T0 = "2026-12-06T09:00:00.000Z";
const LATER = "2026-12-06T09:05:00.000Z";
const LEASE = { now: T0, until: LATER, limit: 10 };

/** The tests every Store must pass; `make` gives an empty one. */
export function storeContract(make: () => Promise<MarketingStore>) {
  describe("store contract", () => {
    it("keeps a record and reads it back with its version", async () => {
      const s = await make();
      const rec = fx("switch", A);
      const c = await s.create(A, "switch", rec);
      expect(c).toEqual({ ok: true, version: 1 });
      const g = await s.get(A, "switch", A);
      expect(g).toEqual({ ok: true, record: rec, version: 1 });
    });
    it("refuses a record that fails its schema, and keeps nothing",
      async () => {
        const s = await make();
        const r = await s.create(A, "switch", { ...fx("switch", A),
          level: 2 });
        expect(r).toMatchObject({ ok: false, code: "invalid-record" });
        expect(await s.list(A, "switch")).toEqual({ ok: true, records: [] });
      });
    it("refuses a write of one client's record under another's id",
      async () => {
        const s = await make();
        const r = await s.create(B, "switch", fx("switch", A));
        expect(r).toMatchObject({ ok: false, code: "client-mismatch" });
        await s.create(A, "switch", fx("switch", A));
        const rep = await s.replace(B, "switch", fx("switch", A), 1);
        expect(rep).toMatchObject({ ok: false, code: "client-mismatch" });
      });
    it("never shows one client's records to another", async () => {
      const s = await make();
      await s.create(A, "switch", fx("switch", A));
      expect(await s.get(B, "switch", A))
        .toMatchObject({ ok: false, code: "not-found" });
      expect(await s.list(B, "switch")).toEqual({ ok: true, records: [] });
    });
    it("refuses a second create of a key, and a stale version",
      async () => {
        const s = await make();
        await s.create(A, "switch", fx("switch", A));
        expect(await s.create(A, "switch", fx("switch", A)))
          .toMatchObject({ code: "exists" });
        const next = { ...fx("switch", A), review: "off", level: 2 };
        expect(await s.replace(A, "switch", next, 1))
          .toEqual({ ok: true, version: 2 });
        expect(await s.replace(A, "switch", next, 1))
          .toMatchObject({ code: "version-mismatch" });
        expect(await s.replace(A, "profile", fx("client-profile", A), 1))
          .toMatchObject({ code: "not-found" });
      });
    it("lists a key range in key order, at most the limit", async () => {
      const s = await make();
      const day = (n: number) => `2026-03-${String(n).padStart(2, "0")}`;
      const rec = (platform: string, d: string) => ({ client: A, platform,
        day: d, state: "failed", failure: { code: "x", reason: "down",
          attempts: 1 }, readAt: `${d}T06:00:00.000Z`,
        source: { platform, via: "test" } });
      for (const n of [5, 3, 4, 1, 2]) {
        await s.create(A, "daily-reading", rec("instagram", day(n)));
        await s.create(A, "daily-reading", rec("facebook", day(n)));
      }
      const r = await s.range(A, "daily-reading", {
        from: `instagram/${day(2)}`, to: `instagram/${day(4)}`, limit: 10 });
      expect(r.ok && r.records.map((x: any) => x.record.day))
        .toEqual([day(2), day(3), day(4)]);
      const l = await s.range(A, "daily-reading", {
        from: "instagram/2026-03-01", to: "instagram/2026-03-31",
        limit: 2 });
      expect(l.ok && l.records.length).toBe(2);
      expect(await s.range(B, "daily-reading", { from: "a", to: "z",
        limit: 5 })).toEqual({ ok: true, records: [] });
      expect(await s.range(A, "daily-reading", { from: "a", to: "z",
        limit: 0 })).toMatchObject({ ok: false, code: "invalid-record" });
    });
    it("holds the unique keys itself", async () => {
      const s = await make();
      await s.create(A, "action", action(1));
      const dup = action(2, A, { idempotencyKey: action(1)
        .idempotencyKey });
      expect(await s.create(A, "action", dup))
        .toMatchObject({ code: "duplicate-key" });
      expect(await s.create(B, "action", action(1, B,
        { idempotencyKey: action(1).idempotencyKey })))
        .toMatchObject({ ok: true });
      await s.create(A, "media-job", job(3));
      expect(await s.create(A, "media-job", job(4)))
        .toMatchObject({ code: "duplicate-key" });
      expect(await s.create(A, "media-job", job(5, A, { attempt: 2 })))
        .toMatchObject({ ok: true });
    });
    it("lists in key order and filters", async () => {
      const s = await make();
      await s.create(A, "action", action(2));
      await s.create(A, "action", action(1));
      const all = await s.list(A, "action");
      expect(all.ok && all.records.map((r) => r.record.id))
        .toEqual([uid(1), uid(2)]);
      const some = await s.list(A, "action", (r) => r.id === uid(2));
      expect(some.ok && some.records).toHaveLength(1);
    });
    it("removes a record at the version read", async () => {
      const s = await make();
      await s.create(A, "switch", fx("switch", A));
      expect(await s.remove(A, "switch", A, 9))
        .toMatchObject({ code: "version-mismatch" });
      expect(await s.remove(A, "switch", A, 1)).toEqual({ ok: true });
      expect(await s.remove(A, "switch", A, 1))
        .toMatchObject({ code: "not-found" });
    });
    it("tells the operator which clients hold records", async () => {
      const s = await make();
      await s.create(B, "switch", fx("switch", B));
      await s.create(A, "switch", fx("switch", A));
      expect(await s.operatorViewClientIds())
        .toEqual({ ok: true, clients: [A, B] });
    });
    transactions(make);
    leases(make);
  });
}

function transactions(make: () => Promise<MarketingStore>) {
  describe("transactions", () => {
    it("keeps everything when the step is accepted", async () => {
      const s = await make();
      const r = await s.transaction(A, async (tx) => {
        await tx.create(A, "switch", fx("switch", A));
        await tx.create(A, "action", action(1));
        return { ok: true as const };
      });
      expect(r.ok).toBe(true);
      expect((await s.list(A, "action") as any).records).toHaveLength(1);
    });
    it("leaves nothing behind when the step is refused half-way",
      async () => {
        const s = await make();
        const r = await s.transaction(A, async (tx) => {
          await tx.create(A, "switch", fx("switch", A));
          const bad = await tx.create(A, "action", { nonsense: true });
          if (!bad.ok) return bad;
          return { ok: true as const };
        });
        expect(r).toMatchObject({ ok: false, code: "invalid-record" });
        expect(await s.list(A, "switch")).toEqual({ ok: true, records: [] });
      });
    it("leaves nothing behind when the step throws", async () => {
      const s = await make();
      const r = await s.transaction(A, async (tx) => {
        await tx.create(A, "switch", fx("switch", A));
        throw new Error("boom");
      });
      expect(r).toMatchObject({ ok: false, code: "transaction-failed" });
      expect(await s.list(A, "switch")).toEqual({ ok: true, records: [] });
    });
    it("holds one client: another's records are refused inside",
      async () => {
        const s = await make();
        const r = await s.transaction(A, async (tx) => {
          const x = await tx.create(B, "switch", fx("switch", B));
          return x.ok ? { ok: true as const } : x;
        });
        expect(r).toMatchObject({ code: "client-mismatch" });
        expect(await s.list(B, "switch")).toEqual({ ok: true, records: [] });
      });
    it("does not let a second step see a half-done first one",
      async () => {
        const s = await make();
        const slow = s.transaction(A, async (tx) => {
          await tx.create(A, "switch", fx("switch", A));
          await new Promise((r) => setTimeout(r, 20));
          return { ok: false as const, code: "no", message: "undo" };
        });
        const seen = s.list(A, "switch");
        await slow;
        expect(await seen).toEqual({ ok: true, records: [] });
      });
  });
}

function leases(make: () => Promise<MarketingStore>) {
  const fill = async (s: MarketingStore, n: number) => {
    for (let i = 1; i <= n; i++) {
      await s.create(A, "action", action(i,
        A, { dueAt: `2026-12-06T08:0${i % 10}:00.000Z` }));
    }
  };
  describe("lease on due actions", () => {
    it("takes only what is due, marked leased until the time", async () => {
      const s = await make();
      await fill(s, 2);
      await s.create(A, "action", action(9, A,
        { dueAt: "2026-12-07T00:00:00.000Z" }));
      const r = await s.leaseDue(A, LEASE);
      expect(r.ok && r.leased).toHaveLength(2);
      const one = (r as any).leased[0].action;
      expect(one).toMatchObject({ state: "leased", leaseUntil: LATER });
    });
    it("never gives one action to two callers at once", async () => {
      const s = await make();
      await fill(s, 6);
      const [x, y] = await Promise.all([
        s.leaseDue(A, { ...LEASE, limit: 4 }),
        s.leaseDue(A, { ...LEASE, limit: 4 }),
      ]);
      const ids = [x, y].flatMap((r: any) =>
        r.leased.map((l: any) => l.action.id));
      expect(ids).toHaveLength(6);
      expect(new Set(ids).size).toBe(6);
    });
    it("lets an expired lease be taken again, and not before",
      async () => {
        const s = await make();
        await fill(s, 1);
        await s.leaseDue(A, LEASE);
        expect(await s.leaseDue(A, { ...LEASE, now: "2026-12-06T09:01:00Z" }))
          .toEqual({ ok: true, leased: [] });
        const again = await s.leaseDue(A, { ...LEASE, now: LATER,
          until: "2026-12-06T09:10:00.000Z" });
        expect((again as any).leased).toHaveLength(1);
      });
    it("returns a lease for its holder only", async () => {
      const s = await make();
      await fill(s, 1);
      const first = (await s.leaseDue(A, LEASE)) as any;
      const { version } = first.leased[0];
      expect(await s.returnLease(A, uid(1), version - 1))
        .toMatchObject({ code: "lease-lost" });
      expect(await s.returnLease(A, uid(1), version))
        .toMatchObject({ ok: true });
      expect(await s.returnLease(A, uid(1), version + 1))
        .toMatchObject({ code: "lease-lost" });
      expect(((await s.leaseDue(A, LEASE)) as any).leased).toHaveLength(1);
    });
    it("expires leases that have ended", async () => {
      const s = await make();
      await fill(s, 2);
      await s.leaseDue(A, LEASE);
      expect(await s.expireLeases(A, T0)).toEqual({ ok: true, expired: [] });
      const e = (await s.expireLeases(A, LATER)) as any;
      expect(e.expired).toHaveLength(2);
    });
    it("leases for one client only, and refuses a bad limit", async () => {
      const s = await make();
      await fill(s, 1);
      expect(await s.leaseDue(B, LEASE)).toEqual({ ok: true, leased: [] });
      expect(await s.leaseDue(A, { ...LEASE, limit: 0 }))
        .toMatchObject({ ok: false });
    });
  });
}
