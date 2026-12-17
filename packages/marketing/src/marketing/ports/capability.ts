// Who may act. A writing operation of a connector takes a worker
// capability, a charge takes a billing capability, opening or
// forgetting a secret takes an adapter capability, and linking takes a
// link capability. Only `marketingMintCapabilities` makes one; the
// package index does not export it, and only the host factory calls
// it, once for each host.
import type { MarketingAnswer } from "./common";
import { marketingOk, marketingRefuse } from "./common";

const worker: unique symbol = Symbol("marketing-worker");
const billing: unique symbol = Symbol("marketing-billing");
const adapter: unique symbol = Symbol("marketing-adapter");
const linking: unique symbol = Symbol("marketing-link");
const running: unique symbol = Symbol("marketing-run");

/** Held by the action worker alone: it may call a writing operation. */
export type MarketingWorkerCapability = {
  readonly [worker]: true;
};
/** Held by billing alone: it may charge (never refund). */
export type MarketingBillingCapability = {
  readonly [billing]: true;
};
/** Held by an adapter: it may open and forget secrets for its purposes. */
export type MarketingAdapterCapability = {
  readonly [adapter]: true;
  readonly purposes: readonly string[];
};
/** Held by the linking service alone: it may link, refresh, unlink. */
export type MarketingLinkCapability = {
  readonly [linking]: true;
};

/** Held by the orchestrator and Sync: it may take a run lease and
 * nothing else. It writes to no platform. */
export type MarketingRunCapability = {
  readonly [running]: true;
};

/** The five capabilities, kept apart for the services given them. */
export type MarketingCapabilities = {
  readonly worker: MarketingWorkerCapability;
  readonly billing: MarketingBillingCapability;
  readonly adapter: MarketingAdapterCapability;
  readonly link: MarketingLinkCapability;
  readonly run: MarketingRunCapability;
};

const minted = new WeakSet<object>();
const owners = new WeakSet<object>();

/** Mints the capabilities for one host. A second call for the same
 * owner is refused. Only the host factory calls this. */
export function marketingMintCapabilities(
  owner: object, purposes: readonly string[],
): MarketingAnswer<{ capabilities: MarketingCapabilities },
  "already-minted"> {
  if (owners.has(owner)) {
    return marketingRefuse("already-minted",
      "this host has its capabilities already");
  }
  owners.add(owner);
  const w = Object.freeze({ [worker]: true as const });
  const b = Object.freeze({ [billing]: true as const });
  const a = Object.freeze({
    [adapter]: true as const, purposes: Object.freeze([...purposes]),
  });
  const l = Object.freeze({ [linking]: true as const });
  const r = Object.freeze({ [running]: true as const });
  for (const c of [w, b, a, l, r]) minted.add(c);
  return marketingOk({ capabilities:
    { worker: w, billing: b, adapter: a, link: l, run: r } });
}

/** Whether a value is a capability this module minted, of that kind. */
export function marketingHolds(
  cap: unknown,
  kind: "worker" | "billing" | "adapter" | "link" | "run",
): boolean {
  if (typeof cap !== "object" || cap === null || !minted.has(cap)) {
    return false;
  }
  const sym = { worker, billing, adapter, link: linking,
    run: running }[kind];
  return (cap as Record<symbol, unknown>)[sym] === true;
}

/** Whether an adapter capability covers a secret's purpose. */
export function marketingMayOpen(cap: unknown, purpose: string): boolean {
  return marketingHolds(cap, "adapter")
    && (cap as MarketingAdapterCapability).purposes.includes(purpose);
}
