// A client's rows are apart by construction: no statement of the
// package can be made without a client, and a whole run of the
// contract's work sends nothing but catalogued statements, each for
// one client.
import { describe, expect, it } from "vitest";
import {
  ALL_STATEMENTS, S, acrossClients, forClient, openPgHost, type SqlRunner,
} from "../src";
import { freshDb } from "./kit";
import { action, fx } from "../../marketing/tests/marketing/kit";

const A = "demo-bakery", B = "demo-cafe";
const wide = ["operatorClients", "invoiceLock", "invoiceNext", "invoicePut",
  "idsTake", "migrationsMake", "migrationsLock", "migrationsDone",
  "migrationsMark"];

function recording(db: SqlRunner) {
  const sent: { sql: string; params: unknown[] }[] = [];
  const note = (sql: string, params: unknown[] = []) =>
    sent.push({ sql, params });
  const wrap = <T extends { query: SqlRunner["query"] }>(q: T): T => ({
    ...q, query: (t: string, p?: unknown[]) => {
      note(t, p);
      return q.query(t, p);
    },
  });
  return { sent, runner: { ...wrap(db), exec: db.exec, close: db.close,
    transaction: (fn: any) => db.transaction((tx) => fn(wrap(tx))) } as
    SqlRunner };
}

describe("a statement always names one client", () => {
  it("catalogues every statement; only the named ones look wider", () => {
    const names = ALL_STATEMENTS.map((s) => s.name);
    expect(new Set(names).size).toBe(names.length);
    const open = ALL_STATEMENTS.filter((s) =>
      s.kind === "operator" || s.kind === "global").map((s) => s.name);
    expect(open.sort()).toEqual([...wide].sort());
    for (const s of ALL_STATEMENTS.filter((x) => x.kind === "client")) {
      expect(s.sql).toMatch(
        /client = \$1|into \w+ \(client,[^)]*\) values \(\$1,/);
    }
  });
  it("cannot be run without a client, or with a statement of another kind",
    async () => {
      const db = await freshDb();
      for (const bad of [undefined, null, "", "Not A Client", 7, "a/b"]) {
        expect(() => forClient(db, bad)).toThrow("needs a client");
      }
      expect(() => forClient(db, A).run(S.operatorClients as never))
        .toThrow("not a client statement");
      expect(() => acrossClients(db).run(S.recGet as never))
        .toThrow("needs a client");
    });
  it("sends only catalogued statements, the client first", async () => {
    const base = await freshDb();
    const { sent, runner } = recording(base);
    const r = await openPgHost(runner);
    if (!r.ok) throw new Error(r.message);
    const { store, audit, files } = r.host.ports;
    await store.create(A, "switch", fx("switch", A));
    await store.create(B, "switch", fx("switch", B));
    await store.create(A, "action", action(1));
    await store.get(A, "switch", A);
    await store.list(B, "switch");
    await store.leaseDue(A, { now: "2026-12-06T09:00:00.000Z",
      until: "2026-12-06T09:05:00.000Z", limit: 3 });
    await store.transaction(A, async (tx) => { await tx.list(A, "action");
      return { ok: true as const }; });
    await audit.append(A, { who: { kind: "system", id: "x" } } as never);
    await files.put(A, { purpose: "logo", bytes: new Uint8Array([1]) });
    await store.operatorViewClientIds();
    const known = new Set(ALL_STATEMENTS.map((s) => s.sql));
    const kinds = new Map(ALL_STATEMENTS.map((s) => [s.sql, s.kind]));
    const work = sent.filter((x) => !/^(begin|commit|rollback|set )/i
      .test(x.sql.trim()) && !/create (table|function|trigger|index|schema)/i
      .test(x.sql));
    expect(work.length).toBeGreaterThan(10);
    for (const { sql, params } of work) {
      expect(known.has(sql)).toBe(true);
      if (kinds.get(sql) === "client" || kinds.get(sql) === "lock") {
        expect([A, B]).toContain(params[0]);
      }
    }
  });
});
