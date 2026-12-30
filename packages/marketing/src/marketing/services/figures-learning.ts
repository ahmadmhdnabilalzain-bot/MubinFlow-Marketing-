// The week's learning note and the answer to an alarm, as the store
// keeps them. The tools and the worker service both come here.
import { MARKETING_DATE_ROW, marketingDatePost } from "./date-row";
import {
  marketingAlarmKey, MarketingAlarmReply, type MarketingAlarm,
  type MarketingAlarmKind,
} from "@payroll/contract";
import {
  marketingIsoWeekOf, marketingNoteFindings, marketingNoteProblems,
  type NotePost, marketingRowWaits,
} from "@payroll/engine/marketing";
import type { MarketingStoreOps } from "../ports";
import { marketingActAgain } from "./talks-acted";
import { marketingTalkPeriod } from "./talks-s";
import {
  marketingClosedByHand, marketingHeldByTwo, marketingRoundRow,
  MARKETING_GIVES_BACK,
} from "./consent-row";
import { marketingAskedRefusal } from "./asked-client";
import {
  MARKETING_HELD, marketingHeldBack, marketingHeldQueued,
} from "./held-again";
import {
  marketingSentBackSettled,
} from "./sent-back-settled";
import { marketingPostGivenBack, marketingReasonUnfit } from "./given-back";
import { marketingRunAsked } from "./run-asked";
import { marketingAnswerUnsaid } from "./intake-watch-sent";
import { marketingTalkHeldRelease } from "./talks-held";
import {
  marketingReplyRefusal, marketingReplyRow, marketingSilentRow,
} from "./support-row";

const GULF_MS = 4 * 3_600_000;
const gulf = (iso: string) => new Date(Date.parse(iso) + GULF_MS);
const words = (s: string | undefined) => (s ?? "").trim().split(/\s+/)
  .filter(Boolean);
const lengthOf = (n: number) => n === 0 ? "no words"
  : n <= 12 ? "short" : n <= 40 ? "medium" : "long";
const windowOf = (h: number) => `${String(h - (h % 3)).padStart(2, "0")}:00`
  + ` to ${String(h - (h % 3) + 2).padStart(2, "0")}:59`;

/** Writes the note of a week from the judgements of the posts that went
 * out in it, signed by the analyst; once for a week. */
export async function marketingWriteLearningNote(
  store: MarketingStoreOps, client: string, week: string, at: string):
  Promise<{ ok: true; findings: number } | { ok: false; why: string }> {
  const [j, posts] = await Promise.all([store.list(client,
    "post-judgement"), store.list(client, "post")]);
  if (!j.ok || !posts.ok) return { ok: false, why: "records unreadable" };
  const by = new Map(posts.records.map((p) => [p.record.id, p.record]));
  const rows: NotePost[] = [];
  for (const { record: x } of j.records) {
    const p = by.get(x.post);
    const out = p ? p.publishedAt ?? p.dueAt : undefined;
    if (!p || !out || marketingIsoWeekOf(gulf(out).toISOString()
      .slice(0, 10)) !== week) continue;
    const w = words(p.words);
    rows.push({ id: x.post, hook: w.slice(0, 3).join(" ").toLowerCase()
      || "no words", kind: p.kind, length: lengthOf(w.length),
    hour: windowOf(gulf(out).getUTCHours()),
    ratio: x.verdict === "too-few-to-judge" || !x.median || x.actual === null
      ? null : x.actual / x.median });
  }
  const findings = marketingNoteFindings(rows);
  if (findings.length === 0) return { ok: false,
    why: "no group of posts did better or worse than usual" };
  const note = { client, week, findings, signedBy: "marketing-analyst" as
    const, signedAt: at };
  const bad = marketingNoteProblems(note, j.records.map((x) => x.record.post));
  if (bad.length > 0) return { ok: false, why: bad.join("; ") };
  const w = await store.create(client, "learning-note", note);
  return w.ok ? { ok: true, findings: findings.length }
    : { ok: false, why: "the note of this week exists" };
}

/** Who may answer an alarm: the account manager, or the operations
 * manager once it was sent up. */
export const marketingMayAnswer = (agent: string,
  escalated: boolean) => agent === "operations-manager"
  ? escalated : agent === "account-manager" && !escalated;

<<<<<<< HEAD
/** Why a row on an ad budget takes no such answer: it is another's, or
 * the "done" does not name the figure agreed now. Words end nothing
 * that a done would. */
