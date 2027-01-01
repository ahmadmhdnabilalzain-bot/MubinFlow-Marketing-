// The clock of a ruled talk. Every call to a seat leaves one record on the
// talk, and one function says from those records who owes what and when
// each is due: asker, maker and ruler, each alone.
//
// The rule, written here once:
// (a) on the same matter a seat is called once a pass. New matter is taken
//     at once, in the same pass too, up to MARKETING_TALK_ROUNDS rulings;
//     then each next new question waits, longer after each ruling (up to
//     six hours), and no count ends it. The take-back question is new
//     matter; words a side has said of a ruling before are not.
// (b) a silent, failing or repeating seat's waits go on through new matter.
// (c) a wait runs from the seat's last call; past the rounds, a new
//     question's wait runs from the question. A maker held on a question
//     is owed its next asking by the clock: it is never left with none.
//     The app makes one step of a talk a pass, by choice: its pass stays
//     short, so one client's talk never holds up the others.
// (d) a ruler silent MARKETING_RULER_SILENCES times (four), each with its
//     whole wait, gives way to the one above. A failure is no silence.
// (e) a checker (the asker) silent as often since its last word gives way
//     to the ruler, who reads the same work: its yes or no stands as the
//     checker's, in the ruler's name. A failure, or a check not due, is no
//     silence. A new version goes to the checker first again.
import { marketingSeatsAbove } from "@payroll/contract";
import {
  marketingTalkNoes, marketingTalkFirstNew,
  marketingTalkRepeats, marketingTalkRuled,
  marketingTalkSides, marketingTalkSlow, marketingTalkTakeBackOwed,
  marketingTalkRulings, marketingTalkDue, marketingTalkFiled,
  marketingTalkFiles,
  marketingTalkSilent, marketingTalkWaits, marketingTalkAskedAgain,
  marketingTalkSameAgain, marketingTalkDropped, TAKE_BACK_ASKED,
  type MarketingTalk,
} from "./talks";
import { marketingSameWords, MARKETING_TALK_ROUNDS }
  from "@payroll/contract";
import { marketingTalkByTool } from "./talk-acts";
import { marketingTalkCallsFrom } from "./talk-calls-from";
import {
  MARKETING_TALK_ASKS_HEAD, MARKETING_TALK_RETRY, marketingTalkSince,
  marketingTalkStuck,
} from "./talk-asked";

export type MarketingTalkCall = NonNullable<MarketingTalk["calls"]>[number];
type Agent = MarketingTalk["asker"];
type What = MarketingTalkCall["what"];
type End = NonNullable<MarketingTalkCall["end"]>;

/** Minutes a party waits after its first, second, third and later calls:
 * on time, due 10, 60, 360, 720, ... after the first. The one list: every
 * other clock of a talk is read from it. */
export const MARKETING_TALK_GAPS = [10, 50, 300, 360] as const;
const GAPS = MARKETING_TALK_GAPS;
export const MARKETING_RULER_SILENCES = 4;

export const marketingTalkCalls = (t: MarketingTalk) =>
  t.calls ?? marketingTalkCallsFrom(t);

const later = (at: string, minutes: number) =>
  new Date(Date.parse(at) + minutes * 60_000).toISOString();

/** A try filed before turns carried the flag, in a record with no calls
 * yet: read once, as its calls are first filed. */
const oldTry = (t: MarketingTalk, x: MarketingTalk["turns"][number]) =>
  t.calls === undefined && x.kind === "event"
    && x.text === MARKETING_TALK_RETRY;

/** `t` with its calls on it; an older record is read into them here,
 * once, and its tries flagged. */
export const marketingTalkOnFile = (t: MarketingTalk): MarketingTalk =>
  t.calls !== undefined ? t : { ...t, calls: marketingTalkCalls(t),
    turns: t.turns.map((x) => oldTry(t, x) ? { ...x, tried: true } : x) };

/** A person's release or try: everyone's waits start afresh from it. A
 * question not yet answered stays the manager's, and its side waits. */
const freed = (t: MarketingTalk) => t.turns.map((x) => x.released === true
  || x.tried === true || oldTry(t, x)).lastIndexOf(true);

