// A lesson: one instruction that carries what a return, an amend or a
// failed check taught from one job to the next. A lesson is data kept
// by the host, proposed and decided by named roles; it is never an
// instruction until a decider approves it, and even then it reaches an
// agent only as marked data.
import { z } from "zod";
import { Timestamp, text } from "./primitives";
import { MarketingId } from "./marketing-id";
import { MarketingAgentId, MarketingArtifactId } from "./marketing-org";
import { MarketingClientId } from "./marketing-product-ids";

/** What a lesson came from. */
export const MARKETING_LESSON_TRIGGERS = ["return", "client-amend",
  "failed-check", "retro", "consult"] as const;
/** The review grounds a lesson names: the blocking grounds, and two
 * more that only a lesson may name. */
export const MARKETING_LESSON_GROUNDS = ["fact", "rule", "figure",
  "harm", "delivery", "brief", "taste"] as const;
/** The longest rule, and the longest quotation a rule may hold: a
 * quotation of 25 characters or more is refused. */
export const MARKETING_LESSON_RULE_CHARS = 300;
export const MARKETING_LESSON_QUOTE_CHARS = 24;
/** Days an approved lesson may go unshown before it is due a review. */
export const MARKETING_LESSON_REVIEW_DAYS = 180;
/** The most lessons one task shows, and the most characters. */
export const MARKETING_LESSON_SHOWN = 5;
export const MARKETING_LESSON_BLOCK_CHARS = 1000;

// a quotation in double marks, or in single marks that open and close
// at a word's edge: matches 'the best in town', not "client's ... brand's"
const QUOTED = new RegExp([
  '"([^"]*)"',
  "“([^”]*)”",
  "«([^»]*)»",
  "(?<![\\p{L}\\p{N}])['‘]"
    + "((?:[^'‘’]|(?<=\\p{L})['’](?=\\p{L})){20,})"
    + "['’](?![\\p{L}\\p{N}])",
].join("|"), "gu");

/** The longest quotation in a text, in characters: client words are
 * data, so a rule that carries a long quotation is refused. */
export function marketingLongestQuote(s: string): number {
  let most = 0;
  for (const m of s.matchAll(QUOTED)) {
    const quoted = m.slice(1).find((g) => g !== undefined) ?? "";
    most = Math.max(most, quoted.length);
  }
  return most;
}

/** An instruction: "Do ..." or "Do not ...", at most 300 characters,
 * and no long quotation of anyone's words. */
export const MarketingLessonRule = text(1,
  MARKETING_LESSON_RULE_CHARS).regex(/^Do(?: not)? \S/,
  "a rule starts \"Do ...\" or \"Do not ...\"").refine((r) =>
  marketingLongestQuote(r) <= MARKETING_LESSON_QUOTE_CHARS,
{ message: "a rule quotes 25 characters or more: client words are "
  + "data, not rules" });

export const MarketingLessonStatus = z.enum(["proposed", "approved",
  "retired"]);

/** One lesson. `client` is where it was learned; `scope` says where it
 * applies. `hits` counts the times it was shown to a task, `repeats`
 * the returns that named it after it was shown. */
export const MarketingLesson = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  scope: z.enum(["client", "agency"]),
  roles: z.array(MarketingAgentId).min(1),
  artifacts: z.array(MarketingArtifactId),
  trigger: z.enum(MARKETING_LESSON_TRIGGERS),
  ground: z.enum(MARKETING_LESSON_GROUNDS),
  rule: MarketingLessonRule,
  evidence: text(1, 160),
  status: MarketingLessonStatus,
  proposedBy: MarketingAgentId,
  decidedBy: MarketingAgentId.optional(),
  decidedAt: Timestamp.optional(),
  reason: text(1, 300).optional(),
  createdAt: Timestamp,
  hits: z.number().int().min(0),
  repeats: z.number().int().min(0),
  /** Tasks shown the lesson that were signed off with no return on
   * its ground. */
  held: z.number().int().min(0),
  /** How many distinct clients it was shown to. */
  reach: z.number().int().min(0).optional(),
  lastHitAt: Timestamp.optional(),
  /** A return's own words, kept only as quoted evidence. */
  quotes: z.array(text(1, 300)).optional(),
  /** Ids of later returns that added to an open proposal. */
  also: z.array(text(1, 160)).optional(),
  /** Agents whose proposal was added to this open one: each is told
   * the decision, as the proposer is. */
  askedBy: z.array(MarketingAgentId).optional(),
  /** Talks still to confirm an approval: until none is left the lesson
   * is shown to nobody. */
  waitsFor: z.array(text(1, 160)).optional(),
});
export type MarketingLesson = z.infer<typeof MarketingLesson>;

/** What `lesson_propose` takes: the host adds the rest. */
export const MarketingLessonProposeInput = z.strictObject({
  client: MarketingClientId,
  scope: z.enum(["client", "agency"]),
  roles: z.array(MarketingAgentId).min(1),
  artifacts: z.array(MarketingArtifactId),
  trigger: z.enum(MARKETING_LESSON_TRIGGERS),
  ground: z.enum(MARKETING_LESSON_GROUNDS),
  rule: MarketingLessonRule,
  evidence: text(1, 160),
});
export type MarketingLessonProposeInput =
  z.infer<typeof MarketingLessonProposeInput>;

/** What `lesson_decide` takes: approve or retire, with a reason. */
export const MarketingLessonDecideInput = z.strictObject({
  client: MarketingClientId,
  id: MarketingId,
  decision: z.enum(["approve", "retire"]),
  reason: text(1, 300),
  /** With approve: the rule the decider writes or rewrites. */
  rule: MarketingLessonRule.optional(),
});
export type MarketingLessonDecideInput =
  z.infer<typeof MarketingLessonDecideInput>;

/** What `lesson_list` takes: the client's lessons, narrowed. */
export const MarketingLessonListInput = z.strictObject({
  client: MarketingClientId,
  role: MarketingAgentId.optional(),
  artifact: MarketingArtifactId.optional(),
  status: MarketingLessonStatus.optional(),
});
export type MarketingLessonListInput =
  z.infer<typeof MarketingLessonListInput>;
