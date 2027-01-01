// When a talk is next due and whom to wake, read from its calls alone
// (talk-calls.ts): one function for every talk, two sides or three. A
// wake files no call: each seat's is filed as that seat is asked.
import { marketingSeatsAbove } from "@payroll/contract";
import { marketingTalkNoes, type MarketingTalk } from "./talks";
import {
  marketingTalkParties, marketingTalkOnFile, marketingTalkRulerMute,
  MARKETING_TALK_GAPS,
} from "./talk-calls";

type Agent = MarketingTalk["asker"];

const [FIRST, SECOND, , EVERY] = MARKETING_TALK_GAPS;
const FIRST_SLOTS = [FIRST, FIRST + SECOND];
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

/** When the talk is next due; undefined while nobody owes on it. */
export function marketingTalkWakeAt(t: MarketingTalk): string | undefined {
  return marketingTalkParties(t)[0]?.due;
}

/** `t` with every seat due at `at` noted as asked once more, the earliest
 * first; none due, the earliest (the client has since said something).
 * `who` and `all`: the caller asks those seats, one by one, and no
 * other. */
export function marketingTalkWake(t: MarketingTalk, at: string):
  { talk: MarketingTalk; who: Agent | undefined; all: Agent[] } {
  const parties = marketingTalkParties(t);
  const due = parties.filter((c) => c.due <= at);
  if (!parties.length) return { talk: t, who: undefined, all: [] };
  // what was on file before this wake is read before its turns are added
  let talk: MarketingTalk = marketingTalkOnFile(t);
  const all: Agent[] = [];
  for (const c of due.length ? due : parties.slice(0, 1)) {
    // a ruler silent as often as allowed: the one above owes it now
    const up = c.who === t.ruler && marketingTalkRulerMute(t)
      ? marketingSeatsAbove(c.who)[0] as Agent | undefined : undefined;
    const by = up ?? c.who;
    if (!all.includes(by)) all.push(by);
    // with no manager to tell, a first call is not "asked again"
    if (t.ruler === undefined
      && !talk.calls!.some((x) => x.by === by)) continue;
    // a question that waited is opened to the manager for its side
    const sides = t.ruler !== undefined && by === (up ?? t.ruler)
      ? marketingTalkNoes(t) as Agent[] : [];
    talk = { ...talk, ...(up ? { ruler: up } : {}),
      turns: [...talk.turns, ...(sides.length ? sides : [undefined])
        .map((side) => ({ by, kind: "event" as const, at, reasked: true,
          text: `${by} is asked again${side ? ` for ${side}` : ""}` }))] };
  }
  const noted = talk.turns.length > t.turns.length;
  return { talk: noted ? talk : t, who: all[0], all };
}
