// A talk held by silence comes back by itself: due 10 minutes, one hour
// and six hours after it was held, then every further six, and no count
// ends it. One clock a talk and one asking a wake; times missed are not
// made up. A wake is a note, not a try a person asked for. A hold for a
// no is never woken.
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
  marketingTalkPaced,
  marketingTalkRepeatSince,
  marketingTalkRuled,
  marketingTalkSilent,
  marketingTalkSlowSince,
  marketingTalkUnclear,
  marketingTalkWaits,
  type MarketingTalk,
} from "./talks";
import { marketingTalkSince, marketingTalkStuck } from "./talk-asked";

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

/** When the talk is next due; undefined while silence holds nobody. */
export function marketingTalkWakeAt(t: MarketingTalk): string | undefined {
  // a maker's new question past the rounds is paced as a side's is
  const slow = marketingTalkAskedAgain(t) ? marketingTalkRepeatSince(t)
    : marketingTalkPaced(t) || askedOnWork(t) ? marketingTalkSlowSince(t)
      : undefined;
  const held = slow ?? marketingTalkHeldSince(t);
  if (held === undefined || silent(t).length === 0) return undefined;
  // a slow talk's clock runs on through the rulings it is woken for
  const turns = slow === undefined ? marketingTalkAfterWord(t)
    : marketingTalkSince(t).filter((x) => x.at >= slow);
  return marketingTalkWakeSlot(held,
    turns.filter((x) => x.reasked).at(-1)?.at);
}

/** The silent seat woken least, else the first waited for. */
const next = (t: MarketingTalk): Agent | undefined =>
  marketingTalkWakeAt(t) === undefined ? undefined
    : silent(t).sort((a, b) => wakes(t, a).length - wakes(t, b).length)[0];

/** Who is woken for `who`: the manager above a ruler that slept through
 * its wakes; at the top there is none, and the same one is asked. */
function woken(t: MarketingTalk, who: Agent): Agent {
  const rules = who === t.ruler
    && (!marketingTalkRuled(t) || marketingTalkNoDue(t)
      || marketingTalkPaced(t));
  if (!rules || wakes(t, who).length < MANAGER_WAKES) return who;
  return marketingSeatsAbove(who)[0] as Agent | undefined ?? who;
}

/** `t` with one silent seat to be asked once more, and who that is: the
 * caller asks that seat and no other. */
export function marketingTalkWake(t: MarketingTalk,
  at: string): { talk: MarketingTalk; who: Agent | undefined } {
  const due = next(t);
  if (!due) return { talk: t, who: undefined };
  const by = woken(t, due);
  return { who: by, talk: { ...t,
    ...(by === due ? {} : { ruler: by }),
    turns: [...t.turns, { by, kind: "event", text: `${by} is asked again`,
      at, reasked: true }] } };
}
