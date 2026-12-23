// Where the counts of tries are kept. Memory is the default: one
// process. With the production host the counts go to its Postgres
// (`host_kv`, area "limits"), so every process shares them. Same
// answer from both: 0 when the try is counted, else the seconds to
// wait.
import type { SqlRunner } from "@payroll/marketing-host-pg";
import { marketingPgTries } from "@payroll/marketing-host-pg/try-counter";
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

/** The counts in the production host's database, as the host counts
 * them. */
export function pgStore(db: SqlRunner): LimitStore {
  return { ...marketingPgTries(db),
    clear: async () => {
      await db.query("delete from host_kv where area = $1", [AREA]);
    } };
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
