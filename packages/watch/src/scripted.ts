// The scripted source: the default until part Q's queue and counters
// are joined, and the day the browser tests look at. Made-up clients
// only.
import type { HealthAnswer, HealthPort, HealthSnapshot } from "./types";

export function scriptedPort(
  make: (now: string) => HealthSnapshot): HealthPort {
  return { read: async (now) => ({ ok: true, snapshot: make(now) }) };
}

/** Health that says it is not joined. */
export const unjoinedHealth: HealthPort = {
  read: async (): Promise<HealthAnswer> => ({ ok: false,
    code: "not-connected",
    message: "The queue and the vendor counters are not joined yet." }),
};

const ago = (now: string, ms: number) =>
  new Date(Date.parse(now) - ms).toISOString();
const ahead = (now: string, ms: number) => ago(now, -ms);
const MIN = 60_000, HOUR = 3_600_000, DAY = 86_400_000;

const LIMITS = "https://example.test/vendor-limits (made up)";

/** A quiet day: nothing waits past its bound, nothing is refused. */
export function quietDay(now: string): HealthSnapshot {
  return { at: now,
    queue: [
      { kind: "agent-run", depth: 4, oldestSince: ago(now, 2 * MIN),
        boundMs: 10 * MIN, personFacing: true },
      { kind: "study", depth: 12, oldestSince: ago(now, 40 * MIN),
        boundMs: 6 * HOUR, personFacing: false }],
    runs: { waiting: 16, running: 6, done: 310, failed: 3, held: 0 },
    lastHour: { finished: 60, failed: 1 },
    failures: [{ at: ago(now, 3 * HOUR), client: "demo-bakery",
      unit: "unit-0041", kind: "agent-run", cause: "vendor-timeout" }],
    vendors: [{ vendor: "model-provider", key: "key-a", unit: "tokens",
      minute: { used: 120_000, limit: 400_000 },
      day: { used: 3_000_000, limit: 20_000_000 }, refusedUntil: null,
      loweredTo: null, limitsSource: LIMITS, limitsReadAt: "2026-12-07" }],
    costByClient: [{ name: "demo-bakery", spentAed: 12.5,
      budgetAed: 40 }, { name: "demo-florist", spentAed: 9,
      budgetAed: 40 }],
    costByVendor: [{ name: "model-provider", spentAed: 21.5,
      budgetAed: 400 }],
    grants: [{ client: "demo-bakery", connector: "meta",
      expiresAt: ahead(now, 40 * DAY) }],
    reads: [
      { client: "demo-bakery", day: now.slice(0, 10), state: "done",
        at: ago(now, 5 * HOUR) },
      { client: "demo-florist", day: now.slice(0, 10), state: "done",
        at: ago(now, 5 * HOUR) }] };
}

/** A hard day: one vendor refusing, one client past its budget, a
 * person-facing unit past its bound, failures by cause, grants that
 * lapse, a daily read that failed. */
export function scriptedDay(now: string): HealthSnapshot {
  const base = quietDay(now);
  const failures = [
    ...Array.from({ length: 7 }, (_, i) => ({
      at: ago(now, (5 + i * 6) * MIN), client: "demo-garage",
      unit: `unit-01${i}`, kind: "agent-run",
      cause: "vendor-refused" })),
    { at: ago(now, 20 * MIN), client: "demo-bakery", unit: "unit-0150",
      kind: "agent-run", cause: "tool-error" },
    { at: ago(now, 6 * HOUR), client: "demo-florist", unit: "unit-0090",
      kind: "study", cause: "vendor-timeout" }];
  return { ...base,
    queue: [{ kind: "agent-run", depth: 38, oldestSince: ago(now,
      25 * MIN), boundMs: 10 * MIN, personFacing: true },
    { kind: "study", depth: 120, oldestSince: ago(now, 2 * HOUR),
      boundMs: 6 * HOUR, personFacing: false }],
    runs: { waiting: 158, running: 12, done: 402, failed: 9, held: 2 },
    lastHour: { finished: 30, failed: 8 }, failures,
    vendors: [{ ...base.vendors[0]!, key: "key-a",
      minute: { used: 400_000, limit: 400_000 },
      day: { used: 19_000_000, limit: 20_000_000 },
      refusedUntil: ahead(now, 12 * MIN), loweredTo: 200_000 },
    { vendor: "media-generator", key: "key-b", unit: "units",
      minute: { used: 30, limit: 60 }, day: { used: 700, limit: 2000 },
      refusedUntil: null, loweredTo: null, limitsSource: LIMITS,
      limitsReadAt: "2026-12-07" }],
    costByClient: [{ name: "demo-bakery", spentAed: 38, budgetAed: 40 },
      { name: "demo-florist", spentAed: 9, budgetAed: 40 },
      { name: "demo-garage", spentAed: 46, budgetAed: 40 }],
    costByVendor: [{ name: "model-provider", spentAed: 330,
      budgetAed: 400 }, { name: "media-generator", spentAed: 120,
      budgetAed: 300 }],
    grants: [{ client: "demo-bakery", connector: "meta",
      expiresAt: ahead(now, 3 * DAY) },
    { client: "demo-garage", connector: "google",
      expiresAt: ahead(now, 5 * HOUR) },
    { client: "demo-florist", connector: "x",
      expiresAt: ahead(now, 60 * DAY) }],
    reads: [{ client: "demo-bakery", day: now.slice(0, 10),
      state: "done", at: ago(now, 5 * HOUR) },
    { client: "demo-florist", day: now.slice(0, 10), state: "pending",
      at: null },
    { client: "demo-garage", day: now.slice(0, 10), state: "failed",
      at: ago(now, 4 * HOUR) }] };
}
