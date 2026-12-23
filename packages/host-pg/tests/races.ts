// Two writers at once. In the in-process database they take turns on
// one connection, which proves the decisions but not the locks; the
// live proof runs the same cases on two real connections.
import { describe, expect, it } from "vitest";
import type { PgHost } from "../src";
import { action, fx } from "../../marketing/tests/marketing/kit";

const A = "demo-bakery", B = "demo-cafe";
const T0 = "2026-12-06T09:00:00.000Z", LATER = "2026-12-06T09:05:00.000Z";

/** Two hosts over one database, as two processes would be. */
export function raceSuite(make: () => Promise<[PgHost, PgHost]>) {
  describe("two writers at once", () => {
    it("give a run lease to one of two racing owners", async () => {
      const [x, y] = await make();
      for (let i = 0; i < 12; i += 1) {
        const client = i % 2 ? A : B, purpose = `race-${i}`;
        const ask = (h: PgHost, owner: string) =>
          h.ports.store.acquireRunLease(h.capabilities.worker, client,
            { owner, ttlSeconds: 60, purpose });
        const r = await Promise.all([ask(x, "owner-x"), ask(y, "owner-y")]);
        expect(r.filter((v) => v.ok)).toHaveLength(1);
        expect(r.filter((v) => !v.ok)[0]).toMatchObject({ code: "lease-held" });
      }
    });
    it("let only one of two transactions pass a count check", async () => {
      const [x, y] = await make();
      await x.ports.store.create(A, "switch", fx("switch", A));
      const LIMIT = 4;
      // Each step reads the switch, and may write it again only while
      // its version is under the limit: a check only one writer may
      // pass at a time.
      const bump = (h: PgHost) => h.ports.store.transaction(A, async (tx) => {
        const g = await tx.get(A, "switch", A);
        if (!g.ok) return g;
        if (g.version >= LIMIT) return { ok: false as const, code: "full",
          message: "limit" };
        await new Promise((r) => setTimeout(r, 5));
        const w = await tx.replace(A, "switch", g.record as never,
          g.version);
        return w.ok ? { ok: true as const } : w;
      });
      const runs = await Promise.all(Array.from({ length: 8 }, (_, i) =>
        bump(i % 2 ? x : y)));
      const end = (await y.ports.store.get(A, "switch", A)) as any;
      expect(runs.filter((r) => r.ok)).toHaveLength(LIMIT - 1);
      expect(end.version).toBe(LIMIT);
    });
    it("make one record of two creates of one key", async () => {
      const [x, y] = await make();
      const r = await Promise.all([
        x.ports.store.create(A, "action", action(1)),
        y.ports.store.create(A, "action", action(1))]);
      expect(r.filter((v) => v.ok)).toHaveLength(1);
      expect(r.find((v) => !v.ok)).toMatchObject({ code: "exists" });
    });
    it("never lease one action to two callers", async () => {
      const [x, y] = await make();
      for (let i = 1; i <= 8; i += 1) {
        await x.ports.store.create(A, "action", action(i, A,
          { dueAt: `2026-12-06T08:0${i}:00.000Z` }));
      }
      const q = { now: T0, until: LATER, limit: 5 };
      const r: any[] = await Promise.all([
        x.ports.store.leaseDue(A, q), y.ports.store.leaseDue(A, q)]);
      const ids = r.flatMap((v) => v.leased.map((l: any) => l.action.id));
      expect(ids).toHaveLength(8);
      expect(new Set(ids).size).toBe(8);
    });
    it("number an invoice once, and in order, for racing issuers",
      async () => {
        const [x, y] = await make();
        const year = Number(T0.slice(0, 4));
        const ask = (h: PgHost, n: number) => h.ports.store
          .issueInvoiceNumber(h.capabilities.billing, { issuer: "demo-issuer",
            year, client: n % 2 ? A : B,
            charge: `00000000-0000-4000-8000-${String(n).padStart(12, "0")}` });
        const r: any[] = await Promise.all(Array.from({ length: 8 },
          (_, i) => ask(i % 2 ? x : y, i + 1)));
        const nums = r.filter((v) => v.ok).map((v) =>
          v.invoiceNumber.number).sort((a: number, b: number) => a - b);
        expect(nums).toEqual(Array.from({ length: 8 },
          (_, i) => i + 1));
        const again = await ask(x, 1);
        expect(again).toMatchObject({ ok: true, created: false });
      });
    it("chain two appenders' audit entries without a gap", async () => {
      const [x, y] = await make();
      const input = (n: number) => ({ at: T0, kind: "release",
        who: { kind: "signer", signer: { userId: "u-1", name: "Sam Owner",
          role: "client-owner" } },
        refersTo: [`00000000-0000-4000-8000-${String(n).padStart(12, "0")}`] });
      const r = await Promise.all(Array.from({ length: 8 }, (_, i) =>
        (i % 2 ? x : y).ports.audit.append(A, input(i) as never)));
      const ok = r.filter((v) => v.ok);
      expect(ok).toHaveLength(8);
      expect((await x.ports.audit.verify(A)) as any).toMatchObject({
        verdict: { intact: true, entries: ok.length } });
    });
  });
}
