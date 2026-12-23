// What the host gives the WordPress connector, and what it holds while
// it runs. One site and one application password per client, sealed
// in Secrets; the user name is not a secret and sits in the record.
import type {
  MarketingAdapterCapability, MarketingClock, MarketingSecrets,
} from "@payroll/marketing/marketing";
import type { Http } from "./http";

export const DEFAULT_PURPOSE = "site-integration";

/** The client's site, from the host's own records. */
export type Site = {
  /** `https://example.ae`, no path, no credentials in it. */
  baseUrl: string;
  /** The WordPress user the client made the application password for;
   * a user that can edit, not an administrator, when the client can. */
  user: string;
  /** The reference of the sealed application password; none means
   * not connected. */
  tokenRef?: string;
};

/** One line of what was written, kept so it can be undone. */
export type Entry = {
  setId: string; changeId: string; kind: string;
  target: { type: string; id: number }; field: string;
  before: unknown; after: unknown;
  status: "writing" | "applied" | "reverted";
  at: string;
  /** What the site gave back that undo needs (a redirect's id). */
  extra?: Record<string, unknown>;
};
/** Where old values live. The host passes a durable one; the default
 * is in memory and lasts as long as the connector. */
export type Journal = {
  put(client: string, e: Entry): Promise<void>;
  list(client: string, setId: string): Promise<Entry[]>;
};

type Turn = { shape: string; op: string;
  steps: Record<string, string>; owner?: string; until?: number };
/** The part of a connector ledger that gives one writer at a time
 * across processes: `claim` is one conditional write in the Store. */
export type TurnLedger = {
  put(client: string, key: string, e: Turn): Promise<void>;
  claim(client: string, key: string, e: Turn, now: number):
  Promise<{ mine: boolean }>;
};

export type WordPressOptions = {
  secrets: MarketingSecrets;
  /** Covers `purpose` (default `site-integration`). */
  adapter: MarketingAdapterCapability; clock: MarketingClock;
  site: (client: string) => Site | undefined;
  purpose?: string; journal?: Journal;
  /** Holds writing runs apart across processes; a host with more than
   * one must give it. */
  ledger?: TurnLedger;
  /** Only for a local mock server: lets `http://127.0.0.1` through. */
  allowLoopback?: boolean;
  http?: Http; timeoutMs?: number; maxBytes?: number;
  /** How long to wait after a 429; ours, the answer gives none. */
  waitMs?: number;
};

export type Ctx = {
  o: WordPressOptions; http: Http; journal: Journal;
  blocked: Map<string, number>; known: Set<string>;
};

export function memoryJournal(): Journal {
  const rows = new Map<string, Entry>();
  const key = (c: string, e: Entry) => `${c}|${e.setId}|${e.changeId}`;
  return {
    async put(client, e) { rows.set(key(client, e), structuredClone(e)); },
    async list(client, setId) {
      return [...rows.entries()].filter(([k]) =>
        k.startsWith(`${client}|${setId}|`)).map(([, e]) =>
        structuredClone(e));
    },
  };
}
