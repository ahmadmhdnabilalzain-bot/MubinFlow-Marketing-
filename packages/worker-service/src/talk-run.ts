// One talk kept in a record, run to its confirmation by the one rule of
// the engine (talks.ts). The opener refused the work; the other seat
// answers; the opener's next verdict on that work is its confirmation,
// with no message after it. Three refusals go to the manager above
// both, whose ruling both confirm (the engine's marketingTalkUp: a no
// goes back to the manager, and after its rounds the talk holds with no
// seat called). Every word is a seat's own call: an empty one is asked
// for again and nothing is filled in; a call that fails leaves the talk
// holding, to be taken up again.
import type { MarketingTalkChannel } from "@payroll/contract";
import {
  marketingTalkAgain, marketingTalkAnswer, marketingTalkConfirm,
  marketingTalkOpen, marketingTalkUp, marketingTalkWaits,
  type MarketingTalk, type MarketingTalkHave, type MarketingTalkMove,
} from "@payroll/engine/marketing";
import { ownWords } from "./own-words";

export type TalkStart = { id: string; client: string;
  channel: MarketingTalkChannel; opener: string; to: string;
  /** What the opener refused, in its words. */
  question: string; };

/** A seat's answer to a ruling: only `confirmed: true` closes. */
export type TalkReceipt = MarketingTalkHave;

/** What a seat said to HAVE_FORM; unreadable is no answer. */
export function receiptOf(said: string): TalkReceipt {
  try {
    const got = JSON.parse(/\{[\s\S]*\}/.exec(said)?.[0] ?? "null") as
      { confirmed?: unknown; words?: unknown } | null;
    return { confirmed: got?.confirmed === true,
      words: typeof got?.words === "string" ? got.words : "" };
  } catch {
    return { confirmed: false, words: "" };
  }
}
export const HAVE_FORM = 'Answer with JSON only: {"confirmed":true,'
  + '"words":"one line, your own"}. "confirmed" is false if you do not '
  + "accept it.";

export type TalkSeats = {
  /** The opener reads the answered work: settled, or what is open. */
  read(t: MarketingTalk): Promise<{ settled: boolean; words: string }>;
  /** The other seat answers what is open and redoes the work. */
  again(open: string, t: MarketingTalk): Promise<string>;
  /** The manager above both decides, after three rounds. */
  rule(t: MarketingTalk): Promise<string>;
  /** One side, shown the ruling, confirms having it. */
  have(who: string, t: MarketingTalk): Promise<TalkReceipt>;
};

/** The talk that still holds the record's work, if any. */
export const unconfirmed = (talks: MarketingTalk[] | undefined) =>
  talks?.find((t) => t.state !== "confirmed");

const cut = (text: string, most: number) => text.trim().slice(0, most);

/** One seat's sentence, asked for again while it is empty. */
const sentence = (who: string, call: () => Promise<string>) =>
  ownWords(call, (s) => s, who).then((s) => cut(s, 600));

/** The ruling and each side's word on it, through the engine's reader. */
async function up(t: MarketingTalk, seats: TalkSeats, at: () => string,
  file: (next: MarketingTalk) => Promise<void>): Promise<void> {
  const next = await marketingTalkUp(t, {
    rule: (x) => sentence(x.ruler!, () => seats.rule(x)),
    have: (who, x) => ownWords(() => seats.have(who, x), (r) => r.words,
      who) }, at, file);
  if (next.state === "confirmed") return;
  const who = marketingTalkWaits(next)[0]!;
  const said = next.turns!.filter((x) => x.by === who).at(-1)?.text;
  throw new Error(`${who} has not confirmed the ruling: ${said}`);
}

async function move(t: MarketingTalk, seats: TalkSeats, at: string):
  Promise<MarketingTalkMove> {
  if (t.state === "open") {
    const open = t.turns!.at(-1)!.text;
    return marketingTalkAnswer(t, t.to,
      await sentence(t.to, () => seats.again(open, t)), at);
  }
  const v = await ownWords(() => seats.read(t), (r) => r.words, t.asker);
  return (v.settled ? marketingTalkConfirm : marketingTalkAgain)(t, t.asker,
    cut(v.words, 600), at);
}

/** Takes up the record's unconfirmed talk, or opens one, and runs it to
 * its confirmation; `talks` holds it after every move. */
export async function runTalk(talks: MarketingTalk[], start: TalkStart,
  seats: TalkSeats, at: () => string,
  keep?: () => Promise<void>): Promise<MarketingTalk> {
  let i = talks.findIndex((t) => t.state !== "confirmed");
  if (i < 0) {
    const question = cut(start.question, 400);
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
        const m = await move(t, seats, at());
        if (!m.ok) throw new Error(m.why);
        await file(m.talk);
      } else await up(t, seats, at, file);
    } catch (e) {
      const now = talks[i]!;
      throw new Error(`talk ${now.id} is not confirmed, it waits for ${
        marketingTalkWaits(now).join(" and ")}: ${(e as Error).message}`);
    }
  }
  return talks[i]!;
}
