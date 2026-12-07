// The schema's own promises: files applied in order, once; the trail
// that the database itself will not change; a change made behind its
// back, which the trail's check shows.
import { describe, expect, it } from "vitest";
import { migrate, openPgHost, schemaFiles } from "../src";
import { freshDb, freshHost } from "./kit";

const A = "demo-bakery";
const WHO = { kind: "signer" as const, signer: { userId: "u-1",
  name: "Sam Owner", role: "client-owner" as const } };
const input = (n: number) => ({ who: WHO, at: "2026-12-06T09:00:00.000Z",
  kind: "release" as const,
  refersTo: [`00000000-0000-4000-8000-${String(n).padStart(12, "0")}`] });

describe("the schema", () => {
  it("is applied in order, once, and a table says which", async () => {
    const files = (await schemaFiles()).map((f) => f.name);
    expect(files).toEqual([...files].sort());
    expect(files[0]).toBe("001_records.sql");
    const db = await freshDb();
    const first = await openPgHost(db);
    expect(first.ok && first.host.migrated).toEqual(files);
    const again = await openPgHost(db);
    expect(again.ok && again.host.migrated).toEqual([]);
    const rows = (await db.query(
      "select name from schema_migrations order by name")).rows;
    expect(rows.map((r) => r.name)).toEqual(files);
    expect(await migrate(db, () => "x")).toEqual([]);
  });
  it("keeps the collection, key, client and version in columns",
    async () => {
      const { db, host } = await freshHost();
      await host.ports.store.create(A, "switch", { ...(await import(
        "../../marketing/tests/marketing/kit")).fx("switch", A) });
      const r = (await db.query("select client, collection, key, version "
        + "from records")).rows;
      expect(r).toEqual([{ client: A, collection: "switch", key: A,
        version: 1 }]);
    });
});

describe("the audit trail in the database", () => {
  it("refuses a change, a removal and a wipe, whoever sends them",
    async () => {
      const { db, host } = await freshHost();
      await host.ports.audit.append(A, input(1));
      for (const sql of ["update audit_entries set seq = 9",
        "delete from audit_entries", "truncate audit_entries"]) {
        await expect(db.query(sql)).rejects.toThrow("only grows");
      }
      expect(await host.ports.audit.verify(A)).toMatchObject({
        verdict: { intact: true, entries: 1 } });
    });
  it("shows a change made behind its back", async () => {
    const { db, host } = await freshHost();
    for (const n of [1, 2, 3]) await host.ports.audit.append(A, input(n));
    await db.exec("alter table audit_entries disable trigger user");
    await db.query("update audit_entries set entry = jsonb_set(entry::jsonb,"
      + " '{who}', '\"someone-else\"')::json where seq = 2");
    expect(await host.ports.audit.verify(A)).toMatchObject({
      verdict: { intact: false, firstBroken: 2 } });
  });
  it("shows an entry taken off the end", async () => {
    const { db, host } = await freshHost();
    for (const n of [1, 2, 3]) await host.ports.audit.append(A, input(n));
    await db.exec("alter table audit_entries disable trigger user");
    await db.query("delete from audit_entries where seq = 3");
    expect(await host.ports.audit.verify(A)).toMatchObject({
      verdict: { intact: false, firstBroken: 3 } });
  });
  it("answers a second append with one key as the first", async () => {
    const { host } = await freshHost();
    const k = { ...input(1),
      idempotencyKey: "00000000-0000-4000-8000-0000000000aa" };
    const one: any = await host.ports.audit.append(A, k);
    const two: any = await host.ports.audit.append(A, k);
    expect(one.duplicate).toBe(false);
    expect(two).toMatchObject({ duplicate: true, entry: one.entry });
    expect(((await host.ports.audit.list(A)) as any).entries).toHaveLength(1);
  });
});
