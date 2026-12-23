// A vendor's limits, kept across workers. A limit is data: for a
// vendor and a key, an amount a minute and a day for each dimension
// (requests, input tokens, ...), with the page it was read from and the
// date. What is taken is counted in one-second buckets in the database,
// so every worker sees one counter. A request that would pass a limit
// is refused with the time it may be made; what a vendor's own "slow
// down" said lowers the rate for a while.
import type { SqlRunner } from "@payroll/marketing-host-pg";
import type { Clock } from "./types";

/** One vendor limit as data. */
export type LimitRow = {
  vendor: string; keyId: string; dim: string;
  perMin: number | null; perDay: number | null;
  sourceUrl: string; readOn: string;
};

/** What is wanted, by dimension. */
export type Want = Record<string, number>;

export type Reserved = { ok: true; sec: number; want: Want }
| { ok: false; atMs: number; why: string; impossible?: boolean };

const MIN = 60, DAY = 86_400;

/** Stores limit rows (replacing the same vendor, key and dimension). */
export async function setLimits(db: SqlRunner, rows: LimitRow[]) {
  for (const r of rows) {
    await db.query("insert into vendor_limits values ($1,$2,$3,$4,$5,$6,"
      + "$7) on conflict (vendor, key_id, dim) do update set per_min = "
      + "excluded.per_min, per_day = excluded.per_day, source_url = "
      + "excluded.source_url, read_on = excluded.read_on",
    [r.vendor, r.keyId, r.dim, r.perMin, r.perDay, r.sourceUrl, r.readOn]);
  }
}

/** When `need` more fits under `limit`, given buckets `[sec, amount]`
 * ascending that stay `win` seconds. Null: never, it exceeds the limit
 * alone. */
export function whenFree(buckets: [number, number][], need: number,
  limit: number, win: number): number | null {
  if (need > limit) return null;
  let total = buckets.reduce((a, [, x]) => a + x, 0);
  for (const [sec, x] of buckets) {
    if (total + need <= limit) break;
    total -= x;
    if (total + need <= limit) return (sec + win) * 1000;
  }
  return 0;
}

type Row = Record<string, unknown>;
type Seen = { slow: Row | null; limits: Row[]; usage: Row[] };

/** The slow-down row, the limit rows and the day's usage buckets of a
 * vendor and key, read in one statement. */
async function seen(q: SqlRunner, v: string, k: string, from: number):
Promise<Seen> {
  const r = await q.query("select (select row_to_json(s) from "
    + "vendor_slow s where vendor = $1 and key_id = $2) as slow, "
    + "(select coalesce(json_agg(l), '[]'::json) from vendor_limits l "
    + "where vendor = $1 and key_id = $2) as limits, (select "
    + "coalesce(json_agg(json_build_object('dim', dim, 'sec', sec, "
    + "'amount', amount) order by sec), '[]'::json) from vendor_usage "
    + "where vendor = $1 and key_id = $2 and sec > $3) as usage",
  [v, k, from]);
  const row = r.rows[0] ?? {};
  const j = (x: unknown) => typeof x === "string" ? JSON.parse(x) : x;
  return { slow: (j(row.slow) ?? null) as Row | null,
    limits: (j(row.limits) ?? []) as Row[],
    usage: (j(row.usage) ?? []) as Row[] };
}

function slowFactor(row: Row | null, now: number):
{ factor: number; pauseMs: number } {
  if (!row) return { factor: 1, pauseMs: 0 };
  return { factor: Number(row.until_ms) > now ? Number(row.factor) : 1,
    pauseMs: Number(row.pause_until_ms) > now
      ? Number(row.pause_until_ms) : 0 };
}

const bucketsOf = (usage: Row[], d: string, from: number):
[number, number][] => usage.filter((x) => String(x.dim) === d
  && Number(x.sec) > from).map((x) => [Number(x.sec), Number(x.amount)]);

/** When every limit row has room for `want`: 0 for now, a time to come
 * back, or null with a reason when a request alone is over a limit. */
function roomAt(vendor: string, want: Want, factor: number, sec: number,
  s: Seen): { at: number; why: string } | { never: string } {
  let at = 0, why = "";
  for (const l of s.limits) {
    const need = want[String(l.dim)];
    if (!need) continue;
    for (const [col, win] of [["per_min", MIN], ["per_day", DAY]] as
      const) {
      if (l[col] === null) continue;
      const b = bucketsOf(s.usage, String(l.dim), sec - win);
      const free = whenFree(b, need, Number(l[col]) * factor, win);
      if (free === null) return { never: `${vendor} ${l.dim}: ${need} `
        + `is over the ${col} limit` };
      if (free > at) { at = free; why = `${vendor} ${l.dim} ${col}`; }
    }
  }
  return { at, why };
}

