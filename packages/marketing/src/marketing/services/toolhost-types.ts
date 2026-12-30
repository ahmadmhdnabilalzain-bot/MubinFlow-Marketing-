// What the tool host is made of, and how it refuses.
import type { MarketingPricing } from "./plan-sizing";
import type {
  MarketingAgentId, MarketingTask, MarketingToolName,
} from "@payroll/contract";
import type {
  MarketingStep, SpendWatchHost,
} from "@payroll/engine/marketing";
import {
  marketingRefuse, type MarketingAnswer, type MarketingPorts,
  type MarketingStoreOps, type MarketingToolCode,
} from "../ports";
import type { MarketingFlagger } from "./flagger";
import type { MarketingMeter } from "./meter";
import type { MakeAttempts } from "./make-attempts";
import type { MakeRoute } from "./make-routes";
import type { MarketingToolParts } from "./toolhost-parts-types";
import type { FinishHost } from "./finish-types";
import type { MarketingLessonStore } from "./lesson-store";
import type { MarketingWalkHost } from "./toolhost-walk";
import type { MarketingStoreHost } from "./toolhost-store";
import type { MarketingIntakeLooker } from "./intake-chat-types";
import type { MarketingWebTools } from "./toolhost-web-types";
import type { MarketingWorkspaceHost } from "./toolhost-workspace-types";

export type {
  MarketingWorkspaceHost, MarketingWorkspaceReply,
} from "./toolhost-workspace-types";
import type { MarketingCheckHost } from "./toolhost-check";
import type {
  FirstShotLedger, MarketingFirstShot,
} from "./first-shot-types";

/** Why a tool call is refused; the message begins with the reason. */
export const MARKETING_TOOL_REASONS = [
  "bad-input", "other-client", "not-your-step", "not-your-document",
  "no-such-document", "wrong-version", "set-by-agent", "version-taken",
  "move-refused", "action-refused", "no-payload", "not-your-task",
  "no-link", "over-quota", "facts-unreadable", "store-failed",
  "internal", "arabic-unknown", "not-ready", "arabic-review-missing",
  "render-refused", "not-rendered", "not-connected", "over-size",
  "plan-refused", "redo-refused", "make-refused",
  "key-used", "already-decided", "not-usable",
  "not-offered", "source-refused", "site-refused", "not-read",
  "kit-refused", "no-consent", "consult-refused", "lesson-refused",
] as const;
/** A reason a tool call is refused. */
export type MarketingToolReason = (typeof MARKETING_TOOL_REASONS)[number];

/** The ports the tool host works through. */
export type MarketingToolPorts = Pick<MarketingPorts,
  "store" | "clock" | "audit" | "notify" | "connector" | "files"
  | "media" | "viewer" | "site" | "publicFigures" | "people" | "film">;

/** What the host knows of a run, and the input never says. */
export type MarketingToolRun = {
  client: string; agent: MarketingAgentId; task: MarketingTask;
  step: MarketingStep;
};

