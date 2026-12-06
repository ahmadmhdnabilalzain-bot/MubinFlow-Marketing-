// Every outward action, the queue of what waits for a person, the
// release a person makes of the exact action, and a batch.
import { z } from "zod";
import { Id, IsoDate, Timestamp, text } from "./primitives";
import { MarketingRef } from "./marketing-fields";
import { MarketingAgentId } from "./marketing-org";
import {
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
  MarketingSigner,
} from "./marketing-product-ids";

/** What a stored action would do: a typed reference to its payload. */
export const MarketingActionPayload = z.strictObject({
  type: z.enum([
    "post", "campaign", "audience", "boost", "reply", "pause",
    "activate", "account-limit", "charge", "report",
  ]),
  ref: Id,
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
  z.strictObject({ by: z.literal("person"), release: Id }),
]);

/** Where a stored action stands. */
export const MarketingActionState = z.enum([
  "stored", "held", "leased", "done", "failed", "refused", "cancelled",
]);

/** One outward action: stored first, then carried out once. */
export const MarketingAction = z.strictObject({
  id: Id,
  client: MarketingClientId,
  classId: MarketingActionClassId,
  agent: MarketingAgentId,
  payload: MarketingActionPayload,
  dueAt: Timestamp,
  idempotencyKey: text(8, 120),
  allowedBy: MarketingAllowedBy,
  state: MarketingActionState,
  attempts: z.number().int().min(0),
  leaseUntil: Timestamp.optional(),
  answerData: z.json().optional(),
});
export type MarketingAction = z.infer<typeof MarketingAction>;

/** A flag raised against a prepared action. */
const Flag = z.strictObject({
  id: MarketingNeverId,
  raisedAt: Timestamp,
});

/** What waits for a person, for whom, and what was prepared. */
export const MarketingQueueItem = z.strictObject({
  id: Id,
  client: MarketingClientId,
  for: MarketingReleasePerson,
  prepared: z.strictObject({
    summary: text(1, 500),
    documents: z.array(MarketingRef),
    actions: z.array(Id).min(1),
  }),
  flags: z.array(Flag),
  batch: Id.optional(),
  state: z.enum(["waiting", "released", "refused", "withdrawn"]),
  createdAt: Timestamp,
});
export type MarketingQueueItem = z.infer<typeof MarketingQueueItem>;

const SCREENS = Object.keys(MARKETING_SCREENS) as
  [keyof typeof MARKETING_SCREENS, ...(keyof typeof MARKETING_SCREENS)[]];

/** The screen a release is made on. */
export const MarketingScreenId = z.enum(SCREENS);

const KIND_OF = { "client-owner": "client", operator: "operator" } as const;

/** A person's release of the exact action or actions, by hash. */
export const MarketingRelease = z.strictObject({
  id: Id,
  client: MarketingClientId,
  by: MarketingSigner,
  personKind: MarketingReleasePerson,
  screen: MarketingScreenId,
  actions: z.array(z.strictObject({
    action: Id,
    payloadHash: MarketingHash,
  })).min(1),
  at: Timestamp,
  withdrawnAt: Timestamp.optional(),
}).superRefine((r, ctx) => {
  const kind = KIND_OF[r.by.role as keyof typeof KIND_OF];
  if (kind === undefined) {
    ctx.addIssue({ code: "custom", path: ["by", "role"],
      message: "only a client owner or an operator releases" });
  } else if (kind !== r.personKind) {
    ctx.addIssue({ code: "custom", path: ["personKind"],
      message: `a ${r.by.role} is a ${kind} person` });
  }
});
export type MarketingRelease = z.infer<typeof MarketingRelease>;

/** A batch of finished posts the client releases in one step. */
export const MarketingBatch = z.strictObject({
  id: Id,
  client: MarketingClientId,
  from: IsoDate,
  to: IsoDate,
  items: z.array(Id).min(1),
  state: z.enum(["open", "released", "partly-released", "closed"]),
  createdAt: Timestamp,
}).refine((b) => b.to >= b.from,
  { message: "the batch ends on or after its start", path: ["to"] });
export type MarketingBatch = z.infer<typeof MarketingBatch>;
