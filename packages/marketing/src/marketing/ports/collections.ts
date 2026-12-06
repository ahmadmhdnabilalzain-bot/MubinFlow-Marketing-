// The records the Store holds, one table: each collection's contract
// schema and how a record's key is made. A record is validated
// against its schema on the way in; one that fails is never stored.
import { z } from "zod";
import {
  MarketingAccountState, MarketingAction, MarketingAgentRun,
  Timestamp,
  MarketingAnalysis, MarketingArabicCheck, MarketingAttemptDecision,
  MarketingAudienceSpec, MarketingBatch, MarketingBrandSheet,
  MarketingCampaignSpec, MarketingCapability, MarketingCharge,
  MarketingClientIntake, MarketingClientProfile, MarketingClientSettings,
  MarketingConnection, MarketingContentChoice, MarketingCostEntry,
  MarketingCostTable, MarketingCustomerMaterial, MarketingDefaultMix,
  MarketingFlag,
  MarketingCustomer, MarketingCustomerConsent, MarketingInboxItem,
  MarketingOperatorSettingsRecord, MarketingRegulatedSectors,
  MarketingStoredDocument,
  MarketingProviderCharge, MarketingCallbackEvent,
  MarketingExpectation, MarketingMediaAsset,
  MarketingMediaJob, MarketingPeriodBudget, MarketingPiece,
  MarketingPieceReservation, MarketingPieceSettlement,
  MarketingPlanApproval, MarketingPlatformCampaign, MarketingPost,
  MarketingProcessedEvent, MarketingProviderFunding, MarketingQueueItem,
  MarketingRelease,
  MarketingScope, MarketingSpendEntry, MarketingStandingRelease,
  MarketingStandingUsage, MarketingSwitch, MarketingTask,
  MarketingTermsAcceptance, MarketingTopUp, MarketingClientId,
  MarketingClassification,
  MarketingConversation, MarketingPayloadBody, Id,
  MarketingConversation, MarketingStoredPayload, MarketingId,
  MarketingSigner, MarketingTermsAcceptance, MarketingTopUp, marketingData,
} from "@payroll/contract";

function def<S extends z.ZodType>(
  schema: S, key: (r: z.infer<S>) => string, createOnly = false,
) {
  return { schema, key, createOnly };
}

// contract: missing. A payload body has no id of its own: it is stored
// under the `ref` of the action that carries it, never replaced.
export const MarketingStoredPayload = z.strictObject({
  client: MarketingClientId, ref: Id, body: MarketingPayloadBody,
});
// contract: missing. What was concluded when a comment or message was
// first classified, kept so a replay is known. Fields it needs: the
// client, the incoming event's id, whether the classification worked
// (`ok`) or failed, the reply class (a slug), a derived key of the words
// (never the words) and when. Key: the event.
const MarketingClassification = z.strictObject({
  client: MarketingClientId, event: MarketingId,
  status: z.enum(["ok", "failed"]),
  replyClass: z.string().regex(/^[a-z][a-z-]{0,39}$/),
  textKey: z.uuid(), at: Timestamp,
});
export type MarketingClassification =
  z.infer<typeof MarketingClassification>;

// contract: missing. A request the client makes in the app, kept for
// the orchestrator to turn into a trigger. The contract's call-back
// event has a platform and a verified signature, which a request has
// not. Fields: the client, an id the app made, the kind (always
// `client-request`), who asked (a client user), their words (data) and
// when. Key: the id. Written once.
const MarketingClientRequest = z.strictObject({
  id: Id, client: MarketingClientId, kind: z.literal("client-request"),
  by: MarketingSigner.refine((s) => s.role !== "operator",
    { message: "a client's user asks" }),
  wordsData: marketingData(2000), at: Timestamp,
});
export type MarketingClientRequest = z.infer<typeof MarketingClientRequest>;

