// Who may act. A writing operation of a connector takes a worker
// capability, a charge takes a billing capability, opening a secret
// takes an adapter capability. Only `marketingMintCapabilities`
// makes one, and only the host factory calls it.
const worker: unique symbol = Symbol("marketing-worker");
const billing: unique symbol = Symbol("marketing-billing");
const adapter: unique symbol = Symbol("marketing-adapter");

/** Held by the action worker alone: it may call a writing operation. */
export type MarketingWorkerCapability = {
  readonly [worker]: true;
};
/** Held by billing alone: it may charge and refund. */
export type MarketingBillingCapability = {
  readonly [billing]: true;
};
/** Held by an adapter: it may open secrets for its purposes. */
export type MarketingAdapterCapability = {
  readonly [adapter]: true;
  readonly purposes: readonly string[];
};

/** The three capabilities, kept apart for the services given them. */
export type MarketingCapabilities = {
  readonly worker: MarketingWorkerCapability;
  readonly billing: MarketingBillingCapability;
  readonly adapter: MarketingAdapterCapability;
};

const minted = new WeakSet<object>();

/** Mints the three capabilities. Only the host factory calls this. */
export function marketingMintCapabilities(
  purposes: readonly string[],
): MarketingCapabilities {
  const w = Object.freeze({ [worker]: true as const });
  const b = Object.freeze({ [billing]: true as const });
  const a = Object.freeze({
    [adapter]: true as const, purposes: Object.freeze([...purposes]),
  });
  for (const c of [w, b, a]) minted.add(c);
  return { worker: w, billing: b, adapter: a };
}

/** Whether a value is a capability this module minted, of that kind. */
export function marketingHolds(
  cap: unknown, kind: "worker" | "billing" | "adapter",
): boolean {
  if (typeof cap !== "object" || cap === null || !minted.has(cap)) {
    return false;
  }
  const sym = { worker, billing, adapter }[kind];
  return (cap as Record<symbol, unknown>)[sym] === true;
}

/** Whether an adapter capability covers a secret's purpose. */
export function marketingMayOpen(cap: unknown, purpose: string): boolean {
  return marketingHolds(cap, "adapter")
    && (cap as MarketingAdapterCapability).purposes.includes(purpose);
}
