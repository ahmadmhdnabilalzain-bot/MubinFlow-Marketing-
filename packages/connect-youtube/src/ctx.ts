// What the connector holds: the ports it works through, the seam, and
// the memory of when a platform said to come back.
import type {
  MarketingAdapterCapability, MarketingClock, MarketingFiles,
  MarketingSecrets, MarketingStore,
} from "@payroll/marketing/marketing";
import type { Http } from "./http";
import type { YtLedger } from "./ledger";

/** What the host gives `createYoutubeConnector`. */
export type YtOptions = {
  store: MarketingStore; secrets: MarketingSecrets;
  /** Covers the purpose `platform-token`. */
  adapter: MarketingAdapterCapability; clock: MarketingClock;
  /** The seam; `fetch` with a time bound if unset. */
  http?: Http; timeoutMs?: number;
  /** The most bytes of one answer; 2 MB if unset. */
  maxBytes?: number;
  /** Waits `ms`; used between looks at a film being processed. */
  sleep?: (ms: number) => Promise<void>;
  /** What each idempotency key has done; see `ledger.ts`. Memory if
   * unset, which a restart forgets: a host must give a durable one. */
  ledger?: YtLedger;
  /** Bytes of a file; a film is made a local file (`readToFile`, else
   * `read`) and goes up from disk in pieces. */
  files?: Pick<MarketingFiles, "read"> & Partial<
  Pick<MarketingFiles, "readToFile">>;
  /** The size of one piece of a film, a multiple of 256 KiB; 8 MiB if
   * unset. */
  uploadChunkBytes?: number;
  /** Called before any upload; a file that fails is refused. The
   * delivery profiles' unit builds one. */
  check?: FileCheck;
  /** The most bytes of one film this connector holds and sends;
   * 2 GB if unset (the platform's own limit is 256 GiB). */
  maxUploadBytes?: number;
  /** How a film's processing is waited for before a Short's cover is
   * set: at most `max` looks, `everyMs` apart; 6 looks 10 s apart. */
  polls?: { max: number; everyMs: number };
  /** How often a broken upload is resumed from where it stopped. */
  uploadTries?: number;
  /** Seconds to wait after a rate-limit answer that names no time;
   * 60 if unset. The pages give no figure: this is a choice. */
  rateWaitSeconds?: number;
  /** Days after which the quota table here makes an estimate refuse;
   * 90 if unset. */
  maxAgeDays?: number;
  /** The application's id and secret, sealed by the operator under
   * the purpose `platform-app`: `holder` is who they are sealed for,
   * and `adapter` is a capability that covers that purpose alone. */
  app?: { holder: string; idRef: string; secretRef: string;
    adapter: MarketingAdapterCapability };
};

/** What a checker is asked, and answers. `profile` is the delivery
 * profile id of the placement (`youtube.long-film`, `youtube.short`,
 * `youtube.thumbnail`, `youtube.short-thumbnail`). */
export type FileCheck = (i: {
  rateClass?: string | undefined;
  client: string; platform: "youtube"; kind: string; profile: string;
  file: string; bytes?: Uint8Array;
  /** A film is checked where it lies on disk, never held whole. */
  path?: string;
}) => Promise<{ ok: true } | { ok: false; differences: string[] }>;

export type YtCtx = {
  o: YtOptions; http: Http;
  /** `client|platform` (or `*`) to the instant (ms) calls may resume. */
  blocked: Map<string, number>;
  /** Every secret seen, so none can appear in a message. */
  known: Set<string>;
  /** What each idempotency key has done; the in-flight calls by key. */
  ledger: YtLedger; flying: Map<string, Promise<unknown>>;
};

/** Key that holds every call of the application (the project). */
export const APP_KEY = "*";
/** The platform id this connector serves. */
export const PLATFORM = "youtube" as const;
/** The purpose the application's id and secret are sealed under. */
export const APP_PURPOSE = "platform-app";
/** The purpose a token is sealed under. */
export const TOKEN_PURPOSE = "platform-token";

/** The hosts, from the pages read on 2026-12-07. */
export const HOST = {
  data: "https://youtube.googleapis.com/youtube/v3",
  upload: "https://www.googleapis.com/upload/youtube/v3",
  thumb: "https://youtube.googleapis.com/upload/youtube/v3",
  analytics: "https://youtubeanalytics.googleapis.com/v2",
  auth: "https://accounts.google.com/o/oauth2/v2/auth",
  token: "https://oauth2.googleapis.com/token",
  revoke: "https://oauth2.googleapis.com/revoke",
} as const;
