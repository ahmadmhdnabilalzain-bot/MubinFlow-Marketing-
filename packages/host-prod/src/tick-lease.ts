// The service tick runs on one host at a time, across restarts and hosts
// (a lease row in PostgreSQL that lapses when its holder dies), and the
// team is told when no tick has finished for two periods (LEDGER 4qp).
// Missed ticks are not replayed: the next one takes up what is due, once.
import { randomUUID } from "node:crypto";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import type { ProdHost } from "./build";
import { idFrom, logError } from "./error-log";
import type { RunnerStep } from "./runner-steps";

export const PERIOD_MS = 5 * 60_000;
/** A holder that stops renewing loses the lease after this long. */
export const LEASE_MS = 2 * 60_000;
/** A tick still holding the lease after this long is taken as hung. */
export const HUNG_MS = 60 * 60_000;

const put = (db: SqlRunner, key: string, value: string, at: string) =>
  db.query("insert into host_kv values ('lease', $1, $2, $3) on conflict "
    + "(area, key) do update set value = excluded.value, updated_at = "
    + "excluded.updated_at", [key, value, at]);

const row = async (db: SqlRunner, key: string) => (await db.query(
  "select value from host_kv where area = 'lease' and key = $1", [key]))
  .rows[0]?.value as string | undefined;

/** Free, lapsed or already ours: held for LEASE_MS from `now`. Each
 * write is conditional, so of two that saw it free only one wins. */
async function take(db: SqlRunner, owner: string, now: number) {
  const held = await row(db, "tick-until");
  const until = `${new Date(now + LEASE_MS).toISOString()} ${owner}`;
  if (held === undefined) {
    const first = await db.query("insert into host_kv values ('lease', "
      + "'tick-until', $1, $2) on conflict (area, key) do nothing "
      + "returning key", [until, new Date(now).toISOString()]);
    return first.rows.length > 0;
  }
  const [end, holder] = held.split(" ");
  if (holder !== owner && Date.parse(end!) > now) return false;
  const next = await db.query("update host_kv set value = $1 where area = "
    + "'lease' and key = 'tick-until' and value = $2 returning key",
  [until, held]);
  return next.rows.length > 0;
}

/** Lapses the lease, only while it is still this holder's: a holder
 * that stalled and lost it leaves the next one's alone. */
const release = (db: SqlRunner, owner: string, at: string) => db.query(
  "update host_kv set value = $1, updated_at = $2 where area = 'lease' "
  + "and key = 'tick-until' and value like $3",
  [`${new Date(0).toISOString()} ${owner}`, at, `% ${owner}`]);

/** Runs `run` only while this host holds the lease; null when another
 * does. A finished run is noted for the watch. */
export function oneAtATime(h: ProdHost, name: string) {
  // a process id repeats across containers, so it is not enough
  const owner = `${name}-${randomUUID().slice(0, 8)}`;
  return async <T>(run: () => Promise<T>): Promise<T | null> => {
    if (!await take(h.db, owner, h.time.ms())) return null;
    let renewing: Promise<unknown> = Promise.resolve();
    const renew = setInterval(() => {
      renewing = take(h.db, owner, h.time.ms()).catch(() => undefined);
    }, LEASE_MS / 3);
    try {
      const out = await run();
      await put(h.db, "tick-done", h.time.iso(), h.time.iso());
      return out;
    } finally {
      clearInterval(renew);
      // a renewal on its way must not take the lease back after this
      await renewing;
      await release(h.db, owner, h.time.iso());
    }
  };
}

async function tell(h: ProdHost, since: string, to: string | undefined) {
  const text = `No service tick has finished since ${since}. Timed work `
    + "(silence approvals, posts, agent steps) is waiting. Check the worker.";
  logError(new Error(text), { correlationId: idFrom("tick-watch", since),
    ts: h.time.iso() });
  if (!to) return "logged only: MARKETING_OPERATIONS_EMAIL is not set";
  // one mail for each silence: the id carries the last tick
  await h.db.query("insert into host_kv values ('outbox', $1, $2, $3) on "
    + "conflict (area, key) do nothing", [`tick-silent/${since}`,
    JSON.stringify({ to, subject: "The service has stopped ticking",
      en: text, reason: "team-alert" }), h.time.iso()]);
  return "team told";
}

/** The runner's step that watches the service tick. */
export function tickWatchStep(h: ProdHost,
  env: Record<string, string | undefined> = process.env): RunnerStep {
  return { id: "tick-watch", everyMs: PERIOD_MS, run: async () => {
    const now = h.time.ms();
    const held = await row(h.db, "tick-until");
    const running = !!held && Date.parse(held.split(" ")[0]!) > now;
    let since = await row(h.db, "tick-done")
      ?? await row(h.db, "watch-since");
    if (!since) {
      since = h.time.iso();
      await put(h.db, "watch-since", since, since);
    }
    // a long tick still renewing its lease is alive, up to a point
    if (running && now - Date.parse(since) <= HUNG_MS) return "running";
    return !running && now - Date.parse(since) <= 2 * PERIOD_MS ? "ticking"
      : tell(h, since, env["MARKETING_OPERATIONS_EMAIL"]);
  } };
}
