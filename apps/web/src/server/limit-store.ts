// Where the counts of tries are kept. Memory is the default: one
// process. With the production host the counts go to its Postgres
// (`host_kv`, area "limits"), so every process shares them. Same
// answer from both: 0 when the try is counted, else the seconds to
// wait.
import type { SqlRunner } from "@payroll/marketing-host-pg";
import { forgetTries, wait } from "./rate-limit";

export interface LimitStore {
  hit(key: string, max: number, ms: number, now?: number):
  Promise<number>;
  /** Forgets every count (tests only). */
  clear(): Promise<void>;
}

export const memoryStore: LimitStore = {
  hit: async (key, max, ms, now = Date.now()) => wait(key, max, ms, now),
  clear: async () => forgetTries(),
};

const AREA = "limits";
const KEEP_MS = 2 * 3600_000;

/** The counts in `host_kv`: one row for a key, locked while it is
 * read and written, so two processes cannot both take the last try. */
export function pgStore(db: SqlRunner): LimitStore {
  return {
    async hit(key, max, ms, now = Date.now()) {
      const out = await db.transaction(async (tx) => {
        await tx.query("insert into host_kv values ($1, $2, '[]', $3) "
          + "on conflict (area, key) do nothing",
        [AREA, key, new Date(now).toISOString()]);
        const r = await tx.query("select value from host_kv where area "
          + "= $1 and key = $2 for update", [AREA, key]);
        const at = (JSON.parse(String(r.rows[0]?.value ?? "[]")) as
          number[]).filter((t) => t > now - ms);
        const late = at.length >= max
          ? Math.max(1, Math.ceil((at[at.length - max]! + ms - now)
            / 1000)) : 0;
        if (!late) at.push(now);
        await tx.query("update host_kv set value = $3, updated_at = $4 "
          + "where area = $1 and key = $2", [AREA, key,
          JSON.stringify(at), new Date(now).toISOString()]);
        return late;
      });
      if (Math.random() < 0.01) {
        await db.query("delete from host_kv where area = $1 and "
          + "updated_at < $2", [AREA,
          new Date(now - KEEP_MS).toISOString()]);
      }
      return out;
    },
    clear: async () => {
      await db.query("delete from host_kv where area = $1", [AREA]);
    },
  };
}

let chosen: LimitStore | null | undefined;
/** Names the store (tests); null goes back to the default choice. */
export const useLimitStore = (s: LimitStore | null) => { chosen = s; };

async function current(): Promise<LimitStore> {
  if (chosen) return chosen;
  if (process.env.MARKETING_LIMITS === "memory") return memoryStore;
  const { kit } = await import("./host");
  const db = (await kit()).prod?.db;
  return db ? (chosen = pgStore(db)) : memoryStore;
}

/** Counts one try: 0, or the seconds to wait. */
export async function tries(key: string, max: number, ms: number,
  now?: number): Promise<number> {
  return (await current()).hit(key, max, ms, now);
}
