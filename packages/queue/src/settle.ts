// What a finished run leaves behind is never lost to a database that is
// away or will not take it: it is held here and tried again, in one
// transaction, so it is applied once and the unit is never run again.
// A database that does not answer is asked again in moments. An end it
// refuses is tried on a slow clock, holds no slot meanwhile, and gets
// the team's row at the third miss.
import type { SqlRunner } from "@payroll/marketing-host-pg";
import { heartbeat } from "./lease";
import { QUEUE_DEFAULTS, type Clock, type QueueSettings, type Unit } from
  "./types";

export type SettleDeps = { db: SqlRunner; now: Clock;
  settings?: QueueSettings; sleep?: (ms: number) => Promise<void>;
  /** The team's row for a unit that has run and cannot be written; the
   * client is told nothing, the work is done. */
  onStuck?: (u: Unit, cause: string) => Promise<void> };

/** An end still to be written; `attempt` says whether it now is. */
export type Owed = { u: Unit; nextAt: number; renewedAt: number;
  attempt(): Promise<boolean> };

const SOON = 2_000;
const SLOW = [1, 5, 15, 60].map((minutes) => minutes * 60_000);
const TOLD_AT = 3;

const reachable = (db: SqlRunner) => db.query("select 1")
  .then(() => true, () => false);

/** Whether the unit has left this run the way a written end leaves it. */
async function ended(db: SqlRunner, u: Unit) {
  const r = await db.query("select state, lease_losses from queue_units "
    + "where id = $1", [u.id]);
  const row = r.rows[0];
  return !!row && row.state !== "running"
    && Number(row.lease_losses) === u.leaseLosses;
}

/** `write` says false when the unit is no longer this worker's; `after`
 * is told that, once. A try after a failed one renews the lease first,
 * and writes nothing where the lost try had in fact been applied. */
export function owedEnd(d: SettleDeps, u: Unit,
  write: (tx: SqlRunner) => Promise<boolean>,
  after: (written: boolean) => Promise<void>): Owed {
  let tried = false, misses = 0, told = false;
  const apply = () => d.db.transaction(async (tx) => {
    const q = tx as unknown as SqlRunner;
    if (tried && !await heartbeat(q, d.now, u,
      d.settings ?? QUEUE_DEFAULTS) && await ended(q, u)) return true;
    return write(q);
  });
  const missed = async (why: string) => {
    console.error(`[queue] unit ${u.id} (${u.kind}) has run and its end is `
      + `not written yet: ${why}; trying again`);
    if (!await reachable(d.db)) {
      end.nextAt = d.now() + SOON;
      return;
    }
    misses += 1;
    end.nextAt = d.now() + SLOW[Math.min(misses, SLOW.length) - 1]!;
    await d.db.query("update queue_units set end_owed = true where id = $1",
      [u.id]).catch(() => undefined);
    if (misses >= TOLD_AT && !told) {
      told = await Promise.resolve(d.onStuck?.(u, why))
        .then(() => true, () => false);
    }
  };
  const end: Owed = { u, nextAt: 0, renewedAt: d.now(),
    attempt: async () => {
      let written: boolean;
      try { written = await apply(); } catch (e) {
        tried = true;
        await missed(e instanceof Error ? e.message : String(e));
        return false;
      }
      await after(written);
      return true;
    } };
  return end;
}
