// Every outward action, the queue of what waits for a person, the
// release a person makes of the exact action, and a batch.
import { z } from "zod";
import {
  IsoDate, MARKETING_RUNAWAY_CHARS, Money, Timestamp, text,
} from "./primitives";
import { MarketingId } from "./marketing-id";
import { MarketingJobNumber } from "./marketing-product-job";
import { MarketingPeriod } from "./marketing-fields";
import { MarketingRef } from "./marketing-fields";
import { MarketingAgentId } from "./marketing-org";
import {
  MARKETING_ACTION_CLASSES,
  MarketingActionClassId,
  MarketingNeverId,
  MarketingReleasePerson,
} from "./marketing-policy";
import { MARKETING_SCREENS } from "./marketing-product";
import { MarketingStandingReleaseRecordId }
  from "./marketing-standing-release";
import {
  MarketingClientId,
  MarketingHash,
  MarketingPlatformId,
  MarketingSigner,
} from "./marketing-product-ids";
import { boundedText } from "./marketing-bounds";

/** The types of payload an action may carry. */
export const MarketingActionPayloadType = z.enum([
  "post", "campaign", "audience", "boost", "reply", "pause",
  "activate", "account-limit", "charge", "report", "remove-post",
  "moderate", "update-campaign", "raise-campaign-total",
]);
export type MarketingActionPayloadType =
  z.infer<typeof MarketingActionPayloadType>;

/** What a stored action would do: a typed reference to its payload. */
export const MarketingActionPayload = z.strictObject({
  type: MarketingActionPayloadType,
  ref: MarketingId,
  hash: MarketingHash,
});

/** What allowed the action. */
export const MarketingAllowedBy = z.discriminatedUnion("by", [
  z.strictObject({ by: z.literal("alone") }),
  z.strictObject({
    by: z.literal("standing"),
    record: MarketingStandingReleaseRecordId,
  }),
  z.strictObject({ by: z.literal("protective") }),
  z.strictObject({ by: z.literal("person"), release: MarketingId }),
  z.strictObject({ by: z.literal("awaiting"),
    person: MarketingReleasePerson }),
  /** The client's own silence rule: the setting and the hours it named. */
  z.strictObject({ by: z.literal("silence-rule"),
    setting: z.literal("silenceApprovesAfterHours"),
    hours: z.number().int().min(1).max(720) }),
]);

/** Where a stored action stands. */
export const MarketingActionState = z.enum([
  "stored", "held", "leased", "awaiting-holder", "done", "failed",
  "refused", "cancelled",
]);

/** What an action acts on, by id: a calendar slot, a campaign, a
 * reply class or a piece. */
export const MarketingActionItem = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("calendar-slot"), id: boundedText(1, 120,
    "id") }),
  z.strictObject({ type: z.literal("campaign"), id: MarketingId }),
  z.strictObject({ type: z.literal("reply-class"), id: boundedText(1, 120,
    "id") }),
  z.strictObject({ type: z.literal("piece"), id: MarketingId }),
]);

const NEEDS_PLATFORM = ["public", "paid", "sent-to-people", "live-change"];

/** The most an answer stored with an action may hold, serialised: it may
 * carry a person's words whole, so it holds what the runaway guard lets
 * through (twice over, for escapes) and the program's own fields. */
const ANSWER_MAX = 2 * MARKETING_RUNAWAY_CHARS + 16 * 1024;

type Allowed = z.infer<typeof MarketingAllowedBy>;
type Ctx = z.RefinementCtx;
const fail = (ctx: Ctx, path: (string | number)[], message: string) =>
  ctx.addIssue({ code: "custom", path, message });

