// What the file Store writes down and plays back. A write that
// succeeded is one record: its name, its arguments, and the instant
// the Clock gave when the call needed one. Playing the records of a
// client again, in order, through the in-memory Store gives back the
// same records, versions, leases and counters, because that Store is
// the one that decided them the first time.
import {
  marketingUpgradeStored, type MarketingCapabilities,
  type MarketingStore,
} from "@payroll/marketing/marketing";
import {
  marketingStoredRefusal, marketingUpgradeStored,
} from "@payroll/marketing/marketing";

/** The writes made through the plain operations, after the client. */
export const PLAIN = ["create", "replace", "remove", "leaseDue",
  "returnLease", "expireLeases"] as const;
/** The writes made with a capability and the Clock. */
export const LEASES = ["acquireRunLease", "renewRunLease",
  "releaseRunLease"] as const;

/** One write that succeeded. */
export type Op = {
  op: string; args: unknown[]; at?: string; cap?: "worker" | "run" | "billing";
};

/** The capabilities a replay uses; the host's own. */
export type ReplayCaps = Pick<MarketingCapabilities,
  "worker" | "run" | "billing">;

/** Which capability a caller held, by kind. */
export function capKind(
  caps: ReplayCaps, cap: unknown,
): "worker" | "run" | "billing" | undefined {
  return (["worker", "run", "billing"] as const)
    .find((k) => caps[k] === cap);
}

type Pin = <T>(at: string | undefined, fn: () => Promise<T>) => Promise<T>;

/** Plays one write again; returns the store's answer. */
type Played = { ok: boolean; code?: string; message?: string };

export async function play(
  mem: MarketingStore, caps: ReplayCaps, pin: Pin, client: string, o: Op,
): Promise<Played> {
  // a journalled write is read back the way any stored record is
  let args = o.args;
  if (o.cap === undefined && (o.op === "create" || o.op === "replace")) {
    const [collection, value, ...rest] = args as [string, unknown];
    const why = marketingStoredRefusal(collection, value);
    if (why) return Promise.resolve({ ok: false, message: why });
    args = [collection, marketingUpgradeStored(collection, value), ...rest];
  }
  const m = mem as unknown as Record<string, (...a: unknown[]) =>
    Promise<Played>>;
  // a record written in a shape since removed is played as it is read
  const args = o.op === "create" || o.op === "replace"
    ? [o.args[0], marketingUpgradeStored(String(o.args[0]), o.args[1]),
      ...o.args.slice(2)] : o.args;
  const call = (): Promise<Played> => {
    if (o.op === "issueInvoiceNumber") {
      return m[o.op]!(caps.billing, ...args);
    }
    if (o.cap !== undefined) return m[o.op]!(caps[o.cap], client, ...args);
    return m[o.op]!(client, ...args);
  };
  return pin(o.at, call);
}
