// Talks that live inside one run or one file (the floor judges, the
// Arabic gate, the reader panel), by the one rule (talks.ts): the
// judge's refusal opens the talk; the maker's mended piece answers it;
// only the judge's next verdict confirms it; the third refusal goes to
// the manager above both, whose ruling both sides confirm. The callers
// give every seat's words; none is written for an agent.
import type { MarketingTalkChannel } from "@payroll/contract";
import {
  marketingTalkActed, marketingTalkAgain, marketingTalkAnswer,
  marketingTalkConfirm, marketingTalkEvent,
  marketingTalkDue, marketingTalkOpen, marketingTalkRefused,
  marketingTalkRule,
  marketingTalkRuler,
  marketingTalkWaits, type MarketingTalk, type MarketingTalkMove,
} from "./talks";
import {
  marketingTalkAsked, marketingTalkHold as hold,
  marketingTalkNote as note, marketingTalkSince as sinceRelease,
  marketingTalkStuck as stuck,
} from "./talk-asked";

/** Where a talk is kept between runs. */
export type MarketingTalkShelf = {
  get: (id: string) => MarketingTalk | undefined
    | Promise<MarketingTalk | undefined>;
  put: (t: MarketingTalk) => void | Promise<void>;
};
/** The seat calls of a talk that went up. */
export type MarketingTalkSeats = {
  /** A plain string says nothing of whether the work stands: it is for
   * callers not yet moved to the flag. */
  rule: (t: MarketingTalk) => Promise<string | MarketingTalkRuling>;
  have: (who: string, t: MarketingTalk) => Promise<MarketingTalkHave>;
  /** The maker takes a ruling against its piece on as work, or does not.
   * Without this the ruled talk stays as it is. */
  take?: (t: MarketingTalk) => Promise<MarketingTalkTake>;
  /** The maker's words on a new piece it handed over with none. */
  answer?: (t: MarketingTalk, piece: string) => Promise<string>;
  /** The opener's yes, where it passed a piece and said nothing. */
  confirm?: (t: MarketingTalk) => Promise<MarketingTalkHave>;
};
export type MarketingTalkTake = { takes: boolean; words: string };
/** The ruler's words, and whether the work stands as it is. */
export type MarketingTalkRuling = { stands: boolean; words: string };
/** What a side says of a ruling shown to it. */
export type MarketingTalkHave = { confirmed: boolean; words: string };

export function marketingTalkMemory(): MarketingTalkShelf {
  const kept = new Map<string, MarketingTalk>();
  return { get: (id) => kept.get(id),
    put: (t) => { kept.set(t.id, t); } };
}

const clip = (s: string, n = 600) => s.trim().slice(0, n);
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
    : took(marketingTalkAnswer(t, t.to, clip(what), at));
}

/** What the code measured of a refused piece, as its own event. */
const measured = (t: MarketingTalk, v: MarketingTalkVerdict) =>
  spoke(v.found)
    ? marketingTalkEvent(t, v.answerer, clip(v.found), v.at) : t;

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
    return note(asked.t, t.to, TAKES + clip(got.words, 500), at);
  }
  return hold(asked.t, t.to, `${t.to} did not take the ruling: ${
    got?.words ?? "asked three times, it said nothing"}`, at);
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
        answered: clip(v.handed) }, v.at);
    } else {
      if (v.open === null) return was;
      t = measured(marketingTalkOpen(
        { ...start, question: clip(v.open, 400) }, v.at), v);
      return v.event === undefined ? t
        : marketingTalkEvent(t, v.answerer, clip(v.event), v.at);
    }
  } else {
    if (v.event !== undefined) {
      t = marketingTalkEvent(t, v.answerer, clip(v.event), v.at);
    }
    if (v.mended !== undefined) t = marketingTalkMended(t, v.mended, v.at);
  }
  // gone up, or still waiting for the maker: this verdict moves nothing
  if (t.ruler !== undefined || t.state !== "answered") return t;
  if (v.open !== null) {
    return measured(
      took(marketingTalkAgain(t, t.asker, clip(v.open), v.at)), v);
  }
  return spoke(v.words)
    ? took(marketingTalkConfirm(t, t.asker, clip(v.words), v.at)) : t;
}

