// Which payloads an action class may carry, and the platform operation
// each is. A class with no platform operation carries none, so a worker
// cannot publish a post under a class that only pauses.
import {
  MARKETING_ACTION_CLASSES,
  type MarketingActionClassId,
} from "./marketing-policy";
import type { MarketingOperation } from "./marketing-product-connection";
import type { MarketingActionPayloadType } from "./marketing-product-action";

/** The platform operation each payload type is; `null` for a payload
 * that is no platform operation. */
export const MARKETING_PAYLOAD_OPERATION = {
  post: "publish",
  campaign: "createCampaign",
  audience: "createAudience",
  boost: "boost",
  reply: "reply",
  pause: "pause",
  activate: "activate",
  "account-limit": "setAccountLimit",
  "remove-post": "removePost",
  moderate: "moderate",
  "update-campaign": "updateCampaign",
  "raise-campaign-total": "updateCampaign",
  send: null,
  charge: null,
  report: null,
} as const satisfies Record<MarketingActionPayloadType,
  MarketingOperation | null>;

/** The payload types no class carries, each with its reason. */
export const MARKETING_PAYLOADS_CARRIED_BY_NONE = {
  charge: "A card charge goes through Payments from the billing "
    + "service, never through an action class.",
  report: "A report is shown to the client in the app; it is no "
    + "platform operation, so no class carries it as one.",
  send: "No list send is sold or run for a client (4uf), so no class "
    + "carries one.",
} as const satisfies Partial<Record<MarketingActionPayloadType, string>>;

type P = MarketingActionPayloadType;

const POST: P[] = ["post"];
const PAID_CHANGE: P[] = ["update-campaign"];

/** The classes that carry a platform payload. Every other class of
 * the policy carries none. */
const CARRIES: Partial<Record<MarketingActionClassId, readonly P[]>> = {
  "release-offer-or-claim": POST,
  "publish-copy-or-creative": POST,
  "publish-post-in-released-calendar": POST,
  "publish-post-made-after-calendar-release": POST,
  "publish-post-outside-calendar": POST,
  "restart-social-after-stop": ["post", "reply"],
  "send-reply-in-listed-classes": ["reply"],
  "send-reply-outside-listed-classes": ["reply"],
  "moderate-comment-in-listed-classes": ["moderate"],
  "build-campaign-paused": ["campaign", "account-limit"],
  "launch-or-unpause-campaign": ["activate"],
  "run-creative-in-paid": PAID_CHANGE,
  "optimise-bids-and-budgets": PAID_CHANGE,
  "run-ab-tests-in-test-reserve": ["campaign", "update-campaign"],
  "auto-create-ads-or-targeting": ["campaign", "audience",
    "update-campaign"],
  "change-above-ppc-limits": ["update-campaign", "raise-campaign-total"],
  "spend-above-client-budget": ["raise-campaign-total"],
  "move-budget-between-channels": PAID_CHANGE,
  "send-boost-brief": ["boost"],
  "upload-audience-or-outcomes-to-ad-platform": ["audience"],
  "pause-own-campaign": ["pause"],
  "pause-own-social-schedule-and-replies": ["pause"],
  "take-down-own-post": ["remove-post"],
};

/** What one class may carry: the payload type and its operation. */
export type MarketingClassPayload = {
  payload: MarketingActionPayloadType;
  operation: MarketingOperation | null;
};

/** For every action class of the policy: the payload types it may
 * carry, each with its platform operation. A class with no platform
 * operation maps to an empty list. A protective class maps only to
 * pausing and taking down. */
export const MARKETING_CLASS_PAYLOADS = Object.fromEntries(
  MARKETING_ACTION_CLASSES.map((c) => [c.id,
    (CARRIES[c.id] ?? []).map((payload): MarketingClassPayload =>
      ({ payload, operation: MARKETING_PAYLOAD_OPERATION[payload] }))]),
) as unknown as Record<MarketingActionClassId,
  readonly MarketingClassPayload[]>;