function budgetRefusal(a: MarketingAlarm, by: string,
  reply: MarketingAlarmReply | undefined): string | undefined {
  if (a.agreedAed === undefined) return undefined;
  if (!marketingMayAnswer(by, a.escalatedAt !== undefined)) {
    return a.escalatedAt === undefined
      ? "this row is with the account manager"
      : "this row was sent up to the operations manager";
  }
  if (reply?.do !== "done") return undefined;
  if (!MarketingAlarmReply.safeParse(reply).success) {
    return "a done needs dailyAed: the daily figure now set, as a number";
  }
  if (a.noRun !== undefined && reply.dailyAed > 0) {
    return a.noRun === "crisis"
      ? "nothing is raised while the crisis hold is on: it is asked again "
        + "when the hold is lifted"
      : "nothing can run: this campaign was stopped; to run it again, "
        + "open a new ads order for the client";
  }
  const paused = reply.dailyAed === 0 && a.waitsOn === "ads-over-budget";
  return paused || reply.dailyAed === a.agreedAed ? undefined
    : `the daily figure agreed now is AED ${a.agreedAed}: answer done `
      + "with that figure once it is set, or say in words why not";
}

const NOT_BOUGHT = "Nothing was bought. The piece is still waiting: "
  + "release it, or change the work. Answer goOn: true (buys this piece "
  + "once more) or reply stop (nothing is bought, it stays held).";

const STOPPED = "Nothing more is wanted; nothing is bought and it stays "
  + "held.";

/** What an alarm's answer holds (the contract's ceiling). */
const ANSWER_HELD = 600;
||||||| merged common ancestors
/** What an alarm's answer holds (the contract's ceiling). */
const ANSWER_HELD = 600;
=======
>>>>>>> origin/claude/w-fourth-join

/** A row of a held piece or comment: only a declared reply decides it. */
export const marketingDeclaredRow = (subject: string) =>
  / (wish-judge|comment-sort|set-face|part-missing)\//.test(subject);

/** A piece held for a part that was never made: goOn makes it again. */
const partRow = (subject: string) => / part-missing\//.test(subject);

/** How often the row was answered and came back: the round a go-on names. */
export const marketingRound = (a: Pick<MarketingAlarm, "history">
  & { subject?: string }) => (a.history ?? []).filter((h) => h.answer
  // a machine's row counts per matter: closed rounds too, never back to 0
  && (!h.closedAt || doorRow(a.subject ?? ""))).length;

/** What an answer for a row already answered is told: the row open now,
 * of the same matter, where there is one. */
async function answeredRound(store: MarketingStoreOps, client: string,
  subject: string): Promise<string> {
  const matter = subject.slice(0, subject.lastIndexOf(" ") + 1);
  const got = await store.list(client, "alarm", (a) =>
    a.kind === "talk-held" && a.subject.startsWith(matter)
    && a.subject !== subject && !a.answer && !a.closedAt);
  const open = got.ok ? got.records[0]?.record.subject : undefined;
  return "This row is answered already; nothing was bought."
    + (open ? ` The open row is: ${open}` : "");
}

