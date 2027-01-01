// An open talk between agents, as in an office: any agent asks any
// other, on any matter, in the middle of its work, as often and as long
// as the matter needs, and whoever opened it ends it (LEDGER 5df). It
// never replaces a review, a sign-off, a release or a question to the
// client.
import { z } from "zod";
import { MARKETING_RUNAWAY_CHARS, SAID_TEXT, Timestamp, text }
  from "./primitives";
import { MarketingRef } from "./marketing-fields";
import { MarketingAgentId } from "./marketing-org";
import { MarketingClientId } from "./marketing-product-ids";
import { boundedText } from "./marketing-bounds";

/** A matter with this many turns, and every so many after, is shown to
 * the operator. Nothing is cut: the work goes on. */
export const MARKETING_TALK_MANY_TURNS = 12;

/** A turn is what a seat said, whole, on as many lines as it takes: only a
 * runaway is refused, and aloud. */
const said = z.string().trim().min(1).max(MARKETING_RUNAWAY_CHARS)
  .regex(SAID_TEXT);
const client = text(1, 120);
/** A job a consult is booked under: `artifact@version`, or the id of a
 * work request. */
export const MarketingConsultRef = z.union([MarketingRef,
  z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._-]{0,99}(@[1-9][0-9]{0,5})?$/)
]);
export type MarketingConsultRef = z.infer<typeof MarketingConsultRef>;

const agent = text(1, 60);

/** A point is its words, or a list of entries with their own points. */
const Points = z.record(z.string(), z.union([
  z.string(), z.array(z.record(z.string(), z.string()))]));
export type MarketingTalkPoints = z.infer<typeof Points>;

/** The points of a call that speaks to another agent, beside its words. */
const points = Points.optional().describe("Required: each point of this "
  + "message, beside your words. A call without them files nothing and "
  + "answers with the list.");

/** `consult`: an open question to one colleague, or to several in one
 * talk. Documents go by reference. */
export const MarketingConsultInput = z.strictObject({
  client,
  // Names, not an enum: the host refuses a person and an unknown
  // agent in words that say what to do instead.
  to: z.union([agent, z.array(agent).min(1)]),
  question: said,
  options: z.array(said).min(1).optional(),
  ref: z.union([MarketingConsultRef,
    z.array(MarketingConsultRef).min(1)]).optional(),
  points,
});
export type MarketingConsultInput = z.infer<typeof MarketingConsultInput>;

/** `consult_answer`: the colleague's answer to a consult. */
export const MarketingConsultAnswerInput = z.strictObject({
  client,
  consult: text(1, 120),
  answer: said,
  choice: z.number().int().min(0).optional(),
  /** On a manager's ruling, and only there: false, the work does not
   * stand and its maker acts on the ruling first. */
  stands: z.boolean().optional(),
  /** Only on the take-back question, asked of the manager: whether the
   * earlier "does not stand" is taken back. */
  takeBack: z.boolean().optional(),
  points,
});
export type MarketingConsultAnswerInput =
  z.infer<typeof MarketingConsultAnswerInput>;

/** `talk_close`: the opener (or, after a ruling, either side) says
 * whether the matter is settled. `words`: what it now does, or what is
 * still open. */
export const MarketingTalkCloseInput = z.strictObject({
  client,
  talk: text(1, 120),
  settled: z.boolean(),
  words: said,
  points,
});
export type MarketingTalkCloseInput =
  z.infer<typeof MarketingTalkCloseInput>;

/** `talk_read`: one talk of the reader's whole, in order; with no id,
 * the reader's talks, oldest first. */
export const MarketingTalkReadInput = z.strictObject({
  client,
  talk: text(1, 120).optional(),
});
export type MarketingTalkReadInput = z.infer<typeof MarketingTalkReadInput>;

/** The channels on which the app holds talks between agents. */
export const MARKETING_TALK_CHANNELS = ["consult", "escalation",
  "hand-over", "review-point", "override", "return",
  "meeting-decisions", "meeting-action", "council",
  "team-queue", "intake-review", "floor-judge", "arabic-approve",
  "attempt-judge", "reader-panel", "search-change-set",
  "ad-reading", "intake-watch", "lesson", "build-review", "support",
  "contact-check", "click-cap"] as const;