function checkAllowed(classId: string, by: Allowed, ctx: Ctx) {
  const c = MARKETING_ACTION_CLASSES.find((k) => k.id === classId);
  if (!c) return;
  const cells = [c.level0, c.level1, c.level2] as string[];
  if (by.by === "alone" && !cells.includes("alone")) {
    fail(ctx, ["allowedBy", "by"], `${classId} is never allowed alone`);
  }
  if (by.by === "standing" && !c.standing) {
    fail(ctx, ["allowedBy", "by"], `${classId} names no standing release`);
  }
  if (by.by === "awaiting" && !cells.includes("person")) {
    fail(ctx, ["allowedBy", "by"], `${classId} never waits for a person`);
  }
  if (by.by === "awaiting" && c.person !== by.person) {
    fail(ctx, ["allowedBy", "person"],
      `${classId} waits for the ${c.person}`);
  }
  if (by.by === "silence-rule" && (c.kind !== "public"
    || c.person !== "client")) {
    fail(ctx, ["allowedBy", "by"], `${classId} is never allowed by silence`);
  }
  if (by.by === "protective" && c.kind !== "protective") {
    fail(ctx, ["allowedBy", "by"], `${classId} is not protective`);
  }
}

type Target = {
  classId: string; platform?: string | undefined;
  carriesArabic?: boolean | undefined; amount?: string | undefined;
  payload?: { type: string } | undefined;
};

/** The platform, the Arabic flag and the amount a class's kind needs. */
function checkTarget(a: Target, ctx: Ctx) {
  const kind = MARKETING_ACTION_CLASSES.find((k) => k.id === a.classId)
    ?.kind as string | undefined;
  if (kind === undefined) return;
  if (NEEDS_PLATFORM.includes(kind) && !a.platform) {
    fail(ctx, ["platform"], `a ${kind} action names its platform`);
  }
  if ((kind === "public" || kind === "paid")
    && a.carriesArabic === undefined) {
    fail(ctx, ["carriesArabic"], `a ${kind} action says if it has Arabic`);
  }
  if (kind === "paid" && !a.amount) {
    fail(ctx, ["amount"], "a paid action states its amount");
  }
}

/** One outward action: stored first, then carried out once. The
 * answer is the platform's, so the host strips secrets before storing
 * it. Key: its id. */
export const MarketingAction = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  /** The order's job number, from the road that queued it; absent only
   * where the action belongs to no order. */
  jobNumber: MarketingJobNumber.optional(),
  classId: MarketingActionClassId,
  agent: MarketingAgentId,
  payload: MarketingActionPayload,
  platform: MarketingPlatformId.optional(),
  item: MarketingActionItem.optional(),
  carriesArabic: z.boolean().optional(),
  amount: Money.optional(),
  dueAt: Timestamp,
  idempotencyKey: boundedText(8, 120, "id"),
  allowedBy: MarketingAllowedBy,
  state: MarketingActionState,
  attempts: z.number().int().min(0),
  leaseUntil: Timestamp.optional(),
  awaitingSince: Timestamp.optional(),
  /** When the client was first shown it in their queue. */
  shownAt: Timestamp.optional(),
  /** The earliest time silence may release it, as the client was told
   * on their screen; "never" while they were told it will not. */
  silenceUntil: z.union([Timestamp, z.literal("never")]).optional(),
  /** The latest time it may still be carried out; after it a held
   * action expires. Not before the due time. */
  notAfter: Timestamp.optional(),
  answerData: z.json().refine(
    (v) => JSON.stringify(v).length <= ANSWER_MAX,
    { message: "an answer is past the runaway guard" }).optional(),
}).superRefine((a, ctx) => {
  checkAllowed(a.classId, a.allowedBy, ctx);
  checkTarget(a, ctx);
  if (a.state === "leased" && !a.leaseUntil) {
    fail(ctx, ["leaseUntil"], "a leased action has a lease end");
  }
  if (a.notAfter && Date.parse(a.notAfter) < Date.parse(a.dueAt)) {
    fail(ctx, ["notAfter"], "the latest time is not before the due time");
  }
  if (a.state === "awaiting-holder" && !a.awaitingSince) {
    fail(ctx, ["awaitingSince"],
      "an action awaiting the holder carries when it began to wait");
  }
  if (a.allowedBy.by === "awaiting"
    && ["leased", "done"].includes(a.state)) {
    fail(ctx, ["state"], "an action that awaits a person is not carried out");
  }
  if (a.state === "done" && a.attempts < 1) {
    fail(ctx, ["attempts"], "a done action was attempted");
  }
});
export type MarketingAction = z.infer<typeof MarketingAction>;

