import { describe, expect, it } from "vitest";
import {
  marketingMemoryAudit, marketingMemoryHost, marketingMemoryNotify,
  marketingMemoryStore, marketingTestClock, marketingIds,
} from "../../src/marketing";
import {
  MarketingInvoiceNumber, marketingInvoiceNumberParse,
  marketingInvoiceNumberShown,
} from "@payroll/contract";
import { fx, uid } from "./kit";

const A = "demo-bakery", B = "demo-cafe";
const N = 20;
const USER = { kind: "user" as const, userId: "u-1",
  role: "client-owner" as const };
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const key = (n: number) => `same-key-${n}`;

describe("notify: a put with a key makes one item", () => {
  const make = () => marketingMemoryNotify(marketingTestClock().port,
    marketingIds());
  const put = (n: any, k?: string, c = A, to: any = USER) => n.put(c, {
    to, kind: "to-read", refersTo: [uid(1)],
    ...(k ? { idempotencyKey: k } : {}) });
  it("answers the existing item for twenty puts at the same instant",
    async () => {
      const n = make();
      const out = await Promise.all(range(N).map(() => put(n, key(1))));
      expect(new Set(out.map((o: any) => o.item.id)).size).toBe(1);
      expect(out.filter((o: any) => !o.duplicate)).toHaveLength(1);
      expect(((await n.list(A, USER)) as any).items).toHaveLength(1);
    });
  it("makes one item for each key, and for each client", async () => {
    const n = make();
    await Promise.all(range(N).flatMap((i) =>
      [put(n, key(i % 5)), put(n, key(i % 5), B)]));
    expect(((await n.list(A, USER)) as any).items).toHaveLength(5);
    expect(((await n.list(B, USER)) as any).items).toHaveLength(5);
  });
  it("adds every time without a key", async () => {
    const n = make();
    await Promise.all(range(N).map(() => put(n)));
    expect(((await n.list(A, USER)) as any).items).toHaveLength(N);
  });
  it("answers the first item even if the second put differs", async () => {
    const n = make();
    const one = (await put(n, key(1))) as any;
    const two = (await n.put(A, { to: { kind: "operator" }, kind: "to-read",
      refersTo: [uid(2)], idempotencyKey: key(1) })) as any;
    expect(two).toMatchObject({ duplicate: true });
    expect(two.item.id).toBe(one.item.id);
  });
  it("refuses a key that is not a key, and keeps nothing", async () => {
    const n = make();
    for (const k of ["short", "4242 4242 4242 4242", 7, null, {}]) {
      expect(await n.put(A, { to: USER, kind: "to-read",
        refersTo: [uid(1)], idempotencyKey: k as never }))
        .toMatchObject({ ok: false });
    }
    expect(((await n.list(A, USER)) as any).items).toHaveLength(0);
  });
  it("lets a refused put be tried again with its key", async () => {
    const n = make();
    const bad = { to: USER, kind: "nope" as never, refersTo: [uid(1)],
      idempotencyKey: key(1) };
    expect(await n.put(A, bad)).toMatchObject({ ok: false });
    expect(await put(n, key(1))).toMatchObject({ ok: true,
      duplicate: false });
  });
});

describe("audit: an append with a key adds one entry", () => {
  const WHO = { kind: "agent" as const, agent: "account-manager" as const };
  const entry = (n: number, k?: string) => ({ who: WHO,
    at: "2026-12-06T09:00:00.000Z", kind: "move" as const,
    refersTo: [uid(n)], ...(k ? { idempotencyKey: k } : {}) });
  it("answers the first entry for twenty appends at the same instant",
    async () => {
      const a = marketingMemoryAudit();
      const out = await Promise.all(range(N).map((i) =>
        a.port.append(A, entry(i + 1, key(1))))) as any[];
      expect(new Set(out.map((o) => o.entry.seq)).size).toBe(1);
      expect(out.filter((o) => !o.duplicate)).toHaveLength(1);
      expect(((await a.port.list(A)) as any).entries).toHaveLength(1);
      expect(await a.port.verify(A)).toMatchObject({ verdict:
        { intact: true, entries: 1 } });
    });
  it("leaves the chain as it was after a refused duplicate", async () => {
    const a = marketingMemoryAudit();
    await a.port.append(A, entry(1, key(1)));
    const before = ((await a.port.list(A)) as any).entries;
    await a.port.append(A, entry(2, key(1)));
    expect(((await a.port.list(A)) as any).entries).toEqual(before);
    const next = (await a.port.append(A, entry(3, key(2)))) as any;
    expect(next.entry.seq).toBe(2);
    expect(next.entry.previousHash).toBe(before[0].hash);
    expect(await a.port.verify(A)).toMatchObject({ verdict:
      { intact: true, entries: 2 } });
  });
  it("keeps a key unique for each client only", async () => {
    const a = marketingMemoryAudit();
    await Promise.all([a.port.append(A, entry(1, key(1))),
      a.port.append(B, entry(2, key(1)))]);
    expect(((await a.port.list(A)) as any).entries).toHaveLength(1);
    expect(((await a.port.list(B)) as any).entries).toHaveLength(1);
  });
  it("adds every time without a key, and refuses a bad key", async () => {
    const a = marketingMemoryAudit();
    await Promise.all(range(5).map((i) => a.port.append(A, entry(i + 1))));
    expect(((await a.port.list(A)) as any).entries).toHaveLength(5);
    for (const k of ["short", 7, null]) {
      expect(await a.port.append(A, { ...entry(9), idempotencyKey: k } as
        never)).toMatchObject({ ok: false, code: "invalid-entry" });
    }
    expect(((await a.port.list(A)) as any).entries).toHaveLength(5);
  });
});

