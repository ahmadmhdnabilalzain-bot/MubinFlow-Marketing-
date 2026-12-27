// The fifteenth and sixteenth tools: `alarm_answer`, by which the
// account manager (or the operations manager, once an alarm was sent
// up) answers an alarm with an action or a reason, and `learning_note`,
// by which the marketing analyst has the week's note written from the
// 72-hour judgements. The caller and the client are the host's.
import { z } from "zod";
import { Timestamp, text } from "./primitives";
import { MarketingWeek, marketingProse } from "./marketing-fields";
import {
  MarketingAlarmKind, MarketingAlarmReply,
} from "./marketing-figures";
import { MarketingClientId } from "./marketing-product-ids";

/** The roles that may call `alarm_answer`. */
export const MARKETING_ALARM_CALLERS = ["account-manager",
  "operations-manager"] as const;

/** The roles that may call `learning_note`. */
export const MARKETING_NOTE_CALLERS = ["marketing-analyst"] as const;

/** An answer to an alarm: what is being done, or why nothing is. */
export const MarketingAlarmAnswerInput = z.strictObject({
  client: MarketingClientId,
  kind: MarketingAlarmKind,
  subject: text(1, 80),
  answer: z.strictObject({
    kind: z.enum(["action", "reason"]),
    words: marketingProse(600).min(10),
    /** For a held piece: stop it, or let it go on. */
    reply: MarketingAlarmReply.optional(),
    /** Closes a row nothing else can close; without it, only noted. */
    settled: z.literal(true).optional(),
    /** One more run of a held maker. */
    goOn: z.literal(true).optional(),
    /** The row's round as it was read, for a go-on on a row come back. */
    round: z.int().min(0).optional(),
    /** A "new date" row: the date the post goes out, after now. */
    date: Timestamp.optional(),
  }),
});
export type MarketingAlarmAnswerInput =
  z.infer<typeof MarketingAlarmAnswerInput>;

/** The week whose note is wanted. The findings are the engine's. */
export const MarketingLearningNoteInput = z.strictObject({
  client: MarketingClientId,
  week: MarketingWeek,
});
export type MarketingLearningNoteInput =
  z.infer<typeof MarketingLearningNoteInput>;
