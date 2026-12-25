// Talks that live inside one run or one file (the floor judges, the
// Arabic gate, the reader panel), by the one rule (talks.ts): the
// judge's refusal opens the talk; the maker's mended piece answers it;
// only the judge's next verdict confirms it; the third refusal goes to
// the manager above both, whose ruling both sides confirm. The callers
// give every seat's words; none is written for an agent.
import type { MarketingTalkChannel } from "@payroll/contract";
import {
  marketingTalkAgain, marketingTalkAnswer, marketingTalkConfirm,
  marketingTalkOpen, marketingTalkRule, marketingTalkRuler,
  marketingTalkWaits, type MarketingTalk, type MarketingTalkMove,
} from "./talks";

/** Where a talk is kept between runs. */
export type MarketingTalkShelf = {
  get: (id: string) => MarketingTalk | undefined
    | Promise<MarketingTalk | undefined>;
  put: (t: MarketingTalk) => void | Promise<void>;
};
/** The seat calls of a talk that went up. */
export type MarketingTalkSeats = {
  rule: (t: MarketingTalk) => Promise<string>;
  have: (who: string, t: MarketingTalk) => Promise<string>;
};

export function marketingTalkMemory(): MarketingTalkShelf {
  const kept = new Map<string, MarketingTalk>();
  return { get: (id) => kept.get(id),
    put: (t) => { kept.set(t.id, t); } };
}

/** The maker's own sentence on the work it hands over, sent in the call
 * that hands it over. None is written for it: without one it is refused,
 * to be asked again. */
export function marketingMakerSaid(said: string | undefined): string {
  if (said === undefined || said.trim() === "") {
    throw new Error("`said` is missing: the maker's own sentence on what "
      + "it made or mended. Send it with the work");
  }
  return said.trim();
}

const clip = (s: string, n = 600) => {
  const t = s.trim();
  return t.length === 0 ? "(no words)" : t.slice(0, n);
};

function took(m: MarketingTalkMove): MarketingTalk {
  if (!m.ok) throw new Error(`talk: ${m.why}`);
  return m.talk;
}

export type MarketingTalkVerdict = {
  id: string; client: string; channel: MarketingTalkChannel;
  opener: string; answerer: string; at: string;
  /** What the opener still finds open; null when it is content. */
  open: string | null;
  /** What the answerer did since the last verdict: its answer. */
  mended?: string;
  /** The piece the answerer hands over to be judged: where no talk is
   * open, it is the first answer, and this verdict is on it. */
  handed?: string;
};

/** The answerer's mended piece, put to an open talk. */
export function marketingTalkMended(t: MarketingTalk, what: string,
  at: string): MarketingTalk {
  return t.state !== "open" || t.ruler !== undefined ? t
    : took(marketingTalkAnswer(t, t.to, clip(what), at));
}

/** One verdict of the opener over its matter. Undefined: nothing was
 * ever open, so there is nothing to confirm. */
export function marketingTalkVerdict(was: MarketingTalk | undefined,
  v: MarketingTalkVerdict): MarketingTalk | undefined {
  let t = was?.state === "confirmed" ? undefined : was;
  if (t !== undefined && v.mended !== undefined) {
    t = marketingTalkMended(t, v.mended, v.at);
  }
  if (t === undefined) {
    const start = { id: v.id, client: v.client, channel: v.channel,
      opener: v.opener, to: v.answerer };
    if (v.handed !== undefined) {
      t = marketingTalkOpen({ ...start, question: "Is this piece at the "
        + "mark?", answered: clip(v.handed) }, v.at);
    } else {
      return v.open === null ? (was ?? undefined) : marketingTalkOpen({
        ...start, question: clip(v.open, 400) }, v.at);
    }
  }
  // gone up, or still waiting for the maker: this verdict moves nothing
  if (t.ruler !== undefined || t.state !== "answered") return t;
  return v.open === null
    ? took(marketingTalkConfirm(t, t.asker, "settled by my verdict", v.at))
    : took(marketingTalkAgain(t, t.asker, clip(v.open), v.at));
}

/** A talk the channel gives up on before its third round goes up. */
export const marketingTalkForced = (t: MarketingTalk): MarketingTalk =>
  t.state === "confirmed" || t.ruler !== undefined ? t
    : { ...t, ruler: marketingTalkRuler(t.asker, t.to) };

/** The ruling, then each side's own word that it has it. `keep` files
 * each turn as it is made, so a stopped run goes on from it. */
export async function marketingTalkUp(was: MarketingTalk,
  seats: MarketingTalkSeats, now: () => string,
  keep: MarketingTalkShelf["put"]): Promise<MarketingTalk> {
  let t = was;
  if (t.ruler === undefined || t.state === "confirmed") return t;
  if (!t.turns?.some((x) => x.kind === "ruling")) {
    t = took(marketingTalkRule(t, t.ruler, clip(await seats.rule(t)),
      now()));
    await keep(t);
  }
  for (const who of marketingTalkWaits(t)) {
    t = took(marketingTalkConfirm(t, who,
      clip(await seats.have(who, t)), now()));
    await keep(t);
  }
  return t;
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

/** Why talks still hold the work, or null. */
export function marketingTalkHeld(talks: readonly (MarketingTalk
  | undefined)[]): string | null {
  const open = talks.filter((t): t is MarketingTalk =>
    t !== undefined && t.state !== "confirmed");
  return open.length === 0 ? null : `${open.length} talk(s) not `
    + `confirmed: ${open.map((t) => `${t.id} (${t.asker} with ${t.to}, `
      + `waits for ${marketingTalkWaits(t).join(", ")})`).join("; ")}`;
}
