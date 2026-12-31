// The clock of a ruled talk. Every call to a seat leaves one record on the
// talk, and one function says from those records who owes what and when
// each is due: asker, maker and ruler, each alone. No clock reads a text.
import {
  marketingTalkNoes, marketingTalkRepeats, marketingTalkRuled,
  marketingTalkSides, marketingTalkSlow, marketingTalkTakeBackOwed,
  marketingTalkRulings, type MarketingTalk,
} from "./talks";
import { MARKETING_TALK_ROUNDS } from "@payroll/contract";
import { marketingTalkCallsFrom } from "./talk-calls-from";

export type MarketingTalkCall = NonNullable<MarketingTalk["calls"]>[number];
type Agent = MarketingTalk["asker"];
type What = MarketingTalkCall["what"];
type End = NonNullable<MarketingTalkCall["end"]>;

/** Minutes a party waits after its first, second, third and later calls
 * on the same matter: due 10, 60, 360, 720, ... after the first. */
const GAPS = [10, 50, 300, 360];
/** Silent times the ruler is allowed before the one above is asked. */
export const MARKETING_RULER_SILENCES = 4;

export const marketingTalkCalls = (t: MarketingTalk) =>
  t.calls ?? marketingTalkCallsFrom(t);

const later = (at: string, minutes: number) =>
  new Date(Date.parse(at) + minutes * 60_000).toISOString();

/** A person's release or try: everyone starts afresh from it. */
const freed = (t: MarketingTalk) => t.turns.map((x) => x.released === true
  || (x.kind === "event" && x.text === "another try was asked for"))
  .lastIndexOf(true);

/** The turn that gave `who` something new to answer; undefined where it
 * owes nothing. */
function given(t: MarketingTalk, who: Agent): number | undefined {
  if (t.ruler === undefined || t.state === "confirmed"
    || t.turns.some((x) => x.refusal && !x.silent)) return undefined;
  const kinds = t.turns.map((x) => x.kind);
  const ruled = kinds.lastIndexOf("ruling");
  const ruling = Math.max(ruled, freed(t));
  if (who === t.ruler) {
    if (!marketingTalkRuled(t) || marketingTalkTakeBackOwed(t)) {
      return Math.max(ruling, 0);
    }
    const open = marketingTalkNoes(t)
      .filter((s) => !marketingTalkRepeats(t, s));
    const asked = t.turns.findIndex((x, i) => i > ruled
      && x.kind === "again" && open.includes(x.by));
    return asked < 0 ? undefined : asked;
  }
  const waits = marketingTalkRuled(t) && marketingTalkSides(t).includes(who)
    && (!marketingTalkNoes(t).includes(who)
      || marketingTalkRepeats(t, who));
  return waits ? ruling : undefined;
}

/** The calls of `who` since a person last freed the talk. */
const mine = (t: MarketingTalk, who: Agent) => marketingTalkCalls(t)
  .filter((c) => c.by === who && c.seen > freed(t));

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
  if (last === undefined) return news;
  // a side still saying the same is given nothing new by another's ruling
  const answered = last.end === "answered"
    && !(who !== t.ruler && marketingTalkRepeats(t, who));
  // something new for a party that speaks: at once
  if (answered && !calls.some((c) => c.seen > from)) return news;
  const wait = later(last.at, GAPS[Math.min(last.n, GAPS.length) - 1]!);
  return wait > news ? wait : news;
}

/** Each party that owes, the earliest due first. */
export function marketingTalkParties(t: MarketingTalk):
  { who: Agent; due: string }[] {
  const parties = new Set([t.asker, t.to, ...(t.ruler ? [t.ruler] : [])]);
  return [...parties].flatMap((who) => {
    const due = marketingTalkDueAt(t, who);
    return due === undefined ? [] : [{ who, due }];
  }).sort((a, b) => a.due.localeCompare(b.due));
}

/** True where `who` was called and its wait is still running at `at`. */
export function marketingTalkNotYet(t: MarketingTalk, who: Agent,
  at: string): boolean {
  const last = mine(t, who).at(-1);
  // the askings of one instant are one time; a seat woken or released
  // since its last call is due by that wake
  if (!last || last.at === at || t.turns.slice(last.seen + 1)
    .some((x) => x.reasked && ((x as { wakes?: string }).wakes ?? x.by)
      === who)) return false;
  const due = marketingTalkDueAt(t, who);
  return due !== undefined && due > at;
}

/** The record of a call, filed before it is made: the wake that opened
 * one for this instant has filed it already. */
export function marketingTalkCalled(t: MarketingTalk, who: Agent,
  what: What, at: string): MarketingTalk {
  const calls = marketingTalkCalls(t);
  if (calls.some((c) => c.by === who && c.at === at && c.end === undefined)) {
    return { ...t, calls };
  }
  const from = given(t, who) ?? -1;
  const last = mine(t, who).at(-1);
  // a silent or failing seat's waits grow through whatever comes new
  const same = last !== undefined && (last.seen > from
    || last.end !== "answered"
    || (who !== t.ruler && marketingTalkRepeats(t, who)));
  const n = !same ? 1 : last.at === at ? last.n : last.n + 1;
  return { ...t, calls: [...calls,
    { by: who, at, what, seen: t.turns.length, n }] };
}

/** How the last call of `who` ended. */
export function marketingTalkCallEnded(t: MarketingTalk, who: Agent,
  end: End): MarketingTalk {
  const calls = marketingTalkCalls(t);
  const i = calls.map((c) => c.by === who).lastIndexOf(true);
  return i < 0 ? t : { ...t,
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
