// What the package takes and gives. Nothing here holds a key, a
// client's name or a price: keys come from the Secrets port, prices
// from the tables, the client from the call.
import type {
  MarketingAdapterCapability, MarketingClock, MarketingFiles,
  MarketingMedia, MarketingMediaRequest, MarketingSecrets,
} from "@payroll/marketing/marketing";

/** The providers this package has an adapter for. */
export type ProviderId = "google" | "elevenlabs" | "fal" | "runpod";

/** What a piece is for: a draft is cheap, a finished one is the best. */
export type Purpose = "draft" | "finished";

/** The kinds of paid media. */
export type Kind = "image" | "video" | "voice" | "music" | "sound";

/** One model of one provider, as the host chooses it. */
export type ModelChoice = { provider: ProviderId; model: string };

/** What the host sets for each kind and purpose; no provider or model
 * is fixed in an adapter. */
export type ModelSettings =
  Partial<Record<Kind, Partial<Record<Purpose, ModelChoice>>>>;

/** Limits the pages do not give, set by the host from a measured run. */
export type Ceilings = {
  /** Seconds one film frame takes to cut out on the RunPod GPU, from
   * a measured run; without it a film cut-out is not estimated. */
  runpodMatteSecondsPerFrame?: number;
};

/** What `estimate` is told besides the request. */
export type EstimateEnv = {
  delivery: "inline" | "uri"; ceilings: Ceilings;
};

/** One HTTP call, as the adapters make it. The seam is a function so
 * that a test scripts the provider and a live run uses `fetch`. */
export type Meter = { seconds: number; languages?: number;
  model?: string };
export type HttpRequest = {
  method: "GET" | "POST" | "PUT"; url: string;
  headers: Record<string, string>; body?: string;
  /** Raw bytes, for an upload; sent instead of `body`. */
  bytes?: Uint8Array;
  /** What the usage log cannot read from the request; never sent. */
  meter?: Meter;
  /** Aborts the call when its time is up. */
  signal?: AbortSignal;
};
/** What came back: status, lower-case headers and the raw bytes. */
export type HttpResponse = {
  status: number; headers: Record<string, string>; body: Uint8Array;
};
/** The HTTP seam. It may throw: the router turns that into data. */
export type Http = (r: HttpRequest) => Promise<HttpResponse>;

/** Where a provider's key is: the host's name for it, and its
 * reference in the Secrets port. A missing reference means the
 * secret is not connected. */
export type KeySlot = { name: string; ref?: string };

/** How the adapters reach a key: only through the Secrets port. */
export type KeyConfig = {
  secrets: MarketingSecrets;
  cap: MarketingAdapterCapability;
  /** The holder of the operator's provider keys in Secrets. */
  holder: string;
  slots: Partial<Record<ProviderId, KeySlot>>;
};

/** What the caller gives `createGeneratingMedia`. */
export type GeneratingMediaOptions = {
  /** The form everything else goes to: the studio's. */
  inner: MarketingMedia;
  files: MarketingFiles;
  clock: MarketingClock;
  keys: KeyConfig;
  /** The one gate before every paid call (LEDGER 4eb): a call with no
   * ticket from it is refused before a key is opened. */
  firstShot: import("./first-shot").FirstShotGate;
  /** The reference notes a film or picture prompt is held against
   * (LEDGER 4pk, copy-guard.ts): required, never defaulted. Resolving
   * to undefined, or throwing, refuses the call. */
  noteCheck: (client: string) =>
    Promise<import("./copy-guard").NoteCheck | undefined>;
  /** The music maker's plan covers client work (org/settled/films.json,
   * "music-plan"). Unset or false: generated music is refused. */
  musicPlanInPlace?: boolean;
  /** The agent that writes and second-reads each maker's prompt
   * (written.ts). Unset: the usage gateway refuses the paid call. */
  ask?: import("./written").PromptAsk;
  /** The HTTP seam; the platform's `fetch` if unset. */
  http?: Http;
  /** The Gemini relay base (MARKETING_GEMINI_RELAY, see relay.ts): the
   * Google adapters call it and read no key. Unset: as before. */
  geminiRelay?: string;
  /** Whether a client's material may leave for a provider. Off for
   * every client and provider if unset; the setting is the host's. */
  mayLeave?: (client: string, provider: ProviderId) => Promise<boolean>;
  /** A price table older than this many days makes `estimate` and
   * `generate` refuse; 45 if unset. */
  maxPriceAgeDays?: number;
  /** Milliseconds one provider call may take; 600000 if unset. */
  timeoutMs?: number;
  /** How a long film is delivered; "inline" if unset. "uri" lets
   * Google keep the film 48 hours and the call 55 days. */
  filmDelivery?: "inline" | "uri";
  /** The model for each kind and purpose. Where it names one, it
   * replaces the request's own provider and model. */
  models?: ModelSettings;
  ceilings?: Ceilings;
  /** Seconds Higgsfield keeps a finished file; 3600 (the least the
   * page allows) if unset or lower. */
  keepSeconds?: number;
  /** Each provider's one deletion call, used only after our stored
   * copy is read back and matches (see retain-run.ts). */
  deleters?: Partial<Record<ProviderId,
    import("./retain-types").Deleter>>;
  /** Days our store keeps a file, as the host set them; 365 if unset. */
  storeKeepDays?: number;
  /** The shared breakers and one settle for callback and poll. */
  jobGuard?: import("./job-join").JobGuard;
  /** Waits between status reads; real time if unset. */
  sleep?: (ms: number) => Promise<void>;
  /** Where open paid jobs are recorded; the home folder if unset and
   * the calls go out for real (no `http` given). */
  jobs?: string;
};

