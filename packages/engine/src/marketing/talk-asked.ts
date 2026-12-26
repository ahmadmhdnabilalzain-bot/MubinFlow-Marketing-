// A seat asked for its word: each asking is filed before it is made, so a
// run that dies has used it, and three in all is the end of it.
import type { MarketingTalk } from "./talks";
import { marketingSaid } from "./talk-verdict";

export type MarketingTalkTurn = NonNullable<MarketingTalk["turns"]>[number]
  & { released?: boolean; refusal?: boolean; reasked?: boolean };
type Keep = (t: MarketingTalk) => void | Promise<void>;

const ASKS = 3;

/** The turns since a person last released the talk. */
export function marketingTalkSince(t: MarketingTalk): MarketingTalkTurn[] {
  const turns = (t.turns ?? []) as MarketingTalkTurn[];
  return turns.slice(turns.map((x) => x.released === true)
    .lastIndexOf(true) + 1);
}

/** A refusal stands until a release, or until that seat is asked again. */
export const marketingTalkStuck = (t: MarketingTalk): boolean => {
  const now = marketingTalkSince(t);
  return now.slice(now.map((x) => x.reasked === true).lastIndexOf(true) + 1)
    .some((x) => x.refusal);
};

/** A fact filed on a talk, whatever its state. */
export function marketingTalkNote(t: MarketingTalk, by: string,
  words: string, at: string,
  more: { refusal?: boolean; silent?: boolean } = {}):
  MarketingTalk {
  const turn = { by, kind: "event", text: marketingSaid(words, by),
    at, ...more };
  return { ...t, turns: [...t.turns ?? [], turn as MarketingTalkTurn] };
}

/** `t` held until a person releases it, for `words`. */
export const marketingTalkHold = (t: MarketingTalk, by: string,
  words: string, at: string, silent = false): MarketingTalk =>
  marketingTalkNote(t, by, words, at,
    { refusal: true, ...(silent && { silent }) });

/** `by` asked for `what` until `ok`; `got` is null once its asks are
 * used up. */
export async function marketingTalkAsked<T>(was: MarketingTalk,
  by: string, what: string, at: string, keep: Keep,
  ask: (t: MarketingTalk) => Promise<T>, ok: (got: T) => boolean):
  Promise<{ t: MarketingTalk; got: T | null }> {
  const mark = `Asked for ${what}.`;
  let t = was;
  while (marketingTalkSince(t).filter((x) => x.text === mark).length
    < ASKS) {
    t = marketingTalkNote(t, by, mark, at);
    await keep(t);
    const got = await ask(t);
    if (ok(got)) return { t, got };
  }
  return { t, got: null };
}
