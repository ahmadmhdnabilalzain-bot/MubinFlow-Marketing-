// A talk held by silence comes back by itself: due 10 minutes, one hour
// and six hours after it was held, then every further six, and no count
// ends it. A ruled talk open between its two sides has a clock for each:
// neither hides or delays the other, and every side due at a tick is
// asked. One asking a side a wake; times missed are not made up. A wake is
// a note, not a try a person asked for. A hold for a no is never woken.
import {
  marketingSeatsAbove, type MarketingTalkTurn,
} from "@payroll/contract";
import {
  marketingTalkAfterWord,
  marketingTalkAskedAgain,
  marketingTalkDue,
  marketingTalkHeldSince,
  marketingTalkNoDue,
  marketingTalkNoes,
  marketingTalkNothing,
  marketingTalkPaced,
  marketingTalkRepeats,
  marketingTalkRuled,
  marketingTalkSides,
  marketingTalkSilent,
  marketingTalkSlow,
  marketingTalkSlowSince,
  marketingTalkUnclear,
  marketingTalkWaits,
  marketingTalkWokeFor,
  type MarketingTalk,
} from "./talks";
import {
  marketingTalkSince, marketingTalkStuck, MARKETING_TALK_RETRY as RETRY,
} from "./talk-asked";

type Agent = MarketingTalk["asker"];

const FIRST_SLOTS = [10, 60];
const EVERY = 360;
/** Wakes a manager may sleep through before the one above is asked. */
const MANAGER_WAKES = 3;

/** The seats the talk is held for by their silence: those waited for,
 * and those a judge's shelf holds for saying nothing. */
function silent(t: MarketingTalk): Agent[] {
  const held = marketingTalkSince(t).filter((x) => x.refusal);
  if (held.some((x) => !x.silent)) return [];
  // the very same question again is the asking side's, by the clock
  if (marketingTalkAskedAgain(t)) return marketingTalkNoes(t) as Agent[];
  if (marketingTalkStuck(t)) return [...new Set(held.map((x) => x.by))];
  // a ruling not yet acted on waits for its maker
  // a no waiting for its coming back: the manager's to answer
  if (marketingTalkPaced(t)) return [t.ruler!];
  const waits = marketingTalkNoDue(t) ? [t.ruler!]
    : marketingTalkDue(t) ? [t.to] : marketingTalkWaits(t);
  return waits.filter((who) => marketingTalkSilent(t, who)
    || (who === t.ruler && marketingTalkUnclear(t, who)) || lost(t, who));
}

/** Woken, and nothing of the asking was ever filed: the run stopped. */
const lost = (t: MarketingTalk, who: string) =>
  t.turns.filter((x) => x.by === who).at(-1)?.reasked === true;

/** The wakes of `who` since it last spoke. */
function wakes(t: MarketingTalk, who: string): MarketingTalkTurn[] {
  const spoke = t.turns.map((x: MarketingTalkTurn) => x.by === who
    && x.kind !== "event" && x.kind !== "ask").lastIndexOf(true);
  return t.turns.slice(spoke + 1)
    .filter((x) => x.by === who && x.reasked);
}

const minute = (iso: string) => Date.parse(iso) / 60_000;

/** The first of 10, 60, 360, 720, ... minutes after the hold that is
 * later than the last wake. */
export function marketingTalkWakeSlot(held: string,
  woke: string | undefined): string {
  const past = woke === undefined ? 0 : minute(woke) - minute(held);
  const after = FIRST_SLOTS.find((m) => m > past)
    ?? (Math.floor(past / EVERY) + 1) * EVERY;
  return new Date(Date.parse(held) + after * 60_000).toISOString();
}

/** Held for a maker's question over the ruled work. */
const askedOnWork = (t: MarketingTalk) => marketingTalkSince(t)
  .some((x) => x.refusal && x.text!.startsWith(`${t.to} still asks: `));

/** One seat to be asked at its time; `side` where the time is a side's
 * own and another seat is asked for it. */
type Clock = { who: Agent; side?: Agent; due: string };

/** The turn `side` has waited since: its first question or silence after
 * its last word on the work. */
function waiting(turns: MarketingTalkTurn[], side: Agent) {
  const spoke = turns.map((x, i) => (x.by === side
    && (x.kind === "confirm" || x.kind === "answer"))
    || (x.kind === "event" && x.text === RETRY)
    || i === turns.findIndex((y) => y.kind === "ruling")).lastIndexOf(true);
  return turns.findIndex((x, i) => i > spoke && x.by === side
    && (x.kind === "again" || marketingTalkNothing(x, side)
      || (x.refusal === true && x.silent === true)));
}

