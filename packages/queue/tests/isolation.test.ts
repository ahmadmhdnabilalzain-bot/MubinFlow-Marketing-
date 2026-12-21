import { describe, expect, it } from "vitest";
import { dbBlobs } from "@payroll/marketing-host-pg";
import {
  applyIsolation, asClient, asOperator, enqueue, prefixedBlobs,
} from "../src";
import { freshQueue, hand } from "./kit";

async function seeded() {
  const db = await freshQueue(true), now = hand();
  for (const c of ["acme-co", "rival-co"]) {
    await db.query("insert into records (client, collection, key, "
      + "version, record) values ($1, 'note', 'n1', 1, $2)",
    [c, JSON.stringify({ secret: `of ${c}` })]);
    await enqueue(db, now, { id: `u-${c}`, client: c, kind: "k" });
    await db.query("insert into client_budgets values ($1, 5)", [c]);
  }
  expect(await applyIsolation(db)).toContain("records");
  return db;
}

describe("each client apart in the database", () => {
  it("shows a session only its own client's rows", async () => {
    const db = await seeded();
    for (const t of ["records", "queue_units", "client_budgets"]) {
      const own = await asClient(db, "acme-co", (tx) =>
        tx.query(`select client from ${t}`));
      expect(own.rows.map((r) => r.client)).toEqual(["acme-co"]);
      const other = await asClient(db, "acme-co", (tx) =>
        tx.query(`select * from ${t} where client = 'rival-co'`));
      expect(other.rows).toEqual([]);
    }
  });

  it("refuses a write for another client, and a change to its rows",
    async () => {
      const db = await seeded();
      await expect(asClient(db, "acme-co", (tx) => tx.query(
        "insert into records (client, collection, key, version, record) "
        + "values ('rival-co', 'note', 'n2', 1, '{}')")))
        .rejects.toThrow(/row-level security/);
      const upd = await asClient(db, "acme-co", (tx) => tx.query(
        "update records set record = '{}' where client = 'rival-co' "
        + "returning key"));
      expect(upd.rows).toEqual([]);
      const del = await asClient(db, "acme-co", (tx) => tx.query(
        "delete from queue_units where client = 'rival-co' returning id"));
      expect(del.rows).toEqual([]);
    });

  it("shows a session with no client nothing, and the operator all",
    async () => {
      const db = await seeded();
      const none = await db.transaction(async (tx) => {
        await tx.exec("set local role marketing_app");
        return tx.query("select * from records");
      });
      expect(none.rows).toEqual([]);
      const all = await asOperator(db, (tx) =>
        tx.query("select distinct client from records order by 1"));
      expect(all.rows.map((r) => r.client)).toEqual(["acme-co",
        "rival-co"]);
    });

  it("refuses a statement with no valid client", async () => {
    const db = await seeded();
    await expect(asClient(db, "", async () => 1)).rejects.toThrow();
  });
});

describe("each client apart in the object store", () => {
  it("keeps a client under its own prefix", async () => {
    const db = await freshQueue(true);
    const seen: string[] = [];
    const inner = dbBlobs(db);
    const store = prefixedBlobs({ ...inner, put: (c, r, b) => {
      seen.push(r); return inner.put(c, r, b);
    } });
    const bytes = new TextEncoder().encode("hello");
    await store.put("acme-co", "acme-co/post/abc.png", bytes);
    expect(seen).toEqual(["acme-co/post/abc.png"]);
    await expect(store.put("acme-co", "rival-co/post/abc.png", bytes))
      .rejects.toThrow(/own prefix/);
    await expect(store.get("rival-co", "acme-co/post/abc.png"))
      .rejects.toThrow(/own prefix/);
    await expect(store.get("acme-co", "acme-co/../rival-co/x.png"))
      .rejects.toThrow(/own prefix/);
    await expect(store.remove("acme-co", "acme-co//x")).rejects
      .toThrow(/own prefix/);
    expect(new TextDecoder().decode((await store.get("acme-co",
      "acme-co/post/abc.png"))!)).toBe("hello");
  });
  it("keeps the stream calls under the client's own prefix too",
    async () => {
      const db = await freshQueue(true);
      const store = prefixedBlobs(dbBlobs(db));
      async function* one() { yield new TextEncoder().encode("hello"); }
      await store.putStream("acme-co", "acme-co/post/abc.png", one());
      await expect(store.putStream("acme-co", "rival-co/post/abc.png",
        one())).rejects.toThrow(/own prefix/);
      await expect(store.getStream("rival-co", "acme-co/post/abc.png"))
        .rejects.toThrow(/own prefix/);
      await expect(store.move("acme-co", "acme-co/post/abc.png",
        "rival-co/post/abc.png")).rejects.toThrow(/own prefix/);
      await store.move("acme-co", "acme-co/post/abc.png",
        "acme-co/post/def.png");
      const got = await store.getStream("acme-co", "acme-co/post/def.png");
      expect(got?.size).toBe(5);
    });
});
