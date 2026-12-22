// D1 and KV for tests, on the SQLite that ships with Node: the SQL the
// site runs is really run.
import type { D1 } from "../src/d1-count";
import { SCHEMA } from "../src/d1-count";
import { HELD_SCHEMA } from "../src/hold";
import type { Keys } from "../src/seal";

type Db = { exec(q: string): void; prepare(q: string): {
  run(...v: unknown[]): { changes: number | bigint };
  all(...v: unknown[]): unknown[] } };

export async function emptyD1(): Promise<D1 & { sql(q: string): void }> {
  const { DatabaseSync } = await import("node:sqlite" as string) as
    { DatabaseSync: new (p: string) => Db };
  const db = new DatabaseSync(":memory:");
  return { sql: (q) => db.exec(q), prepare: (q) => ({ bind: (...v) => ({
    run: async () => ({ meta: {
      changes: Number(db.prepare(q).run(...v).changes) } }),
    all: async () => ({ results: db.prepare(q).all(...v) }) }) }) };
}

export async function fakeD1(): Promise<D1> {
  const d = await emptyD1();
  for (const q of [...SCHEMA, HELD_SCHEMA]) d.sql(q);
  return d;
}

export function fakeKv(): Keys {
  const m = new Map<string, string>();
  return { get: async (k) => m.get(k) ?? null,
    put: async (k, v) => { m.set(k, v); },
    delete: async (k) => { m.delete(k); } };
}
