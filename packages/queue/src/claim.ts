// Taking units, fairly. One short transaction decides each claim under
// one advisory lock, so the caps hold however many workers ask; the
// pick itself uses `for update skip locked`, so a row another
// transaction holds is passed over, never waited for.
//
// Order: higher priority first; then the client served longest ago
// (round-robin by client within a priority: each client's turn comes
// once before any client's second); then the oldest unit.
import { randomUUID } from "node:crypto";
import type { SqlQuery, SqlRunner } from "@payroll/marketing-host-pg";
import { COLS } from "./units";
import { unitOf, type Clock, type QueueSettings, type Unit } from
  "./types";
import { QUEUE_DEFAULTS } from "./types";

// Pick, take and note the client's turn in one statement.
const TAKE = `
with run as (
  select client, kind, count(*) n from queue_units
  where state = 'running' and not end_owed group by client, kind),
per_client as (select client, sum(n) n from run group by client),
cand as (
  select distinct on (u.client, u.priority)
    u.id, u.priority, u.client, u.seq
  from queue_units u
  where u.state = 'queued' and u.not_before_ms <= $1
    and coalesce((select n from per_client c where c.client = u.client),
      0) < $2
    and coalesce((select n from run r where r.client = u.client
      and r.kind = u.kind), 0)
      < coalesce(($4::json ->> u.kind)::int, $3)
  order by u.client, u.priority, u.seq),
pick as (
  select c.id from cand c
  left join queue_client_turns t on t.client = c.client
  order by c.priority desc, coalesce(t.last_ms, 0), c.seq
  limit 1),
taken as (
  update queue_units set state = 'running', attempts = attempts + 1,
    end_owed = false,
    lease_token = $5, lease_owner = $6, lease_until_ms = $7,
    started_ms = coalesce(started_ms, $1)
  where id = (select id from queue_units
    where id = (select id from pick) for update skip locked)
  returning ${COLS}),
turn as (
  insert into queue_client_turns select client, $1 from taken
  on conflict (client) do update set last_ms = excluded.last_ms)
select * from taken`;

/** Puts back the units whose worker went silent: once more, then they
 * fail. A worker that comes back later holds a token that no longer
 * matches, so what it reports is refused. */
export async function reclaimLapsed(tx: SqlQuery, now: number,
  retries: number, failed: Unit[] = [], leaseMs = QUEUE_DEFAULTS.leaseMs):
Promise<number> {
  // in one statement, the lapsed leases and the ends nobody has taken (the
  // worker died first, or the handler could not write), left a lease first
  // to whoever ended them
  const r = await tx.query(`with lapsed as (update queue_units set `
    + `state = case when lease_losses < $2 then 'queued' else 'failed' end,`
    + ` lease_losses = lease_losses + 1, lease_token = null, `
    + `lease_owner = null, lease_until_ms = null, not_before_ms = $1, `
    + `finished_ms = case when lease_losses < $2 then null else $1 end, `
    + `last_cause = 'lease-lost', untold_cause = case when lease_losses `
    + `< $2 then null else 'lease-lost' end where state = 'running' `
    + `and lease_until_ms < $1 returning ${COLS}), untold as (update `
    + `queue_units set untold_tries = untold_tries + 1, untold_next_ms = `
    + `$1::float8 + $3::float8 * power(2, least(untold_tries, 8)) where `
    + `id in (select id from queue_units where state = 'failed' and `
    + `untold_cause is not null and coalesce(untold_next_ms, finished_ms + `
    + `$3::float8) <= $1::float8 order by seq limit 20) returning ${COLS}) `
    + `select true lapsed, * from lapsed union all select false, * from `
    + `untold`, [now, retries, leaseMs]);
  failed.push(...r.rows.map(unitOf).filter((u) => u.state === "failed"));
  return r.rows.filter((x) => x.lapsed).length;
}

/** One unit by the caps; when none fits and the settings lend, one
 * more under the lent cap: nobody else waits within their caps (the
 * first pass found none), so a big order may use the idle slots. */
async function takeOne(tx: SqlQuery, t: number, worker: string,
  s: QueueSettings): Promise<Unit | null> {
  const pass = (perClient: number, perKind: number, kinds: object) =>
    tx.query(TAKE, [t, perClient, perKind, JSON.stringify(kinds),
      randomUUID(), worker, t + s.leaseMs]);
  let r = await pass(s.perClient, s.perKind, s.kinds);
  if (!r.rows[0] && s.lendClient && s.lendClient > s.perClient) {
    r = await pass(s.lendClient, s.lendClient, {});
  }
  return r.rows[0] ? unitOf(r.rows[0]) : null;
}

/** Takes up to `n` units for a worker, each with a lease of its own.
 * `lost` is told the units this claim failed for good. */
export async function claim(db: SqlRunner, now: Clock, worker: string,
  n = 1, s: QueueSettings = QUEUE_DEFAULTS,
  lost?: (u: Unit) => Promise<void>): Promise<Unit[]> {
  const failed: Unit[] = [];
  const taken = await db.transaction(async (tx) => {
    await tx.query("select pg_advisory_xact_lock(7102)");
    const t = now();
    await reclaimLapsed(tx, t, s.leaseLossRetries, failed, s.leaseMs);
    const out: Unit[] = [];
    for (let i = 0; i < n; i++) {
      const unit = await takeOne(tx, t, worker, s);
      if (!unit) break;
      out.push(unit);
    }
    return out;
  });
  // an alert that cannot be filed never stops the units taken
  for (const u of failed) await lost?.(u).catch(() => undefined);
  return taken;
}
