// What each idempotency key has done, kept so that a send acts once.
// `claimItem` is atomic: of two callers asking for one item, one gets
// `true`. An item claimed and never finished stays `claimed` (a run
// still going, or one that died); Meta giving no answer makes it
// `unknown`. Neither is sent again. The same
// memory notes the moments a person was sent to, wrote in, or asked
// to stop, for the weekly cap, the service window and the stop rule.
import { createHash } from "node:crypto";

export type Item =
  | { state: "claimed" }
  | { state: "unknown" }
  | { state: "done"; wamid: string }
  | { state: "refused"; code: string; message: string }
  /** The first answer of a whole send, kept for a repeat. */
  | { state: "answer"; json: string };

export type Moment = "sent" | "inbound" | "stop";

/** A durable host gives its own; every method must be atomic where
 * it says so. */
export interface WaLedger {
  /** Notes a key's shape if new; says whether it was new and the
   * shape that holds (a different shape is a conflict). */
  open(client: string, key: string, shape: string):
  Promise<{ fresh: boolean; shape: string }>;
  /** Atomically claims an item: `true` for the first caller only. */
  claimItem(client: string, key: string, item: string): Promise<boolean>;
  setItem(client: string, key: string, item: string, v: Item):
  Promise<void>;
  /** Frees a claim whose request Meta refused outright. */
  releaseItem(client: string, key: string, item: string): Promise<void>;
  items(client: string, key: string): Promise<Record<string, Item>>;
  note(client: string, who: string, kind: Moment, atMs: number):
  Promise<void>;
  last(client: string, who: string, kind: Moment):
  Promise<number | undefined>;
  count(client: string, who: string, kind: Moment, sinceMs: number):
  Promise<number>;
}

/** The recipient as a short hash: no number is kept in the ledger. */
export const whoOf = (client: string, digits: string): string =>
  createHash("sha256").update(`${client}\n${digits}`).digest("hex")
    .slice(0, 32);

/** A hash of a call's input, without its key. */
export function shapeOf(op: string, input: unknown): string {
  const sort = (v: unknown): unknown => Array.isArray(v) ? v.map(sort)
    : v && typeof v === "object" ? Object.fromEntries(Object.entries(v)
      .sort(([a], [b]) => a < b ? -1 : 1).map(([k, x]) => [k, sort(x)]))
      : v;
  const { idempotencyKey: _k, ...rest } = (input ?? {}) as
    Record<string, unknown>;
  return createHash("sha256").update(op + JSON.stringify(sort(rest)))
    .digest("hex");
}

/** The default ledger: in memory. */
export function memoryLedger(): WaLedger {
  const keys = new Map<string, { shape: string;
    items: Map<string, Item> }>();
  const moments = new Map<string, number[]>();
  const kk = (c: string, k: string) => `${c}\n${k}`;
  const mm = (c: string, w: string, m: Moment) => `${c}\n${w}\n${m}`;
  return {
    open: async (c, k, shape) => {
      const had = keys.get(kk(c, k));
      if (had) return { fresh: false, shape: had.shape };
      keys.set(kk(c, k), { shape, items: new Map() });
      return { fresh: true, shape };
    },
    claimItem: async (c, k, item) => {
      const e = keys.get(kk(c, k));
      if (!e || e.items.has(item)) return false;
      e.items.set(item, { state: "claimed" });
      return true;
    },
    setItem: async (c, k, item, v) => {
      keys.get(kk(c, k))?.items.set(item, v);
    },
    releaseItem: async (c, k, item) => {
      keys.get(kk(c, k))?.items.delete(item);
    },
    items: async (c, k) => Object.fromEntries(
      keys.get(kk(c, k))?.items ?? []),
    note: async (c, w, m, at) => {
      moments.set(mm(c, w, m), [...(moments.get(mm(c, w, m)) ?? []), at]);
    },
    last: async (c, w, m) => {
      const v = moments.get(mm(c, w, m)) ?? [];
      return v.length ? Math.max(...v) : undefined;
    },
    count: async (c, w, m, since) =>
      (moments.get(mm(c, w, m)) ?? []).filter((t) => t >= since).length,
  };
}
