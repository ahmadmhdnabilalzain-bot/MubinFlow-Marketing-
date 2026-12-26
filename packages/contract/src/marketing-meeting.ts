// Internal meetings: the five kinds, who chairs each, the inputs of
// the tools (`meeting_call`, `meeting_contribute`, `meeting_close`,
// and `meeting_read`, which gives a task what it may read of the
// meeting, because a task's words are cut at 2000 characters) and the
// record the host keeps. Hosts decide who may do what; the schemas
// only say what a well-formed input looks like.
import { z } from "zod";
import { MarketingUsedRows } from "./marketing-used";
import { IsoDate, Timestamp, text, said } from "./primitives";
import {
  MarketingOwner, MarketingPeriod, MarketingRef, marketingProse,
} from "./marketing-fields";
import { MarketingId } from "./marketing-id";
import { MarketingAgentId } from "./marketing-org";
import { MarketingClientId } from "./marketing-product-ids";

/** The kinds of internal meeting. */
export const MARKETING_MEETING_KINDS = ["kickoff", "ideas",
  "creative-review", "wip", "retro"] as const;
export const MarketingMeetingKind = z.enum(MARKETING_MEETING_KINDS);
export type MarketingMeetingKind = z.infer<typeof MarketingMeetingKind>;

/** Who may chair each kind (LEDGER 4dr). */
export const MARKETING_MEETING_CHAIRS: Record<MarketingMeetingKind,
  readonly z.infer<typeof MarketingAgentId>[]> = {
  kickoff: ["project-manager"],
  wip: ["project-manager", "account-manager"],
  ideas: ["creative-director"],
  "creative-review": ["creative-director"],
  retro: ["operations-manager"],
};

/** The most characters of an agenda, a contribution and an idea. */
export const MARKETING_MEETING_AGENDA_CHARS = 600;
export const MARKETING_MEETING_TEXT_CHARS = 800;
export const MARKETING_MEETING_IDEA_CHARS = 160;

const client = text(1, 120);
const meeting = MarketingId;

/** The chair calls a meeting: who, about what, for how many rounds. */
export const MarketingMeetingCallInput = z.strictObject({
  client,
  kind: MarketingMeetingKind,
  attendees: z.array(MarketingAgentId).min(2),
  agenda: marketingProse(MARKETING_MEETING_AGENDA_CHARS),
  refs: z.array(MarketingRef).default([]),
  rounds: z.union([z.literal(1), z.literal(2)]),
}).superRefine((v, ctx) => {
  if (new Set(v.attendees).size !== v.attendees.length) {
    ctx.addIssue({ code: "custom", path: ["attendees"],
      message: "an attendee is listed once" });
  }
});
export type MarketingMeetingCallInput =
  z.infer<typeof MarketingMeetingCallInput>;

/** An attendee's words for one round, and ideas if the kind has them. */
export const MarketingMeetingContributeInput = z.strictObject({
  used: MarketingUsedRows,
  client,
  meeting,
  text: marketingProse(MARKETING_MEETING_TEXT_CHARS),
  ideas: z.array(said(1, MARKETING_MEETING_IDEA_CHARS)).optional(),
});
export type MarketingMeetingContributeInput =
  z.infer<typeof MarketingMeetingContributeInput>;

/** One action the meeting agrees: a task for its owner. */
export const MarketingMeetingAction = z.strictObject({
  owner: MarketingOwner,
  what: said(1, 300),
  due: IsoDate,
  ref: MarketingRef.optional(),
});
export type MarketingMeetingAction = z.infer<typeof MarketingMeetingAction>;

/** One attendee who disagreed, and why. */
export const MarketingMeetingDissent = z.strictObject({
  attendee: MarketingAgentId,
  why: said(1, 300),
});
export type MarketingMeetingDissent =
  z.infer<typeof MarketingMeetingDissent>;

/** The chair closes the meeting: what was decided and who does what by
 * when. Who disagreed is each attendee's own word, in their talk. */
export const MarketingMeetingCloseInput = z.strictObject({
  used: MarketingUsedRows,
  client,
  meeting,
  decisions: z.array(said(1, 300)),
  actions: z.array(MarketingMeetingAction),
});
export type MarketingMeetingCloseInput =
  z.infer<typeof MarketingMeetingCloseInput>;

/** A task asks to read what the meeting lets it read. */
export const MarketingMeetingReadInput = z.strictObject({
  client, meeting,
});
export type MarketingMeetingReadInput =
  z.infer<typeof MarketingMeetingReadInput>;

/** What an attendee said in one round. */
export const MarketingMeetingContribution = z.strictObject({
  round: z.union([z.literal(1), z.literal(2)]),
  by: MarketingAgentId,
  text: marketingProse(MARKETING_MEETING_TEXT_CHARS),
  ideas: z.array(said(1, MARKETING_MEETING_IDEA_CHARS)),
  at: Timestamp,
});
export type MarketingMeetingContribution =
  z.infer<typeof MarketingMeetingContribution>;

/** What the close left: the words, and the task of each action. */
export const MarketingMeetingClosed = z.strictObject({
  at: Timestamp,
  decisions: z.array(said(1, 300)),
  actions: z.array(MarketingMeetingAction.extend({
    task: MarketingId.optional() })),
  dissent: z.array(MarketingMeetingDissent),
});
export type MarketingMeetingClosed = z.infer<typeof MarketingMeetingClosed>;

/** What the chair's close says, kept until each attendee has confirmed
 * the decisions or recorded dissent. */
export const MarketingMeetingProposed = z.strictObject({
  at: Timestamp,
  decisions: z.array(said(1, 300)),
  actions: z.array(MarketingMeetingAction),
});
export type MarketingMeetingProposed =
  z.infer<typeof MarketingMeetingProposed>;

/** The record of a meeting the host keeps, one for each id. */
export const MarketingMeeting = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  kind: MarketingMeetingKind,
  chair: MarketingAgentId,
  attendees: z.array(MarketingAgentId).min(2),
  agenda: marketingProse(MARKETING_MEETING_AGENDA_CHARS),
  refs: z.array(MarketingRef),
  rounds: z.union([z.literal(1), z.literal(2)]),
  period: MarketingPeriod,
  /** The task of the chair that called it. */
  calledIn: MarketingId,
  calledAt: Timestamp,
  state: z.enum(["open", "closed"]),
  contributions: z.array(MarketingMeetingContribution),
  closed: MarketingMeetingClosed.optional(),
  proposed: MarketingMeetingProposed.optional(),
}).superRefine((m, ctx) => {
  if ((m.state === "closed") !== (m.closed !== undefined)) {
    ctx.addIssue({ code: "custom", path: ["closed"],
      message: "a closed meeting has its close, and only it" });
  }
});
export type MarketingMeeting = z.infer<typeof MarketingMeeting>;
