// Taking units, fairly. One short transaction decides each claim under
// one advisory lock, so the caps hold however many workers ask; the
// pick itself uses `for update skip locked`, so a row another
// transaction holds is passed over, never waited for.
//
// Order: higher priority first; then each client's first waiting unit
// before any client's second (round-robin within a priority); then the
// client served longest ago; then the oldest unit.
import { randomUUID } from "node:crypto";
import type { SqlQuery, SqlRunner } from "@payroll/marketing-host-pg";
import { COLS } from "./units";
import { unitOf, type Clock, type QueueSettings, type Unit } from
  "./types";
import { QUEUE_DEFAULTS } from "./types";

const PICK = `
with run as (
  select client, kind, count(*) n from queue_units
  where state = 'running' group by client, kind),
per_client as (select client, sum(n) n from run group by client),
cand as (
  select u.id, u.priority, u.client, u.seq,
    row_number() over (partition by u.client, u.priority
      order by u.seq) rn
  from queue_units u
  where u.state = 'queued' and u.not_before_ms <= $1
    and coalesce((select n from per_client c where c.client = u.client),
      0) < $2
    and coalesce((select n from run r where r.client = u.client
      and r.kind = u.kind), 0)
      < coalesce(($4::json ->> u.kind)::int, $3))
select c.id from cand c
left join queue_client_turns t on t.client = c.client
order by c.priority desc, c.rn, coalesce(t.last_ms, 0), c.seq
limit 1`;

/** Puts back the units whose worker went silent: once more, then they
 * fail. A worker that comes back later holds a token that no longer
 * matches, so what it reports is refused. */
export async function reclaimLapsed(tx: SqlQuery, now: number,
  retries: number): Promise<number> {
  const r = await tx.query(`update queue_units set `
    + `state = case when lease_losses < $2 then 'queued' else 'failed' end,`
    + ` lease_losses = lease_losses + 1, lease_token = null, `
    + `lease_owner = null, lease_until_ms = null, not_before_ms = $1, `
    + `finished_ms = case when lease_losses < $2 then null else $1 end, `
    + `last_cause = 'lease-lost' where state = 'running' `
    + `and lease_until_ms < $1 returning id`, [now, retries]);
  return r.rows.length;
}

/** Takes up to `n` units for a worker, each with a lease of its own. */
export async function claim(db: SqlRunner, now: Clock, worker: string,
  n = 1, s: QueueSettings = QUEUE_DEFAULTS): Promise<Unit[]> {
  return db.transaction(async (tx) => {
    await tx.query("select pg_advisory_xact_lock(7102)");
    const t = now();
    await reclaimLapsed(tx, t, s.leaseLossRetries);
    const out: Unit[] = [];
    for (let i = 0; i < n; i++) {
      const p = await tx.query(PICK, [t, s.perClient, s.perKind,
        JSON.stringify(s.kinds)]);
      const id = p.rows[0]?.id;
      if (typeof id !== "string") break;
      const u = await tx.query(`update queue_units set state = 'running', `
        + `attempts = attempts + 1, lease_token = $2, lease_owner = $3, `
        + `lease_until_ms = $4, started_ms = coalesce(started_ms, $5) `
        + `where id = (select id from queue_units where id = $1 `
        + `for update skip locked) returning ${COLS}`,
      [id, randomUUID(), worker, t + s.leaseMs, t]);
      if (!u.rows[0]) continue;
      const unit = unitOf(u.rows[0]);
      await tx.query("insert into queue_client_turns values ($1, $2) "
        + "on conflict (client) do update set last_ms = excluded.last_ms",
      [unit.client, t]);
      out.push(unit);
    }
    return out;
  });
}