export type MarketingTalkChannel = (typeof MARKETING_TALK_CHANNELS)[number];
export { MARKETING_SAY_FULL, MARKETING_SAY_RULING,
  MARKETING_SAY_TAKE_BACK, MARKETING_TALK_ASKS,
  MARKETING_TALK_ROUNDS, MARKETING_TALK_RULING_ASKS }
  from "./marketing-rounds";


const Turn = z.strictObject({
  by: MarketingAgentId,
  // `event` is a machine fact (a piece was made): it is nobody's speech
  // and moves the talk nowhere
  kind: z.enum(["ask", "answer", "again", "confirm", "ruling", "cancel",
    "event"]),
  text: said,
  at: Timestamp,
  /** What the message holds, point by point (org/talk-content.json),
   * beside its words. A turn from before the points still reads. */
  points: Points.optional(),
  /** A seat said no, or nothing: the talk is held until released. */
  refusal: z.boolean().optional(),
  /** A person released the hold here: asks and tries start again. */
  released: z.boolean().optional(),
  /** A reply that could not be taken, as it came: no words of the talk,
   * only what the seat is shown when it is asked again. */
  reply: z.string().optional(),
  /** A person asked for another try: every seat starts afresh. */
  tried: z.boolean().optional(),
  /** A missing confirmation is asked again: askings new, tries kept. */
  reasked: z.boolean().optional(),
  /** A hold for saying nothing: waking the seat lifts it. */
  silent: z.boolean().optional(),
  /** Read in the asker's place: its yes or no stands as the asker's. */
  takes: z.boolean().optional(),
  /** A file of the ruled work is not as it was: held until put back. */
  changed: z.literal(true).optional(),
});
export type MarketingTalkTurn = z.infer<typeof Turn>;

/** One seat's marks on a "stands": its list, or how long it has been
 * silent (tools/lib/lift-ask.mjs). */
const Marks = z.strictObject({
  rows: z.array(z.strictObject({ n: z.number().int().min(1),
    none: z.literal(true).optional(),
    faults: z.array(z.strictObject({ fault: said,
      kind: said })) })).optional(),
  seat: MarketingAgentId.optional(),
  since: z.number().optional(),
  asked: z.number().int().min(1).optional(),
});

/** What a floor or road talk keeps of whether its "stands" lifts anything,
 * and of the piece it refused. */
const lift = {
  /** The two seats' answers, for the review and work of `print`. */
  lifting: z.strictObject({ print: text(1, 80), own: Marks, second: Marks })
    .optional(),
  /** true, both marked it taste; false, the piece stays refused; "own",
   * a road whose own judge alone takes a finding back. */
  lifted: z.union([z.boolean(), z.literal("own")]).optional(),
  /** Refused only until a silent seat answers. */
  liftWaits: z.literal(true).optional(),
  liftedBy: z.array(MarketingAgentId).optional(),
  liftedWhat: z.array(said).optional(),
  notLifted: said.optional(),
  /** The bytes this "stands" refused, for ever. */
  refused: z.array(text(1, 200)).optional(),
  /** Another piece that passed since, by its print. */
  answered: text(1, 200).optional(),
  /** The refused bytes came back after `answered`. */
  again: z.literal(true).optional(),
  /** Released with nothing lifted: it waits for a changed piece. */
  back: z.literal(true).optional(),
};

/** The record of a talk between two agents, from the question to the
 * opener's confirmation. `asker` opened it; only the asker confirms.
 * Key: its id. */