const ISSUE = (n: number) => ({ issuer: "demo-issuer", year: 2026,
  client: `demo-c${String(n).padStart(2, "0")}`, charge: uid(100 + n) });

describe("store: a run lease for each client", () => {
  const rig = () => {
    const host = marketingMemoryHost();
    return { s: host.ports.store, w: host.capabilities.worker,
      clock: host.test.clock, host };
  };
  const take = (r: ReturnType<typeof rig>, owner: string, c = A, ttl = 60) =>
    r.s.acquireRunLease(r.w, c, { owner, ttlSeconds: ttl });
  it("gives a client to one owner out of twenty at the same instant",
    async () => {
      const r = rig();
      const out = await Promise.all(range(N).map((i) =>
        take(r, `worker-${i}`)));
      expect(out.filter((o) => o.ok)).toHaveLength(1);
      for (const o of out.filter((x) => !x.ok)) {
        expect(o).toMatchObject({ code: "lease-held" });
      }
    });
  it("refuses a second owner while it is live, and lets it in after",
    async () => {
      const r = rig();
      const one = (await take(r, "worker-1")) as any;
      expect(one.lease).toMatchObject({ client: A, owner: "worker-1",
        expiresAt: "2026-12-06T09:01:00.000Z" });
      expect(await take(r, "worker-2")).toMatchObject({ code: "lease-held" });
      r.clock.advance(59_000);
      expect(await take(r, "worker-2")).toMatchObject({ code: "lease-held" });
      r.clock.advance(1000);
      expect(await take(r, "worker-2")).toMatchObject({ ok: true });
      expect(await take(r, "worker-1")).toMatchObject({ code: "lease-held" });
    });
  it("renews for its owner only, and not after it lapsed", async () => {
    const r = rig();
    await take(r, "worker-1");
    r.clock.advance(30_000);
    expect(await r.s.renewRunLease(r.w, A, { owner: "worker-2",
      ttlSeconds: 60 })).toMatchObject({ code: "lease-held" });
    const re = (await r.s.renewRunLease(r.w, A, { owner: "worker-1",
      ttlSeconds: 60 })) as any;
    expect(re.lease.expiresAt).toBe("2026-12-06T09:01:30.000Z");
    r.clock.advance(61_000);
    expect(await r.s.renewRunLease(r.w, A, { owner: "worker-1",
      ttlSeconds: 60 })).toMatchObject({ code: "lease-lost" });
  });
  it("releases for its owner only", async () => {
    const r = rig();
    await take(r, "worker-1");
    expect(await r.s.releaseRunLease(r.w, A, { owner: "worker-2" }))
      .toMatchObject({ code: "lease-lost" });
    expect(await r.s.releaseRunLease(r.w, A, { owner: "worker-1" }))
      .toEqual({ ok: true });
    expect(await take(r, "worker-2")).toMatchObject({ ok: true });
  });
  it("holds a lease for each client apart", async () => {
    const r = rig();
    const out = await Promise.all([take(r, "worker-1", A),
      take(r, "worker-2", B), take(r, "worker-3", "demo-third")]);
    expect(out.every((o) => o.ok)).toBe(true);
  });
  it("needs the worker capability, before anything else", async () => {
    const r = rig();
    for (const cap of [undefined, null, {}, r.host.capabilities.billing,
      r.host.capabilities.link, r.host.capabilities.adapter]) {
      const c = cap as never;
      for (const input of [{ owner: "worker-1", ttlSeconds: 60 }, null,
        { owner: 7 }]) {
        const out = await Promise.all([
          r.s.acquireRunLease(c, A, input as never),
          r.s.renewRunLease(c, A, input as never),
          r.s.releaseRunLease(c, A, input as never)]);
        for (const o of out) {
          expect(o).toMatchObject({ ok: false, code: "not-permitted" });
        }
      }
    }
    expect(await take(r, "worker-1")).toMatchObject({ ok: true });
  });
  it("refuses an owner, a client or a time to live that is not valid",
    async () => {
      const r = rig();
      for (const bad of [{ owner: "", ttlSeconds: 60 },
        { owner: "w 1", ttlSeconds: 60 }, { owner: "w1", ttlSeconds: 0 },
        { owner: "w1", ttlSeconds: 1.5 }, { owner: "w1", ttlSeconds: 1e9 },
        { owner: "w1" }, null]) {
        expect(await r.s.acquireRunLease(r.w, A, bad as never))
          .toMatchObject({ ok: false, code: "invalid-record" });
      }
      expect(await take(r, "w1", "Bad Client"))
        .toMatchObject({ ok: false });
    });
});

