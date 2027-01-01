// Talks that live inside one run or one file (the floor judges, the
// Arabic gate, the reader panel), by the one rule (talks.ts): the
// judge's refusal opens the talk; the maker's mended piece answers it;
// only the judge's next verdict confirms it; the third refusal goes to
// the manager above both, whose ruling both sides confirm. The callers
// give every seat's words; none is written for an agent.
import { marketingPointsSeated, marketingTalkFiledWhole }
  from "./talk-filing";
import {
  MARKETING_RUNAWAY_CHARS, marketingSpoken, type MarketingTalkChannel,
} from "@payroll/contract";
import {
  marketingTalkActed, marketingTalkAgain, marketingTalkAnswer,
  marketingTalkConfirm,
  marketingTalkActStuck,
  marketingTalkDue, marketingTalkEvent, marketingTalkNoDue,
  marketingTalkPaced,
  marketingTalkNoes, marketingTalkOpen, marketingTalkRefused,
  marketingTalkRule, marketingTalkRuled, marketingTalkSides, marketingTalkRuler,
  marketingTalkTakeBackOwed, marketingTalkSaysNothing,
  marketingTalkSilenced, marketingTalkSilent,
  marketingTalkUnclear, marketingTalkSentBack, marketingTalkSentWhy,
  marketingTalkUnheard,
  marketingTalkVague,
  marketingTalkWaits, type MarketingTalk, type MarketingTalkMove,
} from "./talks";
import {
  marketingTalkCalled, marketingTalkCallEnded, marketingTalkNotYet,
  marketingTalkRefusalHolds, marketingTalkReadStuck,
} from "./talk-calls";
import {
  marketingTakeBackRead, marketingTalkTakeBack,
  marketingTalkTakeBackQuestion,
} from "./talk-take-back";
import {
  marketingHolding, marketingPointsAsk, marketingPointsHoles,
  type MarketingMove,
} from "@payroll/contract/holding";
import {
  marketingTalkAsked, marketingTalkHold as hold, marketingTalkPointed,
  marketingTalkNote as note, marketingTalkSince as sinceRelease,
  marketingTalkStuck as stuck,
} from "./talk-asked";
import { marketingTalkQuestioned } from "./talk-question";

/** Where a talk is kept between runs. */
export type MarketingTalkShelf = {
  get: (id: string) => MarketingTalk | undefined
    | Promise<MarketingTalk | undefined>;
  put: (t: MarketingTalk) => void | Promise<void>;
  /** Takes `key` for good: true for the one caller that got it, over
   * every run that shares the shelf. */
  claim: (key: string) => boolean | Promise<boolean>;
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
  /** A plain string holds no point and is sent back. */
  rule: (t: MarketingTalk, seen?: MarketingSeen) =>
    Promise<string | MarketingTalkRuling>;
  /** What the ruler is shown besides the talk. */
  seen?: () => MarketingSeen | Promise<MarketingSeen>;
  have: (who: string, t: MarketingTalk) => Promise<MarketingTalkHave>;
  /** The manager's raw reply to the take-back `question`. With no such
   * seat a "stands" after "does not stand" holds the talk. */
  takeBack?: ((t: MarketingTalk, question: string,
    seen: MarketingSeen | undefined) => Promise<unknown>) | undefined;
  /** The maker takes a ruling against its piece on as work, or does not.
   * Without this the ruled talk stays as it is. */
  take?: (t: MarketingTalk) => Promise<MarketingTalkTake>;
  /** The maker's words on a new piece it handed over with none. */
  answer?: (t: MarketingTalk, piece: string) => Promise<string>;
  /** The opener's yes, where it passed a piece and said nothing. */
  confirm?: (t: MarketingTalk) => Promise<MarketingTalkHave>;
  /** A held talk asked again where its time has come (10 minutes, an
   * hour, then every six); the talk as it now is. Every call is filed
   * with `keep` before it is made. */
  back?: (t: MarketingTalk, at: string,
    keep: MarketingTalkShelf["put"]) => Promise<MarketingTalk>;
  /** A side that was silent before any ruling, asked for its word. */
  word?: (who: string, t: MarketingTalk) => Promise<MarketingTalkHave>;
};
export type MarketingTalkTake = { takes: boolean; words: string };
/** The ruler's words, and whether the work stands as it is. */
export type MarketingTalkRuling = {
  /** null: this channel's ruling carries no flag. */
  stands: boolean | null; words: string; points?: unknown };
