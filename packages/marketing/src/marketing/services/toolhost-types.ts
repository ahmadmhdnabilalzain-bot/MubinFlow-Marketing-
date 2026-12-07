// What the tool host is made of, and how it refuses.
import type { MarketingPricing } from "./plan-sizing";
import type {
  MarketingAgentId, MarketingTask, MarketingToolName,
} from "@payroll/contract";
import type { MarketingStep } from "@payroll/engine/marketing";
import {
  marketingRefuse, type MarketingAnswer, type MarketingPorts,
  type MarketingToolCode,
} from "../ports";
import type { MarketingFlagger } from "./flagger";
import type { MakeAttempts } from "./make-attempts";
import type { MakeRoute } from "./make-routes";
<<<<<<< HEAD
import type { MarketingToolParts } from "./toolhost-parts-types";
=======
import type { FinishHost } from "./finish-types";
>>>>>>> origin/claude/p4-finish-tool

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
  "not-offered", "source-refused", "site-refused",
  "kit-refused", "no-consent",
] as const;
/** A reason a tool call is refused. */
export type MarketingToolReason = (typeof MARKETING_TOOL_REASONS)[number];

/** The ports the tool host works through. */
export type MarketingToolPorts = Pick<MarketingPorts,
  "store" | "clock" | "audit" | "notify" | "connector" | "files"
  | "media" | "viewer" | "site" | "publicFigures" | "people">;

/** What the host knows of a run, and the input never says. */
export type MarketingToolRun = {
  client: string; agent: MarketingAgentId; task: MarketingTask;
  step: MarketingStep;
};

/** What the host is given besides ports. */
export type MarketingToolOptions = {
  /** Hours a held action may wait past its due time; 168 if unset. */
  notAfterHours?: number;
  /** The most bytes of a platform's answer returned; 8000 if unset. */
  readBytes?: number;
  /** Renders one task may make, by mode; the contract's if unset. */
  renders?: { stills: number; draft: number; final: number };
  /** Failed renders one task may have; the contract's if unset. */
  failedRenders?: number;
  /** Looks at the client's site one task may make; the contract's
   * if unset. */
  looks?: number;
  /** Looks at rivals' websites one task may make; the contract's. */
  rivalLooks?: number;
  /** The multiplier and today's rate, for sizing a plan. None: no
   * sizing, and nothing is enforced by it. */
  pricing?: MarketingPricing;
  /** The speed test of a page, for `site_speed`; none: not connected. */
  speed?: (client: string, ask: { address: string; view: "mobile"
    | "desktop" }) => Promise<{ ok: true; report: unknown }
  | { ok: false; code: string; message: string }>;
  /** `media_make`: where attempts are kept (in memory if unset) and
   * the route table (the marketing package's own if unset). */
  make?: { attempts?: MakeAttempts; routes?: readonly MakeRoute[] };
<<<<<<< HEAD
  /** The brand kit's package and the senders of messages; not
   * connected if unset. */
  parts?: MarketingToolParts;
=======
  /** `film_finish`: the runner of an engine and the job table. */
  finish?: FinishHost;
>>>>>>> origin/claude/p4-finish-tool
};

/** Everything a tool needs. */
export type MarketingToolEnv = {
  ports: MarketingToolPorts;
  flagger: Pick<MarketingFlagger, "flagAction">;
  opts: MarketingToolOptions; run: MarketingToolRun;
};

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
