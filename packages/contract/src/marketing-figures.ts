// Figures read from a linked account: a reading each day, a reading of
// each post at 1, 24 and 72 hours and 7 days, the 72-hour judgement,
// the week's learning note, the alarms and the standing against the
// targets. A figure the platform does not give is "not given" with its
// reason, never 0 and never an estimate; a day not read has no figure.
import { z } from "zod";
import { IsoDate, Timestamp, text } from "./primitives";
import { MarketingId } from "./marketing-id";
import { MarketingWeek, marketingProse } from "./marketing-fields";
import { MarketingAgentId } from "./marketing-org";
import {
  MarketingClientId, MarketingContentKind, MarketingPlatformId,
} from "./marketing-product-ids";
import { MarketingJobNumber } from "./marketing-product-job";
import { boundedText } from "./marketing-bounds";

/** The figures of an account in a day. */
export const MARKETING_DAY_FIGURES = ["reach", "views", "profileVisits",
  "followers", "likes", "comments", "shares", "saves", "interactions",
  "linkTaps"] as const;
export type MarketingDayFigure = (typeof MARKETING_DAY_FIGURES)[number];

/** The figures of a post. */
export const MARKETING_POST_FIGURES = ["reach", "views", "likes",
  "comments", "shares", "saves", "interactions", "linkTaps"] as const;
export type MarketingPostFigure = (typeof MARKETING_POST_FIGURES)[number];

/** A figure: a count, or "not given" with the reason. */
export const MarketingFigureValue = z.union([
  z.number().min(0).max(Number.MAX_SAFE_INTEGER),
  z.strictObject({ notGiven: text(1, 300) }),
]);
export type MarketingFigureValue = z.infer<typeof MarketingFigureValue>;

/** The given count of a figure, or null where it is not given. */
export const marketingGiven = (v: MarketingFigureValue | undefined) =>
  typeof v === "number" ? v : null;

const figuresOf = <K extends readonly string[]>(names: K) =>
  z.strictObject(Object.fromEntries(names.map((n) =>
    [n, MarketingFigureValue])) as Record<K[number],
  typeof MarketingFigureValue>);

const Failure = z.strictObject({
  code: boundedText(1, 60, "id"), reason: text(1, 300), attempts: z.number()
    .int().min(1),
});

const Source = z.strictObject({
  platform: MarketingPlatformId, via: text(1, 120),
});

/** What a platform that gives only totals showed, as of the reading:
 * the account's followers and each listed video's counts. The next
 * day's figures are the difference of two such readings. */
export const MarketingReadTotals = z.strictObject({
  followers: z.number().min(0).optional(),
  videos: z.array(z.strictObject({ id: boundedText(1, 100, "id"),
    views: z.number().min(0).optional(), likes: z.number().min(0).optional(),
    comments: z.number().min(0).optional(),
    shares: z.number().min(0).optional() })),
});
export type MarketingReadTotals = z.infer<typeof MarketingReadTotals>;

/** A figure worked out as the difference of two readings of totals,
 * with both readings named by their keys. */
export const MarketingDerived = z.strictObject({
  figures: z.array(z.enum(MARKETING_DAY_FIGURES)).min(1),
  between: z.tuple([text(1, 80), text(1, 80)]),
  how: text(1, 300),
});
export type MarketingDerived = z.infer<typeof MarketingDerived>;

/** The key of a daily reading: platform and Gulf day, so one platform's
 * days are one range of keys. */
export const marketingDailyKey = (platform: string, day: string) =>
  `${platform}/${day}`;

/** One platform's figures for one Gulf day. `read` holds every figure
 * by name; `failed` holds why, and is replaced by a later `read`. A day
 * with no record was never tried. Key: `marketingDailyKey`. */
export const MarketingDailyReading = z.strictObject({
  client: MarketingClientId,
  platform: MarketingPlatformId,
  day: IsoDate,
  state: z.enum(["read", "failed"]),
  figures: figuresOf(MARKETING_DAY_FIGURES).optional(),
  derived: MarketingDerived.optional(),
  totals: MarketingReadTotals.optional(),
  failure: Failure.optional(),
  readAt: Timestamp,
  source: Source,
}).superRefine((r, ctx) => {
  const bad = (path: string, message: string) =>
    ctx.addIssue({ code: "custom", path: [path], message });
  if (r.state === "read" && (!r.figures || r.failure)) {
    bad("figures", "a read day holds its figures and no failure");
  }
  if (r.state === "failed" && (r.figures || r.derived || !r.failure)) {
    bad("failure", "a failed day holds why, and no figure");
  }
});
export type MarketingDailyReading = z.infer<typeof MarketingDailyReading>;