/** What a side says of a ruling shown to it. */
export type MarketingTalkHave = { confirmed: boolean; words: string;
  points?: unknown };

export function marketingTalkMemory(): MarketingTalkShelf {
  const kept = new Map<string, MarketingTalk>();
  const taken = new Set<string>();
  // what each talk held when filed: the turns already on record
  const filed = new Map<string, MarketingTalk>();
  const keep = (t: MarketingTalk) => {
    marketingTalkKeeps(kept.get(t.id), t);
    kept.set(t.id, t);
    filed.set(t.id, { ...t, turns: [...t.turns ?? []] });
  };
  return { get: (id) => kept.get(id),
    claim: (key) => !taken.has(key) && Boolean(taken.add(key)),
    put: (t) => marketingPointsSeated()
      ? marketingTalkFiledWhole(t, filed.get(t.id)).then(keep)
      : keep(t) };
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
  s !== undefined && marketingSpoken(s);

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

const TAKES = "Takes the ruling: ";
const taken = (t: MarketingTalk) => sinceRelease(t)
  .some((x) => x.text.startsWith(TAKES));

/** A ruling against the piece, put to its maker as work, once. */
export async function marketingTalkTake(t: MarketingTalk,
  seats: MarketingTalkSeats, at: string,
  keep: MarketingTalkShelf["put"]): Promise<MarketingTalk> {
  const { take } = seats;
  if (!take || !marketingTalkDue(t) || stuck(t) || taken(t)) return t;
  const asked = await marketingTalkAsked(t, t.to, "its work on the ruling",
    at, keep, take, (x) => spoke(x.words));
  const got = asked.got;
  if (got?.takes) {
    return note(asked.t, t.to, TAKES + marketingSaid(got.words, t.to), at);
  }
  if (got === null) {
    return !asked.used ? asked.t
      : hold(asked.t, t.to, `${t.to} did not take the ruling: asked `
      + "three times, it said nothing", at, { silent: true });
  }
  // a "no" is a question, and the manager answers it
  return marketingTalkQuestioned(asked.t, got.words, at,
    seats.rule && (async (shown) => {
      const seen = await shownTo(seats);
      const a = await marketingTalkAsk(shown, t.ruler!,
        (u) => seats.rule(u, seen), (r) => spoke(said(r)), () => at, keep,
        "ruling");
      return { talk: a.talk,
        words: a.got === null ? null : marketingSaid(
          said(a.got as MarketingTalkRuling), t.ruler!) };
    }));
}

/** The judge's reading of the piece the maker worked on again: its yes
 * in its own words ends the matter, its no holds it. */
function reread(t: MarketingTalk, v: MarketingTalkVerdict): MarketingTalk {
  const fresh = [v.mended, v.handed, v.event].some((x) => x !== undefined);
  if (!taken(t) || stuck(t) || !fresh) return t;
  if (v.open !== null) return hold(t, t.asker, v.open, v.at);
  if (!spoke(v.words)) return t;
  return took(marketingTalkActed(
    note(t, t.asker, v.words, v.at),
    { event: "New work came on the ruling." }, v.at));
}

/** One verdict of the opener over its matter. Undefined: nothing was
 * ever open, so there is nothing to confirm. */
export function marketingTalkVerdict(was: MarketingTalk | undefined,
  v: MarketingTalkVerdict): MarketingTalk | undefined {
  // a refusal that is only measurements would count no round
  if (v.open !== null && spoke(v.found) && !spoke(v.open)) {
    throw new Error(`talk ${v.id}: ${v.opener} gave no words`);
  }
  if (was !== undefined && marketingTalkDue(was)) return reread(was, v);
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
    return marketingTalkDue(t)
      && (marketingTalkSilent(t, t.to) || marketingTalkActStuck(t)
        || marketingTalkReadStuck(t));
  }
  return marketingTalkSilenced(t).length > 0
    || (t.ruler !== undefined && marketingTalkUnclear(t, t.ruler));
}

