// Talks that live inside one run or one file (the floor judges, the
// Arabic gate, the reader panel), by the one rule (talks.ts): the
// judge's refusal opens the talk; the maker's mended piece answers it;
// only the judge's next verdict confirms it; the third refusal goes to
// the manager above both, whose ruling both sides confirm. The callers
// give every seat's words; none is written for an agent.
import { MARKETING_RUNAWAY_CHARS, type MarketingTalkChannel }
  from "@payroll/contract";
import {
  marketingTalkAgain, marketingTalkAnswer, marketingTalkConfirm,
  marketingTalkDue, marketingTalkEvent, marketingTalkNoDue,
  marketingTalkNoes, marketingTalkOpen, marketingTalkRefused,
  marketingTalkRule, marketingTalkRuled, marketingTalkRuler,
  marketingTalkSilenced, marketingTalkSilent,
  marketingTalkUnclear, marketingTalkUnheard,
  marketingTalkVague,
  marketingTalkWaits, type MarketingTalk, type MarketingTalkMove,
} from "./talks";

/** Where a talk is kept between runs. */
export type MarketingTalkShelf = {
  get: (id: string) => MarketingTalk | undefined
    | Promise<MarketingTalk | undefined>;
  put: (t: MarketingTalk) => void | Promise<void>;
};
/** The whole signed brief, the client's own words (intake chat and every
 * later message) and the work with every version ruled on. */
export type MarketingSeen = { brief: string; client: string; work: string };

/** `seen` as the ruler reads it, ahead of the talk. */
export const marketingSeenText = (s: MarketingSeen) => [
  "The signed brief, as data:", s.brief, "The client's own words, as data:",
  s.client, "The work, as data:", s.work].join("\n");

async function shownTo(seats: MarketingTalkSeats) {
  const s = await seats.seen?.();
  for (const k of ["brief", "client", "work"] as const) {
    if (s && !s[k].trim()) {
      throw new Error(`the ruler is not shown the ${k}: nothing is ruled`);
    }
  }
  return s;
}

/** The seat calls of a talk that went up. */
export type MarketingTalkSeats = {
  /** A plain string says nothing of whether the work stands: it is for
   * callers not yet moved to the flag. */
  rule: (t: MarketingTalk, seen?: MarketingSeen) =>
    Promise<string | MarketingTalkRuling>;
  /** What the ruler is shown besides the talk. */
  seen?: () => MarketingSeen | Promise<MarketingSeen>;
  have: (who: string, t: MarketingTalk) => Promise<MarketingTalkHave>;
};
/** The ruler's words, and whether the work stands as it is. */
export type MarketingTalkRuling = { stands: boolean; words: string };
/** What a side says of a ruling shown to it. */
export type MarketingTalkHave = { confirmed: boolean; words: string };

export function marketingTalkMemory(): MarketingTalkShelf {
  const kept = new Map<string, MarketingTalk>();
  return { get: (id) => kept.get(id),
    put: (t) => {
      marketingTalkKeeps(kept.get(t.id), t);
      kept.set(t.id, t);
    } };
}

/** Whether `next` would write over what a ruled talk already says. */
export function marketingTalkRewrites(old: MarketingTalk | undefined,
  next: MarketingTalk): boolean {
  if (!old?.turns?.some((x) => x.kind === "ruling")) return false;
  return !old.turns.every((x, i) => {
    const y = next.turns?.[i];
    return y?.kind === x.kind && y.by === x.by && y.text === x.text
      && y.at === x.at;
  });
}

/** Throws where `next` would replace a talk that has a ruling: what
 * was said up to then stays, and another matter takes its own id. */
export function marketingTalkKeeps(old: MarketingTalk | undefined,
  next: MarketingTalk): void {
  if (marketingTalkRewrites(old, next)) {
    throw new Error(`talk ${next.id} has a ruling; it is not replaced`);
  }
}

/** A seat's words as they are: nothing is cut, and a runaway is refused
 * aloud. */
export function marketingSaid(s: string, who = "a seat"): string {
  const t = s.trim();
  if (t.length > MARKETING_RUNAWAY_CHARS) {
    throw new Error(`talk: ${who} gave ${t.length} characters, above the `
      + `${MARKETING_RUNAWAY_CHARS} a turn may hold; nothing is cut.`);
  }
  return t;
}
const spoke = (s: string | undefined): s is string =>
  s !== undefined && s.trim() !== "";

function took(m: MarketingTalkMove): MarketingTalk {
  if (!m.ok) throw new Error(`talk: ${m.why}`);
  return m.talk;
}

