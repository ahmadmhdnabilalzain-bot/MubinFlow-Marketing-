// What a worker does with a unit it holds. Every call carries the
// lease token; a call whose token is not the unit's now is refused
// (`false`), so a worker that was thought dead cannot finish a unit
// that another worker took.
import type { SqlRunner } from "@payroll/marketing-host-pg";
import { QUEUE_DEFAULTS, type Clock, type QueueSettings, type Unit } from
  "./types";

const HELD = "id = $1 and lease_token = $2 and state = 'running'";
const CLEAR = "lease_token = null, lease_owner = null, "
  + "lease_until_ms = null";

async function one(db: SqlRunner, set: string, params: unknown[]):
Promise<boolean> {
  const r = await db.query(`update queue_units set ${set} where ${HELD} `
    + `returning id`, params);
  return r.rows.length === 1;
}

/** Renews the lease; false when it was lost. */
export const heartbeat = (db: SqlRunner, now: Clock, u: Unit,
  s: QueueSettings = QUEUE_DEFAULTS) => one(db,
  "lease_until_ms = $3", [u.id, u.leaseToken, now() + s.leaseMs]);

/** The unit is done. */
export const complete = (db: SqlRunner, now: Clock, u: Unit,
  result: unknown) => one(db, `state = 'done', finished_ms = $3, `
  + `result = $4, ${CLEAR}`,
[u.id, u.leaseToken, now(), JSON.stringify(result ?? null)]);

/** The unit failed: tried again after the next delay, or failed for
 * good when the delays are used up or the cause is not worth a retry. */
export const fail = (db: SqlRunner, now: Clock, u: Unit, cause: string,
  retryable: boolean, s: QueueSettings = QUEUE_DEFAULTS) => {
  const delay = s.retryMs[u.attempts - 1];
  if (retryable && delay !== undefined) {
    return one(db, `state = 'queued', not_before_ms = $3, `
      + `last_cause = $4, ${CLEAR}`,
    [u.id, u.leaseToken, now() + delay, cause.slice(0, 300)]);
  }
  return one(db, `state = 'failed', finished_ms = $3, last_cause = $4, `
    + `untold_cause = $4, ${CLEAR}`,
  [u.id, u.leaseToken, now(), cause.slice(0, 300)]);
};

/** Whether the unit's alert is still to be filed; it is marked filed. */
export async function alertOnce(db: SqlRunner, id: string):
Promise<boolean> {
  const r = await db.query("update queue_units set alerted = true where "
    + "id = $1 and not alerted returning id", [id]);
  return r.rows.length === 1;
}

/** The handler has taken the unit's end: it is not told again. */
export async function taken(db: SqlRunner, id: string): Promise<void> {
  await db.query("update queue_units set untold_cause = null where id = $1",
    [id]);
}

/** The unit could not start (a vendor limit): back with its earliest
 * time, and the attempt not counted. Never a failure. */
export const putBack = (db: SqlRunner, u: Unit, atMs: number,
  why: string) => one(db, `state = 'queued', not_before_ms = $3, `
  + `attempts = attempts - 1, last_cause = $4, ${CLEAR}`,
[u.id, u.leaseToken, atMs, why.slice(0, 300)]);

/** The unit waits for the operator, and says why. */
export const hold = (db: SqlRunner, u: Unit, why: string) => one(db,
  `state = 'held', attempts = attempts - 1, held_reason = $3, `
  + `last_cause = $3, ${CLEAR}`, [u.id, u.leaseToken, why.slice(0, 300)]);

/** The operator lets a held unit go. */
export async function releaseHeld(db: SqlRunner, now: Clock, id: string):
Promise<boolean> {
  const r = await db.query("update queue_units set state = 'queued', "
    + "held_reason = null, not_before_ms = $2 where id = $1 and state = "
    + "'held' returning id", [id, now()]);
  return r.rows.length === 1;
}
