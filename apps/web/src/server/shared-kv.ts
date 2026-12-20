// A small key-value area the app's processes share: in memory by
// default (one process), or in the production host's Postgres
// (`host_kv`, the area named by the caller). `take` reads and removes
// in one step, so two requests cannot both take a one-use token.
import type { SqlRunner } from "@payroll/marketing-host-pg";

export interface SharedKv {
  get(area: string, key: string): Promise<string | undefined>;
  put(area: string, key: string, value: string): Promise<void>;
  /** Removes the key and says what it held; one caller gets it. With
   * `moveTo`, the value is put in that area under the same key in the
   * same step, so no one sees it gone and not yet moved. */
  take(area: string, key: string, moveTo?: string):
  Promise<string | undefined>;
  del(area: string, key: string): Promise<void>;
  keys(area: string): Promise<string[]>;
  /** Drops what was written before `before` (ms since 1970). */
  sweep(area: string, before: number): Promise<void>;
}

export function memoryKv(): SharedKv {
  const m = new Map<string, { v: string; at: number }>();
  const k = (a: string, key: string) => `${a}\u0000${key}`;
  return {
    get: async (a, key) => m.get(k(a, key))?.v,
    put: async (a, key, v) => { m.set(k(a, key), { v, at: Date.now() }); },
    take: async (a, key, to) => {
      const x = m.get(k(a, key));
      m.delete(k(a, key));
      if (x && to) m.set(k(to, key), { v: x.v, at: Date.now() });
      return x?.v;
    },
    del: async (a, key) => { m.delete(k(a, key)); },
    keys: async (a) => [...m.keys()].filter((x) => x.startsWith(`${a}\u0000`))
      .map((x) => x.slice(a.length + 1)),
    sweep: async (a, before) => {
      for (const [x, e] of m) {
        if (x.startsWith(`${a}\u0000`) && e.at < before) m.delete(x);
      }
    },
  };
}

export function pgKv(db: SqlRunner): SharedKv {
  const iso = (ms = Date.now()) => new Date(ms).toISOString();
  return {
    get: async (a, key) => {
      const r = await db.query("select value from host_kv where area = "
        + "$1 and key = $2", [a, key]);
      return r.rows[0] ? String(r.rows[0].value) : undefined;
    },
    put: async (a, key, v) => {
      await db.query("insert into host_kv values ($1, $2, $3, $4) on "
        + "conflict (area, key) do update set value = excluded.value, "
        + "updated_at = excluded.updated_at", [a, key, v, iso()]);
    },
    take: async (a, key, to) => {
      const r = to ? await db.query("with t as (delete from host_kv "
        + "where area = $1 and key = $2 returning key, value) insert "
        + "into host_kv select $3, key, value, $4 from t on conflict "
        + "(area, key) do update set value = excluded.value returning "
        + "value", [a, key, to, iso()])
        : await db.query("delete from host_kv where area = $1 and key "
          + "= $2 returning value", [a, key]);
      return r.rows[0] ? String(r.rows[0].value) : undefined;
    },
    del: async (a, key) => {
      await db.query("delete from host_kv where area = $1 and key = $2",
        [a, key]);
    },
    keys: async (a) => (await db.query("select key from host_kv where "
      + "area = $1 order by key", [a])).rows.map((r) => String(r.key)),
    sweep: async (a, before) => {
      await db.query("delete from host_kv where area = $1 and "
        + "updated_at < $2", [a, iso(before)]);
    },
  };
}

let chosen: SharedKv | null | undefined;
const g = globalThis as unknown as { __mubinKv?: SharedKv };
/** Names the store (tests); null goes back to the default choice. */
export const useSharedKv = (s: SharedKv | null) => { chosen = s; };

/** The store in use: the host's Postgres when there is one. */
export async function sharedKv(): Promise<SharedKv> {
  if (chosen) return chosen;
  if (process.env.MARKETING_LIMITS !== "memory") {
    const { kit } = await import("./host");
    const db = (await kit()).prod?.db;
    if (db) return (chosen = pgKv(db));
  }
  return (g.__mubinKv ??= memoryKv());
}
