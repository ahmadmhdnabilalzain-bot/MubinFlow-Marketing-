// What the connector holds: the ports it works through, the seam, the
// connection records and the memory of when Pinterest said to wait.
import type {
  MarketingAdapterCapability, MarketingClock, MarketingFiles,
  MarketingSecrets,
} from "@payroll/marketing/marketing";
import type { MarketingConnection } from "@payroll/contract";
import type { Http } from "./http";
import type { PinLedger } from "./ledger";

/** A connection as the contract shapes it, with this platform's id.
 * The contract's platform list has no `pinterest` yet, so the record
 * is kept here and not in the shared store (see the README). */
export type PinConnection = Omit<MarketingConnection, "platform"> & {
  platform: "pinterest";
};

/** Where connection records are kept. Memory if unset, which a
 * restart forgets: a host gives a durable one. */
export interface PinConnections {
  get(client: string): Promise<PinConnection | undefined>;
  put(client: string, rec: PinConnection): Promise<void>;
}

/** What the host gives `createPinterestConnector`. */
export type PinOptions = {
  secrets: MarketingSecrets;
  /** Covers the purpose `platform-token`. */
  adapter: MarketingAdapterCapability; clock: MarketingClock;
  /** The seam; `fetch` with a time bound if unset. */
  http?: Http; timeoutMs?: number;
  /** The most bytes of one answer; 2 MB if unset. */
  maxBytes?: number;
  /** Waits `ms`; used between looks at a video being processed. */
  sleep?: (ms: number) => Promise<void>;
  /** What each idempotency key has done. Memory if unset. */
  ledger?: PinLedger;
  connections?: PinConnections;
  /** Bytes of a file. */
  files?: Pick<MarketingFiles, "read">;
  /** Called before any upload; a file that fails is refused. */
  check?: FileCheck;
  /** Looks at a video's processing: at most `max`, `everyMs` apart;
   * 6 looks, 5 seconds apart, if unset. */
  polls?: { max: number; everyMs: number };
};

/** What a checker is asked, and answers. `kind` is `image` or
 * `video`, the placement of the delivery profile. */
export type FileCheck = (i: {
  rateClass?: string | undefined;
  client: string; platform: "pinterest"; kind: string; file: string;
  bytes: Uint8Array;
}) => Promise<{ ok: true } | { ok: false; differences: string[] }>;

export type PinCtx = {
  o: PinOptions; http: Http;
  /** `client` to the instant (ms) calls may resume. */
  blocked: Map<string, number>;
  /** Every token seen, so none can appear in a message. */
  known: Set<string>;
  ledger: PinLedger; connections: PinConnections;
  flying: Map<string, Promise<unknown>>;
};

export const API = "https://api.pinterest.com/v5";
export const TOKEN_PURPOSE = "platform-token";
export const PLATFORM = "pinterest" as const;

/** The memory keeper of connection records. */
export function memoryConnections(): PinConnections {
  const m = new Map<string, string>();
  return {
    get: async (c) => {
      const v = m.get(c);
      return v ? JSON.parse(v) as PinConnection : undefined;
    },
    put: async (c, r) => { m.set(c, JSON.stringify(r)); },
  };
}