/** A ruling, asked once more where it has no words or no flag. */
async function ruling(t: MarketingTalk, seats: MarketingTalkSeats):
  Promise<{ words: string; stands?: boolean }> {
  for (let n = 0; n < 2; n += 1) {
    const got = await seats.rule(t);
    const said = typeof got === "string" ? got : got.words;
    const flagged = typeof got === "string"
      || typeof got.stands === "boolean";
    if (spoke(said) && flagged) {
      return typeof got === "string" ? { words: clip(got) }
        : { words: clip(got.words), stands: got.stands };
    }
  }
  throw new Error(`talk ${t.id}: ${t.ruler} gave no words, or did not `
    + "say the work stands or not");
}

/** One side's answer to the ruling; null where it gave no words. */
async function heard(t: MarketingTalk, who: string,
  seats: MarketingTalkSeats): Promise<MarketingTalkHave | null> {
  for (let n = 0; n < 2; n += 1) {
    const got = await seats.have(who, t);
    if (spoke(got.words)) {
      return { confirmed: got.confirmed === true, words: clip(got.words) };
    }
  }
  return null;
}

/** A talk the channel gives up on before its third round goes up. */
export const marketingTalkForced = (t: MarketingTalk): MarketingTalk =>
  t.state === "confirmed" || t.ruler !== undefined ? t
    : { ...t, ruler: marketingTalkRuler(t.asker, t.to) };

/** The ruling, then each side's own word on it: only a yes with words
 * confirms, a no is kept, silence files nothing. `keep` files each turn
 * as it is made, so a stopped run goes on from it. */
export async function marketingTalkUp(was: MarketingTalk,
  seats: MarketingTalkSeats, now: () => string,
  keep: MarketingTalkShelf["put"]): Promise<MarketingTalk> {
  let t = was;
  if (t.ruler === undefined) return t;
  if (t.state === "confirmed") return marketingTalkTake(t, seats, now(), keep);
  if (!t.turns?.some((x) => x.kind === "ruling")) {
    const by = t.ruler;
    const r = await ruling(t, seats);
    t = took(marketingTalkRule(t, by, r.words, now(), r.stands));
    await keep(t);
  }
  for (const who of marketingTalkWaits(t)) {
    const got = await heard(t, who, seats);
    if (got === null) continue;
    const move = got.confirmed ? marketingTalkConfirm : marketingTalkRefused;
    t = took(move(t, who, got.words, now()));
    await keep(t);
  }
  return marketingTalkTake(t, seats, now(), keep);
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
  return { t: hold(asked.t, t.to, `${t.to} was asked three times and said `
    + "nothing on the new work", v.at), v: null };
}

/** A passed piece whose judge said nothing: the judge is asked for its
 * own yes, and without one the talk is held. */
async function openersWord(t: MarketingTalk, v: MarketingTalkVerdict,
  seats: MarketingTalkSeats, keep: MarketingTalkShelf["put"]) {
  const { confirm } = seats;
  if (!confirm || v.open !== null || spoke(v.words) || stuck(t)
    || t.state !== "answered" || t.ruler !== undefined) return t;
  const asked = await marketingTalkAsked(t, t.asker, "its word on the pass",
    v.at, keep, confirm, (x) => x.confirmed && spoke(x.words));
  return asked.got ? took(marketingTalkConfirm(asked.t, t.asker,
    clip(asked.got.words), v.at))
    : hold(asked.t, t.asker, `${t.asker} passed the work and did not say `
      + "the matter is closed", v.at);
}

/** One verdict, kept on the shelf, and taken up where it goes up. */
export async function marketingTalkJudged(shelf: MarketingTalkShelf,
  v: MarketingTalkVerdict, seats?: MarketingTalkSeats):
  Promise<MarketingTalk | undefined> {
  let was = await shelf.get(v.id);
  let read: MarketingTalkVerdict | null = v;
  if (was !== undefined && seats !== undefined) {
    const got = await makersWord(was, v, seats, shelf.put);
    was = got.t;
    read = got.v;
  }
  let t = read === null ? was : marketingTalkVerdict(was, read);
  if (t === undefined) return undefined;
  if (seats !== undefined) {
    await shelf.put(t);
    t = await openersWord(t, v, seats, shelf.put);
    t = await marketingTalkUp(t, seats, () => v.at, shelf.put);
  }
  await shelf.put(t);
  return t;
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
