// What each idempotency key has done, so a write acts once however
// often it is called. A claim is atomic: of two calls with one key at
// once, one wins and the other sees the winner's entry. Only a hash of
// the input is kept, never the lead itself.
import { createHash } from "node:crypto";

export type Outcome =
  | { ok: true; value: Record<string, unknown> }
  | { ok: false; code: string; message: string };

export type Entry = {
  /** A hash of what the call asked for. */
  shape: string; op: string;
  /** `pending` before the request goes, then what came of it. */
  step?: string; outcome?: Outcome;
};

/** A keyed memory for each client. The default forgets on restart: a
 * host must give a durable one, and `claim` must be atomic in it. */
export interface CrmLedger {
  get(client: string, key: string): Promise<Entry | undefined>;
  /** Stores `e` if the key has no entry; returns the entry kept. */
  claim(client: string, key: string, e: Entry):
  Promise<{ entry: Entry; fresh: boolean }>;
  put(client: string, key: string, e: Entry): Promise<void>;
}

export function memoryLedger(): CrmLedger {
  const m = new Map<string, string>();
  const id = (c: string, k: string) => `${c}\n${k}`;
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
    put: async (c, k, e) => { m.set(id(c, k), JSON.stringify(e)); },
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
