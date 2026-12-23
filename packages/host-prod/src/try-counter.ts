// The counts of tries in the host's database (`host_kv`, area
// "limits"), so every process shares them: one row for a key, locked
// while it is read and written, so two cannot both take the last try.
import type { SqlRunner } from "@payroll/marketing-host-pg";
import type { MarketingTryCounter } from "@payroll/marketing/marketing";

const AREA = "limits";
const KEEP_MS = 2 * 3600_000;

/** 0 when the try is counted, else the seconds to wait. */
export function marketingPgTries(db: SqlRunner): MarketingTryCounter & {
  hit(key: string, max: number, ms: number, now?: number): Promise<number>;
} {
  return {
    async hit(key: string, max: number, ms: number,
      now: number = Date.now()) {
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
  };
}
