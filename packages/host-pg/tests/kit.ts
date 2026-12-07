import { PGlite } from "@electric-sql/pglite";
import { afterAll } from "vitest";
import {
  openPgHost, pgliteRunner, type PgHost, type PgHostOptions, type SqlQuery,
  type SqlRunner,
} from "../src";

let shared: Promise<SqlRunner> | undefined;
let count = 0;
afterAll(async () => {
  if (shared) await (await shared).close().catch(() => undefined);
  shared = undefined;
});

const inSchema = (q: SqlQuery, schema: string): SqlQuery => ({
  query: async (text, params) => {
    await q.query(`set search_path to ${schema}`);
    return q.query(text, params);
  },
  exec: async (script) => {
    await q.query(`set search_path to ${schema}`);
    return q.exec(script);
  },
});

/** A new, empty database: one in-process PostgreSQL for the file's
 * tests, and a schema of its own for each call, so a test starts from
 * nothing. */
export async function freshDb(): Promise<SqlRunner> {
  shared ??= PGlite.create().then((p) => pgliteRunner(p as never));
  const base = await shared;
  const schema = `t${count++}`;
  await base.exec(`create schema ${schema}`);
  const wrap = inSchema(base, schema);
  return { ...wrap, close: async () => undefined,
    transaction: (fn) => base.transaction(async (tx) => {
      await tx.query(`set local search_path to ${schema}`);
      return fn(tx);
    }) };
}

/** A host on a new in-process database. */
export async function freshHost(o: PgHostOptions = {}):
Promise<{ host: PgHost; db: SqlRunner }> {
  const db = await freshDb();
  const r = await openPgHost(db, o);
  if (!r.ok) throw new Error(r.message);
  return { host: r.host, db };
}
