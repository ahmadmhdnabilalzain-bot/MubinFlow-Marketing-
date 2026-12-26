// A talk held by silence comes back by itself: due 10 minutes after it
// was held, then an hour after the last asking, then six hours after
// each, and no count ends it. A wake is a note on the record, not a try a
// person asked for: the silent side alone, one asking. A hold for a no
// is never woken.
import {
  marketingSeatsAbove, type MarketingTalkTurn,
} from "@payroll/contract";
import {
  marketingTalkDue,
  marketingTalkHeldSince,
  marketingTalkNoDue,
  marketingTalkRuled,
  marketingTalkSilent,
  marketingTalkUnclear,
  marketingTalkUnheardAt,
  marketingTalkWaits,
  type MarketingTalk,
} from "./talks";
import { marketingTalkSince, marketingTalkStuck } from "./talk-asked";

type Agent = MarketingTalk["asker"];

const FIRST_WAITS = [10, 60];
const LATER = 360;
/** Wakes a manager may sleep through before the one above is asked. */
const MANAGER_WAKES = 3;

/** The seats the talk is held for by their silence: those waited for,
 * and those a judge's shelf holds for saying nothing. */
function silent(t: MarketingTalk): Agent[] {
  const held = marketingTalkSince(t).filter((x) => x.refusal);
  if (held.some((x) => !x.silent)) return [];
  if (marketingTalkStuck(t)) return [...new Set(held.map((x) => x.by))];
  // a ruling not yet acted on waits for its maker
  const waits = marketingTalkNoDue(t) ? [t.ruler!]
    : marketingTalkDue(t) ? [t.to] : marketingTalkWaits(t);
  return waits.filter((who) => marketingTalkSilent(t, who)
    || (who === t.ruler && marketingTalkUnclear(t, who)));
}

/** The wakes of `who` since it last spoke. */
function wakes(t: MarketingTalk, who: string): MarketingTalkTurn[] {
  const spoke = t.turns.map((x: MarketingTalkTurn) => x.by === who
    && x.kind !== "event" && x.kind !== "ask").lastIndexOf(true);
  return t.turns.slice(spoke + 1)
    .filter((x) => x.by === who && x.reasked);
}

const later = (from: string, minutes: number) =>
  new Date(Date.parse(from) + minutes * 60_000).toISOString();

/** The first wait counts from the hold; each after from the last asking
 * that brought nothing. */
function dueAt(t: MarketingTalk, who: string,
  held: string): string {
  const n = wakes(t, who).length;
  const from = n === 0 ? held : marketingTalkUnheardAt(t, who) ?? held;
  return later(from, FIRST_WAITS[n] ?? LATER);
}

/** Each silent seat with its due time, the next one first; seats due at
 * one time keep the order they are waited for in. */
const due = (t: MarketingTalk) => silent(t).flatMap((who) => {
  const held = marketingTalkHeldSince(t, who);
  return held === undefined ? []
    : [{ who, at: dueAt(t, who, held) }];
}).sort((a, b) => a.at.localeCompare(b.at));

/** When the talk is next due; undefined while silence holds nobody. */
export const marketingTalkWakeAt = (t: MarketingTalk): string | undefined =>
  due(t)[0]?.at;

/** Who is woken for `who`: the manager above a ruler that slept through
 * its wakes; at the top there is none, and the same one is asked. */
function woken(t: MarketingTalk, who: Agent): Agent {
  const rules = who === t.ruler
    && (!marketingTalkRuled(t) || marketingTalkNoDue(t));
  if (!rules || wakes(t, who).length < MANAGER_WAKES) return who;
  return marketingSeatsAbove(who)[0] as Agent | undefined ?? who;
}

/** `t` with the one seat next due to be asked once more, and who that
 * is: the caller asks that seat and no other. */
export function marketingTalkWake(t: MarketingTalk,
  at: string): { talk: MarketingTalk; who: Agent | undefined } {
  const next = due(t)[0];
  if (!next) return { talk: t, who: undefined };
  const by = woken(t, next.who);
  return { who: by, talk: { ...t,
    ...(by === next.who ? {} : { ruler: by }),
    turns: [...t.turns, { by, kind: "event", text: `${by} is asked again`,
      at, reasked: true }] } };
}