/** A flag raised against a prepared action. */
const Flag = z.strictObject({
  id: MarketingNeverId,
  raisedAt: Timestamp,
});

/** What waits for a person, for whom, and what was prepared. Key: its
 * id. */
export const MarketingQueueItem = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  for: MarketingReleasePerson,
  prepared: z.strictObject({
    summary: text(1, 500),
    documents: z.array(MarketingRef),
    actions: z.array(MarketingId).min(1),
  }),
  flags: z.array(Flag),
  batch: MarketingId.optional(),
  state: z.enum(["waiting", "released", "refused", "withdrawn"]),
  createdAt: Timestamp,
});
export type MarketingQueueItem = z.infer<typeof MarketingQueueItem>;

const SCREENS = Object.keys(MARKETING_SCREENS) as
  [keyof typeof MARKETING_SCREENS, ...(keyof typeof MARKETING_SCREENS)[]];

/** The screen a release is made on. */
export const MarketingScreenId = z.enum(SCREENS);

const KIND_OF = { "client-owner": "client", operator: "operator" } as const;

/** The person a screen names: "client", or named on the item. */
function screenPerson(screen: string): string | undefined {
  const all = MARKETING_SCREENS as Record<string, { person?: string }>;
  return all[screen]?.person;
}

/** A person's release of the exact action or actions, by hash. Key:
 * its id. */
export const MarketingRelease = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  by: MarketingSigner,
  personKind: MarketingReleasePerson,
  screen: MarketingScreenId,
  actions: z.array(z.strictObject({
    action: MarketingId,
    payloadHash: MarketingHash,
  })).min(1),
  at: Timestamp,
  withdrawnAt: Timestamp.optional(),
}).superRefine((r, ctx) => {
  const kind = KIND_OF[r.by.role as keyof typeof KIND_OF];
  if (kind === undefined) {
    fail(ctx, ["by", "role"], "only a client owner or an operator releases");
  } else if (kind !== r.personKind) {
    fail(ctx, ["personKind"], `a ${r.by.role} is a ${kind} person`);
  }
  if (screenPerson(r.screen) === "client" && r.by.role !== "client-owner") {
    fail(ctx, ["by", "role"], "this screen is the client owner's");
  }
  const ids = r.actions.map((x) => x.action);
  ids.forEach((id, i) => {
    if (ids.indexOf(id) !== i) {
      fail(ctx, ["actions", i, "action"], "no action twice in a release");
    }
  });
  if (r.withdrawnAt && Date.parse(r.withdrawnAt) < Date.parse(r.at)) {
    fail(ctx, ["withdrawnAt"], "withdrawn after it was made");
  }
});
export type MarketingRelease = z.infer<typeof MarketingRelease>;

/** A batch of finished posts the client releases in one step. Key: its
 * id. */
export const MarketingBatch = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  from: IsoDate,
  to: IsoDate,
  items: z.array(MarketingId).min(1),
  state: z.enum(["open", "released", "partly-released", "closed"]),
  createdAt: Timestamp,
}).refine((b) => b.to >= b.from,
  { message: "the batch ends on or after its start", path: ["to"] });
export type MarketingBatch = z.infer<typeof MarketingBatch>;

/** What was spent and done under one standing release in a period:
 * the host passes it to the engine for the cumulative caps. Key: the
 * record id and the period. */
export const MarketingStandingUsage = z.strictObject({
  record: MarketingStandingReleaseRecordId,
  client: MarketingClientId,
  period: MarketingPeriod,
  amountSpent: Money,
  actionsPerDay: z.array(z.strictObject({
    day: IsoDate,
    count: z.number().int().min(0),
  })),
});
export type MarketingStandingUsage = z.infer<typeof MarketingStandingUsage>;
