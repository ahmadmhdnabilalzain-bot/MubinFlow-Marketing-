// The take-back (LEDGER 5dp): the one way "does not stand" is lifted. The
// question shows the earlier decision and the "stands" that followed, and
// its answer has a field of its own.
import {
  marketingPointsIn, marketingWithoutPoints,
} from "@payroll/contract/holding";
import {
  MARKETING_SAY_TAKE_BACK, marketingSpoken,
} from "@payroll/contract";
import {
  marketingTalkTakeBackOwed, type MarketingTalk, type MarketingTalkMove,
} from "./talks";
import { aloneOf } from "../../../../tools/lib/strict-answer.mjs";

export type MarketingTakeBack = { takeBack: boolean; words: string;
  points?: unknown };

const TOOK_BACK = "the manager took the earlier decision back";

/** True where the latest turn is the manager's express take-back. */
export const marketingTalkTookBack = (t: MarketingTalk): boolean => {
  const x = t.turns?.at(-1);
  return x?.kind === "event" && x.text === TOOK_BACK;
};

const last = (t: MarketingTalk, kind: "ruling" | "answer") => t.turns
  .filter((x) => x.kind === kind && x.by === t.ruler).at(-1)?.text;

export const marketingTalkTakeBackQuestion = (t: MarketingTalk): string =>
  `Your decision: ${last(t, "ruling")}\n`
  + (last(t, "answer") === undefined ? ""
    : `You then answered: ${last(t, "answer")}\n`)
  + `Do you take your earlier decision back? ${MARKETING_SAY_TAKE_BACK}`;

/** The manager's reply, read strictly: anything but a `takeBack` of true
 * or false with words of its own is no answer. */
export function marketingTakeBackRead(reply: unknown):
  MarketingTakeBack | null {
  const got = typeof reply === "string"
    ? aloneOf(marketingWithoutPoints(reply)) : reply;
  const o = got as { takeBack?: unknown; words?: unknown;
    points?: unknown } | null | undefined;
  const points = o?.points ?? (typeof reply === "string"
    ? marketingPointsIn(reply) : undefined);
  return typeof o?.takeBack === "boolean" && typeof o.words === "string"
    && marketingSpoken(o.words)
    ? { takeBack: o.takeBack, words: o.words,
      ...(points === undefined ? {} : { points }) } : null;
}

/** The answered take-back, as the decision that now holds: both sides
 * confirm it anew. */
export function marketingTalkTakeBack(t: MarketingTalk, by: string,
  said: MarketingTakeBack, at: string): MarketingTalkMove {
  if (!marketingTalkTakeBackOwed(t)) {
    return { ok: false, why: "no take-back was asked" };
  }
  if (by !== t.ruler) {
    return { ok: false, why: `only ${t.ruler} rules this talk` };
  }
  const text = said.takeBack ? said.words
    : `${last(t, "ruling")}\n${said.words}`;
  const ruling = { by: t.ruler, kind: "ruling" as const, text, at };
  const took = { by: t.ruler, kind: "event" as const, text: TOOK_BACK, at };
  return { ok: true, talk: { ...t, state: "answered",
    stands: said.takeBack, answer: `${t.answer}\n${text}`, answeredAt: at,
    turns: [...t.turns, ruling, ...said.takeBack ? [took] : []] } };
}
