// What the scheduling order's steps share: the order's types and doors,
// its state, and the small helpers the steps and the send use.
import type {
  createZernio, MediaFile,
} from "@payroll/marketing-connect-zernio";
import {
  marketingWindowFloor,
} from "@payroll/engine/marketing";
import {
  type ScheduleApproval, type SchedulePiece,
} from "@payroll/marketing/marketing";
import type { NewUnit } from "@payroll/marketing-queue";
import type {
  CampaignApproval, CampaignPlan, LinkedAccount, Totals,
} from "@payroll/marketing-connect-zernio";
import { queueClientMessage } from "./client-messages";
import type { JobEnv } from "./jobs";
import type { Uploaded } from "./schedule-media";
import * as say from "./schedule-order-texts";

export type ContentPiece = Omit<SchedulePiece, "accountId" | "publishAt">
  & { caption: string; media?: MediaFile[];
    /** The slot the month's calendar gave the piece (4wm). */
    publishAt?: string;
    /** The client's page showing the piece's files and caption. */
    page?: string;
    /** The SHA-256 of each file the client attached themselves. */
    theirs?: string[];
    /** The content order whose folder holds the files. */
    contentOrder?: string };
export type ScheduleConfig = { profileId: string; platforms: string[];
  /** The handle the client gave for each platform (lower case). */
  handles: Record<string, string>;
  campaign: boolean; periodStart: string; periodDays: number;
  silenceHours: number | "never";
  agencyAccountIds: string[]; closed?: boolean;
  /** The content order has no social form: nothing says where to post. */
  noForm?: boolean };
export type Money = { ok: true } | { ok: false; reason: string };

/** A post Zernio took: what the figures readers need of it (4uo). */
export type SentPost = { client: string; order: string; piece: string;
  platform: string; accountId: string; postId: string; publishAt: string;
  caption: string; files: string[]; at: string };

/** What the order needs of the rest of the product. */
export interface SchedulePorts {
  orders(client: string): Promise<string[]>;
  config(client: string, order: string): Promise<ScheduleConfig>;
  content(client: string, order: string): Promise<ContentPiece[]>;
  zernio: ReturnType<typeof createZernio>;
  connectUrl(client: string, order: string, platform: string):
  Promise<string>;
  enqueue(u: NewUnit): Promise<void>;
  /** One boost of a post that went out; `posted` are Zernio's post ids. */
  proposeCampaign(client: string, order: string, linked: LinkedAccount[],
    posted: string[]): Promise<CampaignPlan | undefined>;
  /** The approval the client signed in to give; never silence. */
  campaignApproval(client: string, order: string, campaign: string):
  Promise<CampaignApproval | undefined>;
  maySpend(client: string, order: string, step: string): Promise<Money>;
  /** Told of each send that succeeded, so the store keeps its `post`. */
  posted?(x: SentPost): Promise<void>;
}

export type Step = "link" | "calendar" | "approve" | "post" | "campaign"
  | "monitor";
export type Planned = { accountId: string; publishAt: string };
export type ScheduleState = { step: Step; since: string;
  linked: LinkedAccount[]; baseline?: Totals; planned: Record<string,
    Planned>; approvals: Record<string, ScheduleApproval>;
  sent: Record<string, { postId?: string; at: string;
    /** Its publish was read back. */
    seen?: boolean }>;
  /** The time a piece had before it was given a new one. */
  was?: Record<string, string>;
  failures: Record<string, number>; held: Record<string, string[]>;
  /** Times a post was sent back to the queue after a refusal. */
  attempts: Record<string, number>; asked: string[];
  /** Of those, the times it was held: a hold is not a try. */
  freed?: Record<string, number>;
  /** The fingerprint of each piece when it was first seen: what the
   * client was shown, to be the file that is sent. */
  shown: Record<string, string>;
  /** When that was, so a piece shown anew is seen anew. */
  shownAt?: Record<string, string>;
  /** When the period's report is due, while it is ahead. */
  reportAt?: string;
  /** The posts a report has counted. */
  reported?: string[];
  /** Posted and reported: nothing is owed. */
  done?: boolean;
  campaign?: { plan: CampaignPlan; id?: string;
    /** When a start was sent whose answer is not on record yet. */
    starting?: string;
    /** The platform it runs on, kept at the launch: it is paused there. */
    platform?: string;
    warned?: boolean; stopped?: boolean }; reports: string[] };

export const HOUR = 3_600_000;
export const COLL = "schedule-order";

/** The one lock of a scheduling order: the clock and the client's acts. */
export const scheduleLock = (client: string, order: string) =>
  `schedule:${client}/${order}`;
export const MAX_TRIES = 3;
/** A post: the first send and one retry, then the client's own hands. */
export const POST_TRIES = 2;
export const spent = (s: ScheduleState, id: string) =>
  (s.attempts[id] ?? 0) - (s.freed?.[id] ?? 0) >= POST_TRIES;
export const fresh = (at: string): ScheduleState => ({ step: "link", since: at,
  linked: [], planned: {}, approvals: {}, sent: {}, failures: {}, held: {},
  attempts: {}, asked: [], shown: {},
  reports: [] });

export type Run = { e: JobEnv; p: SchedulePorts; client: string; order: string;
  at: string; cfg: ScheduleConfig; s: ScheduleState };
export const tell = (r: Run, key: string, w: say.Words, link?: string) =>
  queueClientMessage(r.e,
  { client: r.client, key: `schedule/${r.order}/${key}`, kind: "stage",
    at: r.at, ...w, ...(link ? { link } : {}) });
export const gulf = (iso: string) => new Date(Date.parse(iso) + 4 * HOUR)
  .toISOString().slice(0, 16).replace("T", " ");

/** The silence window in hours: the client's own, never below 48. */
export const windowHours = (r: Run) => typeof r.cfg.silenceHours === "number"
  ? Math.max(r.cfg.silenceHours, marketingWindowFloor("first"))
  : marketingWindowFloor("first");

export const gateOf = (r: Run, x: ContentPiece): SchedulePiece => ({ ...x,
  ...r.s.planned[x.id]!, approval: r.s.approvals[x.id] });
export const gateCtx = (r: Run) => ({ now: r.at, profileId: r.cfg.profileId,
  linked: r.s.linked, agencyAccountIds: r.cfg.agencyAccountIds,
  silenceHours: r.cfg.silenceHours, clashMinutes: 30,
  taken: Object.keys(r.s.sent).filter((id) => r.s.planned[id]).map((id) =>
    ({ accountId: r.s.planned[id]!.accountId, at:
      r.s.planned[id]!.publishAt })) });

export const POSTS = "schedule-post";
export type PostResult = {
  state: "posted" | "failed" | "held" | "partial"; at: string;
  /** Which queued try this is the answer of. */
  attempt?: number;
  uploads?: Uploaded[];
  postId?: string; reasons?: string[] };
export const postKey = (r: { client: string; order: string }, piece: string) =>
  `${r.client}/${r.order}/${piece}`;
