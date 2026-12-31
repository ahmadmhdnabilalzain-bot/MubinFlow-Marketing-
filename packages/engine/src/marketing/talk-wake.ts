// A talk held by silence comes back by itself: due 10 minutes, one hour
// and six hours after it was held, then every further six, and no count
// ends it. A ruled talk open between its two sides has a clock for each:
// neither hides or delays the other, and every side due at a tick is
// asked. One asking a side a wake; times missed are not made up. A wake is
// a note, not a try a person asked for. A hold for a no is never woken.
import {
  marketingSeatsAbove, } from "@payroll/contract";
import {
  marketingTalkAfterWord,
  marketingTalkAskedAgain,
  marketingTalkDue,
  marketingTalkHeldSince,
  marketingTalkNoDue,
  marketingTalkNoes,
  marketingTalkPaced,
  marketingTalkSilent,
  marketingTalkSlowSince,
  marketingTalkUnclear,
  marketingTalkWaits,
  type MarketingTalk,
} from "./talks";
import {
  marketingTalkCalled, marketingTalkCalls, marketingTalkParties,
  marketingTalkRulerMute,
} from "./talk-calls";
import {
  marketingTalkSince, marketingTalkStuck,
} from "./talk-asked";

type Agent = MarketingTalk["asker"];

const FIRST_SLOTS = [10, 60];
const EVERY = 360;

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

/** The wakes of `who` since it last spoke. */
function wakes(t: MarketingTalk, who: string) {
  const spoke = t.turns.map((x) => x.by === who
    && x.kind !== "event" && x.kind !== "ask").lastIndexOf(true);
  return t.turns.slice(spoke + 1)
    .filter((x) => x.by === who && x.reasked);
}

/** Held for a maker's question over the ruled work. */
const askedOnWork = (t: MarketingTalk) => marketingTalkSince(t)
  .some((x) => x.refusal && x.text!.startsWith(`${t.to} still asks: `));

/** One seat to be asked at its time. */
type Clock = { who: Agent; due: string };

/** True where the talk is open on a manager's matter: each of the three
 * then has a clock of its own, read from the calls (talk-calls.ts). */
const sided = (t: MarketingTalk) => t.state !== "confirmed"
  && t.ruler !== undefined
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

/** Who the clock is to ask, and when: on a manager's matter each party by
 * its own calls, else the talk by its one clock. */
export function marketingTalkClocks(t: MarketingTalk): Clock[] {
  return sided(t) ? marketingTalkParties(t) : oneClock(t, silent(t));
}

/** When the talk is next due; undefined while nothing waits for a time. */
export function marketingTalkWakeAt(t: MarketingTalk): string | undefined {
  return marketingTalkClocks(t).map((c) => c.due).sort()[0];
}

/** `t` with every seat due at `at` to be asked once more, the earliest
 * first; none due, the earliest (the client has since said something).
 * `who` and `all`: the caller asks those seats and no other. */
export function marketingTalkWake(t: MarketingTalk, at: string):
  { talk: MarketingTalk; who: Agent | undefined; all: Agent[] } {
  const clocks = marketingTalkClocks(t)
    .sort((a, b) => a.due.localeCompare(b.due));
  const due = clocks.filter((c) => c.due <= at);
  if (!clocks.length) return { talk: t, who: undefined, all: [] };
  // what was on file before this wake is read before its turns are added
  let talk: MarketingTalk = { ...t, calls: marketingTalkCalls(t) };
  const all: Agent[] = [];
  for (const c of due.length ? due : clocks.slice(0, 1)) {
    // a ruler silent as often as allowed: the one above owes it now
    const up = c.who === t.ruler && marketingTalkRulerMute(t)
      ? marketingSeatsAbove(c.who)[0] as Agent | undefined : undefined;
    const by = up ?? c.who;
    // a question that waited is opened to the manager for its side
    const sides = by === (up ?? t.ruler) && sided(t)
      ? marketingTalkNoes(t) as Agent[] : [];
    talk = { ...talk, ...(up ? { ruler: up } : {}),
      turns: [...talk.turns, ...(sides.length ? sides : [undefined])
        .map((side) => ({ by, kind: "event" as const, at, reasked: true,
          text: `${by} is asked again${side ? ` for ${side}` : ""}` }))] };
    talk = marketingTalkCalled(talk, by,
      by === talk.ruler ? "ruling" : "yes", at);
    if (!all.includes(by)) all.push(by);
  }
  return { talk, who: all[0], all };
}