export const MarketingConsult = z.strictObject({
  id: boundedText(1, 120, "id"),
  client: MarketingClientId,
  asker: MarketingAgentId,
  to: MarketingAgentId,
  askerTask: text(1, 120),
  /** The task that first asked, once a later move has a task of its own. */
  askedIn: text(1, 120).optional(),
  /** The ruler has no task yet: what it must be shown cannot be read. */
  unshown: z.literal(true).optional(),
  consultTask: text(1, 120),
  n: z.number().int().min(1),
  question: said,
  options: z.array(said).optional(),
  ref: MarketingRef.optional(),
  /** Every document named, where there is more than one. */
  refs: z.array(MarketingRef).optional(),
  /** The id of the talk this is one colleague's part of. */
  group: boundedText(1, 120, "id").optional(),
  /** What the talks that grew out of one task share. */
  matter: boundedText(1, 120, "id").optional(),
  /** The job the colleague's task is booked under, as text. */
  jobRef: boundedText(1, 120, "id").optional(),
  state: z.enum(["open", "answered", "confirmed"]),
  channel: z.enum(MARKETING_TALK_CHANNELS),
  turns: z.array(Turn).min(1, "a talk with no turn was one-way: it is "
    + "not read (5dg)"),
  /** One record a call to a seat, which the clock alone reads: written
   * before the call, `end` after it. `seen` counts the turns there were,
   * `n` the times this seat has been called on the same matter. */
  calls: z.array(z.strictObject({ by: MarketingAgentId, at: Timestamp,
    what: z.enum(["ruling", "yes", "answer"]), seen: z.number().int().min(0),
    n: z.number().int().min(1),
    end: z.enum(["answered", "silent", "failed"]).optional() })).optional(),
  /** A task of the talk was cancelled: who, when, and how many turns had
   * been said. The seat's own reason, if it gave one, is the next turn. */
  cancelled: z.strictObject({ by: MarketingAgentId, at: Timestamp,
    after: z.number().int().min(1) }).optional(),
  /** The job of the task that opened it; a talk with neither this nor
   * `order` holds every order of the client. */
  jobNumber: text(1, 70).optional(),
  /** The one piece it is about that is no document: a post, a comment,
   * a reply. Given by whoever opens the talk. */
  piece: text(1, 120).optional(),
  /** Our own housekeeping: it holds no delivery or closing. */
  housekeeping: z.literal(true).optional(),
  /** It sends up figures already read: it holds only their delivery. */
  aboutFigures: z.literal(true).optional(),
  /** The order an intake chat is for, told before that has a job. */
  order: boundedText(1, 100, "id").optional(),
  /** Which of that order's chats: one order has a chat a service. */
  service: boundedText(1, 40, "id").optional(),
  /** The manager the talk went up to; its ruling cannot be refused. */
  ruler: MarketingAgentId.optional(),
  /** The ruling's outcome: false, the maker acts on it first. */
  stands: z.boolean().optional(),
  ...lift,
  /** Each file of the ruled work, as it was when the ruling was asked. */
  prints: z.array(z.strictObject({ file: z.string(),
    bytes: z.number().int().min(0).optional(), sha: z.string().optional(),
    whole: z.boolean().optional(), none: z.string().optional() }))
    .optional(),
  /** When the maker acted on a ruling that did not stand. */
  acted: Timestamp.optional(),
  /** When such a ruling stopped the work: nothing was acted. */
  stopped: Timestamp.optional(),
  /** Work was handed over as the talk opened: a new version may be. */
  handed: z.literal(true).optional(),
  answer: said.optional(),
  choice: z.number().int().min(0).optional(),
  askedAt: Timestamp,
  answeredAt: Timestamp.optional(),
}).superRefine((c, ctx) => {
  const done = c.state !== "open";
  const has = c.answer !== undefined && c.answeredAt !== undefined;
  // a talk reopened by the opener keeps the answer it did not take
  if (done && !has && c.cancelled === undefined) {
    ctx.addIssue({ code: "custom", path: ["answer"],
      message: "an answered talk holds its answer and its time" });
  }
  if (c.choice !== undefined && (c.options === undefined
    || c.choice >= c.options.length)) {
    ctx.addIssue({ code: "custom", path: ["choice"],
      message: "a choice is an index into the options" });
  }
});
export type MarketingConsult = z.infer<typeof MarketingConsult>;