const NO_ANSWER = "It did not answer the matter.";

/** The words of a reply, whatever shape it came in. */
const replied = (got: unknown): string => {
  const words = typeof got === "string" ? got
    : (got as { words?: unknown } | null)?.words;
  return typeof words === "string" ? words.trim() : "";
};

/** `who` asked until it gives words or the record holds every asking:
 * the one count for every seat of every talk. `got` is null where it has
 * said nothing and may not be called again. With a `move`, words that
 * lack a point of their kind are sent back the same way: nothing of
 * them is filed, and a row says who left out what. */
export async function marketingTalkAsk<T>(was: MarketingTalk, who: string,
  call: (talk: MarketingTalk) => Promise<T>, spoken: (got: T) => boolean,
  now: () => string, keep: MarketingTalkShelf["put"],
  move?: MarketingMove):
  Promise<{ talk: MarketingTalk; got: T | null }> {
  let talk = was;
  const seat = who as MarketingTalk["asker"];
  const sort = move === "ruling" || move === "takeback" ? "ruling" : "yes";
  while (!marketingTalkSilent(talk, who)
    && !marketingTalkNotYet(talk, seat, now())) {
    const why = marketingTalkSentWhy(talk, who);
    talk = marketingTalkCalled(talk, seat, sort, now());
    await keep(talk);
    const ended = (t: MarketingTalk, end: "answered" | "silent" | "failed") =>
      marketingTalkCallEnded(t, seat, end);
    let got: T;
    try {
      // the talk as it stands: an asking may have noted itself on it
      got = move ? await marketingHolding(marketingPointsAsk(move, why),
        () => call(talk)) : await call(talk);
    } catch (e) {
      // a broken answer is an unanswered ask: counted, not bought again
      // in this pass
      await keep(ended(marketingTalkUnheard(talk, who, now(), true),
        "failed"));
      throw e;
    }
    const said = spoken(got);
    const lacks = said && move ? marketingPointsHoles(move, got) : [];
    if (said && !lacks.length) {
      return { talk: ended(talk, "answered"), got };
    }
    talk = ended(talk, "silent");
    // words that were no answer go back with their why, as a lack does
    const reply = replied(got);
    const next = lacks.length
      ? marketingTalkSentBack(talk, who, lacks, now(), reply)
      : reply ? marketingTalkSentBack(talk, who, [NO_ANSWER], now(), reply)
      : marketingTalkUnheard(talk, who, now());
    // a talk that takes no note cannot count: no second call on it
    if (next === talk) {
      await keep(talk);
      break;
    }
    talk = next;
    await keep(talk);
  }
  return { talk, got: null };
}

const said = (r: string | MarketingTalkRuling) =>
  typeof r === "string" ? r : r.words;

/** The manager gave no ruling: the caller may hold the talk for it. */
const noRuling = (why: string) =>
  Object.assign(new Error(why), { noRuling: true });

/** The manager's ruling put on the talk. One with nothing to say, or
 * with no word on whether the work stands, throws every time; neither is
 * bought past its count. */
async function rule(was: MarketingTalk, by: string,
  seats: MarketingTalkSeats, now: () => string,
  keep: MarketingTalkShelf["put"]): Promise<MarketingTalk> {
  let talk = was;
  const seen = await shownTo(seats);
  let unclear = false;
  while (!marketingTalkUnclear(talk, by)) {
    const a = await marketingTalkAsk(talk, by, (u) => seats.rule(u, seen),
      // an echo of the question is no ruling: counted like silence
      (r) => spoke(said(r)) && !marketingTalkSaysNothing(talk, said(r)),
      now, keep, "ruling");
    talk = a.talk;
    const got = a.got;
    // its flagless ruling is no silence: the next pass asks it again
    if (got === null) {
      if (unclear) break;
      throw noRuling(`talk ${was.id}: ${by} gave no words`);
    }
    const r = got as MarketingTalkRuling;
    if (typeof r.stands === "boolean" || r.stands === null) {
      const next = marketingTalkPointed(took(marketingTalkRule(talk, by,
        marketingSaid(r.words, by), now(), r.stands ?? undefined)), by, got);
      await keep(next);
      return next;
    }
    talk = marketingTalkCallEnded(marketingTalkVague(talk, by, now(),
      replied(got)),
      by as MarketingTalk["asker"], "silent");
    await keep(talk);
    unclear = true;
  }
  throw noRuling(`talk ${was.id}: ${by} did not say the work `
    + "stands or not; it waits for a person");
}

