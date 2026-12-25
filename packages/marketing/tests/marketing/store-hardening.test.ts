import { describe, expect, it } from "vitest";
import { marketingFixture, marketingMemoryStore } from "../../src/marketing";
import { action, fx, uid } from "./kit";
import { fileCited } from "./services/inputs-kit";

const A = "demo-bakery", B = "demo-cafe";
const T0 = "2026-12-06T09:00:00.000Z";

describe("store transactions", () => {
  it("refuses a step that calls the outer store, and does not hang",
    async () => {
      const s = marketingMemoryStore({ transactionMs: 2000 });
      const r = await s.transaction(A, async (tx) => {
        await tx.create(A, "switch", fx("switch", A));
        const inner = await s.get(A, "switch", A);
        return inner.ok ? { ok: true as const } : inner;
      });
      expect(r).toMatchObject({ ok: false, code: "reentrant" });
      expect(await s.list(A, "switch")).toEqual({ ok: true, records: [] });
    });
  it("refuses an outer call to another client from inside, too",
    async () => {
      const s = marketingMemoryStore({ transactionMs: 2000 });
      const r = await s.transaction(A, async () => {
        const inner = await s.list(B, "switch");
        return inner.ok ? { ok: true as const } : inner;
      });
      expect(r).toMatchObject({ code: "reentrant" });
    });
  it("rolls back and refuses a step that never ends", async () => {
    const s = marketingMemoryStore({ transactionMs: 40 });
    const r = await s.transaction(A, async (tx) => {
      await tx.create(A, "switch", fx("switch", A));
      await new Promise(() => undefined);
      return { ok: true as const };
    });
    expect(r).toMatchObject({ ok: false, code: "transaction-timeout" });
    expect(await s.list(A, "switch")).toEqual({ ok: true, records: [] });
    expect(await s.create(A, "switch", fx("switch", A)))
      .toMatchObject({ ok: true });
  });
  it("does not let a step that ran too long write when it wakes",
    async () => {
      const s = marketingMemoryStore({ transactionMs: 30 });
      let late: unknown;
      await s.transaction(A, async (tx) => {
        await new Promise((r) => setTimeout(r, 80));
        late = await tx.create(A, "switch", fx("switch", A));
        return { ok: true as const };
      });
      await new Promise((r) => setTimeout(r, 120));
      expect(late).toMatchObject({ ok: false, code: "transaction-closed" });
      expect(await s.list(A, "switch")).toEqual({ ok: true, records: [] });
    });
  it("kills a kept handle once the transaction has committed", async () => {
    const s = marketingMemoryStore();
    let kept: any;
    const r = await s.transaction(A, async (tx) => {
      kept = tx;
      await tx.create(A, "switch", fx("switch", A));
      return { ok: true as const };
    });
    expect(r.ok).toBe(true);
    const evil = { ...fx("switch", A), review: "off", level: 2 };
    expect(await kept.replace(A, "switch", evil, 1))
      .toMatchObject({ ok: false, code: "transaction-closed" });
    expect(await kept.create(A, "action", action(1)))
      .toMatchObject({ code: "transaction-closed" });
    const g = (await s.get(A, "switch", A)) as any;
    expect(g.record.review).toBe("on");
  });
  it("kills a kept handle after a rollback", async () => {
    const s = marketingMemoryStore();
    let kept: any;
    await s.transaction(A, async (tx) => {
      kept = tx;
      return { ok: false as const, code: "no", message: "undo" };
    });
    expect(await kept.create(A, "switch", fx("switch", A)))
      .toMatchObject({ code: "transaction-closed" });
    expect(await s.list(A, "switch")).toEqual({ ok: true, records: [] });
  });
  it("does not let one client's transaction hold another's calls",
    async () => {
      const s = marketingMemoryStore({ transactionMs: 400 });
      const slow = s.transaction(A, async () => {
        await new Promise((r) => setTimeout(r, 150));
        return { ok: true as const };
      });
      const t = Date.now();
      expect(await s.create(B, "switch", fx("switch", B)))
        .toMatchObject({ ok: true });
      expect(Date.now() - t).toBeLessThan(100);
      await slow;
    });
  it("lets later calls of the same client through after a timeout",
    async () => {
      const s = marketingMemoryStore({ transactionMs: 30 });
      await s.transaction(A, () => new Promise(() => undefined));
      expect(await s.list(A, "switch")).toEqual({ ok: true, records: [] });
    });
  it("refuses a step that is not a function", async () => {
    const s = marketingMemoryStore();
    for (const step of [null, undefined, 7, "x", {}]) {
      expect(await s.transaction(A, step as never))
        .toMatchObject({ ok: false });
    }
  });
});