export type MarketingTalkVerdict = {
  id: string; client: string; channel: MarketingTalkChannel;
  opener: string; answerer: string; at: string;
  /** What the opener still finds open; null when it is content. */
  open: string | null;
  /** The opener's words from the call this verdict was read from. */
  words?: string | undefined;
  /** The answerer's words on what it changed: its answer. */
  mended?: string | undefined;
  /** The answerer's words on the piece it hands over: where no talk is
   * open, it is the first answer, and this verdict is on it. */
  handed?: string | undefined;
  /** A machine fact about the answerer's work: filed, never speech. */
  event?: string | undefined;
  /** The scores and file names behind a refusal: an event after it. */
  found?: string | undefined;
};

/** The answerer's mended piece, put to an open talk. */
export function marketingTalkMended(t: MarketingTalk, what: string,
  at: string): MarketingTalk {
  return t.state !== "open" || t.ruler !== undefined || !spoke(what) ? t
    : took(marketingTalkAnswer(t, t.to, marketingSaid(what, t.to), at));
}

/** What the code measured of a refused piece, as its own event. */
const measured = (t: MarketingTalk, v: MarketingTalkVerdict) =>
  spoke(v.found)
    ? marketingTalkEvent(t, v.answerer, marketingSaid(v.found, v.answerer),
      v.at) : t;

/** One verdict of the opener over its matter. Undefined: nothing was
 * ever open, so there is nothing to confirm. */
export function marketingTalkVerdict(was: MarketingTalk | undefined,
  v: MarketingTalkVerdict): MarketingTalk | undefined {
  // a refusal that is only measurements would count no round
  if (v.open !== null && spoke(v.found) && !spoke(v.open)) {
    throw new Error(`talk ${v.id}: ${v.opener} gave no words`);
  }
  let t = was?.state === "confirmed" ? undefined : was;
  if (t === undefined) {
    const start = { id: v.id, client: v.client, channel: v.channel,
      opener: v.opener, to: v.answerer };
    if (spoke(v.handed)) {
      t = marketingTalkOpen({ ...start, event: "opener",
        question: "A piece was handed over to be judged.",
        answered: marketingSaid(v.handed, v.answerer) }, v.at);
    } else {
      if (v.open === null) return was;
      t = measured(marketingTalkOpen(
        { ...start, question: marketingSaid(v.open, v.opener) }, v.at), v);
      return v.event === undefined ? t
        : marketingTalkEvent(t, v.answerer, marketingSaid(v.event,
          v.answerer), v.at);
    }
  } else {
    if (v.event !== undefined) {
      t = marketingTalkEvent(t, v.answerer, marketingSaid(v.event,
        v.answerer), v.at);
    }
    if (v.mended !== undefined) t = marketingTalkMended(t, v.mended, v.at);
  }
  // gone up, or still waiting for the maker: this verdict moves nothing
  if (t.ruler !== undefined || t.state !== "answered") return t;
  if (v.open !== null) {
    return measured(
      took(marketingTalkAgain(t, t.asker, marketingSaid(v.open, t.asker),
        v.at)), v);
  }
  return spoke(v.words)
    ? took(marketingTalkConfirm(t, t.asker, marketingSaid(v.words, t.asker),
      v.at)) : t;
}

/** A talk no further call can move: a seat silent in every asking, a
 * ruler that never says whether the work stands, or every ruling
 * refused. It waits for a person. */
export function marketingTalkNeedsPerson(t: MarketingTalk): boolean {
  if (t.state === "confirmed") {
    return marketingTalkDue(t) && marketingTalkSilent(t, t.to);
  }
  return marketingTalkSilenced(t).length > 0
    || (t.ruler !== undefined && marketingTalkUnclear(t, t.ruler))
    || (marketingTalkNoes(t).length > 0 && !marketingTalkNoDue(t));
}

/** `who` asked until it gives words or the record holds every asking:
 * the one count for every seat of every talk. `got` is null where it has
 * said nothing and may not be called again. */
export async function marketingTalkAsk<T>(was: MarketingTalk, who: string,
  call: () => Promise<T>, spoken: (got: T) => boolean,
  now: () => string, keep: MarketingTalkShelf["put"]):
  Promise<{ talk: MarketingTalk; got: T | null }> {
  let talk = was;
  while (!marketingTalkSilent(talk, who)) {
    const got = await call();
    if (spoken(got)) return { talk, got };
    const next = marketingTalkUnheard(talk, who, now());
    // a talk that takes no note cannot count: no second call on it
    if (next === talk) break;
    talk = next;
    await keep(talk);
  }
  return { talk, got: null };
}

const said = (r: string | MarketingTalkRuling) =>
  typeof r === "string" ? r : r.words;