/** The clock of one side of a ruled talk, if it waits for one. */
function sideClock(t: MarketingTalk, side: Agent): Clock[] {
  const turns = marketingTalkSince(t);
  const from = waiting(turns, side);
  const asks = marketingTalkNoes(t).includes(side);
  // a new question within the rounds is the manager's now, not the clock's
  const manager = asks && !marketingTalkRepeats(t, side);
  // or it still owes its word and gave none
  const mute = marketingTalkSides(t).includes(side)
    && (marketingTalkSilent(t, side) || lost(t, side));
  if (from < 0 || (manager && !marketingTalkSlow(t))
    || (!asks && !mute)) return [];
  const woke = turns.slice(from + 1)
    .filter((x) => marketingTalkWokeFor(x, side)).at(-1)?.at;
  return [{ who: manager ? t.ruler! : side, side,
    due: marketingTalkWakeSlot(turns[from]!.at, woke) }];
}

/** True where the talk is open between its sides on a ruling. */
const sided = (t: MarketingTalk) => t.state !== "confirmed"
  && t.ruler !== undefined && marketingTalkRuled(t)
  && !marketingTalkSince(t).some((x) => x.refusal && !x.silent);

/** The clock of the talk as one: everything but two sides on a ruling. */
function oneClock(t: MarketingTalk, waits: Agent[]): Clock[] {
  // a slow talk's clock runs on through the rulings it is woken for
  const slow = askedOnWork(t) ? marketingTalkSlowSince(t) : undefined;
  const held = slow ?? marketingTalkHeldSince(t);
  if (held === undefined || waits.length === 0) return [];
  const turns = slow === undefined ? marketingTalkAfterWord(t)
    : marketingTalkSince(t).filter((x) => x.at >= slow);
  const due = marketingTalkWakeSlot(held,
    turns.filter((x) => x.reasked).at(-1)?.at);
  // the silent seat woken least, else the first waited for
  const [who] = [...waits]
    .sort((a, b) => wakes(t, a).length - wakes(t, b).length);
  return [{ who: who!, due }];
}

/** What follows a wake whose asking never reached its seat. */
const UNREACHED = "was not reached when asked again";

/** The note that `seat` was not reached by the asking of `at`. */
export const marketingTalkUnreached = (t: MarketingTalk, seat: Agent,
  at: string): MarketingTalk => ({ ...t, turns: [...t.turns,
  { by: seat, kind: "event", text: `${seat} ${UNREACHED}`, at }] });

/** `t` as the clock reads it: a wake that reached nobody was not made. */
function reached(t: MarketingTalk): MarketingTalk {
  const note = (x: MarketingTalkTurn) =>
    x.kind === "event" && x.text === `${x.by} ${UNREACHED}`;
  const lost = t.turns.filter(note);
  return lost.length === 0 ? t : { ...t, turns: t.turns.filter((x) =>
    !note(x) && !(x.reasked
      && lost.some((y) => y.by === x.by && y.at === x.at))) };
}

/** Who the clock is to ask, and when. */
export function marketingTalkClocks(was: MarketingTalk): Clock[] {
  const t = reached(was);
  const waits = silent(t);
  if (!sided(t)) return oneClock(t, waits);
  const both = [...new Set([t.asker, t.to])];
  const sides = both.flatMap((s) => sideClock(t, s));
  // the manager's own silence, or a take-back, is no side's
  const mine = waits.filter((who) => !both.includes(who));
  return sides.length ? sides : oneClock(t, mine.length ? mine : waits);
}

/** When the talk is next due; undefined while nothing waits for a time. */
export function marketingTalkWakeAt(t: MarketingTalk): string | undefined {
  return marketingTalkClocks(t).map((c) => c.due).sort()[0];
}

/** Who is woken for `who`: the manager above a ruler that slept through
 * its wakes; at the top there is none, and the same one is asked. */
function woken(t: MarketingTalk, who: Agent, side?: Agent): Agent {
  const rules = who === t.ruler && side === undefined
    && (!marketingTalkRuled(t) || marketingTalkNoDue(t)
      || marketingTalkPaced(t));
  if (!rules || wakes(t, who).length < MANAGER_WAKES) return who;
  return marketingSeatsAbove(who)[0] as Agent | undefined ?? who;
}

/** `t` with every seat due at `at` to be asked once more, the earliest
 * first; none due, the earliest (the client has since said something).
 * `who` and `all`: the caller asks those seats and no other. */
export function marketingTalkWake(t: MarketingTalk, at: string):
  { talk: MarketingTalk; who: Agent | undefined; all: Agent[] } {
  const clocks = marketingTalkClocks(t)
    .sort((a, b) => a.due.localeCompare(b.due));
  const due = clocks.filter((c) => c.due <= at);
  let talk = t;
  const all: Agent[] = [];
  for (const c of due.length ? due : clocks.slice(0, 1)) {
    const by = woken(t, c.who, c.side);
    const about = c.side !== undefined && c.side !== by
      ? ` for ${c.side}` : "";
    talk = { ...talk, ...(by === c.who ? {} : { ruler: by }),
      turns: [...talk.turns, { by, kind: "event",
        text: `${by} is asked again${about}`, at, reasked: true }] };
    if (!all.includes(by)) all.push(by);
  }
  return { talk, who: all[0], all };
}
