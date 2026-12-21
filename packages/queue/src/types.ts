// What the queue speaks of. Times are milliseconds; money is millionths
// of a US dollar, whole numbers, as the runner records it.
export type UnitState = "queued" | "running" | "done" | "failed" | "held";

/** A unit as the queue keeps it. */
export type Unit = {
  id: string; client: string; kind: string; priority: number;
  uniqueKey: string | null; payload: unknown; state: UnitState;
  notBeforeMs: number; createdMs: number; attempts: number;
  leaseLosses: number; leaseToken: string | null;
  leaseOwner: string | null; leaseUntilMs: number | null;
  startedMs: number | null; finishedMs: number | null;
  heldReason: string | null; lastCause: string | null; result: unknown;
};

/** Priorities: what a person waits for outranks background study. */
export const PRIORITY = { background: 1, normal: 3, person: 6 } as const;

/** What a caller gives to put a unit in the queue. */
export type NewUnit = {
  id: string; client: string; kind: string; priority?: number;
  uniqueKey?: string; payload?: unknown; notBeforeMs?: number;
};

/** The caps on units running at once, and the retry rules. */
export type QueueSettings = {
  /** Running at once for one client, all kinds. */
  perClient: number;
  /** Running at once for one client of one kind; `kinds` overrides. */
  perKind: number; kinds: Record<string, number>;
  /** Where nothing else waits within its caps, one client may run up
   * to this many at once (all kinds); unset, the caps are hard. */
  lendClient?: number;
  /** Milliseconds a lease lasts without a heartbeat. */
  leaseMs: number;
  /** A failed unit is tried again after these delays; then it fails. */
  retryMs: number[];
  /** How many times a lost lease puts a unit back: once more. */
  leaseLossRetries: number;
};

export const QUEUE_DEFAULTS: Readonly<QueueSettings> = {
  perClient: 6, perKind: 4, kinds: {}, leaseMs: 120_000,
  retryMs: [60_000, 900_000], leaseLossRetries: 1,
};

export type Clock = () => number;

/** The Gulf date of an instant (UTC+4, no summer time). */
export function gulfDay(ms: number): string {
  return new Date(ms + 4 * 3_600_000).toISOString().slice(0, 10);
}

export function unitOf(r: Record<string, unknown>): Unit {
  const n = (v: unknown) => v === null || v === undefined ? null : Number(v);
  const s = (v: unknown) => v === null || v === undefined ? null : String(v);
  const j = (v: unknown) => typeof v === "string" ? JSON.parse(v) : v;
  return { id: String(r.id), client: String(r.client),
    kind: String(r.kind), priority: Number(r.priority),
    uniqueKey: s(r.unique_key), payload: j(r.payload),
    state: String(r.state) as UnitState,
    notBeforeMs: Number(r.not_before_ms), createdMs: Number(r.created_ms),
    attempts: Number(r.attempts), leaseLosses: Number(r.lease_losses),
    leaseToken: s(r.lease_token), leaseOwner: s(r.lease_owner),
    leaseUntilMs: n(r.lease_until_ms), startedMs: n(r.started_ms),
    finishedMs: n(r.finished_ms), heldReason: s(r.held_reason),
    lastCause: s(r.last_cause), result: j(r.result) ?? null };
}
