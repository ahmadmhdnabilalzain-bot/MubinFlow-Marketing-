import { PGlite } from "@electric-sql/pglite";
import { afterAll } from "vitest";
import { openPgHost, pgliteRunner, type SqlQuery, type SqlRunner } from
  "@payroll/marketing-host-pg";
import { migrateQueue } from "../src";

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

/** A new database (a schema of its own) with the queue's tables, and
 * the host's too when asked. */
export async function freshQueue(withHost = false): Promise<SqlRunner> {
  shared ??= PGlite.create().then((p) => pgliteRunner(p as never));
  const base = await shared;
  const schema = `q${count++}`;
  await base.exec(`create schema ${schema}`);
  const wrap = inSchema(base, schema);
  const db: SqlRunner = { ...wrap, close: async () => undefined,
    transaction: (fn) => base.transaction(async (tx) => {
      await tx.query(`set local search_path to ${schema}`);
      return fn(tx);
    }) };
  if (withHost) {
    const r = await openPgHost(db);
    if (!r.ok) throw new Error(r.message);
  }
  await migrateQueue(db, () => "2026-12-07T00:00:00Z");
  return db;
}

/** A clock a test moves by hand. */
export function hand(start = Date.UTC(2026, 11, 7, 6)) {
  let t = start;
  const now = () => t;
  return Object.assign(now, { set: (x: number) => { t = x; },
    add: (x: number) => { t += x; } });
}
