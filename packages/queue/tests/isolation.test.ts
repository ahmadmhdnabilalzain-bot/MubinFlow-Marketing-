import { describe, expect, it } from "vitest";
import { dbBlobs } from "@payroll/marketing-host-pg";
import {
  applyIsolation, asClient, asOperator, enqueue, 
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

