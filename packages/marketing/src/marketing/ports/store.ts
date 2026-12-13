// Store: the records of each client. Every read and write names the
// client. Nothing lists across clients except the operator view,
// which says so in its name.
import type {
  MarketingAction, MarketingInvoiceNumber,
} from "@payroll/contract";
import type {
  MarketingBillingCapability, MarketingRunCapability,
  MarketingWorkerCapability,
} from "./capability";
import type { MarketingAnswer } from "./common";
import type {
  MarketingCollection,
  MarketingRecordOf,
} from "./collections";

/** Why the Store refused. */
export type MarketingStoreCode =
  | "invalid-record" // the record fails its contract schema
  | "client-mismatch" // the record belongs to another client
  | "not-found" // no record under that key
  | "exists" // the key is taken (create)
  | "version-mismatch" // the caller's version is not the current one
  | "duplicate-key" // a unique key is already held by another record
  | "lease-lost" // the lease was returned, expired or retaken
  | "transaction-failed" // the step threw; nothing was kept
  | "transaction-timeout" // the step ran too long; nothing was kept
  | "transaction-closed" // a handle used after its transaction ended
  | "reentrant" // a step called the outer store from inside itself
  | "create-only" // replace or remove on a collection written once
  | "not-permitted" // the capability the operation needs is not held
  | "lease-held"; // another owner holds the run lease

/** A record with the version a caller must match to change it. */
export type MarketingVersioned<C extends MarketingCollection> = {
  record: MarketingRecordOf<C>;
  version: number;
};

type R<T extends object> = Promise<MarketingAnswer<T, MarketingStoreCode>>;

/** The reads and writes of one client's records. */
export interface MarketingStoreOps {
  /** Stores a new record; refused if its key exists. */
  create<C extends MarketingCollection>(
    client: string, collection: C, record: unknown,
  ): R<{ version: number }>;
  /** Replaces a record; the caller states the version it read. */
  replace<C extends MarketingCollection>(
    client: string, collection: C, record: unknown, version: number,
  ): R<{ version: number }>;
  /** Reads one record by key. */
  get<C extends MarketingCollection>(
    client: string, collection: C, key: string,
  ): R<MarketingVersioned<C>>;
  /** Lists a client's records of one collection, in key order. */
  list<C extends MarketingCollection>(
    client: string, collection: C,
    filter?: (r: MarketingRecordOf<C>) => boolean,
  ): R<{ records: MarketingVersioned<C>[] }>;
  /** Lists the records of one collection whose key lies from `from`
   * to `to` (both included), in key order, at most `limit` (1 to
   * 1000). Reads those keys only: a key range, never the whole
   * collection. */
  range<C extends MarketingCollection>(
    client: string, collection: C,
    q: { from: string; to: string; limit: number },
  ): R<{ records: MarketingVersioned<C>[] }>;
  /** Reads whole collections of one client at once, as `list` with no
   * filter would each: one round trip in place of one for each.
   * A store without it is read collection by collection. */
  many?(client: string, collections: readonly MarketingCollection[]):
  R<{ byCollection: Record<string,
    (MarketingVersioned<MarketingCollection> & { key: string })[]> }>;
  /** Removes a record; the caller states the version it read. */
  remove(
    client: string, collection: MarketingCollection, key: string,
    version: number,
  ): R<object>;
  /** Takes up to `limit` actions due at or before `now`, each marked
   * leased until `until`, never the same action to two callers. */
  leaseDue(client: string, query: {
    now: string; until: string; limit: number;
  }): R<{ leased: { action: MarketingAction; version: number }[] }>;
  /** Returns a lease, for the caller that holds this version. */
  returnLease(
    client: string, actionId: string, version: number,
  ): R<{ version: number }>;
  /** Returns every lease that ended at or before `now`. */
  expireLeases(client: string, now: string): R<{ expired: string[] }>;
}

/** The invoice number record is the contract's. */
export type { MarketingInvoiceNumber };

/** The run lease of one client for one purpose (`worker` by default;
 * `orchestrator`, `sync`, ...): who runs it, and until when. */
export type MarketingRunLease = {
  client: string; purpose: string; owner: string; expiresAt: string;
};

/** What may take a run lease: the worker's capability or the run
 * capability. */
export type MarketingLeaseCapability =
  MarketingWorkerCapability | MarketingRunCapability;

/** The Store: its operations, transactions and the operator view. */
export interface MarketingStore extends MarketingStoreOps {
  /** Runs `step` on one client's records; all or nothing. A refusal
   * or a throw from `step` leaves nothing behind. */
  transaction<T extends object>(
    client: string,
    step: (tx: MarketingStoreOps) => Promise<
      MarketingAnswer<T, string>>,
  ): Promise<MarketingAnswer<T, string>>;
  /** Takes the run lease of a client for one purpose (default
   * `worker`) for `owner`, for `ttlSeconds` of the Clock's time. Leases
   * of different purposes on one client do not block each other. Refused
   * while another owner's lease of the same purpose is live; the same
   * owner taking it again renews it. */
  acquireRunLease(cap: MarketingLeaseCapability, client: string, input: {
    owner: string; ttlSeconds: number; purpose?: string;
  }): R<{ lease: MarketingRunLease }>;
  /** Extends a live lease for its owner. */
  renewRunLease(cap: MarketingLeaseCapability, client: string, input: {
    owner: string; ttlSeconds: number; purpose?: string;
  }): R<{ lease: MarketingRunLease }>;
  /** Gives a lease up; only its owner may. */
  releaseRunLease(cap: MarketingLeaseCapability, client: string, input: {
    owner: string; purpose?: string;
  }): R<object>;
  /** Issues the next invoice number for an issuer and a year, to a
   * charge, across all clients; a charge has one number, and a second
   * call for it answers the first (`created: false`). */
  issueInvoiceNumber(cap: MarketingBillingCapability, input: {
    issuer: string; year: number; client: string; charge: string;
  }): R<{ invoiceNumber: MarketingInvoiceNumber; created: boolean }>;
  /** The operator's view across clients: the ids that hold records. */
  operatorViewClientIds(): R<{ clients: string[] }>;
}

/** Whether a key range is two keys and a limit from 1 to 1000. */
export function marketingValidRange(q: unknown): q is {
  from: string; to: string; limit: number } {
  const r = q as { from?: unknown; to?: unknown; limit?: unknown };
  return !!r && typeof r.from === "string" && typeof r.to === "string"
    && typeof r.limit === "number" && Number.isInteger(r.limit)
    && r.limit >= 1 && r.limit <= 1000;
}