/** The manager asked whether the earlier decision is taken back; no
 * answer is counted and asked again on the clock, as a silent ruling. */
async function takeBack(was: MarketingTalk, by: string,
  seats: MarketingTalkSeats, now: () => string,
  keep: MarketingTalkShelf["put"]): Promise<MarketingTalk> {
  const ask = seats.takeBack, seen = await shownTo(seats);
  const { talk, got } = await marketingTalkAsk(was, by, async (u) => ask
    ? marketingTakeBackRead(await ask(u,
      marketingTalkTakeBackQuestion(u), seen)) : null,
  (x) => x !== null, now, keep, "takeback");
  if (got === null) throw noRuling(`talk ${was.id}: ${by} gave no words`);
  const next = marketingTalkPointed(
    took(marketingTalkTakeBack(talk, by, got, now())), by, got);
  await keep(next);
  return next;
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
  if (by === undefined) return t;
  if (t.state !== "confirmed" && marketingTalkRefusalHolds(t)) return t;
  if (t.state === "confirmed") {
    t = await marketingTalkTake(t, seats, now(), keep);
    // an answered question is a new ruling: both sides are asked on it
    if (t.state === "confirmed" || !marketingTalkRuled(t)) return t;
    await keep(t);
    return marketingTalkUp(t, seats, now, keep);
  }
  for (let due = !marketingTalkRuled(t) || marketingTalkNoDue(t); ;
    due = true) {
    // a manager that fails holds back no side that is due
    let failed: unknown;
    if (due && !marketingTalkTakeBackOwed(t)) {
      const was = t;
      try {
        t = await rule(t, by, seats, now, async (u) => {
          t = u;
          await keep(u);
        });
      } catch (e) {
        if (!marketingTalkRuled(was)) throw e;
        failed = e;
      }
    }
    if (marketingTalkTakeBackOwed(t)) {
      t = await takeBack(t, by, seats, now, keep);
    }
    const noes = marketingTalkNoes(t);
    for (const who of marketingTalkSides(t)) {
      if (noes.includes(who)) continue;
      // each asking stands alone: one that throws stops no other
      let asked: { talk: MarketingTalk; got: MarketingTalkHave | null };
      try {
        asked = await marketingTalkAsk(t, who, (u) => seats.have(who, u),
          (x) => spoke(x.words), now, async (u) => { t = u; await keep(u); },
          "receipt");
      } catch (e) {
        failed ??= e;
        continue;
      }
      const { talk, got } = asked;
      t = talk;
      if (got === null) continue;
      const move = got.confirmed === true ? marketingTalkConfirm
        : marketingTalkRefused;
      t = marketingTalkPointed(
        took(move(t, who, marketingSaid(got.words, who), now())), who, got);
      await keep(t);
    }
    if (failed !== undefined) throw failed;
    if (!marketingTalkNoDue(t)) {
      const done = await marketingTalkTake(t, seats, now(), keep);
      if (done.state === "confirmed") return done;
      // still waiting on a side: the talk rests as it is
      if (done === t || !marketingTalkRuled(done)) return done;
      await keep(done);
      return marketingTalkUp(done, seats, now, keep);
    }
  }
}

/** A new piece on an open talk with no word on it: the maker is asked,
 * and one that never says is held. */
