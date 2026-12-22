// A quick question from one agent to a named colleague, in the middle
// of a task, and the colleague's short answer. The question never
// replaces a review, a sign-off, a release or a question to the client.
import { z } from "zod";
import { Timestamp, text } from "./primitives";
import { MarketingRef } from "./marketing-fields";
import { MarketingAgentId } from "./marketing-org";
import { MarketingClientId } from "./marketing-product-ids";
import { boundedText } from "./marketing-bounds";

/** What a consult may hold: the most characters and options. */
export const MARKETING_CONSULT_LIMITS = {
  question: 400, option: 120, options: 4, answer: 600,
  perTask: 3,
} as const;

const L = MARKETING_CONSULT_LIMITS;
const client = text(1, 120);
/** A job a consult is booked under: `artifact@version`, or the id of a
 * work request. */
export const MarketingConsultRef = z.union([MarketingRef,
  z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._-]{0,99}(@[1-9][0-9]{0,5})?$/)
]);
export type MarketingConsultRef = z.infer<typeof MarketingConsultRef>;

/** `consult`: one short question to one named colleague. */
export const MarketingConsultInput = z.strictObject({
  client,
  // A name, not an enum: the host refuses a person and an unknown
  // agent in words that say what to do instead.
  to: text(1, 60),
  question: text(1, L.question),
  options: z.array(text(1, L.option)).min(1).max(L.options).optional(),
  ref: MarketingConsultRef.optional(),
});
export type MarketingConsultInput = z.infer<typeof MarketingConsultInput>;

/** `consult_answer`: the colleague's short answer to a consult. */
export const MarketingConsultAnswerInput = z.strictObject({
  client,
  consult: text(1, 120),
  answer: text(1, L.answer),
  choice: z.number().int().min(0).max(L.options - 1).optional(),
});
export type MarketingConsultAnswerInput =
  z.infer<typeof MarketingConsultAnswerInput>;

/** The record of a consult, kept from the question to the answer.
 * Key: its id. */
export const MarketingConsult = z.strictObject({
  id: boundedText(1, 120, "id"),
  client: MarketingClientId,
  asker: MarketingAgentId,
  to: MarketingAgentId,
  askerTask: text(1, 120),
  consultTask: text(1, 120),
  n: z.number().int().min(1).max(L.perTask),
  question: text(1, L.question),
  options: z.array(text(1, L.option)).max(L.options).optional(),
  ref: MarketingRef.optional(),
  /** The job the colleague's task is booked under, as text. */
  jobRef: boundedText(1, 120, "id").optional(),
  state: z.enum(["open", "answered"]),
  answer: text(1, L.answer).optional(),
  choice: z.number().int().min(0).max(L.options - 1).optional(),
  askedAt: Timestamp,
  answeredAt: Timestamp.optional(),
}).superRefine((c, ctx) => {
  const done = c.state === "answered";
  if (done !== (c.answer !== undefined && c.answeredAt !== undefined)) {
    ctx.addIssue({ code: "custom", path: ["answer"],
      message: "an answered consult holds its answer and its time" });
  }
  if (c.choice !== undefined && (c.options === undefined
    || c.choice >= c.options.length)) {
    ctx.addIssue({ code: "custom", path: ["choice"],
      message: "a choice is an index into the options" });
  }
});
export type MarketingConsult = z.infer<typeof MarketingConsult>;
