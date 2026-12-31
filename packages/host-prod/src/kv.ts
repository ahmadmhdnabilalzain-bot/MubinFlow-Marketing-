// The host's small key-value area in the database: the alert book's
// storage and the worker service's records, for every process.
import { seatedWrite } from "@payroll/contract";
import { marketingPointedRecords } from "@payroll/marketing/marketing";
import type { KeyValue } from "@payroll/marketing-watch";
import {
  profileStore, type ServiceRecords,
} from "@payroll/marketing-worker-service";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import { filingApprovals } from "../../../tools/lib/client-dossier.mjs";

/** One area of `host_kv` as the watch package's key-value port. */
export function pgKeyValue(db: SqlRunner, area: string,
  now: () => string): KeyValue {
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

/** The worker service's records, in the database. `putIfAbsent` is the
 * compare-and-set of a once-only record: one insert wins, the rest
 * are told no, whatever process they run in. */
export function pgRecords(db: SqlRunner, now: () => string,
  env: Readonly<Record<string, string | undefined>> = process.env):
ServiceRecords & { putIfAbsent(c: string, k: string, v: unknown):
  Promise<boolean> } {
  const kv = (c: string) => pgKeyValue(db, `svc/${c}`, now);
  // the store is the last door: a team row is checked whoever wrote it
  const row = async (c: string, k: string, v: unknown) => JSON.stringify(
    await seatedWrite(c, k, v, async () => plain.get(c, k)));
  const plain: ServiceRecords & { putIfAbsent(c: string, k: string,
    v: unknown): Promise<boolean> } = {
    get: async <T>(c: string, k: string) => {
      const v = await kv(c).get(k);
      return v === undefined ? undefined : JSON.parse(v) as T;
    },
    put: async (c, k, v) => kv(c).put(k, await row(c, k, v)),
    // compare and set on the text read: another process's write makes
    // this one read again
    change: async <T>(c: string, k: string,
      fn: (held: T | undefined) => T | undefined) => {
      for (let i = 0; i < 100; i++) {
        const raw = await kv(c).get(k);
        const held = raw === undefined ? undefined : JSON.parse(raw) as T;
        const next = fn(held);
        if (next === undefined) return held;
        const s = await row(c, k, next);
        const done = raw === undefined ? await db.query("insert into "
          + "host_kv values ($1, $2, $3, $4) on conflict (area, key) do "
          + "nothing returning key", [`svc/${c}`, k, s, now()])
          : await db.query("update host_kv set value = $3, updated_at = "
            + "$4 where area = $1 and key = $2 and value = $5 returning "
            + "key", [`svc/${c}`, k, s, now(), raw]);
        if (done.rows.length > 0) return next;
      }
      throw new Error(`the record ${c}/${k} kept changing: try again`);
    },
    putIfAbsent: async (c, k, v) => (await db.query("insert into "
      + "host_kv values ($1, $2, $3, $4) on conflict (area, key) do "
      + "nothing returning key", [`svc/${c}`, k, await row(c, k, v),
      now()])).rows.length > 0,
    list: async <T>(c: string, prefix = "") => {
      const keys = await kv(c).keys(prefix);
      return Promise.all(keys.map(async (key) => ({ key,
        value: JSON.parse((await kv(c).get(key))!) as T })));
    },
  };
  // an approval a service writes is on the client's profile at once
  // a talk kept in a record is held to the points like one of the store
  return marketingPointedRecords(
    filingApprovals(plain, profileStore(env, () => plain)));
}
