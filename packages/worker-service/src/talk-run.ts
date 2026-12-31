// One talk kept in a record, run to its confirmation by the one rule of
// the engine (talks.ts). The opener refused the work; the other seat
// answers; the opener's next verdict on that work is its confirmation,
// with no message after it. Three refusals go to the manager above
// both, whose ruling both confirm (the engine's marketingTalkUp: a no
// goes back to the manager, and after its rounds the talk holds with no
// seat called). Every word is a seat's own call: an empty one is asked
// for three times in all, on record, and nothing is filled in; a call
// that fails leaves the talk holding, to be taken up again.
import { aloneOf }
  from "../../../tools/lib/strict-answer.mjs";
import { mute } from "./own-words";
import type { MarketingSeen } from "@payroll/engine/marketing";
import { marketingRuling } from "@payroll/contract/ruling";
import { marketingPointsIn } from "@payroll/contract/holding";
import { MARKETING_SAY_RULING, type MarketingTalkChannel }
  from "@payroll/contract";
import {
  marketingTalkAgain, marketingTalkAnswer, marketingTalkAsk,
  marketingSaid, marketingTalkConfirm, marketingTalkDue, marketingTalkOpen,
  marketingTalkSides, marketingTalkUp, marketingTalkWaits, type MarketingTalk,
  type MarketingTalkHave, type MarketingTalkMove, type MarketingTalkRuling,
} from "@payroll/engine/marketing";

export type TalkStart = { id: string; client: string;
  channel: MarketingTalkChannel; opener: string; to: string;
  /** What the opener refused, in its words. */
  question: string; };

/** A seat's answer to a ruling: only `confirmed: true` closes. */
export type TalkReceipt = MarketingTalkHave;

/** What a seat said to HAVE_FORM; unreadable is no answer. */
export function receiptOf(said: string): TalkReceipt {
  try {
    const got = aloneOf(said) as
      { confirmed?: unknown; words?: unknown } | null;
    return { confirmed: got?.confirmed === true,
      words: typeof got?.words === "string" ? got.words : "",
      points: marketingPointsIn(said) };
  } catch {
    return { confirmed: false, words: "" };
  }
}
export const HAVE_FORM = MARKETING_SAY_RULING;

export type TalkSeats = {
  /** The opener reads the answered work: settled, or what is open. */
  read(t: MarketingTalk): Promise<{ settled: boolean; words: string }>;
  /** The other seat answers what is open and redoes the work. */
  again(open: string, t: MarketingTalk): Promise<string>;
  /** The manager above both decides, after three rounds, and says
   * whether the work stands. */
  rule(t: MarketingTalk, seen: MarketingSeen):
    Promise<string | MarketingTalkRuling>;
  /** What the ruler is shown besides the talk. */
  seen(): MarketingSeen | Promise<MarketingSeen>;
  /** The manager's raw reply to the take-back question. */
  takeBack?: ((t: MarketingTalk, question: string,
    seen: MarketingSeen | undefined) => Promise<unknown>) | undefined;
  /** One side, shown the ruling, confirms having it. */
  have(who: string, t: MarketingTalk): Promise<TalkReceipt>;
};

/** The talk that still holds the record's work, if any: not confirmed,
 * or ruled against and not yet acted on. */
export const unconfirmed = (talks: MarketingTalk[] | undefined) =>
  talks?.find((t) => t.state !== "confirmed" || marketingTalkDue(t));

type File = (next: MarketingTalk) => Promise<void>;

/** One seat asked for its own words, on the talk's one count. */
export async function askedOf<T>(t: MarketingTalk, who: string,
  call: () => Promise<T>, words: (got: T) => string, at: () => string,
  file: File): Promise<{ talk: MarketingTalk; got: T }> {
  const { talk, got } = await marketingTalkAsk(t, who, call,
    (x) => words(x).trim() !== "", at, file);
  if (got === null) throw mute(who);
  return { talk, got };
}

/** The ruling and each side's word on it, through the engine's reader. */
async function up(t: MarketingTalk, seats: TalkSeats, at: () => string,
  file: File): Promise<void> {
  const next = await marketingTalkUp(t, {
    seen: () => seats.seen(),
    rule: marketingRuling(async (x, seen) => {
      const r = await seats.rule(x, seen!);
      return typeof r === "string" ? marketingSaid(r, x.ruler!)
        : { ...r, words: marketingSaid(r.words, x.ruler!) };
    }),
    ...(seats.takeBack
      ? { takeBack: marketingRuling(seats.takeBack) } : {}),
    have: seats.have }, at, file);
  if (next.state === "confirmed") return;
  const who = marketingTalkSides(next)[0]!;
  const said = next.turns!.filter((x) => x.by === who).at(-1)?.text;
  throw new Error(`${who} has not confirmed the ruling: ${said}`);
}

async function move(t: MarketingTalk, seats: TalkSeats, at: () => string,
  file: File): Promise<MarketingTalkMove> {
  if (t.state === "open") {
    // the last thing a seat said, never a note of the record's
    const open = t.turns!.filter((x) => x.kind !== "event").at(-1)?.text
      ?? t.question;
    const a = await askedOf(t, t.to, () => seats.again(open, t), (s) => s,
      at, file);
    return marketingTalkAnswer(a.talk, t.to, marketingSaid(a.got, t.to), at());
  }
  const v = await askedOf(t, t.asker, () => seats.read(t), (r) => r.words,
    at, file);
  return (v.got.settled ? marketingTalkConfirm : marketingTalkAgain)(v.talk,
    t.asker, marketingSaid(v.got.words, t.asker), at());
}

/** Takes up the record's unconfirmed talk, or opens one, and runs it to
 * its confirmation; `talks` holds it after every move. */
export async function runTalk(talks: MarketingTalk[], start: TalkStart,
  seats: TalkSeats, at: () => string,
  keep?: () => Promise<void>): Promise<MarketingTalk> {
  let i = talks.indexOf(unconfirmed(talks)!);
  if (i < 0) {
    const question = marketingSaid(start.question, start.opener);
    if (!question) {
      throw new Error(`${start.opener} gave no words of its own`);
    }
    i = talks.push(marketingTalkOpen({ ...start,
      id: `${start.id}/${talks.length + 1}`, question }, at())) - 1;
    await keep?.();
  }
  while (talks[i]!.state !== "confirmed") {
    const t = talks[i]!;
    const file = async (next: MarketingTalk) => {
      talks[i] = next;
      await keep?.();
    };
    try {
      if (t.ruler === undefined) {
        const m = await move(t, seats, at, file);
        if (!m.ok) throw new Error(m.why);
        await file(m.talk);
      } else await up(t, seats, at, file);
    } catch (e) {
      const now = talks[i]!;
      // what was wrong with the asking stays on the error: a silent
      // seat is no failed try (search-quiet.ts)
      const { noAnswer, held, account } = e as Record<string, unknown>;
      throw Object.assign(new Error(`talk ${now.id} is not confirmed, `
        + `it waits for ${marketingTalkWaits(now).join(" and ")}: ${
          (e as Error).message}`), { noAnswer, held, account });
    }
  }
  return talks[i]!;
}
