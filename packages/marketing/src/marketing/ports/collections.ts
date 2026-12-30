// The records the Store holds, one table: each collection's contract
// schema and how a record's key is made. A record is validated
// against its schema on the way in; one that fails is never stored.
import { z } from "zod";
import {
  MarketingAccountState, MarketingAction, MarketingAgentRun,
  Timestamp,
  MarketingAnalysis, MarketingArabicCheck, MarketingArabicConfirmation,
  MarketingArabicLettering, MarketingArabicReview, MarketingPieceTexts,
  MarketingAttemptDecision,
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
  MarketingPlanApproval, MarketingPostAnswer, MarketingRevisionOrder,
  MarketingPlatformCampaign, MarketingPost,
  MarketingProcessedEvent, MarketingProviderFunding, MarketingQueueItem,
  MarketingRelease,
  MarketingScope, MarketingSiteCheckUse, MarketingSiteLook,
  MarketingSpendEntry, MarketingWebUse, MarketingWebMaterial,
  MarketingWalkStep, MarketingConsent, MarketingPictureLook,
  MarketingPictureMarks, MarketingConsentSaid,
  MarketingConsentRead, MarketingConsentAnswerKept,
  MarketingSitePage, MarketingSiteReading, MarketingSiteSurvey,
  MarketingIntakeChatState,
  MarketingLinkedAccount, MarketingProfileReading, marketingAddressKey,
  MarketingStandingRelease,
  MarketingStandingUsage, MarketingSwitch, MarketingTask,
  MarketingShopOrder, MarketingBookingHolds, MarketingSiteBooking,
  MarketingStockLedger,
  MarketingTermsAcceptance, MarketingTopUp, MarketingClientId,
  MarketingClassification, MarketingConversation, MarketingStoredPayload,
  MarketingClientRequest, MarketingClientChange,
  marketingDocumentStorageKey,
  MarketingExpertChoice, MarketingExpertUse,
  MarketingConnectorLedger, MarketingMediaAttempt,
  MarketingFirstShotRecord,
  MarketingFinishingAct, MarketingServicePrice, MarketingServiceOrder,
  MarketingPaidRequest,
  MarketingConsult,
  MarketingPublicAccount, MarketingPublicPost, MarketingPublicUse,
  marketingPublicAccountKey, marketingPublicPostKey,
  MarketingGrowthTargets, MarketingPublishedFigures,
  MarketingDailyReading, marketingDailyKey, MarketingPostReading,
  MarketingPostJudgement, MarketingLearningNote, MarketingAlarm,
  MarketingReadFault, MarketingRunStart,
  marketingAlarmKey, MarketingTargetStanding,
  MarketingSignupOrder, MarketingSignupPayment, MarketingSignupInvoice,
  MarketingSignupAccount, MarketingEffortRow, MarketingMeeting,
  MarketingClientNumberRow, MarketingClientFile, MarketingJob,
  MarketingJobEvent, MarketingConceptPick, marketingConceptPickKey,
  MarketingArabicAsk, MarketingConceptMore, MarketingConceptTurn,
  marketingConceptMoreKey,
  marketingConceptTurnKey, marketingChatKey,
  MarketingStepRecord, MarketingJobReview,
  MarketingJobTest, MarketingOrderFile, marketingJobEventKey,
  marketingStepRecordKey, MarketingJobHosting, MarketingAdjustmentRound,
  MarketingFinalApproval, MarketingLiveCheck, MarketingSiteBar,
  MarketingHostAccess, MarketingHostBackupConfirm, MarketingLaunchDomain,
  marketingRoundKey,

  MarketingFloorFiled, marketingFloorKey, MarketingVisualFiled,
  MarketingSupportEntry, MarketingSupportReply, MarketingOwnerDecision,
  MarketingOwnerAnswer,
  marketingVisualKey,
  MarketingAdjustChat, MarketingSceneChat, MarketingConceptAdjustment,
  MarketingConceptChat,
  marketingConceptAdjustKey, MarketingGuideDraft, MarketingGuideTask,
  MarketingJobRequestRouting, marketingRequestRoutingKey, MarketingHelpTicket,
  MarketingJobDelivery, marketingDeliveryKey, MarketingClientMessage,
  MarketingFollowUp, MarketingAssetRecord, marketingAssetKey,
} from "@payroll/contract";
import { MarketingGateRecord } from "../services/gate-record";
<<<<<<< HEAD
import { MarketingPlanShown } from "../services/plan-shown";
import { MarketingHeldPayment } from "../services/billing-held";
||||||| merged common ancestors
import { MarketingPlanShown } from "../services/plan-shown";
=======
>>>>>>> origin/claude/w-fourth-join
import {
  MarketingShownOptions, marketingShownOptionsKey,
} from "../services/shown-options";
import {
  MarketingFilmWatch, marketingFilmWatchKey,
} from "../services/film-watch-record";