describe("store: invoice numbers across all clients", () => {
  const rig = () => {
    const host = marketingMemoryHost();
    return { s: host.ports.store, b: host.capabilities.billing, host };
  };
  it("gives twenty clients at the same instant twenty consecutive numbers",
    async () => {
      const { s, b } = rig();
      const out = await Promise.all(range(N).map((i) =>
        s.issueInvoiceNumber(b, ISSUE(i)))) as any[];
      const numbers = out.map((o) => o.invoiceNumber.number)
        .sort((x: number, y: number) => x - y);
      expect(numbers).toEqual(range(N).map((i) => i + 1));
      expect(out.every((o) => o.created)).toBe(true);
      expect(out[0].invoiceNumber).toMatchObject({ issuer: "demo-issuer",
        year: 2026, issuedAt: "2026-12-06T09:00:00.000Z" });
    });
  it("gives a charge one number, however many ask at once", async () => {
    const { s, b } = rig();
    const out = await Promise.all(range(N).map(() =>
      s.issueInvoiceNumber(b, ISSUE(1)))) as any[];
    expect(new Set(out.map((o) => o.invoiceNumber.number)).size).toBe(1);
    expect(out.filter((o) => o.created)).toHaveLength(1);
    const next = (await s.issueInvoiceNumber(b, ISSUE(2))) as any;
    expect(next.invoiceNumber.number).toBe(2);
  });
  it("answers the first number even when the issuer or year differs",
    async () => {
      const { s, b } = rig();
      const first = (await s.issueInvoiceNumber(b, ISSUE(1))) as any;
      const again = (await s.issueInvoiceNumber(b,
        { ...ISSUE(1), issuer: "other-issuer", year: 2031 })) as any;
      expect(again.invoiceNumber).toEqual(first.invoiceNumber);
      expect(again.created).toBe(false);
    });
  it("counts each issuer and each year on its own", async () => {
    const { s, b, host } = rig();
    const n = async (issuer: string, year: number, i: number) =>
      ((await s.issueInvoiceNumber(b, { ...ISSUE(i), issuer, year })) as any)
        .invoiceNumber.number;
    expect(await n("issuer-one", 2026, 1)).toBe(1);
    expect(await n("issuer-one", 2026, 2)).toBe(2);
    expect(await n("issuer-two", 2026, 4)).toBe(1);
    host.test.clock.set("2027-01-02T09:00:00.000Z");
    expect(await n("issuer-one", 2027, 3)).toBe(1);
  });
  it("is the contract's record: the year is the year it was issued",
    async () => {
      const { s, b } = rig();
      expect(await s.issueInvoiceNumber(b, { ...ISSUE(1), year: 2027 }))
        .toMatchObject({ ok: false, code: "invalid-record" });
      const ok = (await s.issueInvoiceNumber(b, ISSUE(1))) as any;
      expect(MarketingInvoiceNumber.safeParse(ok.invoiceNumber).success)
        .toBe(true);
      expect(marketingInvoiceNumberShown(ok.invoiceNumber))
        .toBe("INV-demo-issuer-2026-00001");
      expect(marketingInvoiceNumberParse("INV-demo-issuer-2026-00001"))
        .toMatchObject({ issuer: "demo-issuer", year: 2026, number: 1 });
      const long = "a".repeat(63);
      const l = (await s.issueInvoiceNumber(b,
        { ...ISSUE(2), issuer: long })) as any;
      expect(l.invoiceNumber.issuer).toBe(long);
    });
  it("keeps one client's charge from another's with the same id",
    async () => {
      const { s, b } = rig();
      const one = (await s.issueInvoiceNumber(b, ISSUE(1))) as any;
      const two = (await s.issueInvoiceNumber(b,
        { ...ISSUE(1), client: "demo-other" })) as any;
      expect(two.created).toBe(true);
      expect(two.invoiceNumber.number).not.toBe(one.invoiceNumber.number);
    });
  it("needs the billing capability, before anything else", async () => {
    const { s, host } = rig();
    for (const cap of [undefined, null, {}, host.capabilities.worker,
      host.capabilities.link, host.capabilities.adapter]) {
      for (const input of [ISSUE(1), null, {}]) {
        expect(await s.issueInvoiceNumber(cap as never, input as never))
          .toMatchObject({ ok: false, code: "not-permitted" });
      }
    }
    const ok = (await s.issueInvoiceNumber(host.capabilities.billing,
      ISSUE(1))) as any;
    expect(ok.invoiceNumber.number).toBe(1);
  });
  it("refuses what is not an issuer, a year, a client or a charge",
    async () => {
      const { s, b } = rig();
      for (const bad of [{ ...ISSUE(1), issuer: "" },
        { ...ISSUE(1), issuer: "Bad Issuer" }, { ...ISSUE(1), year: 1999 },
        { ...ISSUE(1), issuer: "a".repeat(64) },
        { ...ISSUE(1), year: 2026.5 }, { ...ISSUE(1), client: "Bad" },
        { ...ISSUE(1), charge: "not-a-uuid" }, null]) {
        expect(await s.issueInvoiceNumber(b, bad as never))
          .toMatchObject({ ok: false, code: "invalid-record" });
      }
      const ok = (await s.issueInvoiceNumber(b, ISSUE(1))) as any;
      expect(ok.invoiceNumber.number).toBe(1);
    });
});

