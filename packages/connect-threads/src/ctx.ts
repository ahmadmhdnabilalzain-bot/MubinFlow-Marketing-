// What the connector holds: the ports it works through, the seam, and
// the memory of when Threads said to come back.
import type {
  MarketingAdapterCapability, MarketingClock, MarketingFiles,
  MarketingSecrets, MarketingStore,
} from "@payroll/marketing/marketing";
import type { Http } from "./http";
import type { ThreadsLedger } from "./ledger";

/** What the host gives `createThreadsConnector`. */
export type ThreadsOptions = {
  store: MarketingStore; secrets: MarketingSecrets;
  /** Covers the purpose `platform-token`. */
  adapter: MarketingAdapterCapability; clock: MarketingClock;
  /** The seam; `fetch` with a time bound if unset. */
  http?: Http; timeoutMs?: number;
  /** The most bytes of one answer; 2 MB if unset. */
  maxBytes?: number;
  /** Waits `ms`; used between looks at a container. */
  sleep?: (ms: number) => Promise<void>;
  /** What each idempotency key has done. Memory if unset, which a
   * restart forgets: a host must give a durable one. */
  ledger?: ThreadsLedger;
  /** Bytes of a file, and a short-lived public address for it:
   * Threads fetches each picture and film from an address. */
  files?: Pick<MarketingFiles, "read" | "publicAddress">;
  /** Seconds a file's public address lasts; 1 hour if unset. */
  addressTtlSeconds?: number;
  /** Called before any address is asked for; a file that fails is
   * refused. */
  check?: FileCheck;
  /** Looks at a container: at most `max`, `everyMs` apart; the page
   * says once a minute for 5 minutes, so 5 and 60 s if unset. */
  polls?: { max: number; everyMs: number };
  /** How far ahead of `dueAt` a post may be sent, in ms; the post is
   * held beyond that. 60 s if unset. */
  slackMs?: number;
};

/** What a checker is asked, and answers. `kind` is `image` or
 * `video`. */
export type FileCheck = (i: {
  rateClass?: string | undefined;
  client: string; platform: "threads"; kind: string; file: string;
  bytes: Uint8Array;
}) => Promise<{ ok: true } | { ok: false; differences: string[] }>;

export type ThreadsCtx = {
  o: ThreadsOptions; http: Http;
  /** `client` to the instant (ms) calls may resume. */
  blocked: Map<string, number>;
  /** Every token seen, so none can appear in a message. */
  known: Set<string>;
  ledger: ThreadsLedger; flying: Map<string, Promise<unknown>>;
};

export const API = "https://graph.threads.com/v1.0";
/** Where a token is renewed: the host alone, with no version. */
export const TOKEN_ROOT = "https://graph.threads.com";
export const TOKEN_PURPOSE = "platform-token";