/** The maker's question the ruled work is held on, silently: where its
 * turn is, and whether the maker has asked those words before. -1 where
 * the maker waits on no question, or has since said it has the ruling or
 * takes it. */
function heldQuestion(t: MarketingTalk): { at: number; again: boolean } {
  const ruled = t.turns.map((x) => x.kind).lastIndexOf("ruling");
  const head = `${t.to} still asks: `;
  const at = t.turns.map((x, i) => i > ruled && x.by === t.to
    && x.refusal === true && x.silent === true && x.text.startsWith(head))
    .lastIndexOf(true);
  const done = t.turns.slice(at + 1).some((x) => x.by === t.to
    && (x.kind === "confirm" || x.text.startsWith("Takes the ruling:")));
  if (at < 0 || done) return { at: -1, again: false };
  const asked = `${MARKETING_TALK_ASKS_HEAD}${t.turns[at]!.text
    .slice(head.length)}`;
  return { at, again: t.turns.filter((x) => x.by === t.to
    && marketingSameWords(x.text, asked)).length > 1 };
}

/** A turn that answers for the checker: its own word, or the word of the
 * one who read in its place. A note or a silence is none. */
export const marketingTalkAnswersWork = (t: MarketingTalk,
  x: MarketingTalk["turns"][number]) => !x.silent
    && (x.takes === true || (x.by === t.asker && x.kind !== "event"));

/** The times `who` was silent on reading since the last word on the work. */
function unread(t: MarketingTalk, who: Agent): number {
  const since = t.turns.map((x) => marketingTalkAnswersWork(t, x)
    || marketingTalkFiles(x) || x.kind === "ruling").lastIndexOf(true);
  const silent = mine(t, who)
    .filter((c) => c.seen > since && c.end === "silent");
  return new Set(silent.map((c) => c.at)).size;
}

/** The seats passed, spent, up to the one who reads now: the checker, the
 * ruler, then each seat above. It stops on a seat already passed. */
function readers(t: MarketingTalk): { who: Agent; stuck: boolean } {
  let who = t.asker;
  const passed = new Set<Agent>([who]);
  if (t.ruler === undefined) return { who, stuck: false };
  while (unread(t, who) >= MARKETING_RULER_SILENCES) {
    const next = who === t.asker && t.ruler !== t.asker ? t.ruler
      : marketingSeatsAbove(who)[0] as Agent | undefined;
    if (!next || passed.has(next)) return { who, stuck: true };
    passed.add(who = next);
  }
  return { who, stuck: false };
}

/** Rule (e): who reads the work made on a ruling now. */
export const marketingTalkReader = (t: MarketingTalk): Agent =>
  readers(t).who;

/** True where `who` reads filed work in the silent checker's place. */
export const marketingTalkReadsInPlace = (t: MarketingTalk, who: string) =>
  who !== t.asker && marketingTalkFiled(t)
  && marketingTalkReader(t) === who;

/** True where the reading is spent and there is no seat left to pass it
 * to: one row holds the talk for a person. */
export const marketingTalkReadStuck = (t: MarketingTalk): boolean =>
  marketingTalkFiled(t) && readers(t).stuck;

/** After a ruling that stops the work: the asker who has a new version
 * to read, and the maker who was silent about acting on it. */
function afterEnd(t: MarketingTalk, who: Agent): number | undefined {
  if (!marketingTalkDue(t)) return undefined;
  const question = heldQuestion(t).at;
  if (who === t.to && question >= 0) return question;
  // the maker asked to act who gave nothing owes it still
  const last = mine(t, who).at(-1);
  const acted = t.turns.map((x) => x.by === who && x.kind !== "event")
    .lastIndexOf(true);
  // the work is read by one: the checker, or the ruler in its place
  const reads = marketingTalkFiled(t) && who === marketingTalkReader(t);
  const byTool = who === t.to && marketingTalkByTool(t.channel)
    && !marketingTalkFiled(t) && !marketingTalkDropped(t);
  const owes = who === t.to ? byTool || marketingTalkSilent(t, who)
    || (last !== undefined && last.seen > acted && last.end !== "answered")
    : reads;
  return owes ? t.turns.map((x) => x.by !== who).lastIndexOf(true)
    : undefined;
}

