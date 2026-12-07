// The host's small key-value area in the database: the alert book's
// storage and the worker service's records, for every process.
import type { KeyValue } from "@payroll/marketing-watch";
import type { ServiceRecords } from "@payroll/marketing-worker-service";
import type { SqlRunner } from "@payroll/marketing-host-pg";

/** One area of `host_kv` as the watch package's key-value port. */
export function pgKeyValue(db: SqlRunner, area: string,
  now: () => string = () => new Date().toISOString()): KeyValue {
  return {
    get: async (key) => {
      const r = await db.query("select value from host_kv where area = "
        + "$1 and key = $2", [area, key]);
      return r.rows[0] ? String(r.rows[0].value) : undefined;
    },
    put: async (key, value) => {
      await db.query("insert into host_kv values ($1, $2, $3, $4) on "
        + "conflict (area, key) do update set value = excluded.value, "
        + "updated_at = excluded.updated_at", [area, key, value, now()]);
    },
    keys: async (prefix) => (await db.query("select key from host_kv "
      + "where area = $1 and starts_with(key, $2) order by key",
    [area, prefix])).rows.map((r) => String(r.key)),
  };
}

/** The worker service's records, in the database. */
export function pgRecords(db: SqlRunner): ServiceRecords {
  const kv = (c: string) => pgKeyValue(db, `svc/${c}`);
  return {
    get: async <T>(c: string, k: string) => {
      const v = await kv(c).get(k);
      return v === undefined ? undefined : JSON.parse(v) as T;
    },
    put: async (c, k, v) => kv(c).put(k, JSON.stringify(v)),
    list: async <T>(c: string) => {
      const keys = await kv(c).keys("");
      return Promise.all(keys.map(async (key) => ({ key,
        value: JSON.parse((await kv(c).get(key))!) as T })));
    },
  };
}
