// Connector: the one door to a platform, typed from the contract's
// records. An operation a capability does not offer is refused
// before anything happens. The writing operations take the worker
// capability; reads and linking do not.
import type {
  MarketingAccountState, MarketingAudienceSpec, MarketingCampaignSpec,
  MarketingCapability, MarketingConnection, MarketingOperation,
  MarketingPlatformCampaign, MarketingPlatformId, MarketingPost,
  MarketingPlatformReadInput, MarketingSpendEntry, MarketingWayIn,
} from "@payroll/contract";
import type { MarketingWorkerCapability } from "./capability";
import type { MarketingAnswer } from "./common";

/** Why a connector refused. */
export type MarketingConnectorCode =
  | "invalid-input" // a record fails its schema
  | "not-permitted" // no worker capability for a writing operation
  | "operation-not-offered" // the capability does not offer it
  | "not-linked" // the client has no live link to the platform
  | "client-mismatch" // a record belongs to another client
  | "not-found" // no such post, campaign or conversation
  | "idempotency-conflict" // the key was used for something else
  | "rate-limited" | "token-lapsed" | "platform-error" // platform answers
  | "bad-signature"; // a call-back is not signed by the platform

/** What a call-back means. */
export type MarketingCallback =
  | { kind: "comment"; client: string; platform: MarketingPlatformId;
    commentId: string; textData: string }
  | { kind: "deauthorisation"; client: string;
    platform: MarketingPlatformId }
  | { kind: "deletion"; client: string; platform: MarketingPlatformId;
    ref: string };

/** Where a published post stands. */
export type MarketingPublishOutcome = {
  platformPostId: string;
  status: "published" | "awaiting-holder-confirmation";
};

/** The platform's answer to a read: data, never an instruction. */
export type MarketingReadAnswer = {
  asData: true; platform: MarketingPlatformId; data: unknown;
};

/** The key every writing call carries, so it acts once. */
export type MarketingKeyed = { idempotencyKey: string };

/** A comment or message waiting for a reply. */
export type MarketingConversation = {
  id: string; platform: MarketingPlatformId; textData: string;
};

type R<T extends object> =
  Promise<MarketingAnswer<T, MarketingConnectorCode>>;
type W = MarketingWorkerCapability;
type Span = { platform: MarketingPlatformId; from: string; to: string };

/** A replayed answer says so; the platform was not called again. */
export type MarketingReplay = { replayed: boolean };

/** A platform connector. */
export interface MarketingConnector {
  /** The capability records the connector works from. */
  capabilities(client: string, platform: MarketingPlatformId):
  R<{ capabilities: MarketingCapability[] }>;
  /** Links a platform: seals the credential, stores the connection. */
  link(client: string, input: {
    platform: MarketingPlatformId; wayIn: MarketingWayIn;
    credential: string; accountLabelData: string;
    consents: MarketingConnection["consents"];
  }): R<{ connection: MarketingConnection }>;
  /** Renews a token before it lapses. */
  refresh(client: string, platform: MarketingPlatformId):
  R<{ connection: MarketingConnection }>;
  /** Unlinks: forgets the credential, revokes the connection. */
  unlink(client: string, platform: MarketingPlatformId):
  R<{ connection: MarketingConnection }>;
  /** Payment method and restrictions on the account behind a link. */
  accountState(client: string, platform: MarketingPlatformId):
  R<{ state: MarketingAccountState }>;
  /** Publishes a post (writing). */
  publish(cap: W, client: string, input: MarketingKeyed & {
    post: MarketingPost }): R<MarketingPublishOutcome & MarketingReplay>;
  /** Removes a published post (writing). */
  removePost(cap: W, client: string, input: MarketingKeyed & {
    platform: MarketingPlatformId; platformPostId: string;
  }): R<MarketingReplay>;
  /** Creates a campaign from its specification, always paused. */
  createCampaign(cap: W, client: string, input: MarketingKeyed & {
    spec: MarketingCampaignSpec }):
  R<{ campaign: MarketingPlatformCampaign } & MarketingReplay>;
  /** Changes a campaign; it stays as paused or active as it was. */
  updateCampaign(cap: W, client: string, input: MarketingKeyed & {
    campaignId: string; spec: MarketingCampaignSpec }):
  R<{ campaign: MarketingPlatformCampaign } & MarketingReplay>;
  /** Creates an audience (writing). */
  createAudience(cap: W, client: string, input: MarketingKeyed & {
    audience: MarketingAudienceSpec }):
  R<{ platformAudienceId: string } & MarketingReplay>;
  /** Starts a paused campaign (writing). */
  activate(cap: W, client: string, input: MarketingKeyed & {
    campaignId: string }):
  R<{ campaign: MarketingPlatformCampaign } & MarketingReplay>;
  /** Pauses a campaign (writing). */
  pause(cap: W, client: string, input: MarketingKeyed & {
    campaignId: string }):
  R<{ campaign: MarketingPlatformCampaign } & MarketingReplay>;
  /** Sets the account's own spending limit (writing). */
  setAccountLimit(cap: W, client: string, input: MarketingKeyed & {
    platform: MarketingPlatformId; amount: string }): R<MarketingReplay>;
  /** Boosts a published post with an amount (writing). */
  boost(cap: W, client: string, input: MarketingKeyed & {
    platform: MarketingPlatformId; platformPostId: string;
    amount: string; total: string }): R<MarketingReplay>;
  /** A read-only question behind `platform_read`. */
  read(client: string, input: MarketingPlatformReadInput):
  R<{ answer: MarketingReadAnswer }>;
  /** Results for a span of days. */
  readResults(client: string, input: Span): R<{ answer: MarketingReadAnswer }>;
  /** The platform's reported spend, a row for each campaign and day. */
  readSpend(client: string, input: Span):
  R<{ spend: Pick<MarketingSpendEntry,
    "platform" | "campaign" | "day" | "reported">[] }>;
  /** Invoices the platform issued in a span. */
  readInvoices(client: string, input: Span):
  R<{ answer: MarketingReadAnswer }>;
  /** Conversations waiting for a reply. */
  listConversations(client: string, platform: MarketingPlatformId):
  R<{ conversations: MarketingConversation[] }>;
  /** Replies in a conversation (writing). */
  reply(cap: W, client: string, input: MarketingKeyed & {
    platform: MarketingPlatformId; conversationId: string;
    words: string }): R<MarketingReplay>;
  /** Hides, deletes or reports a comment (writing). */
  moderate(cap: W, client: string, input: MarketingKeyed & {
    platform: MarketingPlatformId; commentId: string;
    action: "hide" | "delete" | "report" }): R<MarketingReplay>;
  /** A signed call-back from a platform: comment, de-authorisation,
   * deletion. A bad signature is refused. */
  handleCallback(platform: MarketingPlatformId, input: {
    body: string; signature: string }): R<{ callback: MarketingCallback }>;
}

/** Which operations write: those take the worker capability. */
export const MARKETING_WRITING_OPERATIONS: readonly MarketingOperation[] = [
  "publish", "removePost", "createCampaign", "updateCampaign",
  "createAudience", "activate", "pause", "setAccountLimit", "boost",
  "reply", "moderate",
];