/** On a talk not gone up: the last word said to `who`. */
function asked(t: MarketingTalk, who: Agent): number | undefined {
  if (!marketingTalkWaits(t).includes(who)) return undefined;
  // a note is no word, but work handed over is what there is to read
  return Math.max(0, freed(t), t.turns.map((x) => x.by !== who
    && (x.kind !== "event" || (t.handed === true && x.text === t.answer)))
    .lastIndexOf(true));
}

/** The last word of a side: no event, no silence, none of the ruler's,
 * and not the same words it had said before. -1 where there is none. */
const sentUp = (t: MarketingTalk) => t.turns.map((x, i) =>
  x.kind !== "event" && !x.silent && x.by !== t.ruler
  && !t.turns.slice(0, i).some((y) => y.by === x.by
    && marketingSameWords(y.text, x.text))).lastIndexOf(true);

/** True where a refusal holds the talk for a person: one said since the
 * last ruling and since a person last freed the talk. */
export function marketingTalkRefusalHolds(t: MarketingTalk): boolean {
  const from = Math.max(freed(t),
    t.turns.map((x) => x.kind).lastIndexOf("ruling"));
  return t.turns.slice(from + 1).some((x) => x.refusal && !x.silent);
}

/** The turn that gave `who` something new to answer; undefined where it
 * owes nothing. */
function given(t: MarketingTalk, who: Agent): number | undefined {
  if (t.state === "confirmed") return afterEnd(t, who);
  if (marketingTalkRefusalHolds(t)) return undefined;
  // held by a seat's silence on a judge's shelf: that seat alone
  // a ruled talk has each party reckoned alone
  if (t.ruler === undefined && marketingTalkStuck(t)
    && !marketingTalkAskedAgain(t)) {
    const i = marketingTalkSince(t).some((x) => x.refusal && x.by === who);
    return i ? t.turns.map((x) => x.refusal === true && x.by === who)
      .lastIndexOf(true) : undefined;
  }
  if (t.ruler === undefined) return asked(t, who);
  const kinds = t.turns.map((x) => x.kind);
  const ruled = kinds.lastIndexOf("ruling");
  const ruling = Math.max(ruled, freed(t));
  if (who === t.ruler) {
    // the take-back question is matter of its own: asked at once
    if (marketingTalkTakeBackOwed(t)) {
      return t.turns.map((x) => x.text).lastIndexOf(TAKE_BACK_ASKED);
    }
    // going up is new matter: due from the word that sent it up
    if (!marketingTalkRuled(t)) {
      return Math.max(ruling, sentUp(t), 0);
    }
    // from the first question not yet answered, not from a repeat
    const asked = marketingTalkFirstNew(t);
    return asked < 0 ? undefined : asked;
  }
  const waits = marketingTalkRuled(t) && marketingTalkSides(t).includes(who)
    && (!marketingTalkNoes(t).includes(who)
      || marketingTalkRepeats(t, who));
  return waits ? ruling : undefined;
}

/** The calls of `who` since a person last freed the talk. */
const mine = (t: MarketingTalk, who: Agent) => marketingTalkCalls(t)
  .filter((c) => c.by === who && c.seen > freed(t)
    // what the ruler answered as a reader is no asking for its ruling
    && !(who === t.ruler && c.what !== "ruling" && c.end === "answered"));

