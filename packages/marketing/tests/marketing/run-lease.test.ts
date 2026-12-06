import { describe, expect, it } from "vitest";
import {
  MARKETING_WRITING_METHODS, marketingMemoryHost, marketingHolds,
  type MarketingRunCapability,
} from "../../src/marketing";
import { uid } from "./kit";

const A = "demo-bakery", B = "demo-cafe";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const rig = () => {
  const host = marketingMemoryHost();
  const c = host.capabilities;
  return { host, s: host.ports.store, c, clock: host.test.clock };
};
type Rig = ReturnType<typeof rig>;
const take = (r: Rig, owner: string, purpose?: string, cap: unknown =
  r.c.run, client = A) => r.s.acquireRunLease(cap as never, client,
  { owner, ttlSeconds: 60, ...(purpose ? { purpose } : {}) });

describe("run leases for each purpose", () => {
  it("lets two purposes on one client both acquire", async () => {
    const r = rig();
    const w = (await take(r, "worker-1", undefined, r.c.worker)) as any;
    const o = (await take(r, "orch-1", "orchestrator")) as any;
    const sy = (await take(r, "sync-1", "sync")) as any;
    expect([w.ok, o.ok, sy.ok]).toEqual([true, true, true]);
    expect(w.lease).toMatchObject({ client: A, purpose: "worker",
      owner: "worker-1" });
    expect(o.lease.purpose).toBe("orchestrator");
  });
  it("blocks the same purpose for another owner", async () => {
    const r = rig();
    await take(r, "orch-1", "orchestrator");
    expect(await take(r, "orch-2", "orchestrator"))
      .toMatchObject({ code: "lease-held" });
    expect(await take(r, "orch-1", "orchestrator"))
      .toMatchObject({ ok: true });
    expect(await take(r, "worker-1", undefined, r.c.worker))
      .toMatchObject({ ok: true });
  });
  it("defaults the purpose to worker, so old callers are unchanged",
    async () => {
      const r = rig();
      await take(r, "worker-1", undefined, r.c.worker);
      expect(await take(r, "worker-2", "worker", r.c.worker))
        .toMatchObject({ code: "lease-held" });
      expect(await take(r, "worker-2", undefined, r.c.worker))
        .toMatchObject({ code: "lease-held" });
    });
  it("gives each purpose to one owner out of twenty at once", async () => {
    const r = rig();
    for (const purpose of ["worker", "orchestrator", "sync"]) {
      const out = await Promise.all(range(20).map((i) =>
        take(r, `${purpose}-${i}`, purpose)));
      expect(out.filter((o) => o.ok)).toHaveLength(1);
      for (const o of out.filter((x) => !x.ok)) {
        expect(o).toMatchObject({ code: "lease-held" });
      }
    }
  });
  it("renews and releases for one purpose without touching another",
    async () => {
      const r = rig();
      await take(r, "w1", "worker");
      await take(r, "o1", "orchestrator");
      expect(await r.s.releaseRunLease(r.c.run, A,
        { owner: "o1", purpose: "worker" }))
        .toMatchObject({ code: "lease-lost" });
      expect(await r.s.releaseRunLease(r.c.run, A,
        { owner: "o1", purpose: "orchestrator" })).toEqual({ ok: true });
      expect(await take(r, "o2", "orchestrator")).toMatchObject({ ok: true });
      r.clock.advance(30_000);
      const re = (await r.s.renewRunLease(r.c.worker, A, { owner: "w1",
        ttlSeconds: 60 })) as any;
      expect(re.lease.expiresAt).toBe("2026-12-06T09:01:30.000Z");
      const o = (await take(r, "o2", "orchestrator")) as any;
      expect(o.lease.expiresAt).toBe("2026-12-06T09:01:30.000Z");
    });
  it("lapses each purpose on its own", async () => {
    const r = rig();
    await take(r, "w1", "worker");
    r.clock.advance(30_000);
    await take(r, "o1", "orchestrator");
    r.clock.advance(31_000);
    expect(await take(r, "w2", "worker")).toMatchObject({ ok: true });
    expect(await take(r, "o2", "orchestrator"))
      .toMatchObject({ code: "lease-held" });
  });
  it("holds the lease of each client apart", async () => {
    const r = rig();
    const out = await Promise.all([take(r, "o1", "sync"),
      take(r, "o2", "sync", r.c.run, B)]);
    expect(out.every((o) => o.ok)).toBe(true);
  });
  it("refuses a purpose that is not a slug", async () => {
    const r = rig();
    for (const p of ["", "Orch", "a b", "x".repeat(41), "1abc", 7, null]) {
      expect(await r.s.acquireRunLease(r.c.run, A, { owner: "o1",
        ttlSeconds: 60, purpose: p as never }))
        .toMatchObject({ ok: false, code: "invalid-record" });
    }
  });
  it("takes the run or the worker capability and no other", async () => {
    const r = rig();
    for (const cap of [7, null, {}, r.c.billing, r.c.link, r.c.adapter]) {
      for (const f of [(c: unknown) => take(r, "o1", "sync", c),
        (c: unknown) => r.s.renewRunLease(c as never, A,
          { owner: "o1", ttlSeconds: 60, purpose: "sync" }),
        (c: unknown) => r.s.releaseRunLease(c as never, A,
          { owner: "o1", purpose: "sync" })]) {
        expect(await f(cap)).toMatchObject({ ok: false,
          code: "not-permitted" });
      }
    }
    expect(await take(r, "o1", "sync", r.c.worker))
      .toMatchObject({ ok: true });
  });
});

describe("the run capability does nothing else", () => {
  it("is refused wherever another capability is required", async () => {
    const r = rig();
    const run = r.c.run, p = r.host.ports;
    expect(marketingHolds(run, "run")).toBe(true);
    for (const k of ["worker", "billing", "adapter", "link"] as const) {
      expect(marketingHolds(run, k)).toBe(false);
    }
    const junk = { idempotencyKey: "idem-key-1", client: A };
    const conn = p.connector as any;
    const denied = (x: any) =>
      expect(x).toMatchObject({ ok: false, code: "not-permitted" });
    for (const m of MARKETING_WRITING_METHODS) {
      denied(await conn[m](run, A, junk));
    }
    for (const m of ["link", "refresh", "unlink"]) {
      denied(await conn[m](run, A, junk));
    }
    denied(await p.payments.charge(run as never, A, { idempotencyKey:
      "bill-0001", cardRef: "card_1", amount: "1.00" }));
    denied(await p.payments.refund(run as never, A, { idempotencyKey:
      "refund-01", providerRef: "ch_1", amount: "1.00" }));
    denied(await p.secrets.open(A, "secret:none:abcdef", run as never));
    denied(await p.secrets.forget(A, "secret:none:abcdef", run as never));
    denied(await r.s.issueInvoiceNumber(run as never, { issuer:
      "demo-issuer", year: 2026, client: A, charge: uid(1) }));
  });
  it("is not the worker's capability for the lease's neighbours", () => {
    const r = rig();
    const forged: MarketingRunCapability = r.c.run;
    expect(marketingHolds(forged, "worker")).toBe(false);
    expect(marketingHolds(r.c.worker, "run")).toBe(false);
  });
  it("is one of five capabilities, kept apart in the host", () => {
    const { c } = rig();
    expect(Object.keys(c).sort()).toEqual(["adapter", "billing", "link",
      "run", "worker"]);
    expect(new Set(Object.values(c)).size).toBe(5);
  });
});