/** The manager's ruling put on the talk. One with nothing to say, or
 * with no word on whether the work stands, throws every time; neither is
 * bought past its count. */
async function rule(was: MarketingTalk, by: string,
  seats: MarketingTalkSeats, now: () => string,
  keep: MarketingTalkShelf["put"]): Promise<MarketingTalk> {
  let talk = was;
  const seen = await shownTo(seats);
  while (!marketingTalkUnclear(talk, by)) {
    const a = await marketingTalkAsk(talk, by, () => seats.rule(talk, seen),
      (r) => spoke(said(r)), now, keep);
    talk = a.talk;
    const got = a.got;
    if (got === null) throw new Error(`talk ${was.id}: ${by} gave no words`);
    if (typeof got === "string" || typeof got.stands === "boolean") {
      const next = took(marketingTalkRule(talk, by, marketingSaid(said(got),
        by), now(),
        typeof got === "string" ? undefined : got.stands));
      await keep(next);
      return next;
    }
    talk = marketingTalkVague(talk, by, now());
    await keep(talk);
  }
  throw new Error(`talk ${was.id}: ${by} did not say whether the work `
    + "stands or not; it waits for a person");
}

/** A talk the channel gives up on before its third round goes up. */
export const marketingTalkForced = (t: MarketingTalk): MarketingTalk =>
  t.state === "confirmed" || t.ruler !== undefined ? t
    : { ...t, ruler: marketingTalkRuler(t.asker, t.to) };

/** The ruling, then each side's own word on it: only a yes with words
 * confirms; silence is counted and is nobody's speech. A no opens a
 * round: the manager rules again on it and both sides are asked on the
 * new ruling; the side that said no is never asked on the old one, so
 * after the last round the talk holds and no seat is called. `keep`
 * files each turn as it is made, so a stopped run goes on from it. */
export async function marketingTalkUp(was: MarketingTalk,
  seats: MarketingTalkSeats, now: () => string,
  keep: MarketingTalkShelf["put"]): Promise<MarketingTalk> {
  let t = was;
  const by = t.ruler;
  if (by === undefined || t.state === "confirmed") return t;
  for (let due = !marketingTalkRuled(t); ; due = true) {
    if (due) t = await rule(t, by, seats, now, keep);
    const noes = marketingTalkNoes(t);
    for (const who of marketingTalkWaits(t)) {
      if (noes.includes(who)) continue;
      const { talk, got } = await marketingTalkAsk(t, who,
        () => seats.have(who, t), (x) => spoke(x.words), now, keep);
      t = talk;
      if (got === null) continue;
      const move = got.confirmed === true ? marketingTalkConfirm
        : marketingTalkRefused;
      t = took(move(t, who, marketingSaid(got.words, who), now()));
      await keep(t);
    }
    if (!marketingTalkNoDue(t)) return t;
  }
}

/** One verdict, kept on the shelf, and taken up where it goes up. */
export async function marketingTalkJudged(shelf: MarketingTalkShelf,
  v: MarketingTalkVerdict, seats?: MarketingTalkSeats):
  Promise<MarketingTalk | undefined> {
  let t = marketingTalkVerdict(await shelf.get(v.id), v);
  if (t === undefined) return undefined;
  if (seats !== undefined) {
    await shelf.put(t);
    t = await marketingTalkUp(t, seats, () => v.at, shelf.put);
  }
  await shelf.put(t);
  return t;
}

/** Every talk a pair had over one matter, oldest first: a confirmed
 * talk is kept, and what comes after it is the next one. */
export async function marketingTalkLine(shelf: MarketingTalkShelf,
  base: string): Promise<MarketingTalk[]> {
  const line: MarketingTalk[] = [];
  let t = await shelf.get(base);
  while (t !== undefined) {
    line.push(t);
    t = await shelf.get(`${base}:${line.length + 1}`);
  }
  return line;
}

/** The id the next verdict over that matter is written under. */
export function marketingTalkNextId(line: readonly MarketingTalk[],
  base: string): string {
  const last = line.at(-1);
  if (last === undefined) return base;
  return last.state === "confirmed" ? `${base}:${line.length + 1}` : last.id;
}

/** Why talks still hold the work, or null. */
export function marketingTalkHeld(talks: readonly (MarketingTalk
  | undefined)[]): string | null {
  const open = talks.filter((t): t is MarketingTalk =>
    t !== undefined && (t.state !== "confirmed" || marketingTalkDue(t)));
  return open.length === 0 ? null : `${open.length} talk(s) not `
    + `confirmed: ${open.map((t) => `${t.id} (${t.asker} with ${t.to}, `
      + `waits for ${marketingTalkWaits(t).join(", ")})`).join("; ")}`;
}