/** When `who` is next to be called; undefined where it owes nothing. */
export function marketingTalkDueAt(t: MarketingTalk, who: Agent):
  string | undefined {
  const from = given(t, who);
  if (from === undefined) return undefined;
  const calls = mine(t, who), last = calls.at(-1);
  let news = t.turns[from]!.at;
  // past the rounds a new question waits, longer after each ruling
  if (who === t.ruler && marketingTalkSlow(t)) {
    const past = marketingTalkRulings(t) - MARKETING_TALK_ROUNDS;
    news = later(news, GAPS[Math.min(past, GAPS.length - 1)]!);
  }
  // a held question waits from when it was asked, longer past the rounds
  // and longer each time the very same words come again
  const question = who === t.to ? heldQuestion(t).at : -1;
  if (question >= 0) {
    const past = marketingTalkRulings(t) - MARKETING_TALK_ROUNDS;
    const soon = later(t.turns[question]!.at, GAPS[Math.max(0, Math.min(past,
      GAPS.length - 1))]!);
    const wait = last === undefined ? soon
      : later(last.at, GAPS[Math.min(last.n, GAPS.length) - 1]!);
    return wait > soon ? wait : soon;
  }
  if (last === undefined) return news;
  // something new for a party that speaks: at once
  // a side that says the very same words waits through what is new
  if (last.end === "answered" && !calls.some((c) => c.seen > from)
    // on a talk not yet ruled the rounds to the manager go at once
    && (who === t.ruler || !marketingTalkRuled(t)
      || !marketingTalkSameAgain(t, who))) return news;
  const wait = later(last.at, GAPS[Math.min(last.n, GAPS.length) - 1]!);
  return wait > news ? wait : news;
}

/** Each party that owes, the earliest due first. */
export function marketingTalkParties(t: MarketingTalk):
  { who: Agent; due: string }[] {
  const parties = new Set([t.asker, t.to, ...(t.ruler ? [t.ruler] : []),
    ...(marketingTalkFiled(t) ? [marketingTalkReader(t)] : [])]);
  return [...parties].flatMap((who) => {
    const due = marketingTalkDueAt(t, who);
    return due === undefined ? [] : [{ who, due }];
  }).sort((a, b) => a.due.localeCompare(b.due));
}

/** True where `who` was called and its wait is still running at `at`. */
export function marketingTalkNotYet(t: MarketingTalk, who: Agent,
  at: string): boolean {
  const last = mine(t, who).at(-1);
  // a seat woken or released since its last call is due by that wake
  if (!last || t.turns.slice(last.seen + 1)
    .some((x) => x.reasked && ((x as { wakes?: string }).wakes ?? x.by)
      === who)) return false;
  const due = marketingTalkDueAt(t, who);
  return due !== undefined && due > at;
}

/** The record of a call, filed before it is made: the wake that opened
 * one for this instant has filed it already. */
export function marketingTalkCalled(t: MarketingTalk, who: Agent,
  what: What, at: string): MarketingTalk {
  const read = marketingTalkOnFile(t), calls = read.calls!;
  if (calls.some((c) => c.by === who && c.at === at && c.end === undefined)) {
    return read;
  }
  const from = given(t, who) ?? -1;
  const last = mine(t, who).at(-1);
  // a silent or failing seat's waits grow through whatever comes new, and
  // so do a side's that says the very same words again
  const same = last !== undefined && (last.seen > from
    || last.end !== "answered"
    || (who !== t.ruler && marketingTalkSameAgain(t, who))
    || (who === t.to && heldQuestion(t).again));
  const n = !same ? 1 : last.at === at ? last.n : last.n + 1;
  // a call left open by a run that died is read as failed
  return { ...read, calls: [...calls.map((c) => c.by === who
    && c.end === undefined ? { ...c, end: "failed" as const } : c),
  { by: who, at, what, seen: t.turns.length, n }] };
}

/** How the last call of `who` ended. */
export function marketingTalkCallEnded(t: MarketingTalk, who: Agent,
  end: End): MarketingTalk {
  const read = marketingTalkOnFile(t), calls = read.calls!;
  const i = calls.map((c) => c.by === who).lastIndexOf(true);
  return i < 0 ? t : { ...read,
    calls: calls.map((c, j) => (j === i ? { ...c, end } : c)) };
}

/** True where the ruler was silent as often as allowed: failures are not
 * silences, and a ruling of its own starts the count again. */
export function marketingTalkRulerMute(t: MarketingTalk): boolean {
  const ruled = t.turns.map((x) => x.kind === "ruling"
    && x.by === t.ruler).lastIndexOf(true);
  const silent = mine(t, t.ruler!)
    .filter((c) => c.seen > ruled && c.end === "silent");
  return new Set(silent.map((c) => c.at)).size >= MARKETING_RULER_SILENCES;
}
