// What a finished run leaves behind is never lost to a database that is
// away: it is held here and tried until it is written, in one
// transaction, so it is applied once and the unit is never run again.
import type { SqlRunner } from "@payroll/marketing-host-pg";
import { heartbeat } from "./lease";
import { QUEUE_DEFAULTS, type Clock, type QueueSettings, type Unit } from
  "./types";

export type SettleDeps = { db: SqlRunner; now: Clock;
  settings?: QueueSettings; sleep?: (ms: number) => Promise<void> };

const LONGEST = 5_000;
const pause = (ms: number) => new Promise<void>((f) => setTimeout(f, ms));

/** Whether the unit has left this run the way a written end leaves it. */
async function ended(db: SqlRunner, u: Unit) {
  const r = await db.query("select state, lease_losses from queue_units "
    + "where id = $1", [u.id]);
  const row = r.rows[0];
  return !!row && row.state !== "running"
    && Number(row.lease_losses) === u.leaseLosses;
}

/** Applies `write`, which says false when the unit is no longer this
 * worker's. A try after a failed one renews the lease first, and writes
 * nothing where the lost try had in fact been applied. */
export async function settled(d: SettleDeps, u: Unit,
  write: (tx: SqlRunner) => Promise<boolean>): Promise<boolean> {
  let tried = false;
  for (let wait = 500; ; wait = Math.min(wait * 2, LONGEST)) {
    try {
      return await d.db.transaction(async (tx) => {
        const q = tx as unknown as SqlRunner;
        if (tried && !await heartbeat(q, d.now, u,
          d.settings ?? QUEUE_DEFAULTS) && await ended(q, u)) return true;
        return write(q);
      });
    } catch (e) {
      tried = true;
      console.error(`[queue] unit ${u.id} (${u.kind}) has run and its end `
        + `is not written yet: ${e instanceof Error ? e.message : String(e)}`
        + "; trying again");
      await (d.sleep ?? pause)(wait);
    }
  }
}