/** Each collection: its schema and its key. */
export const MARKETING_COLLECTIONS = {
  profile: def(MarketingClientProfile, (r) => r.client),
  intake: def(MarketingClientIntake, (r) => r.client),
  "brand-sheet": def(MarketingBrandSheet, (r) => String(r.version)),
  settings: def(MarketingClientSettings, (r) => r.client),
  terms: def(MarketingTermsAcceptance, (r) => r.termsVersion, true),
  "content-choice": def(MarketingContentChoice, (r) => r.client),
  scope: def(MarketingScope, (r) => r.period),
  switch: def(MarketingSwitch, (r) => r.client),
  "period-budget": def(MarketingPeriodBudget, (r) => r.period),
  "cost-table": def(MarketingCostTable, (r) => String(r.version)),
  "default-mix": def(MarketingDefaultMix, (r) => String(r.version)),
  expectation: def(MarketingExpectation, (r) => r.period),
  "plan-approval": def(MarketingPlanApproval, (r) => r.id),
  "top-up": def(MarketingTopUp, (r) => r.id),
  charge: def(MarketingCharge, (r) => r.id),
  "processed-event": def(MarketingProcessedEvent, (r) => r.id, true),
  "provider-funding": def(MarketingProviderFunding, (r) => r.period),
  piece: def(MarketingPiece, (r) => r.id),
  "piece-reservation": def(MarketingPieceReservation, (r) => r.piece),
  "piece-settlement": def(MarketingPieceSettlement, (r) => r.piece),
  "attempt-decision": def(MarketingAttemptDecision, (r) => r.id, true),
  task: def(MarketingTask, (r) => r.id),
  "agent-run": def(MarketingAgentRun, (r) => r.id),
  "queue-item": def(MarketingQueueItem, (r) => r.id),
  flag: def(MarketingFlag, (r) => r.id, true),
  classification: def(MarketingClassification, (r) => r.event, true),
  "client-request": def(MarketingClientRequest, (r) => r.id, true),
  release: def(MarketingRelease, (r) => r.id),
  batch: def(MarketingBatch, (r) => r.id),
  "standing-release": def(MarketingStandingRelease, (r) => r.id),
  "standing-usage": def(MarketingStandingUsage,
    (r) => `${r.record}/${r.period}`),
  action: def(MarketingAction, (r) => r.id),
  post: def(MarketingPost, (r) => r.id),
  connection: def(MarketingConnection, (r) => r.platform),
  capability: def(MarketingCapability, (r) =>
    [r.platform, r.operation ?? "-", r.contentKind ?? "-",
      r.placement ?? "-"].join("/")),
  "account-state": def(MarketingAccountState, (r) => r.platform),
  "campaign-spec": def(MarketingCampaignSpec, (r) => r.id),
  "platform-campaign": def(MarketingPlatformCampaign, (r) => r.id),
  "audience-spec": def(MarketingAudienceSpec, (r) => r.id),
  "media-job": def(MarketingMediaJob, (r) => r.id),
  "media-asset": def(MarketingMediaAsset, (r) => r.id),
  "cost-entry": def(MarketingCostEntry, (r) => r.id, true),
  "spend-entry": def(MarketingSpendEntry, (r) =>
    `${r.platform}/${r.campaign}/${r.day}`),
  "customer-material": def(MarketingCustomerMaterial, (r) => r.id),
  analysis: def(MarketingAnalysis, (r) => r.id),
  "arabic-check": def(MarketingArabicCheck, (r) => r.id, true),
  "operator-settings": def(MarketingOperatorSettingsRecord,
    (r) => String(r.version)),
  // The operator's table, like the cost table: no client field, so one
  // copy is held under each client; a change is a new version.
  "regulated-sectors": def(MarketingRegulatedSectors,
    (r) => String(r.version), true),
  inbox: def(MarketingInboxItem, (r) => r.id),
  customer: def(MarketingCustomer, (r) => r.id),
  "customer-consent": def(MarketingCustomerConsent,
    (r) => `${r.customer}/${r.consent}`),
  "provider-charge": def(MarketingProviderCharge, (r) => r.providerRef),
  "callback-event": def(MarketingCallbackEvent, (r) => r.id, true),
  payload: def(MarketingStoredPayload, (r) => r.ref.ref, true),
  conversation: def(MarketingConversation, (r) => r.id),
  document: def(MarketingStoredDocument, (r) =>
    `${r.envelope.artifact}/${r.envelope.version}`),
} as const;

/** The name of a collection. */
export type MarketingCollection = keyof typeof MARKETING_COLLECTIONS;

/** The record a collection holds. */
export type MarketingRecordOf<C extends MarketingCollection> =
  z.infer<(typeof MARKETING_COLLECTIONS)[C]["schema"]>;

/** Whether a collection is create-only: a record is written once, and
 * replace and remove are refused for every caller. */
export function marketingIsCreateOnly(collection: unknown): boolean {
  return typeof collection === "string"
    && Object.hasOwn(MARKETING_COLLECTIONS, collection)
    && MARKETING_COLLECTIONS[collection as MarketingCollection]
      .createOnly;
}

/** The names of every collection. */
export const MARKETING_COLLECTION_NAMES = Object.keys(
  MARKETING_COLLECTIONS) as MarketingCollection[];