describe("store inputs that are not what they should be", () => {
  it("does not throw, and keeps nothing, for odd collection names",
    async () => {
      const s = marketingMemoryStore();
      for (const c of ["constructor", "toString", "__proto__",
        "hasOwnProperty", "", 7, null]) {
        for (const r of await Promise.all([
          s.create(A, c as never, {}), s.replace(A, c as never, {}, 1),
          s.get(A, c as never, "x"), s.list(A, c as never),
          s.remove(A, c as never, "x", 1)])) {
          expect(r).toMatchObject({ ok: false });
        }
      }
    });
  it("refuses a client that is not a client", async () => {
    const s = marketingMemoryStore();
    for (const c of ["", "Bad Client", null, undefined, 7, "constructor "]) {
      expect(await s.get(c as never, "switch", "x"))
        .toMatchObject({ ok: false, code: "client-mismatch" });
    }
  });
  it("refuses a filter that is not a function", async () => {
    const s = marketingMemoryStore();
    expect(await s.list(A, "switch", 7 as never))
      .toMatchObject({ ok: false });
  });
});

describe("leases compare instants and take the limit", () => {
  const fill = async (s: ReturnType<typeof marketingMemoryStore>,
    n: number) => {
    for (let i = 1; i <= n; i++) {
      await s.create(A, "action", action(i, A,
        { dueAt: `2026-12-06T08:0${i}:00Z` }));
    }
  };
  it("takes no more than the limit", async () => {
    const s = marketingMemoryStore();
    await fill(s, 5);
    const r = (await s.leaseDue(A, { now: T0,
      until: "2026-12-06T09:05:00.000Z", limit: 2 })) as any;
    expect(r.leased).toHaveLength(2);
    expect(r.leased.map((l: any) => l.action.id)).toEqual([uid(1), uid(2)]);
    const rest = (await s.leaseDue(A, { now: T0,
      until: "2026-12-06T09:05:00.000Z", limit: 10 })) as any;
    expect(rest.leased).toHaveLength(3);
  });
  it("treats the same instant in two spellings as the same", async () => {
    const s = marketingMemoryStore();
    await s.create(A, "action", action(1, A,
      { dueAt: "2026-12-06T09:00:00Z" }));
    const r = (await s.leaseDue(A, { now: "2026-12-06T09:00:00.000Z",
      until: "2026-12-06T09:05:00Z", limit: 1 })) as any;
    expect(r.leased).toHaveLength(1);
    const again = (await s.leaseDue(A, { now: "2026-12-06T09:05:00.000Z",
      until: "2026-12-06T09:10:00Z", limit: 1 })) as any;
    expect(again.leased).toHaveLength(1);
  });
  it("refuses a time that is not a time, or an end before the start",
    async () => {
      const s = marketingMemoryStore();
      await fill(s, 1);
      const ok = "2026-12-06T09:05:00.000Z";
      for (const q of [
        { now: T0, until: "never", limit: 1 },
        { now: undefined, until: ok, limit: 1 },
        { now: T0, until: T0, limit: 1 },
        { now: ok, until: T0, limit: 1 },
        { now: T0, until: ok, limit: 1.5 }, null, undefined, 7,
      ]) {
        expect(await s.leaseDue(A, q as never)).toMatchObject({ ok: false });
      }
      expect(await s.expireLeases(A, "soon" as never))
        .toMatchObject({ ok: false });
      const still = (await s.leaseDue(A, { now: T0, until: ok,
        limit: 5 })) as any;
      expect(still.leased).toHaveLength(1);
    });
});

describe("the records the contract has landed", () => {
  const CASES: [string, string][] = [
    ["inbox", "inbox-item"], ["customer", "customer"],
    ["customer-consent", "customer-consent"],
    ["callback-event", "callback-event"],
    ["document", "stored-document"],
    ["operator-settings", "operator-settings-record"],
  ];
  it.each(CASES)("keeps %s as the contract states it", async (c, name) => {
    const s = marketingMemoryStore();
    const rec = name === "operator-settings-record"
      ? fx(name) : fx(name, A);
    const { client: _c, ...noClient } = rec;
    const body = name === "operator-settings-record" ? noClient : rec;
    const who = name === "stored-document" ? marketingFixture(name) : null;
    if (who) await fileCited(s, who.client as string, who as never);
    const r = who ? await s.create(who.client as string, c as never, who)
      : await s.create(A, c as never, body);
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
  });
});

describe("the regulated-sector table", () => {
  const table = (version: number) => ({
    ...fx("regulated-sectors"), version });
  it("keeps versions, reads the latest, and refuses a change", async () => {
    const s = marketingMemoryStore();
    const one = { ...table(1) }, two = { ...table(2) };
    delete (one as any).client; delete (two as any).client;
    expect(await s.create(A, "regulated-sectors", one))
      .toMatchObject({ ok: true });
    expect(await s.create(A, "regulated-sectors", two))
      .toMatchObject({ ok: true });
    const all = (await s.list(A, "regulated-sectors")) as any;
    const latest = all.records.map((r: any) => r.record)
      .sort((x: any, y: any) => y.version - x.version)[0];
    expect(latest.version).toBe(2);
    expect(await s.replace(A, "regulated-sectors", two, 1))
      .toMatchObject({ ok: false, code: "create-only" });
    expect(await s.remove(A, "regulated-sectors", "2", 1))
      .toMatchObject({ ok: false, code: "create-only" });
    expect(await s.create(A, "regulated-sectors", two))
      .toMatchObject({ ok: false, code: "exists" });
  });
});