/** When a post is read after it went public. */
export const MarketingReadMark = z.enum(["1h", "24h", "72h", "7d"]);
export type MarketingReadMark = z.infer<typeof MarketingReadMark>;
export const MARKETING_MARK_HOURS: Record<MarketingReadMark, number> =
  { "1h": 1, "24h": 24, "72h": 72, "7d": 168 };

/** One post read at one mark. Key: post and mark. */
export const MarketingPostReading = z.strictObject({
  client: MarketingClientId,
  post: MarketingId,
  platform: MarketingPlatformId,
  kind: MarketingContentKind,
  postedAt: Timestamp,
  mark: MarketingReadMark,
  dueAt: Timestamp,
  state: z.enum(["read", "failed"]),
  figures: figuresOf(MARKETING_POST_FIGURES).optional(),
  failure: Failure.optional(),
  readAt: Timestamp,
  source: Source,
}).superRefine((r, ctx) => {
  if ((r.state === "read") !== (r.figures !== undefined)
    || (r.state === "failed") !== (r.failure !== undefined)) {
    ctx.addIssue({ code: "custom", path: ["state"],
      message: "read holds figures; failed holds why" });
  }
});
export type MarketingPostReading = z.infer<typeof MarketingPostReading>;

/** The judgement of a post at 72 hours. */
export const MarketingJudgement = z.enum(["ahead", "as-expected", "behind",
  "too-few-to-judge"]);
export type MarketingJudgement = z.infer<typeof MarketingJudgement>;

/** The engine's judgement of one post at 72 hours, with the figures it
 * rests on. Written once. Key: the post. */
export const MarketingPostJudgement = z.strictObject({
  client: MarketingClientId,
  post: MarketingId,
  platform: MarketingPlatformId,
  kind: MarketingContentKind,
  judgedAt: Timestamp,
  verdict: MarketingJudgement,
  measure: z.enum(MARKETING_POST_FIGURES),
  actual: z.number().min(0).nullable(),
  median: z.number().min(0).nullable(),
  peers: z.array(MarketingId),
  expected: z.strictObject({ low: z.number().min(0),
    high: z.number().min(0), basis: text(1, 300) }).optional(),
  reason: marketingProse(500),
});
export type MarketingPostJudgement = z.infer<typeof MarketingPostJudgement>;

/** What a learning note is about. */
export const MarketingLearningAbout = z.enum(["hook", "kind", "length",
  "hour"]);

/** One finding of a note. `finding` needs five posts or more; fewer is
 * an `early-sign`. Each rests on named posts and figures. */
export const MarketingLearningFinding = z.strictObject({
  about: MarketingLearningAbout,
  label: text(1, 120),
  direction: z.enum(["better", "worse"]),
  strength: z.enum(["finding", "early-sign"]),
  posts: z.array(MarketingId).min(1),
  figures: text(1, 400),
  says: marketingProse(500),
}).superRefine((f, ctx) => {
  if (f.strength === "finding" && f.posts.length < 5) {
    ctx.addIssue({ code: "custom", path: ["strength"],
      message: "a finding rests on five posts or more" });
  }
});

/** What the marketing analyst learned in a week, from the judgements.
 * Key: the ISO week. `signedBy` is the analyst. */
export const MarketingLearningNote = z.strictObject({
  client: MarketingClientId,
  week: MarketingWeek,
  findings: z.array(MarketingLearningFinding).min(1),
  signedBy: z.literal("marketing-analyst"),
  signedAt: Timestamp,
});
export type MarketingLearningNote = z.infer<typeof MarketingLearningNote>;

/** What raises an alarm. */
export const MarketingAlarmKind = z.enum(["post-behind", "week-behind",
  "days-not-read", "grant-lapse", "spend-pace", "spend-daily-cap",
  "spend-lifetime-cap", "spend-cost-rise", "spend-no-conversions",
<<<<<<< HEAD
  "talk-held"]);