/** Takes `want` from the counter, or says when it may be taken. A
 * vendor and key with no limit row are not limited (`limitsKnown`
 * tells the operator which have none). */
export async function reserve(db: SqlRunner, now: Clock, vendor: string,
  keyId: string, want: Want): Promise<Reserved> {
  return db.transaction(async (tx) => {
    const q = tx as unknown as SqlRunner;
    await tx.query("select pg_advisory_xact_lock(hashtext($1))",
      [`limit:${vendor}:${keyId}`]);
    const t = now(), sec = Math.floor(t / 1000);
    const read = await seen(q, vendor, keyId, sec - DAY);
    const slow = slowFactor(read.slow, t);
    if (slow.pauseMs) return { ok: false, atMs: slow.pauseMs,
      why: `${vendor} asked to slow down` };
    const room = roomAt(vendor, want, slow.factor, sec, read);
    if ("never" in room) return { ok: false, atMs: 0, impossible: true,
      why: room.never };
    if (room.at > 0) return { ok: false, atMs: Math.max(room.at, t + 1000),
      why: room.why };
    const dims = Object.keys(want);
    if (dims.length) {
      await tx.query("insert into vendor_usage select $1, $2, d, $3, a "
        + "from unnest($4::text[], $5::double precision[]) as x(d, a) on "
        + "conflict (vendor, key_id, dim, sec) do update set amount = "
        + "vendor_usage.amount + excluded.amount",
      [vendor, keyId, sec, dims, dims.map((d) => want[d]!)]);
    }
    return { ok: true, sec, want };
  });
}

/** Gives back what a reservation did not use. */
export async function refund(db: SqlRunner, vendor: string, keyId: string,
  sec: number, give: Want): Promise<void> {
  const dims = Object.keys(give).filter((d) => give[d]! > 0);
  if (!dims.length) return;
  await db.query("update vendor_usage u set amount = greatest(u.amount - "
    + "x.a, 0) from unnest($4::text[], $5::double precision[]) as x(d, a) "
    + "where u.vendor = $1 and u.key_id = $2 and u.dim = x.d and u.sec = "
    + "$3", [vendor, keyId, sec, dims, dims.map((d) => give[d]!)]);
}

/** A vendor's "slow down" (429, or a retry-after): the rate is halved
 * for each answer in ten minutes, to a tenth, and nothing is taken
 * before the vendor's own retry-after. */
export async function slowDown(db: SqlRunner, now: Clock, vendor: string,
  keyId: string, retryAfterSec?: number): Promise<void> {
  const t = now();
  await db.query("insert into vendor_slow values ($1,$2,0.5,$3,$4,1) on "
    + "conflict (vendor, key_id) do update set hits = case when "
    + "vendor_slow.until_ms > $5 then vendor_slow.hits + 1 else 1 end, "
    + "factor = greatest(0.1, power(0.5, case when vendor_slow.until_ms > "
    + "$5 then vendor_slow.hits + 1 else 1 end)), until_ms = $3, "
    + "pause_until_ms = greatest(vendor_slow.pause_until_ms, $4)",
  [vendor, keyId, t + 600_000, t + (retryAfterSec ?? 0) * 1000, t]);
}

/** The vendors and dimensions that have no limit figure yet. */
export async function limitsKnown(db: SqlRunner): Promise<LimitRow[]> {
  const r = await db.query("select * from vendor_limits order by vendor, "
    + "key_id, dim");
  return r.rows.map((x) => ({ vendor: String(x.vendor),
    keyId: String(x.key_id), dim: String(x.dim),
    perMin: x.per_min === null ? null : Number(x.per_min),
    perDay: x.per_day === null ? null : Number(x.per_day),
    sourceUrl: String(x.source_url), readOn: String(x.read_on) }));
}

/** Drops buckets older than a day; call now and then. */
export async function pruneUsage(db: SqlRunner, now: Clock) {
  await db.query("delete from vendor_usage where sec < $1",
    [Math.floor(now() / 1000) - DAY - 60]);
}