function def<S extends z.ZodType>(
  schema: S, key: (r: z.infer<S>) => string, createOnly = false,
) {
  return { schema, key, createOnly };
}

/** Each collection: its schema and its key. */
export const MARKETING_COLLECTIONS = {
  profile: def(MarketingClientProfile, (r) => r.client),
  intake: def(MarketingClientIntake, (r) => r.client),
  "intake-chat": def(MarketingIntakeChatState,
    (r) => marketingChatKey(r.client, r.service)),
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
  "held-payment": def(MarketingHeldPayment, (r) => r.id),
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
  "client-change": def(MarketingClientChange, (r) => r.id, true),
  "revision-order": def(MarketingRevisionOrder, (r) => r.id),
  "post-answer": def(MarketingPostAnswer, (r) => r.id),
  release: def(MarketingRelease, (r) => r.id),
  "gate-result": def(MarketingGateRecord, (r) => r.id),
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
  "campaign-spec": def(MarketingCampaignSpec, (r) => r.id, true),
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
  "arabic-review": def(MarketingArabicReview, (r) => r.id),
  "piece-texts": def(MarketingPieceTexts,
    (r) => `${r.piece}/${r.version}`, true),
  "arabic-confirmation": def(MarketingArabicConfirmation,
    (r) => `${r.piece}/${r.fileHash}`, true),
  "arabic-lettering": def(MarketingArabicLettering,
    (r) => r.asset, true),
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
  "site-look": def(MarketingSiteLook, (r) => `${r.task}/${r.n}`, true),
  "web-use": def(MarketingWebUse, (r) => `${r.task}/${r.n}`),
  // The pictures filed as the order's material.
  "web-material": def(MarketingWebMaterial, (r) => r.name),
  "client-consent": def(MarketingConsent, (r) => r.id),
  "consent-said": def(MarketingConsentSaid, (r) => r.id),
  "consent-read": def(MarketingConsentRead, (r) => r.id),
  "consent-answer": def(MarketingConsentAnswerKept, (r) => r.id),
  "picture-look": def(MarketingPictureLook, (r) => r.print),
  "picture-marks": def(MarketingPictureMarks,
    (r) => `${r.order}/${r.service}`),
  "web-walk-step": def(MarketingWalkStep, (r) => `${r.task}/${r.id}`),
  "site-check-use": def(MarketingSiteCheckUse, (r) => `${r.task}/${r.n}`),
  // The survey of the client's own site (LEDGER 4bl): its pages, a
  // cheap read of each, the whole, the accounts it links and what
  // each profile shows to anyone.
  "site-page": def(MarketingSitePage, (r) => marketingAddressKey(r.address)),
  "site-reading": def(MarketingSiteReading,
    (r) => marketingAddressKey(r.address)),
  "site-survey": def(MarketingSiteSurvey, (r) => r.client),
  "linked-account": def(MarketingLinkedAccount,
    (r) => marketingAddressKey(r.address)),
  "profile-reading": def(MarketingProfileReading,
    (r) => marketingAddressKey(r.address)),
  document: def(MarketingStoredDocument, marketingDocumentStorageKey),
  "expert-choice": def(MarketingExpertChoice, (r) => r.id),
  "expert-use": def(MarketingExpertUse, (r) => r.id, true),
  "connector-ledger": def(MarketingConnectorLedger, (r) => r.id),
  "media-attempt": def(MarketingMediaAttempt,
    (r) => `${r.piece}/${r.asset}/${r.attempt}`),
  // The waste log of paid attempts (LEDGER 4eb).
  "first-shot": def(MarketingFirstShotRecord,
    (r) => `${r.piece}/${r.asset}/${r.attempt}`),
  "finishing-act": def(MarketingFinishingAct,
    (r) => `${r.piece}/${r.pass}/${r.n}`),
  // A standalone service paid in advance (LEDGER 4dw, 4ea).
  "service-order": def(MarketingServiceOrder, (r) => r.id),
  "paid-request": def(MarketingPaidRequest, (r) => r.order, true),
  "service-price": def(MarketingServicePrice,
    (r) => `${r.period}/${r.service}`),
  // A reading of a public account for a day, a reading of a public
  // post for a day, and what each task has read (its limits).
  "public-account": def(MarketingPublicAccount,
    marketingPublicAccountKey),
  "public-post": def(MarketingPublicPost, marketingPublicPostKey),
  "public-use": def(MarketingPublicUse, (r) => r.task),
  // The machine's targets for a period: the plan and the tiers show
  // these rows. Published figures: operator data, like the cost table.
  targets: def(MarketingGrowthTargets, (r) => r.period),
  "published-figures": def(MarketingPublishedFigures,
    (r) => String(r.version)),
  // A new client's order, what the provider reported for it (once for
  // each event id) and its invoices (once for each number).
  "signup-account": def(MarketingSignupAccount, (r) => r.client, true),
  "signup-order": def(MarketingSignupOrder, (r) => r.id),
  "signup-payment": def(MarketingSignupPayment, (r) => r.id, true),
  "signup-invoice": def(MarketingSignupInvoice, (r) => r.number, true),
  // Figures (phase 5): a day of an account, a post at a mark, the
  // 72-hour judgement, the week's note, alarms, standing on targets.
  "daily-reading": def(MarketingDailyReading,
    (r) => marketingDailyKey(r.platform, r.day)),
  "post-reading": def(MarketingPostReading,
    (r) => `${r.post}/${r.mark}`),
  "post-judgement": def(MarketingPostJudgement, (r) => r.post, true),
  "learning-note": def(MarketingLearningNote, (r) => r.week, true),
  alarm: def(MarketingAlarm, marketingAlarmKey),
  "read-fault": def(MarketingReadFault, (r) => r.id),
  "run-start": def(MarketingRunStart, (r) => r.id),
  // A question from one agent to a colleague, and the answer.
  consult: def(MarketingConsult, (r) => r.id),
  standing: def(MarketingTargetStanding,
    (r) => `${r.platform}/${r.measure}`),
  // One row for each finished task, written by the host (EF1).
  effort: def(MarketingEffortRow, (r) => r.task, true),
  // An internal meeting (LEDGER 4dr): its call, its words, its close.
  meeting: def(MarketingMeeting, (r) => r.id),
  // Folders (LEDGER 4ki). The registry of client numbers lives under
  // the operator's own client; the rest under the client it is for.
  "client-number": def(MarketingClientNumberRow,
    (r) => String(r.n).padStart(5, "0"), true),
  "client-file": def(MarketingClientFile, (r) => r.client, true),
  job: def(MarketingJob, (r) => r.number, true),
  "job-history": def(MarketingJobEvent, marketingJobEventKey, true),
  "step-record": def(MarketingStepRecord, marketingStepRecordKey),
  // The client's own pick of a concept (LEDGER 4qp): one per job,
  // changeable for five minutes after the first pick (4rn).
  "concept-pick": def(MarketingConceptPick, marketingConceptPickKey),
  // One more set of five, once for each job (LEDGER 4rf).
  "concept-more": def(MarketingConceptMore, marketingConceptMoreKey, true),
  // Which of the two a set of ideas got: the pick or the ask.
  // A claimed question to the manager on an Arabic text, written once.
  "arabic-ask": def(MarketingArabicAsk, (r) => r.id, true),
  "concept-turn": def(MarketingConceptTurn, marketingConceptTurnKey, true),
  "job-review": def(MarketingJobReview,
    (r) => `${r.jobNumber}/${r.artifact}/${r.id}`, true),
  "order-file": def(MarketingOrderFile,
    (r) => `${r.jobNumber}/v${r.version}`, true),
  "job-test": def(MarketingJobTest, (r) => `${r.jobNumber}/${r.id}`, true),
  // Hosting, adjustment rounds, the final approval and the live check
  // of a website job (LEDGER 4lo).
  "job-hosting": def(MarketingJobHosting, (r) => r.jobNumber),
  "job-adjustment": def(MarketingAdjustmentRound, marketingRoundKey),
  // one per version; again only for what changed since, told by time
  "job-approval": def(MarketingFinalApproval, (r) => r.fingerprint
    ? `${r.jobNumber}/v${r.version}/${r.at}`
    : `${r.jobNumber}/v${r.version}`, true),
  "job-live-check": def(MarketingLiveCheck,
    (r) => `${r.jobNumber}/${r.at}`, true),
  "job-site-bar": def(MarketingSiteBar,
    (r) => `${r.jobNumber}/v${r.version}/${r.at}`, true),
  // The client's grant over their DNS and every change made under it
  // (LEDGER 4mb); the change log is only ever added to.
  // A client's shop orders and bookings (site-shop, site-booking).
  "shop-order": def(MarketingShopOrder, (r) => r.id),
  "site-booking": def(MarketingSiteBooking, (r) => r.id),
  "booking-holds": def(MarketingBookingHolds, (r) => r.id),
  "stock-ledger": def(MarketingStockLedger, (r) => r.id),
  // The client's host access for the launch (a pointer, never the
  // token) and where their domain stands: one of each for a job.
  "job-host-access": def(MarketingHostAccess, (r) => r.jobNumber),
  // Who confirmed the host's own backup, before files we cannot copy
  // were overwritten.
  "host-backup": def(MarketingHostBackupConfirm,
    (r) => `${r.host}/${r.at}`, true),
  "job-launch-domain": def(MarketingLaunchDomain, (r) => r.jobNumber),
  // The floor gate's verdicts, round by round (LEDGER 4mg).
  "job-floor": def(MarketingFloorFiled, marketingFloorKey, true),
  // Verdicts of the floor beside the whole reference list (LEDGER 4nt):
  // one per piece, version and judgement; written once.
  "job-visual-floor": def(MarketingVisualFiled, marketingVisualKey, true),
  // The adjustment chat of a built site, and the guide tasks (LEDGER
  // 4lo, 4mb). The guides kept for the next client sit under the
  // operator's own client, one per provider, only once checked.
  "adjust-chat": def(MarketingAdjustChat, (r) => r.jobNumber),
  "scene-chat": def(MarketingSceneChat, (r) => r.jobNumber),
  // The concept chat and the one-concept adjustments it files (LEDGER
  // 4rq): an adjustment is written once.
  "concept-chat": def(MarketingConceptChat, (r) => r.jobNumber),
  "concept-adjustment": def(MarketingConceptAdjustment,
    marketingConceptAdjustKey, true),
  "job-request-routing": def(MarketingJobRequestRouting,
    marketingRequestRoutingKey),
  "guide-task": def(MarketingGuideTask,
    (r) => `${r.jobNumber}/${r.providerId}`),
  "provider-guide": def(MarketingGuideDraft, (r) => r.id),
  // The help widget's tickets (LEDGER 4np), written once.
  "help-ticket": def(MarketingHelpTicket, (r) => r.id),
  // The support page's entries (LEDGER 4rm), written once.
  "support-entry": def(MarketingSupportEntry, (r) => r.id),
  "support-reply": def(MarketingSupportReply, (r) => r.id, true),
  // What needs the owner's decision (refund, price, exception; 4td).
  "owner-decision": def(MarketingOwnerDecision, (r) => r.id, true),
  "owner-answer": def(MarketingOwnerAnswer, (r) => r.id, true),
  // Our own client record (LEDGER 4qt): the zip handed over, every
  // message to or from the client, and the follow-ups the flow raises.
  "job-delivery": def(MarketingJobDelivery, marketingDeliveryKey, true),
  "client-message": def(MarketingClientMessage, (r) => r.id, true),
  // Where each asset of a site came from (WU-6): the delivery states
  // its licence line from this record. Written once.
  "asset-record": def(MarketingAssetRecord, marketingAssetKey, true),
  "client-followup": def(MarketingFollowUp, (r) => r.id),
  // The options a step showed and the pick (LEDGER 4nz): only added to.
  "shown-options": def(MarketingShownOptions, marketingShownOptionsKey,
    true),
  // What our team said of one film (its file and version): once.
  "film-watch": def(MarketingFilmWatch, marketingFilmWatchKey, true),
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