/** What the host is given besides ports. */
export type MarketingToolOptions = {
  /** The start-form answers of an order, as the client gave them. */
  orderForms?: (client: string, order: string) => Promise<unknown>;
  /** The gates the host's own code applies to a step's document after
   * the run (am-40): `artifact_check` runs them on a draft, so the
   * maker sees every fault before it submits. None: no step gates. */
  stepGates?: (artifact: string, body: Record<string, unknown>) =>
    readonly string[] | Promise<readonly string[]>;
  /** With `stepGates`, a for-review submit needs a clean
   * `artifact_check` of the same document (am-40); false lifts that,
   * for a test that stands in a maker that never checks. True if unset. */
  checkFirst?: boolean;
  /** The maker credit sentences of the order's signed footer: the one
   * place a brief may name the brand alone. None: none. */
  signedCredits?: readonly string[];
  /** Hours a held action may wait past its due time; 168 if unset. */
  notAfterHours?: number;
  /** The most bytes of a platform's answer returned; 8000 if unset. */
  readBytes?: number;
  /** The most characters one tool answer holds; the contract's if
   * unset. Longer answers are paged. */
  answerChars?: number;
  /** The meter that counts each render as an attempt (4k) and checks
   * its size (4i); one over the ports with the ledger's defaults if
   * unset. */
  meter?: Pick<MarketingMeter, "startAttemptIn">;
  /** Renders one task may make, by mode; the contract's if unset. */
  renders?: { stills: number; draft: number; final: number };
  /** The same over every task of one piece; none: the loop guard. */
  pieceRenders?: Partial<Record<"stills" | "draft" | "final" | "model",
    number>>;
  /** Failed renders one task may have; the contract's if unset. */
  failedRenders?: number;
  /** Looks at the client's site one task may make; the contract's
   * if unset. */
  looks?: number;
  /** Looks at rivals' websites one task may make; the contract's. */
  rivalLooks?: number;
  /** Today's rate and the owner's piece prices, for sizing a plan and
   * checking a tier's prices (4ml). None: no
   * sizing, and nothing is enforced by it. */
  pricing?: MarketingPricing;
  /** The speed test of a page, for `site_speed`; none: not connected. */
  speed?: (client: string, ask: { address: string; view: "mobile"
    | "desktop" }) => Promise<{ ok: true; report: unknown }
  | { ok: false; code: string; message: string }>;
  /** `media_make`: where attempts are kept (in memory if unset) and
   * the route table (the marketing package's own if unset). */
  make?: { attempts?: MakeAttempts; routes?: readonly MakeRoute[];
    /** A film the film flow made, with its journal record. */
    film?: (client: string, piece: string, asset: string) =>
    Promise<{ bytes: Uint8Array; record: unknown } | null> };
  /** The brand kit's package and the senders of messages; not
   * connected if unset. */
  parts?: MarketingToolParts;
  /** `film_finish`: the runner of an engine and the job table. */
  finish?: FinishHost;
  /** `spend_watch`: the lookup of our campaign for a platform's id and
   * the store of alarms; none: the tool refuses as not connected. */
  spend?: SpendWatchHost;
  /** Lessons: where they are kept (in memory if unset). */
  lessons?: MarketingLessonStore;
  /** `web_read` and `web_capture`: the reader and the capture (our
   * packages' own if unset), and the calls one task may make of each;
   * the contract's if unset. */
  web?: MarketingWebTools;
  /** `app_walk`: a test serves its own pages; the store page's fetch. */
  /** The bytes of a picture a document names by a path of the order,
   * or null; a host that has no such files leaves it unset. */
  pictureFile?: (name: string) => Uint8Array | null;
  /** The names of the pictures the host holds as made for a document. */
  madePictures?: (artifact: string) => string[];
  walk?: MarketingWalkHost;
  store?: MarketingStoreHost;
  /** Who looks at a picture's bytes before any use of them. */
  looker?: MarketingIntakeLooker;
  webReads?: number;
  webCaptures?: number;
  /** `site_workspace` and the previews the tools may open; none: the
   * tool answers "not connected" and a preview id is refused. */
  workspace?: MarketingWorkspaceHost;
  /** `site_check`: the preview port and the checker (the package's
   * own if unset), and the checks one task may make. */
  check?: MarketingCheckHost;
  checks?: number;
  /** Films one task may make; none: the loop guard. */
  films?: number;
  /** Right first time (4eb): the media package's gate (rules, prompt
   * lint, locks, route), the waste log (in memory if unset) and the
   * service a client's paid work is booked to ("marketing" if unset). */
  firstShot?: MarketingFirstShot;
  shotLedger?: FirstShotLedger;
  serviceOf?: (client: string) => string;
};

/** Everything a tool needs. */
export type MarketingToolEnv = {
  ports: MarketingToolPorts;
  flagger: Pick<MarketingFlagger, "flagAction" | "flagSend">;
  opts: MarketingToolOptions; run: MarketingToolRun;
  /** What this run has read of documents, and of paged answers. */
  reads?: MarketingReads;
  /** A hand-in's confirmations, written by `marketingFiling`. */
  confirm?: (tx: MarketingStoreOps) =>
    Promise<ReturnType<typeof marketingRefuse<string>> | null>;
};

/** The transaction in which a tool files a hand-in's work: what the
 * hand-in confirms is written in it too, so both stand or neither. */
export const marketingFiling = <T extends object>(env: MarketingToolEnv,
  step: (tx: MarketingStoreOps) => Promise<MarketingAnswer<T, string>>) =>
  env.ports.store.transaction<T>(env.run.client, async (tx) => {
    const done = await step(tx);
    return done.ok ? await env.confirm?.(tx) ?? done : done;
  });

/** What one run has read: which documents it has the outline of, which
 * parts it has read to the last page, and the pages seen of each ask. */
export type MarketingReads = {
  outline: Set<string>; done: Set<string>; seen: Map<string, Set<number>>;
  cache: Map<string, string>;
  /** Artifact to the hash of its last clean `artifact_check` draft. */
  checked: Map<string, string>;
  /** Artifact to the last whole draft sent (checked or refused). */
  draft: Map<string, unknown>;
};
/** An empty record of reads. */
export const marketingNewReads = (): MarketingReads => ({
  outline: new Set(), done: new Set(), seen: new Map(), cache: new Map(),
  checked: new Map(), draft: new Map() });

/** The answer of a tool: its output, or a refusal. */
export type MarketingToolAnswer =
  MarketingAnswer<{ output: unknown }, MarketingToolCode>;

/** A refusal whose message begins with its reason. */
export function marketingToolNo(reason: MarketingToolReason,
  message: string, code: MarketingToolCode = "refused"):
  ReturnType<typeof marketingRefuse<MarketingToolCode>> {
  return marketingRefuse(code, `${reason}: ${message}`);
}

/** The name of a tool, as a string the host may switch on. */
export type MarketingToolInput<N extends MarketingToolName> = unknown & {
  readonly tool?: N };
