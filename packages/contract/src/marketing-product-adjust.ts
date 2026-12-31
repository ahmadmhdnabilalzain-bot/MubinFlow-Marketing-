// The adjustment chat and the guide tasks of a website job (LEDGER 4lo,
// 4mb). After the build is shown the client asks for a change in the
// chat; the agent says the request back and it is recorded only when
// the client confirms. A provider with no guide gets one built by an
// agent from the provider's own help pages and checked by a second
// agent; only a checked guide is kept for the next client.
import { z } from "zod";
import { MarketingAnswersTo } from "./marketing-intake-chat";
import { MARKETING_TALK_ROUNDS } from "./marketing-rounds";
import { MARKETING_RUNAWAY_CHARS, Timestamp, text, said }
  from "./primitives";
import { MarketingConsult } from "./marketing-consult";
import { MarketingClientId } from "./marketing-product-ids";
import { MarketingJobNumber } from "./marketing-product-job";
import { MARKETING_RUNAWAY_ITEMS, MARKETING_URL_CHARS, boundedText }
  from "./marketing-bounds";

const Say = z.strictObject({ from: z.enum(["client", "agent"]),
  text: text(1, 4000), at: Timestamp, 
  ids: MarketingAnswersTo, answers: MarketingAnswersTo });

/** The chat that takes changes to a built site. Key: the job. The
 * `pending` request is what the agent last said back to the client and
 * the client has not yet confirmed. */
export const MarketingAdjustChat = z.strictObject({
  client: MarketingClientId,
  jobNumber: MarketingJobNumber,
  turns: z.array(Say).max(MARKETING_RUNAWAY_ITEMS),
  pending: z.strictObject({ request: text(1, 600), at: Timestamp,
    /** A revision, or a new order (LEDGER 4ea). */
    route: z.enum(["revision", "request-routing"]).default("revision"),
    reason: text(1, 200).optional() }).optional(),
  notice: text(1, 1200).optional(),
  /** Times in a row the seat gave no answer; absent once it has. */
  silences: z.number().int().min(1).optional(),
});
export type MarketingAdjustChat = z.infer<typeof MarketingAdjustChat>;

/** The scene chat (LEDGER 4rl): the client moves the delivered scene by
 * words. Key: the job. `pending` is the change last said back, with the
 * settings the host checked, until the client confirms. */
export const MarketingSceneChat = z.strictObject({
  client: MarketingClientId,
  jobNumber: MarketingJobNumber,
  turns: z.array(Say).max(MARKETING_RUNAWAY_ITEMS),
  pending: z.strictObject({ request: text(1, 600), at: Timestamp,
    // bound: id: the changed field keys and values
    changes: z.record(z.string().max(60), z.union([z.string().max(60),
      z.number().finite(), z.boolean()])) }).optional(),
  /** Times in a row the seat gave no answer; absent once it has. */
  silences: z.number().int().min(1).optional(),
});
export type MarketingSceneChat = z.infer<typeof MarketingSceneChat>;

const Both = z.strictObject({ en: text(1, 2000), ar: z.string()
  .max(MARKETING_RUNAWAY_CHARS) });

/** One step of a built guide: its words, the picture it needs and the
 * cited help page it comes from. */
export const MarketingGuideStepDraft = z.strictObject({
  id: boundedText(1, 60, "id"), each: z.literal(true).optional(), text: Both,
  screen: text(1, 400), source: z.number().int().min(0),
});
/** A guide as an agent drafts it. `checked` is set only by the host,
 * after the second agent's check passes. */
export const MarketingGuideDraft = z.strictObject({
  id: z.string().regex(/^[a-z0-9][a-z0-9-]{1,40}$/),
  provider: Both, checked: z.boolean(), read: text(10, 10),
  sources: z.array(z.strictObject({ url: boundedText(10, MARKETING_URL_CHARS,
    "url"),
    about: text(1, 200) })),
  root: Both, steps: z.array(MarketingGuideStepDraft),
  nameServers: z.array(boundedText(3, 253, "standard"))
    .max(MARKETING_RUNAWAY_ITEMS),
  /** Built by the tool, not written by hand. */
  built: z.literal(true).optional(),
  /** Its Arabic passed the Arabic gate (LEDGER 4me). */
  arabicApproved: z.boolean().optional(),
});
export type MarketingGuideDraft = z.infer<typeof MarketingGuideDraft>;

/** The second agent's verdict on each step against its cited page. */
export const MarketingGuideCheck = z.strictObject({
  round: z.number().int().min(1), by: text(1, 60),
  passed: z.boolean(),
  steps: z.array(z.strictObject({ id: boundedText(1, 60, "id"), ok: z.boolean(),
    note: said(1, 400) })),
  at: Timestamp,
});
export type MarketingGuideCheck = z.infer<typeof MarketingGuideCheck>;

export const MARKETING_GUIDE_TASK_STATES = ["drafting", "checked",
  "held"] as const;

/** The task of building the guide of one provider for one job. Key:
 * job and provider. `held`: three rounds did not pass, the manager has
 * ruled and the team has a row; building again goes on (5dg). */
export const MarketingGuideTask = z.strictObject({
  client: MarketingClientId,
  jobNumber: MarketingJobNumber,
  provider: boundedText(1, 80, "id"), providerId: z.string()
    .regex(/^[a-z0-9][a-z0-9-]{0,40}$/),
  domain: boundedText(3, 253, "standard"),
  state: z.enum(MARKETING_GUIDE_TASK_STATES),
  rounds: z.number().int().min(0),
  draft: MarketingGuideDraft.optional(),
  // bound: rule: 5dg, the checks of the last rounds are kept
  checks: z.array(MarketingGuideCheck).max(MARKETING_TALK_ROUNDS),
  openedAt: Timestamp, closedAt: Timestamp.optional(),
  heldBecause: said(1, 600).optional(),
  /** The check as a talk between reviewer and drafter. */
  talk: MarketingConsult.optional(),
});
export type MarketingGuideTask = z.infer<typeof MarketingGuideTask>;

export const MARKETING_REQUEST_ROUTING_STATES = ["recorded"] as const;

/** A change asked for beyond the two revision rounds, or that is not a
 * revision (LEDGER 4qy): recorded for the client's file. Nobody quotes
 * or prices it; it is a new order the client places and pays first.
 * Key: job and number. */
export const MarketingJobRequestRouting = z.strictObject({
  client: MarketingClientId,
  jobNumber: MarketingJobNumber,
  n: z.number().int().min(1),
  request: text(1, 600),
  reason: z.enum(["second-adjustment", "not-a-revision"]),
  state: z.enum(MARKETING_REQUEST_ROUTING_STATES),
  askedAt: Timestamp,
  answers: MarketingAnswersTo,
  /** What a record from the quoting days held, kept as it was. */
  was: z.strictObject({
    state: z.enum(["awaiting-quote", "quoted", "paid", "used"]),
    priceFils: z.number().int().min(1).optional(),
    order: text(1, 100).optional(), paidAt: Timestamp.optional(),
    round: z.number().int().min(1).optional(),
  }).optional(),
});
export type MarketingJobRequestRouting =
  z.infer<typeof MarketingJobRequestRouting>;
export const marketingRequestRoutingKey = (r:
{ jobNumber: string; n: number }) =>
  `${r.jobNumber}/${String(r.n).padStart(3, "0")}`;
