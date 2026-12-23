// What each idempotency key has done, kept so that a send acts once
// however often it is called, and how many marketing emails each
// address has had lately (the weekly cap). Addresses are kept only as
// a hash. A claim is atomic: of two calls with one key at once, one
// wins and the other sees the winner's entry.
import { createHash } from "node:crypto";

/** The first outcome of a call: a success, or a refusal that no
 * repetition could change. */
export type Outcome =
  | { ok: true; value: Record<string, unknown> }
  | { ok: false; code: string; message: string };

export type Entry = {
  /** A hash of what the call asked for. */
  shape: string; op: string;
  /** What was done for each recipient (by address hash), by name. */
  steps: Record<string, string>;
  outcome?: Outcome;
};

/** A keyed memory for each client. The default forgets on restart: a
 * host must give a durable one, and `claim` and `claimStep` must be
 * atomic in it. */
export interface EmailLedger {
  get(client: string, key: string): Promise<Entry | undefined>;
  /** Stores `e` if the key has no entry; returns the entry kept and
   * whether it is the one given. */
  claim(client: string, key: string, e: Entry):
  Promise<{ entry: Entry; fresh: boolean }>;
  /** Atomically notes a recipient as `pending` in the key's entry:
   * `true` for the first caller only. */
  claimStep(client: string, key: string, name: string): Promise<boolean>;
  setStep(client: string, key: string, name: string, value: string):
  Promise<void>;
  /** Frees a claim whose request sent nothing. */
  releaseStep(client: string, key: string, name: string): Promise<void>;
  /** Keeps the final answer; the steps are left as they are. */
  close(client: string, key: string, outcome: Outcome): Promise<void>;
  /** Sends noted for an address (by hash) at or after `sinceMs`. */
  count(client: string, who: string, sinceMs: number): Promise<number>;
  note(client: string, who: string, atMs: number): Promise<void>;
}

/** The default ledger: in memory. */
export function memoryLedger(): EmailLedger {
  const m = new Map<string, string>();
  const sends = new Map<string, number[]>();
  const id = (c: string, k: string) => `${c}\n${k}`;
  // Read, change and write with no wait between: atomic here.
  const edit = (c: string, k: string, f: (e: Entry) => void) => {
    const v = m.get(id(c, k));
    if (!v) return;
    const e = JSON.parse(v) as Entry;
    f(e);
    m.set(id(c, k), JSON.stringify(e));
  };
  return {
    get: async (c, k) => {
      const v = m.get(id(c, k));
      return v ? JSON.parse(v) as Entry : undefined;
    },
    claim: async (c, k, e) => {
      const v = m.get(id(c, k));
      if (v) return { entry: JSON.parse(v) as Entry, fresh: false };
      m.set(id(c, k), JSON.stringify(e));
      return { entry: e, fresh: true };
    },
    claimStep: async (c, k, n) => {
      let mine = false;
      edit(c, k, (e) => {
        if (e.steps[n] === undefined) { e.steps[n] = "pending"; mine = true; }
      });
      return mine;
    },
    setStep: async (c, k, n, v) => edit(c, k, (e) => { e.steps[n] = v; }),
    releaseStep: async (c, k, n) => edit(c, k, (e) => {
      delete e.steps[n];
    }),
    close: async (c, k, o) => edit(c, k, (e) => { e.outcome = o; }),
    count: async (c, w, since) =>
      (sends.get(id(c, w)) ?? []).filter((t) => t >= since).length,
    note: async (c, w, at) => {
      sends.set(id(c, w), [...(sends.get(id(c, w)) ?? []), at]);
    },
  };
}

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

/** An address as the ledger knows it: a hash, never the address. */
export const whoIs = (client: string, address: string): string =>
  createHash("sha256").update(`${client}\n${address.toLowerCase()}`)
    .digest("hex").slice(0, 32);
