// One step, one slot, one runner. A runner takes a step's slot by one
// conditional insert into the host's key-value table: the first caller
// wins, however many hosts share the database, and a slot taken is never
// taken twice. A step that fails leaves its slot taken; the next slot
// (the step's next time) runs it again. The slot is a count of the
// step's own interval, read from the host's clock.
import type { SqlRunner } from "@payroll/marketing-host-pg";

export const slotOf = (ms: number, everyMs: number) =>
  Math.floor(ms / everyMs);

/** True when this owner now holds the step's slot. */
export async function claim(db: SqlRunner, step: string, slot: number,
  owner: string, at: string): Promise<boolean> {
  const r = await db.query("insert into host_kv values ('runner', $1, $2, "
    + "$3) on conflict (area, key) do nothing returning key",
  [`${step}/${slot}`, owner, at]);
  return r.rows.length > 0;
}

/** Notes how a taken slot ended, for the operator's eyes. */
export async function finish(db: SqlRunner, step: string, slot: number,
  owner: string, at: string, result: string): Promise<void> {
  await db.query("update host_kv set value = $3, updated_at = $4 where "
    + "area = 'runner' and key = $1 and value = $2",
  [`${step}/${slot}`, owner, `${owner} ${result}`.slice(0, 500), at]);
}

/** Forgets slots older than a day, so the table stays small. */
export async function sweep(db: SqlRunner, nowMs: number): Promise<void> {
  const old = new Date(nowMs - 86_400_000).toISOString();
  await db.query("delete from host_kv where area = 'runner' and "
    + "updated_at < $1", [old]);
}
