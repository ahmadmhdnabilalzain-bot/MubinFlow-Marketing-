// The health port over the queue's tables and the cost records: queue
// depth for each kind, runs, the vendors' counters, the day's spend,
// grants that lapse and the daily reads. Only ids, counts, times and
// amounts are read; nothing of a client's content.
import type { SqlRunner } from "@payroll/marketing-host-pg";
import { asOperator, gulfDay } from "@payroll/marketing-queue";
import type {
  HealthAnswer, HealthPort, HealthSnapshot,
} from "@payroll/marketing-watch";

/** The dirham's peg to the dollar, for showing a dollar spend in AED. */
export const AED_PER_USD = 3.6725;
const HOUR = 3_600_000;

export type KindBounds = Record<string, { boundMs: number | null;
  personFacing: boolean }>;

const n = (v: unknown) => Number(v ?? 0);
const iso = (ms: unknown) => new Date(n(ms)).toISOString();

type Q = Parameters<Parameters<typeof asOperator>[1]>[0];

async function queueRows(tx: Q, bounds: KindBounds) {
  const r = await tx.query("select kind, count(*) c, min(created_ms) o "
    + "from queue_units where state = 'queued' group by kind order by "
    + "kind");
  return r.rows.map((x) => { const b = bounds[String(x.kind)];
    return { kind: String(x.kind), depth: n(x.c),
      oldestSince: iso(x.o), boundMs: b?.boundMs ?? null,
      personFacing: b?.personFacing ?? false }; });
}

async function runs(tx: Q, now: number) {
  const s = await tx.query("select state, count(*) c from queue_units "
    + "group by state");
  const by = Object.fromEntries(s.rows.map((x) =>
    [String(x.state), n(x.c)]));
  const h = await tx.query("select count(*) f, count(*) filter (where "
    + "state = 'failed') bad from queue_units where finished_ms >= $1",
  [now - HOUR]);
  return { runs: { waiting: by.queued ?? 0, running: by.running ?? 0,
    done: by.done ?? 0, failed: by.failed ?? 0, held: by.held ?? 0 },
  lastHour: { finished: n(h.rows[0]?.f), failed: n(h.rows[0]?.bad) } };
}

/** The scheduling orders held for a reason of their own (no social
 * form): the service files one `schedule-hold` record for each, and
 * clears it when the cause is gone. */
async function heldOrders(tx: Q) {
  const r = await tx.query("select key, value from host_kv where area = "
    + "'svc/schedule-hold' order by key");
  return r.rows.flatMap((x) => {
    const v = JSON.parse(String(x.value)) as { why: string; since: string;
      cleared?: string };
    const [client, ...rest] = String(x.key).split("/");
    return v.cleared ? [] : [{ client: client!, unit:
      `schedule-order:${rest.join("/")}`, why: v.why, since: v.since }];
  });
}

async function failures(tx: Q, now: number) {
  const r = await tx.query("select id, client, kind, finished_ms, "
    + "last_cause from queue_units where state = 'failed' and "
    + "finished_ms >= $1 order by finished_ms desc limit 200",
  [now - 24 * HOUR]);
  return r.rows.map((x) => ({ at: iso(x.finished_ms), client:
    String(x.client), unit: String(x.id), kind: String(x.kind),
  cause: String(x.last_cause ?? "failed").split(":")[0]!.slice(0, 40) }));
}

async function vendors(tx: Q, now: number) {
  const sec = Math.floor(now / 1000);
  const r = await tx.query("select l.vendor, l.key_id, l.dim, l.per_min, "
    + "l.per_day, l.source_url, l.read_on, (select coalesce(sum(amount),"
    + "0) from vendor_usage u where u.vendor = l.vendor and u.key_id = "
    + "l.key_id and u.dim = l.dim and u.sec >= $1) m, (select coalesce("
    + "sum(amount),0) from vendor_usage u where u.vendor = l.vendor and "
    + "u.key_id = l.key_id and u.dim = l.dim and u.sec >= $2) d, "
    + "s.pause_until_ms p, s.until_ms su, s.factor f from vendor_limits "
    + "l left join vendor_slow s on s.vendor = l.vendor and s.key_id = "
    + "l.key_id order by l.vendor, l.key_id, l.dim", [sec - 60, sec - 86400]);
  return r.rows.map((x) => ({ vendor: String(x.vendor),
    key: String(x.key_id), unit: String(x.dim),
    minute: { used: n(x.m), limit: n(x.per_min) },
    day: { used: n(x.d), limit: n(x.per_day) },
    refusedUntil: n(x.p) > now ? iso(x.p) : null,
    loweredTo: n(x.su) > now ? n(x.per_min) * n(x.f) : null,
    limitsSource: String(x.source_url), limitsReadAt: String(x.read_on) }));
}