||||||| merged common ancestors
  "spend-lifetime-cap", "spend-cost-rise", "spend-no-conversions"]);
=======
  "price-stale"]);
>>>>>>> origin/claude/w-fourth-join
export type MarketingAlarmKind = z.infer<typeof MarketingAlarmKind>;

/** What an answer says of a held reply or piece, as a field of its own
 * beside the words: nothing is read out of the words. `print` names the
 * draft. */
export const MarketingAlarmReply = z.discriminatedUnion("do", [
  z.strictObject({ do: z.literal("send-draft"), print: text(1, 64) }),
  z.strictObject({ do: z.literal("do-not-send") }),
  /** The words are the answerer's own reply, in both languages. */
  z.strictObject({ do: z.literal("own-reply") }),
  /** The words are what the writer must change. */
  z.strictObject({ do: z.literal("change") }),
  /** A lowered ad budget seen to: the daily figure now set on the
   * platform, 0 where the campaign is paused. */
  z.strictObject({ do: z.literal("done"), dailyAed: z.number().min(0) }),
  /** A draft was stopped and nothing else is to be said to the client. */
  z.strictObject({ do: z.literal("no-answer-needed") }),
  // a held piece or comment: stop it, or let it go on
  z.strictObject({ do: z.literal("stop") }),
  z.strictObject({ do: z.literal("go-on") }),
  // a set's two faces: the named posts are made again
  z.strictObject({ do: z.literal("remake") }),
]);
export type MarketingAlarmReply = z.infer<typeof MarketingAlarmReply>;

/** What a person answered; a row that comes back keeps it in history. */
const AlarmAnswer = z.strictObject({ by: MarketingAgentId, at: Timestamp,
  kind: z.enum(["action", "reason"]), words: marketingProse(600),
  /** What the client reads; `words` are the team's own. */
  forClient: marketingProse(600).optional(),
  reply: MarketingAlarmReply.optional() });

/** An alarm: one for each kind and subject, raised once. The account
 * manager answers within a business day with an action or a reason; an
 * unanswered one goes to the operations manager. Key: kind and subject. */
