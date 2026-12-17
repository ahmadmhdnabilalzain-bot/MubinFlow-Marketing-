// A client's connection to a platform, what a platform can carry,
// and the state of the account behind it.
import { z } from "zod";
import { IsoDate, Money, Timestamp, text } from "./primitives";
import { marketingProse } from "./marketing-fields";
import {
  MarketingClientId,
  MarketingContentKind,
  MarketingPlatformId,
  MarketingSecretRef,
  MarketingWayIn,
  marketingData,
} from "./marketing-product-ids";
import { MarketingOutputProfile }
  from "./marketing-product-media-profile";

/** What a client's key shows: nothing that could rebuild it. */
export const MarketingOwnKey = z.strictObject({
  lastFour: z.string().regex(/^[A-Za-z0-9]{4}$/),
  savedAt: Timestamp,
  lastTest: z.enum(["passed", "failed", "not-run"]),
});
export type MarketingOwnKey = z.infer<typeof MarketingOwnKey>;

/** Where a connection stands. */
export const MarketingConnectionState = z.enum([
  "not-linked", "linked", "lapsed", "revoked", "restricted",
]);

const Consent = z.strictObject({
  wording: marketingProse(1000),
  givenAt: Timestamp,
});

const base = {
  client: MarketingClientId,
  platform: MarketingPlatformId,
  accountLabelData: marketingData(200).optional(),
  state: MarketingConnectionState,
  secretRef: MarketingSecretRef.optional(),
  lapsesOn: IsoDate.optional(),
  consents: z.array(Consent),
  updatedAt: Timestamp,
};

/** One platform linked, or to be linked, for one client. Key: the client
 * and the platform. */
export const MarketingConnection = z.discriminatedUnion("wayIn", [
  z.strictObject({ ...base, wayIn: z.literal("operator-app") }),
  z.strictObject({ ...base, wayIn: z.literal("scheduling-platform") }),
  z.strictObject({
    ...base, wayIn: z.literal("client-key"), ownKey: MarketingOwnKey,
  }),
]).superRefine((c, ctx) => {
  if (c.state === "linked" && !c.secretRef) {
    ctx.addIssue({ code: "custom", path: ["secretRef"],
      message: "a linked connection holds a secret ref" });
  }
  if (c.state === "linked" && !c.accountLabelData) {
    ctx.addIssue({ code: "custom", path: ["accountLabelData"],
      message: "a linked connection names its account" });
  }
  if (c.state === "revoked" && c.secretRef) {
    ctx.addIssue({ code: "custom", path: ["secretRef"],
      message: "a revoked connection holds no secret ref" });
  }
});
export type MarketingConnection = z.infer<typeof MarketingConnection>;

/** The operations a connector may offer. */
export const MarketingOperation = z.enum([
  "publish", "removePost", "createCampaign", "updateCampaign",
  "createAudience", "activate", "pause", "setAccountLimit", "boost",
  "read", "readResults", "readSpend", "readInvoices",
  "listConversations", "reply", "moderate",
]);
export type MarketingOperation = z.infer<typeof MarketingOperation>;

/** What a scheduling platform may carry (4l, 4az): posts and what
 * comes back, never spend. Boosting and campaigns go through each
 * platform's own interface, where the three guards on spend hold. */
export const MARKETING_SCHEDULER_OPERATIONS: readonly MarketingOperation[] = [
  "publish", "removePost", "read", "readResults", "listConversations",
  "reply", "moderate",
];

/** Whether a way in may carry an operation. */
export function marketingWayInCarries(
  wayIn: MarketingWayIn, operation: MarketingOperation): boolean {
  return wayIn !== "scheduling-platform"
    || MARKETING_SCHEDULER_OPERATIONS.includes(operation);
}

const Quota = z.strictObject({
  amount: z.number().int().min(1),
  per: z.enum(["minute", "hour", "day", "month"]),
  heldBy: z.enum(["application", "account"]),
});

/** What a platform's interface carries, and the page that says so. Key:
 * the platform, the operation or content kind, and the placement. */
export const MarketingCapability = z.strictObject({
  platform: MarketingPlatformId,
  operation: MarketingOperation.optional(),
  placement: text(1, 80).optional(),
  contentKind: MarketingContentKind.optional(),
  offered: z.boolean(),
  source: z.strictObject({ page: z.httpUrl(), date: IsoDate }).optional(),
  limits: z.array(z.strictObject({
    name: text(1, 80), value: z.number(), unit: text(1, 40),
  })),
  quota: Quota.optional(),
  minimumBudget: Money.optional(),
  totalEnforced: z.boolean().optional(),
  outputCeiling: MarketingOutputProfile.optional(),
  holderConfirmsEachPost: z.boolean(),
  consentsToAsk: z.array(marketingProse(1000)),
  retentionDays: z.number().int().min(1).optional(),
}).superRefine((c, ctx) => {
  if (!c.source && c.offered) {
    ctx.addIssue({ code: "custom", path: ["offered"],
      message: "without a page and a date, a capability is not offered" });
  }
  if (!c.operation && !c.contentKind) {
    ctx.addIssue({ code: "custom", path: ["operation"],
      message: "a capability names an operation or a content kind" });
  }
});
export type MarketingCapability = z.infer<typeof MarketingCapability>;

/** What the connector reports about the account behind a link. Key: the
 * client and the platform. */
export const MarketingAccountState = z.strictObject({
  client: MarketingClientId,
  platform: MarketingPlatformId,
  paymentMethodPresent: z.boolean(),
  restricted: z.boolean(),
  checkedAt: Timestamp,
});
export type MarketingAccountState = z.infer<typeof MarketingAccountState>;
