import { z } from "zod";
import { IsoDate, text, said } from "./primitives";
import {
  MarketingOwner, MarketingRef, marketingProse, marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { MarketingAgentId } from "./marketing-org";
import {
  MarketingMeetingKind, MARKETING_MEETING_IDEA_CHARS,
  MARKETING_MEETING_TEXT_CHARS,
} from "./marketing-meeting";
import { boundedText } from "./marketing-bounds";

const Said = z.strictObject({
  round: z.union([z.literal(1), z.literal(2)]),
  by: MarketingAgentId,
  text: marketingProse(MARKETING_MEETING_TEXT_CHARS),
  ideas: z.array(said(1, MARKETING_MEETING_IDEA_CHARS)),
});

const Action = z.strictObject({
  owner: MarketingOwner,
  what: said(1, 300),
  due: IsoDate,
  ref: MarketingRef.optional(),
  /** The id of the task the host made for the action. */
  task: text(1, 40),
});

const Dissent = z.strictObject({
  attendee: MarketingAgentId,
  why: said(1, 300),
});

/** The body of the notes of an internal meeting, one key per section. */
export const MarketingMeetingNotesBody = z.strictObject({
  meeting: marketingSection({
    id: boundedText(1, 40, "id"),
    kind: MarketingMeetingKind,
    chair: MarketingAgentId,
    attendees: z.array(MarketingAgentId).min(2),
    agenda: marketingProse(600),
    rounds: z.union([z.literal(1), z.literal(2)]),
  }),
  contributions: marketingTable(Said),
  decisions: z.array(said(1, 300)),
  actions: marketingTable(Action),
  dissent: marketingTable(Dissent),
}).superRefine((b, ctx) => {
  const room = new Set<string>(b.meeting.attendees);
  b.contributions.forEach((c, i) => {
    if (!room.has(c.by)) {
      ctx.addIssue({ code: "custom", path: ["contributions", i, "by"],
        message: "a contribution is an attendee's" });
    }
    if (c.round > b.meeting.rounds) {
      ctx.addIssue({ code: "custom", path: ["contributions", i, "round"],
        message: "a round the meeting did not hold" });
    }
  });
  b.dissent.forEach((d, i) => {
    if (!room.has(d.attendee)) {
      ctx.addIssue({ code: "custom", path: ["dissent", i, "attendee"],
        message: "dissent names an attendee" });
    }
  });
});
export type MarketingMeetingNotesBody =
  z.infer<typeof MarketingMeetingNotesBody>;

/** The whole notes of a meeting: frame and body. */
export const MarketingMeetingNotes =
  marketingArtifact("meeting-notes", MarketingMeetingNotesBody);
export type MarketingMeetingNotes = z.infer<typeof MarketingMeetingNotes>;

/** Template heading -> body key (the header block is the frame). */
export const MARKETING_MEETING_NOTES_SECTIONS = {
  "Meeting": "meeting",
  "Contributions": "contributions",
  "Decisions": "decisions",
  "Actions": "actions",
  "Dissent": "dissent",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_MEETING_NOTES_HEADER = [] as const;
