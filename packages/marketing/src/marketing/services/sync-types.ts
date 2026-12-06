// What Sync answers with: its closed list of codes, its options and
// the ports it is built over. Sync holds no rule: the engine decides
// what is over budget, what is due and what a level is.
import type {
  MarketingAnswer, MarketingConnector, MarketingPorts, MarketingStore,
} from "../ports";
import type { MarketingSettingsReader } from "./meter-types";

/** Why Sync refused. */
export type MarketingSyncCode =
  | "bad-input" // a field is not in its shape
  | "card-number-refused" // free text could hold a card number
  | "internal-error" // something failed inside; nothing was kept
  | "port-failed" // a port refused what Sync needed of it
  | "no-clock" // the clock is down
  | "busy" // another run holds this client's lease
  | "quota-unknown" // the quota window cannot be read: no read is made
  | "contract-missing" // the contract has no record for this
  | "engine-missing" // the engine has no rule for this
  | "no-protective-class"; // no class carries a protective pause

/** An answer of Sync. */
export type MarketingSyncAnswer<T extends object> =
  MarketingAnswer<T, MarketingSyncCode>;

/** The ports Sync reaches the outside through. The connector is
 * narrowed, in type and at run time, to its reading methods and to
 * `refresh`: Sync never holds a writing method. */
export type MarketingSyncPorts = Pick<MarketingPorts,
  "store" | "clock" | "audit" | "notify" | "files" | "rates">
  & { connector: MarketingSyncConnector };

/** The part of a connector Sync may call. */
export type MarketingSyncConnector = Pick<MarketingConnector,
  "refresh" | "accountState" | "capabilities" | "readSpend"
  | "readResults" | "readInvoices">;

/** The names of the methods Sync may call on a connector. */
export const MARKETING_SYNC_CONNECTOR_METHODS = [
  "refresh", "accountState", "capabilities", "readSpend", "readResults",
  "readInvoices",
] as const;

// ports: missing. The Store's run lease asks for the worker's
// capability, which Sync must never see: the host gives Sync the
// three lease calls instead, with the capability already in hand.
/** The run lease of a client, as the Store gives it, without a
 * capability in the signature. */
export type MarketingSyncLease = {
  acquire: (client: string, input: { owner: string; ttlSeconds: number })
  => ReturnType<MarketingStore["acquireRunLease"]>;
  renew: (client: string, input: { owner: string; ttlSeconds: number })
  => ReturnType<MarketingStore["renewRunLease"]>;
  release: (client: string, input: { owner: string })
  => ReturnType<MarketingStore["releaseRunLease"]>;
};

/** What the host chooses; Sync holds no default of its own. */
export type MarketingSyncOptions = {
  /** Days before a token lapses at which it is refreshed. */
  refreshMarginDays: number;
  /** Dirhams (a `Money` string) of spend above a total or the budget
   * that is let pass before a campaign is paused. */
  spendTolerance: string;
  /** Days after a client leaves that its files are removed. */
  clientLeftDays: number;
  /** The operator's settings (the master's retention period is theirs). */
  settings: MarketingSettingsReader;
  /** The run lease of a client. */
  lease: MarketingSyncLease;
  /** Seconds a run lease is held for a refresh. */
  leaseSeconds?: number;
};