async function costs(tx: Q, now: number, fallback: number) {
  const r = await tx.query("select s.client, s.spent, s.reserved, "
    + "coalesce(b.daily_micros, null) d from budget_spend s left join "
    + "client_budgets b on b.client = s.client where s.day = $1 order "
    + "by s.client", [gulfDay(now)]);
  const aed = (m: unknown) => n(m) / 1e6 * AED_PER_USD;
  const held = (await tx.query("select distinct u.client, b.daily_micros "
    + "d from queue_units u left join client_budgets b on b.client = "
    + "u.client where u.state = 'held' and u.held_reason like "
    + "'budget:%'")).rows;
  const cap = new Map(held.map((x) => [String(x.client),
    n(x.d ?? fallback)]));
  const rows = new Map(r.rows.map((x) => [String(x.client), x]));
  const names = [...new Set([...rows.keys(), ...cap.keys()])].sort();
  const byClient = names.map((name) => {
    const x = rows.get(name);
    const budget = x?.d === null || x?.d === undefined
      ? cap.get(name) ?? null : n(x.d);
    const used = n(x?.spent) + n(x?.reserved);
    // a client with a unit held for the budget reads as its whole day
    return { name, spentAed: aed(cap.has(name) ? budget : used),
      budgetAed: budget === null ? null : aed(budget) };
  });
  const all = r.rows.reduce((a, x) => a + aed(x.spent), 0);
  return { byClient, byVendor: [{ name: "model", spentAed: all,
    budgetAed: null }] };
}

async function grants(tx: Q) {
  const r = await tx.query("select client, key, record->>'lapsesOn' l "
    + "from records where collection = 'connection' and record->>'state'"
    + " = 'linked' and record->>'lapsesOn' is not null order by client");
  return r.rows.map((x) => ({ client: String(x.client),
    connector: String(x.key).split("/").pop() ?? String(x.key),
    expiresAt: `${x.l}T00:00:00.000Z` }));
}

async function reads(tx: Q, now: number) {
  const r = await tx.query("select client, record->>'day' d, record->>"
    + "'state' s, record->>'readAt' a from records where collection = "
    + "'daily-reading' and record->>'day' >= $1 order by client, key",
  [gulfDay(now - 3 * 24 * HOUR)]);
  return r.rows.map((x) => ({ client: String(x.client), day: String(x.d),
    state: (x.s === "read" ? "done" : "failed") as "done" | "failed",
    at: x.a ? String(x.a) : null }));
}

/** The port. `isolation` reads as the operator role. */
export function healthPort(db: SqlRunner, bounds: KindBounds,
  o: { isolation: boolean; now?: () => number;
    fallbackMicros?: number }): HealthPort {
  const clock = o.now ?? (() => Date.now()); // set by the host
  const run = <T>(f: (tx: Q) => Promise<T>) => o.isolation
    ? asOperator(db, f) : db.transaction(f);
  return { async read(at): Promise<HealthAnswer> {
    const now = Date.parse(at) || clock();
    try {
      const snapshot = await run(async (tx): Promise<HealthSnapshot> => {
        const q = await runs(tx, now);
        const ho = await heldOrders(tx);
        q.runs.held += ho.length;
        const c = await costs(tx, now,
          o.fallbackMicros ?? 20_000_000);
        return { at, queue: await queueRows(tx, bounds), ...q,
          failures: await failures(tx, now), heldOrders: ho,
          vendors: await vendors(tx, now), costByClient: c.byClient,
          costByVendor: c.byVendor, grants: await grants(tx),
          reads: await reads(tx, now) };
      });
      return { ok: true, snapshot };
    } catch (e) {
      return { ok: false, code: "unavailable",
        message: `health could not be read: ${(e as Error).message}`
          .slice(0, 200) };
    }
  } };
}
