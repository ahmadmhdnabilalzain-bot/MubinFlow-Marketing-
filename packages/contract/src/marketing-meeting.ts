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
  MarketingOwner, MarketingPeriod, MarketingRef, marketingWhole,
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

const client = text(1, 120);
const meeting = MarketingId;

/** The chair calls a meeting: who and about what. */
export const MarketingMeetingCallInput = z.strictObject({
  client,
  kind: MarketingMeetingKind,
  attendees: z.array(MarketingAgentId).min(1),
  agenda: marketingWhole(),
  refs: z.array(MarketingRef).default([]),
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
<<<<<<< HEAD
  text: marketingProse(MARKETING_MEETING_TEXT_CHARS),
  ideas: z.array(said(1, MARKETING_MEETING_IDEA_CHARS)).optional(),
||||||| merged common ancestors
  text: marketingProse(MARKETING_MEETING_TEXT_CHARS),
  ideas: z.array(text(1, MARKETING_MEETING_IDEA_CHARS)).optional(),
=======
  text: marketingWhole(),
  ideas: z.array(marketingWhole()).optional(),
>>>>>>> origin/claude/w-fourth-join
});
export type MarketingMeetingContributeInput =
  z.infer<typeof MarketingMeetingContributeInput>;

/** One action the meeting agrees: a task for its owner. */
export const MarketingMeetingAction = z.strictObject({
  owner: MarketingOwner,
<<<<<<< HEAD
  what: said(1, 300),
||||||| merged common ancestors
  what: text(1, 300),
=======
  what: marketingWhole(),
>>>>>>> origin/claude/w-fourth-join
  due: IsoDate,
  ref: MarketingRef.optional(),
});
export type MarketingMeetingAction = z.infer<typeof MarketingMeetingAction>;

/** One attendee who disagreed, and why. */
export const MarketingMeetingDissent = z.strictObject({
  attendee: MarketingAgentId,
<<<<<<< HEAD
  why: said(1, 300),
||||||| merged common ancestors
  why: text(1, 300),
=======
  why: marketingWhole(),
>>>>>>> origin/claude/w-fourth-join
});
export type MarketingMeetingDissent =
  z.infer<typeof MarketingMeetingDissent>;

/** The chair closes the meeting: what was decided and who does what by
 * when. Who disagreed is each attendee's own word, in their talk. */
export const MarketingMeetingCloseInput = z.strictObject({
  used: MarketingUsedRows,
  client,
  meeting,
<<<<<<< HEAD
  decisions: z.array(said(1, 300)),
||||||| merged common ancestors
  decisions: z.array(text(1, 300)),
=======
  decisions: z.array(marketingWhole()),
>>>>>>> origin/claude/w-fourth-join
  actions: z.array(MarketingMeetingAction),
  /** Not yet confirmed: another round opens and nothing is closed. */
  again: marketingWhole().optional(),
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
  round: z.number().int().min(1),
  by: MarketingAgentId,
<<<<<<< HEAD
  text: marketingProse(MARKETING_MEETING_TEXT_CHARS),
  ideas: z.array(said(1, MARKETING_MEETING_IDEA_CHARS)),
||||||| merged common ancestors
  text: marketingProse(MARKETING_MEETING_TEXT_CHARS),
  ideas: z.array(text(1, MARKETING_MEETING_IDEA_CHARS)),
=======
  text: marketingWhole(),
  ideas: z.array(marketingWhole()),
>>>>>>> origin/claude/w-fourth-join
  at: Timestamp,
});
export type MarketingMeetingContribution =
  z.infer<typeof MarketingMeetingContribution>;

/** What the close left: the words, and the task of each action. */
export const MarketingMeetingClosed = z.strictObject({
  at: Timestamp,
<<<<<<< HEAD
  decisions: z.array(said(1, 300)),
||||||| merged common ancestors
  decisions: z.array(text(1, 300)),
=======
  decisions: z.array(marketingWhole()),
>>>>>>> origin/claude/w-fourth-join
  actions: z.array(MarketingMeetingAction.extend({
    task: MarketingId.optional() })),
  dissent: z.array(MarketingMeetingDissent),
});
export type MarketingMeetingClosed = z.infer<typeof MarketingMeetingClosed>;

/** What the chair's close says, kept until each attendee has confirmed
 * the decisions or recorded dissent. */
export const MarketingMeetingProposed = z.strictObject({
  at: Timestamp,
<<<<<<< HEAD
  decisions: z.array(said(1, 300)),
||||||| merged common ancestors
  decisions: z.array(text(1, 300)),
=======
  decisions: z.array(marketingWhole()),
>>>>>>> origin/claude/w-fourth-join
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
  attendees: z.array(MarketingAgentId).min(1),
  agenda: marketingWhole(),
  refs: z.array(MarketingRef),
  /** The rounds opened so far; the chair opens the next. */
  rounds: z.number().int().min(1),
  /** What the chair said was still open, one for each later round. */
  again: z.array(marketingWhole()).optional(),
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