const AlarmRow = z.strictObject({
  client: MarketingClientId,
  kind: MarketingAlarmKind,
  subject: text(1, 80),
  /** The one piece the alarm is about (the late post); absent where it
   * is about no one piece. */
  piece: text(1, 120).optional(),
  /** The job the subject belongs to; absent where it has none. */
  jobNumber: MarketingJobNumber.optional(),
  /** The order the row is about, or a name of one of its jobs: an answer
   * on it wakes that order. */
  order: text(1, 100).optional(),
  /** The held matter's whole name: what tells one matter's row from
   * another's. */
  matter: text(1, 200).optional(),
  /** The order step that holds it: only that step, passing, ends it. */
  step: text(1, 100).optional(),
  raisedAt: Timestamp,
  answerBy: Timestamp,
  figures: text(1, 400),
  /** What broke, as it was raised; no part of the row's print. */
  detail: text(1, 2000).optional(),
  clientWords: marketingProse(400),
  /** What the client wrote in the newest asking, whole. */
  words: z.string().min(1).optional(),
  /** The runs the manager allowed past a held maker's three. */
  /** The date a "new date" row offers. */
  offered: Timestamp.optional(),
  goOns: z.int().min(1).optional(),
  // an order's row known to buy nothing: words alone release it
  byWords: z.literal(true).optional(),
  /** What the row held before the client asked again, newest first. */
  askings: z.array(z.strictObject({ at: Timestamp, until: Timestamp,
    figures: text(1, 400), words: z.string().min(1).optional(),
    answer: AlarmAnswer.optional() })).optional(),
  /** A held talk kept outside the talk records: who takes up its answer
   * at its own next pass. */
  shelf: z.enum(["ads", "search", "run", "client-words", "chat"])
    .optional(),
  owner: MarketingAgentId,
  /** The drafted reply that waits on this row, whole. */
  draft: z.strictObject({ en: marketingProse(8000),
    ar: marketingProse(8000), print: text(1, 64) }).optional(),
  /** Told not to send: the client still waits, and no one is asked. */
  waits: z.literal(true).optional(),
  /** A held talk's matter gone up a level past a silent manager: who was
   * told, for which hand-up, in which talk, and what that seat said.
   * No `have`: not answered yet. Absent: the account manager alone. */
  toldUp: z.array(z.strictObject({ to: MarketingAgentId,
    handUp: z.int().min(1), at: Timestamp,
    talk: MarketingId.optional(),
    have: z.strictObject({ confirmed: z.boolean(),
      words: marketingProse(600), at: Timestamp }).optional() }))
    .optional(),
  task: MarketingId.optional(),
  /** Words said on a row that only its matter ends: the row stays. */
  noted: z.array(z.strictObject({ by: MarketingAgentId, at: Timestamp,
    words: marketingProse(600) })).optional(),
  /** A row on an ad budget: the daily figure a "done" must name. */
  agreedAed: z.number().min(0).optional(),
  /** Why no "done" can name a running figure now. */
  noRun: z.enum(["stopped", "crisis"]).optional(),
  /** The orders a which-order row asks about: an answer is tested
   * against these, never against the row's words. */
  asked: z.array(MarketingJobNumber).optional(),
  answer: AlarmAnswer.optional(),
  escalatedAt: Timestamp.optional(),
  escalatedTo: MarketingAgentId.optional(),
  /** Closed by itself: the cause went away (a day was read). */
  closedAt: Timestamp.optional(),
  /** What closed a held matter's row. */
  closedWhy: text(1, 400).optional(),
  /** A key of what the row stands for, whatever its words. */
  cause: z.string().max(64).optional(), // bound: id
  /** The talk whose own row this is: the talk takes the answer. */
  ofTalk: z.string().min(1).max(200).optional(), // bound: id
  /** Its writer named no shelf: filed with "run", to be answerable. */
  shelfForgotten: z.literal(true).optional(),
  /** Why the row waits, where the sweep of finished talks may end it. A
   * row with none is closed only by the code that raised it. */
  waitsOn: z.enum(["talk-open", "act-owed", "ads-over-budget",
    "step-stuck"]).optional(),
  /** What the row said before it was brought up to now or reopened. An
   * answer kept here is never read as an answer to a later hold. */
  history: z.array(z.strictObject({ figures: text(1, 400),
    raisedAt: Timestamp, closedAt: Timestamp.optional(),
    answer: AlarmAnswer.optional() })).optional(),
});
/** Checked at every write. A held row nothing would take the answer of
 * is filed with the shelf "run": never refused, never lost. */
export const MarketingAlarm = AlarmRow.transform((a) =>
  a.kind === "talk-held" && a.shelf === undefined
    && a.ofTalk === undefined
    ? { ...a, shelf: "run" as const, shelfForgotten: true as const } : a);
export type MarketingAlarm = z.infer<typeof MarketingAlarm>;
export const marketingAlarmKey = (a: { kind: string; subject: string }) =>
  `${a.kind}/${a.subject}`;

/** A read that keeps failing: how often in a row, for one client. It
 * is kept so that a restart does not start the count again. */
export const MarketingReadFault = z.strictObject({
  client: MarketingClientId,
  id: text(1, 80),
  what: text(1, 300),
  count: z.int().min(1),
  /** When this outage began: its row's words name it. */
  since: Timestamp,
  at: Timestamp,
});
export type MarketingReadFault = z.infer<typeof MarketingReadFault>;

/** Where a target stands against its path. */
export const MarketingStanding = z.enum(["ahead", "on-the-path", "behind",
  "not-read"]);
export type MarketingStanding = z.infer<typeof MarketingStanding>;

/** The standing of one chosen target on a day, computed by the engine.
 * Key: platform and measure. */
export const MarketingTargetStanding = z.strictObject({
  client: MarketingClientId,
  platform: MarketingPlatformId,
  measure: text(1, 80),
  day: IsoDate,
  standing: MarketingStanding,
  actual: z.number().min(0).nullable(),
  pathLow: z.number().min(0).nullable(),
  pathHigh: z.number().min(0).nullable(),
  reason: marketingProse(400),
});
export type MarketingTargetStanding =
  z.infer<typeof MarketingTargetStanding>;
