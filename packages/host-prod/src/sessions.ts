// Sessions in the database (`host_kv`, area "sessions"), by the hash
// of the session id: a second process finds a session the first made.
import type { MarketingSessionStore } from "@payroll/marketing/marketing";
import type { SqlRunner } from "@payroll/marketing-host-pg";

const AREA = "sessions";

export function pgSessionStore(db: SqlRunner): MarketingSessionStore {
  return {
    put: async (hash, rec) => {
      await db.query("insert into host_kv values ($1, $2, $3, $4) on "
        + "conflict (area, key) do update set value = excluded.value, "
        + "updated_at = excluded.updated_at", [AREA, hash,
        JSON.stringify(rec), new Date().toISOString()]);
    },
    get: async (hash) => {
      const r = await db.query("select value from host_kv where area = "
        + "$1 and key = $2", [AREA, hash]);
      return r.rows[0] ? JSON.parse(String(r.rows[0].value)) : undefined;
    },
    del: async (hash) => {
      await db.query("delete from host_kv where area = $1 and key = $2",
        [AREA, hash]);
    },
  };
}
