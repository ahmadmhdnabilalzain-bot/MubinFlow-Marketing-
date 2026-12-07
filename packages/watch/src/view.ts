// The numbers the console shows, derived from a snapshot. No page
// repeats a sum: it asks here.
import type { HealthSnapshot, Failure, VendorRow, QueueRow } from "./types";

const HOUR = 3_600_000;
const T = (s: string) => Date.parse(s);

export type CauseCount = { cause: string; hour: number; day: number };

/** Failures by cause in the last hour and the last day. */
export function failuresByCause(s: HealthSnapshot): CauseCount[] {
  const now = T(s.at);
  const m = new Map<string, CauseCount>();
  for (const f of s.failures) {
    const age = now - T(f.at);
    if (age < 0 || age > 24 * HOUR) continue;
    const c = m.get(f.cause) ?? { cause: f.cause, hour: 0, day: 0 };
    c.day += 1;
    if (age <= HOUR) c.hour += 1;
    m.set(f.cause, c);
  }
  return [...m.values()].sort((a, b) => b.day - a.day
    || a.cause.localeCompare(b.cause));
}

export type QueueView = QueueRow & { waitedMs: number | null;
  late: boolean };

export function queueView(s: HealthSnapshot): QueueView[] {
  const now = T(s.at);
  return s.queue.map((q) => {
    const waitedMs = q.oldestSince ? now - T(q.oldestSince) : null;
    return { ...q, waitedMs,
      late: waitedMs !== null && q.boundMs !== null
        && waitedMs > q.boundMs };
  });
}

export type Use = "ok" | "near" | "full" | "refusing";
const share = (m: { used: number; limit: number }) =>
  m.limit > 0 ? m.used / m.limit : 0;

/** A vendor's state: refusing beats full beats near (90%). */
export function vendorUse(v: VendorRow, nowIso: string): Use {
  if (v.refusedUntil && T(v.refusedUntil) > T(nowIso)) return "refusing";
  const top = Math.max(share(v.minute), share(v.day));
  return top >= 1 ? "full" : top >= 0.9 ? "near" : "ok";
}

export const percent = (spent: number, budget: number | null):
  number | null => budget && budget > 0
  ? Math.round((spent / budget) * 100) : null;

export type GrantView = { client: string; connector: string;
  expiresAt: string; daysLeft: number };

/** Grants lapsing within `days`, soonest first. */
export function lapsing(s: HealthSnapshot, days = 7): GrantView[] {
  const now = T(s.at);
  return s.grants.map((g) => ({ ...g,
    daysLeft: Math.floor((T(g.expiresAt) - now) / (24 * HOUR)) }))
    .filter((g) => g.daysLeft <= days)
    .sort((a, b) => a.expiresAt.localeCompare(b.expiresAt));
}

/** One client's slice of a snapshot: its failures, spend, grants and
 * daily read. Nothing of another client is carried over. */
export function forClient(s: HealthSnapshot, client: string) {
  const cost = s.costByClient.find((c) => c.name === client) ?? null;
  const failures: Failure[] = s.failures.filter((f) => f.client === client);
  return { client, cost, failures,
    grants: s.grants.filter((g) => g.client === client),
    reads: s.reads.filter((r) => r.client === client) };
}
