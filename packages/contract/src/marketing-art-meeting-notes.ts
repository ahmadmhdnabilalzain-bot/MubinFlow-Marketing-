import { z } from "zod";
import { IsoDate, text, said } from "./primitives";
import {
  MarketingOwner, MarketingRef, marketingSection, marketingWhole,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { MarketingAgentId } from "./marketing-org";
import {
  MarketingMeetingKind,
} from "./marketing-meeting";
import { boundedText } from "./marketing-bounds";

const Said = z.strictObject({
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
});

const Action = z.strictObject({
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
  /** The id of the task the host made for the action. */
  task: text(1, 40),
});

const Dissent = z.strictObject({
  attendee: MarketingAgentId,
<<<<<<< HEAD
  why: said(1, 300),
||||||| merged common ancestors
  why: text(1, 300),
=======
  why: marketingWhole(),
>>>>>>> origin/claude/w-fourth-join
});

/** The body of the notes of an internal meeting, one key per section. */
export const MarketingMeetingNotesBody = z.strictObject({
  meeting: marketingSection({
    id: boundedText(1, 40, "id"),
    kind: MarketingMeetingKind,
    chair: MarketingAgentId,
    attendees: z.array(MarketingAgentId).min(1),
    agenda: marketingWhole(),
    rounds: z.number().int().min(1),
  }),
  contributions: marketingTable(Said),
<<<<<<< HEAD
  decisions: z.array(said(1, 300)),
||||||| merged common ancestors
  decisions: z.array(text(1, 300)),
=======
  decisions: z.array(marketingWhole()),
>>>>>>> origin/claude/w-fourth-join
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
