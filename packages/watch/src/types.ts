// What the operator watches, as data. The queue and the vendor
// counters (part Q) fill a `HealthSnapshot`; nothing here reads a
// client's content, only ids, counts, times and amounts.

/** One kind of queued unit: how many wait, since when, and the bound
 * after which a wait is a fault. */
export type QueueRow = {
  kind: string; depth: number;
  /** The enqueue time of the oldest unit that still waits. */
  oldestSince: string | null;
  /** Milliseconds a unit of this kind may wait; null for no bound. */
  boundMs: number | null;
  /** A person waits for this kind (it outranks background study). */
  personFacing: boolean;
};

export type RunState = "waiting" | "running" | "done" | "failed" | "held";

export type Failure = {
  at: string; client: string; unit: string; kind: string;
  /** A short code, never a message from a client's content. */
  cause: string;
};

/** The use of one window of a vendor's limit. */
export type Meter = { used: number; limit: number };

export type VendorRow = {
  vendor: string;
  /** A label of the key (never the key). */
  key: string;
  /** What `used` counts: "requests", "tokens", "units". */
  unit: string;
  minute: Meter; day: Meter;
  /** The vendor said "slow down" until this time. */
  refusedUntil: string | null;
  /** The rate in force when lowered after a refusal, else null. */
  loweredTo: number | null;
  /** The page the limits were read from and the date. */
  limitsSource: string; limitsReadAt: string;
};

export type CostRow = { name: string; spentAed: number;
  budgetAed: number | null };

export type GrantRow = { client: string; connector: string;
  expiresAt: string };

export type ReadState = "done" | "pending" | "failed" | "not-connected";
export type ReadRow = { client: string; day: string; state: ReadState;
  at: string | null };

/** An order held by the service itself, with its reason (not a queue
 * unit): one row for the owner's Health view. */
export type HeldOrder = { client: string; unit: string; why: string;
  since: string };

export type HealthSnapshot = {
  at: string;
  queue: QueueRow[];
  runs: Record<RunState, number>;
  /** When the oldest run still going started; unset when none is. */
  oldestRunningSince?: string;
  /** Runs finished in the last hour, and how many of them failed. */
  lastHour: { finished: number; failed: number };
  /** Every failure of the last day. */
  failures: Failure[];
  /** Orders the service holds, counted in `runs.held` as well. */
  heldOrders?: HeldOrder[];
  vendors: VendorRow[];
  costByClient: CostRow[];
  costByVendor: CostRow[];
  grants: GrantRow[];
  reads: ReadRow[];
};

/** Why health could not be read. */
export type HealthCode = "not-connected" | "unavailable";
export type HealthAnswer =
  | { ok: true; snapshot: HealthSnapshot }
  | { ok: false; code: HealthCode; message: string };

/** The port part Q supplies (queue depth, runs, vendor counters, cost
 * records, grants, daily reads). The default is scripted. */
export interface HealthPort {
  read(now: string): Promise<HealthAnswer>;
}
