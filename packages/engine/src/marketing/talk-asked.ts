// A seat asked for its word: each asking is filed before it is made, so a
// run that dies has used it, and three with no word back end the asking.
import type { MarketingTalkPoints } from "@payroll/contract";
import type { MarketingTalk } from "./talks";
import { marketingSaid } from "./talk-verdict";
import {
  marketingTalkCalled, marketingTalkCallEnded, marketingTalkNotYet,
} from "./talk-calls";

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

const SPOKEN = ["answer", "ruling", "confirm", "again"];

/** A person's try again, as the talk records it. */
export const MARKETING_TALK_RETRY = "another try was asked for";

/** True where the talk is held: a silent hold until a wake or a person's
 * try again, a no never is. A new ruling, and a person's try after one,
 * leave behind what was refused before. */
export const marketingTalkStuck = (t: MarketingTalk): boolean => {
  const now = marketingTalkSince(t);
  const ruled = now.map((x) => x.kind).lastIndexOf("ruling");
  const cut = ruled < 0 ? -1
    : Math.max(ruled, now.map(retried).lastIndexOf(true));
  return now.slice(cut + 1).some((x, i, all) => x.refusal
    && !(x.silent && all.slice(i + 1)
      .some((y) => y.reasked || retried(y))));
};

const retried = (x: MarketingTalkTurn) =>
  x.kind === "event" && x.text === MARKETING_TALK_RETRY;

/** True where `x` is `by` speaking: an answer, or a question on the
 * ruled work. */
const spoke = (x: MarketingTalkTurn, by: string) => x.by === by
  && (SPOKEN.includes(x.kind) || x.text.startsWith(MARKETING_TALK_ASKS_HEAD)
    || x.text.startsWith(`${by} still asks: `));

/** Whether `by` may still be asked for `mark`: three askings with no word
 * back, and once after a wake. Its word, or a person's try, starts the
 * count again. */
function open(t: MarketingTalk, by: string, mark: string): boolean {
  const turns = marketingTalkSince(t);
  const from = turns.map((x) => retried(x) || spoke(x, by)
    || (x.by === by && x.reasked === true)).lastIndexOf(true);
  const woken = from >= 0 && turns[from]!.reasked === true;
  return turns.slice(from + 1)
    .filter((x) => x.text === mark).length < (woken ? 1 : ASKS);
}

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
  words: string, at: string,
  more: { silent?: boolean } = {}): MarketingTalk =>
  marketingTalkNote(t, by, words, at, { refusal: true, ...more });

/** `by` asked once for `what`; `got` is null where `ok` had nothing, and
 * `used` is true where no asking is left. */
export async function marketingTalkAsked<T>(was: MarketingTalk,
  by: string, what: string, at: string, keep: Keep,
  ask: (t: MarketingTalk) => Promise<T>, ok: (got: T) => boolean):
  Promise<{ t: MarketingTalk; got: T | null; used: boolean }> {
  const mark = `Asked for ${what}.`;
  let t = was;
  const who = by as MarketingTalk["asker"];
  // one asking a call, filed before it is made
  if (open(t, by, mark) && !marketingTalkNotYet(t, who, at)) {
    t = marketingTalkCalled(marketingTalkNote(t, by, mark, at), who, "yes",
      at);
    await keep(t);
    let got: T;
    try {
      got = await ask(t);
    } catch (e) {
      await keep(marketingTalkCallEnded(t, who, "failed"));
      throw e;
    }
    t = marketingTalkCallEnded(t, who, ok(got) ? "answered" : "silent");
    await keep(t);
    if (ok(got)) return { t, got, used: false };
  }
  return { t, got: null, used: !open(t, by, mark) };
}

/** `t` with the points of `got` on the last turn `by` spoke: beside the
 * words, never in them. */
export function marketingTalkPointed(t: MarketingTalk, by: string,
  got: unknown): MarketingTalk {
  const points = (got as { points?: unknown } | null)?.points;
  const at = t.turns.map((x) => x.by === by && x.kind !== "event")
    .lastIndexOf(true);
  return points === undefined || at < 0 ? t : { ...t,
    turns: t.turns.map((x, i) => i === at
      ? { ...x, points: points as MarketingTalkPoints } : x) };
}

/** Heads the event of a maker's question over the ruled work. */
export const MARKETING_TALK_ASKS_HEAD = "Asks about the ruling: ";
