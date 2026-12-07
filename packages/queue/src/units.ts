// Putting units in the queue, and reading them. A unit with a key that
// is already held answers the unit that holds it: asking twice is safe.
import { MarketingClientId } from "@payroll/contract";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import { PRIORITY, unitOf, type Clock, type NewUnit, type Unit } from
  "./types";

const COLS = "id, client, kind, priority, unique_key, payload, state, "
  + "not_before_ms, created_ms, attempts, lease_losses, lease_token, "
  + "lease_owner, lease_until_ms, started_ms, finished_ms, held_reason, "
  + "last_cause, result";
export { COLS };

/** Adds a unit; answers it, and whether it was new. */
export async function enqueue(db: SqlRunner, now: Clock, u: NewUnit):
Promise<{ unit: Unit; created: boolean }> {
  if (!MarketingClientId.safeParse(u.client).success) {
    throw new Error("a unit needs a client");
  }
  const t = now();
  const r = await db.query(`insert into queue_units (id, client, kind, `
    + `priority, unique_key, payload, state, not_before_ms, created_ms) `
    + `values ($1, $2, $3, $4, $5, $6, 'queued', $7, $8) `
    + `on conflict (client, unique_key) where unique_key is not null `
    + `do nothing returning ${COLS}`, [u.id, u.client, u.kind,
    u.priority ?? PRIORITY.normal, u.uniqueKey ?? null,
    JSON.stringify(u.payload ?? null), u.notBeforeMs ?? t, t]);
  if (r.rows[0]) return { unit: unitOf(r.rows[0]), created: true };
  const old = await db.query(`select ${COLS} from queue_units where `
    + `client = $1 and unique_key = $2`, [u.client, u.uniqueKey]);
  return { unit: unitOf(old.rows[0]!), created: false };
}

/** One unit by id, or null. */
export async function getUnit(db: SqlRunner, id: string):
Promise<Unit | null> {
  const r = await db.query(`select ${COLS} from queue_units where id = $1`,
    [id]);
  return r.rows[0] ? unitOf(r.rows[0]) : null;
}

/** Every unit of a client, oldest first. */
export async function unitsOf(db: SqlRunner, client: string):
Promise<Unit[]> {
  const r = await db.query(`select ${COLS} from queue_units where client `
    + `= $1 order by seq`, [client]);
  return r.rows.map(unitOf);
}

/** One unit by the key it was queued under, or null. */
export async function unitByKey(db: SqlRunner, client: string,
  key: string): Promise<Unit | null> {
  const r = await db.query(`select ${COLS} from queue_units where client `
    + `= $1 and unique_key = $2`, [client, key]);
  return r.rows[0] ? unitOf(r.rows[0]) : null;
}

/** The units of a kind whose payload holds `at` at the path `path`
 * (one level: `payload -> a ->> b`), newest first. */
export async function unitsByPayload(db: SqlRunner, client: string,
  kind: string, path: [string, string], value: string): Promise<Unit[]> {
  const r = await db.query(`select ${COLS} from queue_units where client `
    + `= $1 and kind = $2 and (payload::jsonb -> $3 ->> $4) = $5 `
    + `order by seq desc`, [client, kind, path[0], path[1], value]);
  return r.rows.map(unitOf);
}