/** Keeps `words` on an open row, by whom and when; nothing else moves. */
export async function marketingNoteAlarm(store: MarketingStoreOps,
  client: string, kind: MarketingAlarmKind, subject: string, at: string,
  by: "account-manager" | "operations-manager", words: string):
  Promise<{ ok: false; why: string; noted?: true }> {
  const got = await store.get(client, "alarm",
    marketingAlarmKey({ kind, subject }));
  if (!got.ok || got.record.closedAt !== undefined) {
    return { ok: false, why: "no open alarm" };
  }
<<<<<<< HEAD
  if (words.length > ANSWER_HELD) {
    return { ok: false, why: `an answer is ${ANSWER_HELD} characters or `
      + "less; nothing was recorded" };
||||||| merged common ancestors
  if (got.record.answer !== undefined) {
    return { ok: false, why: "the alarm is already answered" };
  }
  if (a.words.length > ANSWER_HELD) {
    return { ok: false, why: `an answer is ${ANSWER_HELD} characters or `
      + "less; nothing was recorded" };
  }
=======
  if (got.record.answer !== undefined) {
    return { ok: false, why: "the alarm is already answered" };
>>>>>>> origin/claude/w-fourth-join
  }
  const w = await store.replace(client, "alarm", { ...got.record,
    noted: [...got.record.noted ?? [], { by, at, words }] }, got.version);
  return w.ok ? { ok: false, why: NOT_BOUGHT, noted: true }
    : { ok: false, why: "the alarm changed" };
}

/** A queued unit or a mail a machine gave up on (host-prod held-doors):
 * words are a note, goOn wakes it, stop ends it. */
const doorRow = (subject: string) => subject.startsWith("queue-unit ")
  || subject.startsWith("mail-failed ");

/** A job folder's row holds work, and so does an order's row unless it is
 * known to buy nothing: only `goOn` releases either. */
export const marketingNeedsGoOn = (a: Pick<MarketingAlarm,
  "subject" | "byWords">) => a.subject.startsWith("list ")
  || doorRow(a.subject)
  || (a.subject.startsWith("run ") && !marketingDeclaredRow(a.subject)
    && !a.byWords);

/** Who gave the date, kept on the row it closed. */
async function keptAnswer(store: MarketingStoreOps, client: string,
  subject: string, at: string,
  by: "account-manager" | "operations-manager", a: { words: string }) {
  const got = await store.get(client, "alarm", `talk-held/${subject}`);
  const w = got.ok && await store.replace(client, "alarm",
    { ...got.record, answer: { by, at, kind: "action", words: a.words } },
    got.version);
  return w && w.ok ? { ok: true as const }
    : { ok: false as const, why: "the alarm changed" };
}

/** A "new date" row: a date closes it, words alone are only noted. */
async function dateAnswer(store: MarketingStoreOps,
  got: { record: MarketingAlarm; version: number }, at: string,
  by: "account-manager" | "operations-manager", a: { words: string;
    date?: string | undefined; settled?: true | undefined;
    goOn?: true | undefined }) {
  const { client, subject } = got.record;
  if (got.record.closedAt !== undefined) {
    return { ok: false as const, why: "this post already has its date: "
      + "nothing was changed" };
  }
  if (a.settled || a.goOn) {
    return { ok: false as const, why: "this row closes on a date: answer "
      + "with date; nothing was recorded" };
  }
  const note = () => store.replace(client, "alarm", { ...got.record,
    noted: [...got.record.noted ?? [], { by, at, words: a.words }] },
  got.version);
  if (a.date !== undefined) {
    const set = await marketingDatePost(store, client, subject, a.date, at);
    if (set.ok) return keptAnswer(store, client, subject, at, by, a);
    // a refused date keeps the words said with it
    const kept = await note();
    return kept.ok ? { ok: false as const, noted: true as const,
      why: `${set.why}; your words are noted` }
      : { ok: false as const, why: `${set.why}; nothing was recorded` };
  }
  return (await note()).ok ? { ok: true as const }
    : { ok: false as const, why: "the alarm changed" };
}

/** Records an answer on an alarm: once, but for a declared reply. */
export async function marketingAnswerAlarm(store: MarketingStoreOps,
  client: string, kind: MarketingAlarmKind, subject: string, at: string,
  by: "account-manager" | "operations-manager",
  a: { kind: "action" | "reason"; words: string;
    reply?: MarketingAlarmReply | undefined; settled?: true | undefined;
    goOn?: true | undefined; forClient?: string | undefined;
    date?: string | undefined; round?: number | undefined }):
  /** `noted`: the words are kept on the open row and nothing else moved;
   * a caller in a transaction commits, not refuses. */
  Promise<{ ok: true; note?: string }
    | { ok: false; why: string; noted?: true }> {
  const key = marketingAlarmKey({ kind, subject });
  const got = await store.get(client, "alarm", key);
  if (!got.ok) return { ok: false, why: "no such alarm" };
  // no door keeps words that say nothing as an answer
  const unsaid = marketingAnswerUnsaid(a.words)
    ?? (a.forClient ? marketingAnswerUnsaid(a.forClient) : undefined);
  if (unsaid) return { ok: false, why: unsaid };
  if (kind === "talk-held" && subject.startsWith(MARKETING_DATE_ROW)) {
    return dateAnswer(store, got, at, by, a);
  }
  if (a.date !== undefined) {
    return { ok: false, why: "date is for a post's new date row; nothing "
      + "was recorded" };
  }
  // a held piece's row: decided by a declared reply only
  const declared = marketingDeclaredRow(subject);
  // a stop is taken back even where it had closed the row
  const takenBack = a.reply?.do === "go-on"
    && got.record.answer?.reply?.do === "stop";
  // one sent up waits for its answer even when the cause went away
  if (got.record.closedAt !== undefined && !takenBack
    && got.record.escalatedAt === undefined) {
    return { ok: false, why: "the alarm closed itself: its cause went away" };
  }
  const { settled, goOn, round: saw = 0, ...answer } = a;
  const maker = got.record.subject.startsWith("maker ");
  const two = marketingHeldByTwo(got.record.subject);
  // a round's row is one of two: it also takes settled and stop
  const listed = marketingNeedsGoOn(got.record)
    && !marketingRoundRow(got.record.subject);
  const part = partRow(got.record.subject);
  const stopped = got.record.subject.startsWith(MARKETING_HELD);
  // a film turned down twice: goOn, settled or stop, and nothing else
  const film = subject.startsWith("film ");
  if (goOn && (!(two || listed || part || film || stopped
    || got.record.subject.startsWith("sent back ")) || settled)) {
    return { ok: false, why: "goOn is for a held row, and not with "
      + "settled; nothing was recorded" };
  }
  // our own return: there is nothing of the client's to give back
  if (stopped && !goOn && (!settled
    || await marketingHeldBack(store, client, got.record.subject))) {
    return { ok: false, why: "this row holds our own return: answer with "
      + "goOn: true (its maker runs once more); nothing was recorded" };
  }
  const no = ["stop", "do-not-send"].includes(a.reply?.do ?? "");
  // a go-on answers one row of one round; a stop may still be followed
  // an adjust round's row takes goOn again: each is one round more
  const paid = listed;
  if (paid && got.record.answer !== undefined
    && got.record.answer.reply === undefined) {
    return { ok: false, why: await answeredRound(store, client, subject) };
  }
  // a go-on carries the round it saw: an older sight of the row buys nothing
  if (paid && goOn && saw !== marketingRound(got.record)) {
    return { ok: false, why: "The row has changed since it was read; "
      + "nothing was bought. Read it and answer again with round: "
      + `${marketingRound(got.record)}.` };
  }
  // a stop on a held piece is an answer: taken once, and not asked again.
  // On an order's own row it is only noted: undelivered work stays open
  const stop = listed && no && !goOn && !settled
    && subject.startsWith("list ");
  if (listed && !stop && (!goOn || no)
    && !(doorRow(got.record.subject) && a.reply?.do === "stop")) {
    const w = await store.replace(client, "alarm", { ...got.record,
      noted: [...got.record.noted ?? [], { by, at, words: a.words }] },
    got.version);
    return w.ok ? { ok: false, why: NOT_BOUGHT, noted: true }
      : { ok: false, why: "the alarm changed" };
  }
  if (film && !goOn && !settled && a.reply?.do !== "stop") {
    return { ok: false, why: "this row holds a film: answer goOn: true, "
      + "settled: true or reply stop; nothing was recorded" };
  }
  // noted only would leave the work held with nothing to prompt anyone; a
  // stop on a round's row or an ads order's row is the decision, and the
  // row stands
  const roundRow = marketingRoundRow(got.record.subject);
  const stopStands = a.reply?.do === "stop"
    && (roundRow || subject.startsWith("ads-ask "));
  if (two && !goOn && !settled && !stopStands) {
    return { ok: false, why: "this row holds work: answer with goOn: true "
      + (maker ? "(the maker works on it again) or settled: true ("
        + `${MARKETING_GIVES_BACK})` : "(one run more) or settled: true ("
        + (roundRow ? "closed, nothing is bought; reply stop keeps it held"
          : "close the row, work waits for the next period") + ")")
      + "; nothing was recorded" };
  }
  if (settled && !part && !marketingClosedByHand(got.record.subject)) {
    return { ok: false, why: "this row closes by itself: answer without "
      + "settled; nothing was recorded" };
  }
  if (stop && ["stop", "do-not-send"]
    .includes(got.record.answer?.reply?.do ?? "")) {
    return { ok: true, note: STOPPED };
  }
  // a row only noted may still be settled later
  // words ended nothing: once sent up, the operations manager answers
  const up = by === "operations-manager"
    && got.record.escalatedAt !== undefined
    && marketingRowWaits(got.record);
  if (got.record.answer !== undefined && !settled && !goOn && !stop && !up
    && !stopped
    && !(declared && a.reply)) {
    return { ok: false, why: "the alarm is already answered" };
  }
  if (answer.words.length > ANSWER_HELD) {
    return { ok: false, why: `an answer is ${ANSWER_HELD} characters or `
      + "less; nothing was recorded" };
  }
  const unfit = a.forClient && marketingReasonUnfit(a.forClient);
  if (unfit) return { ok: false, why: unfit };
  if (stop) {
    const w = await store.replace(client, "alarm", { ...got.record,
      answer: { by, at, ...answer } }, got.version);
    return w.ok ? { ok: true, note: STOPPED }
      : { ok: false, why: "the alarm changed" };
  }
  // a client's words on an ads order: only a reply or "settled" decides
  const wrote = subject.startsWith("ads-wrote ") && !settled;
  if ((declared || wrote) && a.reply === undefined
    && !(part && (goOn || settled))) {
    const w = await store.replace(client, "alarm", { ...got.record,
      noted: [...got.record.noted ?? [], { by, at, words: a.words }] },
    got.version);
    return w.ok ? { ok: true } : { ok: false, why: "the alarm changed" };
  }
  const notAsked = marketingAskedRefusal(got.record, a);
  if (notAsked) return { ok: false, why: notAsked };
  const refused = budgetRefusal(got.record, by, a.reply);
  if (refused !== undefined) return { ok: false, why: refused };
  if (marketingSilentRow(got.record)) {
    const no = marketingReplyRefusal(got.record, a);
    if (no) return { ok: false, why: no };
  }
  if (marketingReplyRow(got.record)) {
    if (!marketingMayAnswer(by, got.record.escalatedAt !== undefined)) {
      return { ok: false, why: "this row was sent up: nobody passes "
        + "their own words" };
    }
    const no = marketingReplyRefusal(got.record, a);
    if (no) return { ok: false, why: no };
  }
  // a late line's row ends by the line reaching the client, or a declared
  // no; any other words are noted on it and it stays
  if (got.record.shelf === "chat"
    && (a.reply === undefined || a.reply.do === "change")) {
    const w = await store.replace(client, "alarm", { ...got.record,
      noted: [...got.record.noted ?? [], { by, at, words: a.words }] },
    got.version);
    return w.ok ? { ok: true } : { ok: false, why: "the alarm changed" };
  }
  // a reply's row takes the answer first: a run that stops here is
  // finished by the next pass, on the same row
  const reply = marketingReplyRow(got.record)
    || marketingSilentRow(got.record);
  const release = () => marketingTalkHeldRelease(store, client,
    got.record, by, a.words, at);
  // the way out of a held talk; a refusal records nothing
  if (!reply && kind === "talk-held" && !await release()) {
    return { ok: false,
      why: "no shelf keeps this talk; nothing was recorded" };
  }
  // settling one nobody makes gives it back to the client too
  const back = maker || got.record.subject.startsWith("unmade ");
  const given = { at, forClient: a.forClient };
  if (settled && back && !await marketingSentBackSettled(store, client,
    got.record.subject, given)) {
    return { ok: false,
      why: "nothing could be given back; nothing was recorded" };
  }
  const held = goOn && stopped
    && await marketingHeldQueued(store, client, subject);
  const stands = settled && subject.startsWith("sent back ");
  if (goOn && subject.startsWith("sent back ")
    && !await marketingRunAsked(store, client, subject,
      (got.record.goOns ?? 0) + 1, at)) {
    return { ok: false,
      why: "no run could be asked; nothing was recorded" };
  }
  if (stands && !await marketingPostGivenBack(store, client, subject,
    given)) {
    return { ok: false,
      why: "nothing could be given back; nothing was recorded" };
  }
  // the ceiling's row stays while what it holds back still waits; a held
  // one closes on goOn and opens again if the run hands nothing in
  const closes = held || settled && !subject.startsWith("ceiling ");
  const { closedAt, closedWhy, ...rest } = got.record;
  const w = await store.replace(client, "alarm", { ...rest,
    ...goOn ? { goOns: (got.record.goOns ?? 0) + 1 } : {},
    ...(takenBack ? {} : { ...closedAt && { closedAt },
      ...closedWhy && { closedWhy } }),
    answer: { by, at, ...answer },
    ...(closes ? { closedAt: at,
      ...(settled && part && { closedWhy: "settled" }) } : {}) },
    got.version);
  if (!w.ok) return { ok: false, why: "the alarm changed" };
  if (reply && kind === "talk-held") await release();
  // recorded first, so it is placed once; both doors come through here
  if (kind !== "talk-held" || by !== "account-manager"
    || marketingReplyRow(got.record)) return { ok: true };
  const bad = await marketingActAgain(store, client, subject,
    { now: at, period: await marketingTalkPeriod(store, client, at) },
    a.words);
  return bad.ok ? { ok: true } : { ok: false, why: bad.message };
}