describe("store: create-only collections", () => {
  const CASES: [string, string][] = [
    ["cost-entry", "cost-entry"], ["terms", "terms-acceptance"],
    ["attempt-decision", "attempt-decision"],
    ["arabic-check", "arabic-check"], ["callback-event", "callback-event"],
  ];
  const processed = (c = A) => ({ id: "evt_1", client: c,
    providerRef: "ch_1", kind: "charge.succeeded", effect: "succeeded",
    processedAt: "2026-12-06T09:00:00.000Z" });
  const rec = (name: string) => name === "processed-event"
    ? processed() : fx(name, A);
  const ALL: [string, string][] = [...CASES, ["processed-event",
    "processed-event"]];
  it.each(ALL)("writes %s once and refuses replace and remove", async (c,
    name) => {
    const s = marketingMemoryStore();
    const created = (await s.create(A, c as never, rec(name))) as any;
    expect(created).toMatchObject({ ok: true, version: 1 });
    const key = (await s.list(A, c as never)) as any;
    const id = key.records[0].record;
    const k = id.id ?? id.termsVersion;
    expect(await s.replace(A, c as never, rec(name), 1))
      .toMatchObject({ ok: false, code: "create-only" });
    expect(await s.replace(A, c as never, { nonsense: 1 }, 1))
      .toMatchObject({ ok: false, code: "create-only" });
    expect(await s.remove(A, c as never, k, 1))
      .toMatchObject({ ok: false, code: "create-only" });
    expect(await s.create(A, c as never, rec(name)))
      .toMatchObject({ ok: false, code: "exists" });
    expect(((await s.list(A, c as never)) as any).records).toHaveLength(1);
  });
  it("refuses them inside a transaction too, and keeps the rest",
    async () => {
      const s = marketingMemoryStore();
      await s.create(A, "cost-entry", rec("cost-entry"));
      const r = await s.transaction(A, async (tx) => {
        const x = await tx.replace(A, "cost-entry", rec("cost-entry"), 1);
        return x.ok ? { ok: true as const } : x;
      });
      expect(r).toMatchObject({ ok: false, code: "create-only" });
    });
  it("lets an ordinary collection change as before", async () => {
    const s = marketingMemoryStore();
    await s.create(A, "switch", fx("switch", A));
    const next = { ...fx("switch", A), review: "off", level: 2 };
    expect(await s.replace(A, "switch", next, 1))
      .toEqual({ ok: true, version: 2 });
    expect(await s.remove(A, "switch", A, 2)).toEqual({ ok: true });
  });
});