/** What an adapter is given for one call. */
export type CallContext = {
  /** Where jobs still open at a provider are recorded
   * (tools/lib/paid-jobs.mjs); none without it. */
  jobs?: string;
  /** Which piece of work this call is; a wanted second take of the same
   * words has another. */
  work?: string;
  /** The place and take the bytes are for, where the caller counts takes
   * itself: it alone names the paid record; the request must match it. */
  piece?: string;
  /** The id of the pool-carrying plan call that wrote the prompt of this
   * render; a render with none is refused (LEDGER 4tz). */
  planId?: string;
  /** What the pre-make gate reads of this make (4tp): the guideline
   * files read (4tn), its inputs (4pk), and a test's own config. */
  checklist?: string[];
  inputs?: { kind?: string; source: string }[];
  premake?: unknown;
  /** Joins a queued film to the fault and callback parts. */
  join?: import("./job-join").QueueJoin;
  client: string; key: string; http: Http; timeoutMs: number;
  /** The Gemini relay base, when set: addresses go to it, no key is
   * sent by us (see relay.ts). */
  relay?: string;
  filmDelivery: "inline" | "uri"; sleep: (ms: number) => Promise<void>;
  ceilings: Ceilings;
  /** Seconds Higgsfield keeps a finished file; 3600 (the least the
   * page allows) if unset or lower. */
  keepSeconds?: number;
  /** The reference pictures the sheet lists, read from Files. */
  references: { mime: string; data: string;
    /** "mask", "first-frame" or "last-frame"; none is a picture. */
    role?: string }[];
};

/** How the cost of a call was found. */
export type CostBasis = "usage" | "by table" | "quote";

/** One picture of an answer of several, with its mime type. */
export type MadeImage = { bytes: Uint8Array; mime: string;
  extension: string };

/** What a provider made, before it is stored. */
export type Made = {
  /** Called once the files are stored (see queue-film.ts). */
  stored?: () => void;
  /** The paid record behind it, for a caller that files it later. */
  record?: string;
  bytes: Uint8Array; extension: string; model: string;
  /** Every picture, in the provider's order, when a call made more
   * than one (layer 0 first for a layer split). `bytes` is the first. */
  images?: MadeImage[];
  cost: number; costBasis: CostBasis;
  /** A mark the provider says it embeds, as the provider states it. */
  mark?: string;
  /** The provider's own id for the call, if it gave one. */
  providerRequestId?: string;
  /** The model or version as the provider reports it, if it does. */
  reportedModel?: string;
  /** Billable units the provider reports, as it words them. */
  billableUnits?: string;
  /** The licence of the model's output, as its card states it. */
  licence?: string;
  /** The seed the picture was made with, if one was used. */
  seed?: number;
  /** Every file sent as a reference: label, type, size, hash. */
  uploads?: import("./fal-upload").UploadRecord[];
};

/** An adapter's answer to a refusal or a failure. `charged` is set
 * when the provider took money and no file came back. */
export type Failure = {
  ok: false; code: "invalid-input" | "render-refused" | "not-connected";
  message: string; charged?: { cost: number; costBasis: CostBasis };
  /** The call went out and no answer came, so whether money was
   * taken is not known. */
  chargeUnknown?: boolean;
  /** Where the paid work stands, where nothing is filed: only `failed`
   * and `refused` count as a try of the ask. */
  state?: string;
  /** The provider's job of an accepted call, to be looked up again. */
  job?: PaidJob;
};

/** An accepted queue job: its id and the addresses of each step. */
export type PaidJob = { id: string; status: string; result: string;
  cancel: string };

/** The request sheet's parts an adapter uses. */
export type { Sheet } from "./sheet";

/** One provider's way of making one kind of media. */
export interface MediaAdapter {
  readonly provider: ProviderId;
  /** Whether this adapter makes this request's kind and model. */
  makes(r: MarketingMediaRequest): boolean;
  /** The table that prices it. */
  readonly table: import("./prices").PriceTable;
  estimate(r: MarketingMediaRequest, sheet: import("./sheet").Sheet,
    refs: number, env: EstimateEnv):
  { ok: true; estimate: number } | Failure;
  generate(c: CallContext, r: MarketingMediaRequest,
    sheet: import("./sheet").Sheet):
  Promise<{ ok: true; made: Made } | Failure>;
}