async function makersWord(t: MarketingTalk, v: MarketingTalkVerdict,
  seats: MarketingTalkSeats, keep: MarketingTalkShelf["put"]) {
  const { answer } = seats;
  if (!answer || t.state !== "open" || t.ruler !== undefined
    || v.event === undefined || v.mended !== undefined) return { t, v };
  if (stuck(t)) return { t, v: null };
  const asked = await marketingTalkAsked(t, t.to, "its word on the new work",
    v.at, keep, (x) => answer(x, v.event ?? ""), spoke);
  if (asked.got !== null) return { t: asked.t, v: { ...v,
    mended: asked.got } };
  return { t: !asked.used ? asked.t
    : hold(asked.t, t.to, `${t.to} was asked three times and said `
      + "nothing on the new work", v.at, { silent: true }), v: null };
}

/** A passed piece whose judge said nothing: the judge is asked for its
 * own yes, and without one the talk is held. */
async function openersWord(t: MarketingTalk, v: MarketingTalkVerdict,
  seats: MarketingTalkSeats, keep: MarketingTalkShelf["put"]) {
  const { confirm } = seats;
  if (!confirm || v.open !== null || spoke(v.words) || stuck(t)
    || t.state !== "answered" || t.ruler !== undefined) return t;
  // a no in words is a no; only no words at all is silence
  let heard = false;
  const asked = await marketingTalkAsked(t, t.asker, "its word on the pass",
    v.at, keep, confirm, (x) => {
      heard ||= spoke(x.words);
      return x.confirmed && spoke(x.words);
    });
  if (asked.got) {
    return took(marketingTalkConfirm(asked.t, t.asker,
      marketingSaid(asked.got.words, t.asker), v.at));
  }
  // a no in words holds at once; silence only when its askings are used
  return heard || asked.used ? hold(asked.t, t.asker,
    `${t.asker} passed the work and did not say `
      + "the matter is closed", v.at, { silent: !heard }) : asked.t;
}

/** A ruled talk this pass can move no further, a side silent or its
 * question waiting, is held: its row is filed. The clock comes back to a
 * silence and to a question; a release opens it at once. */
export function marketingTalkEnded(t: MarketingTalk,
  at: string): MarketingTalk {
  if (t.ruler === undefined || t.state === "confirmed" || stuck(t)
    || !(marketingTalkNeedsPerson(t) || marketingTalkPaced(t))) return t;
  const who = marketingTalkSilenced(t)[0] ?? marketingTalkNoes(t)[0];
  return who === undefined ? t
    : hold(t, who, `${who} did not confirm the ruling`, at,
      { silent: marketingTalkNoes(t).length === 0
        || marketingTalkPaced(t) });
}

/** A manager that said nothing in every asking: held by silence, so the
 * clock asks it again. Nobody is above the managing director. */
export const marketingTalkMute = (t: MarketingTalk, by: string,
  at: string): MarketingTalk =>
  hold(t, by, `${by} gave no ruling`, at, { silent: true });

/** One verdict, kept on the shelf, and taken up where it goes up. */
export async function marketingTalkJudged(shelf: MarketingTalkShelf,
  v: MarketingTalkVerdict, seats?: MarketingTalkSeats):
  Promise<MarketingTalk | undefined> {
  const line = await marketingTalkLine(shelf, v.id);
  let was = line.at(-1);
  // a ruled talk that is over stays on the shelf: what is raised next is
  // the next talk of the line
  const over = was?.ruler !== undefined && was.state === "confirmed"
    && !marketingTalkDue(was);
  let read: MarketingTalkVerdict | null = over
    ? { ...v, id: `${v.id}:${line.length + 1}` } : v;
  if (was !== undefined && seats?.back && stuck(was)) {
    was = await seats.back(was, v.at, shelf.put);
    await shelf.put(was);
  }
  if (was !== undefined && seats !== undefined) {
    const mended = await makersWord(was, read ?? v, seats, shelf.put);
    was = mended.t;
    read = mended.v;
  }
  let t = read === null ? was : marketingTalkVerdict(was, read);
  if (t === undefined) return undefined;
  if (seats !== undefined) {
    await shelf.put(t);
    t = await openersWord(t, v, seats, shelf.put);
    t = await marketingTalkUp(t, seats, () => v.at, shelf.put);
    t = marketingTalkEnded(t, v.at);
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
