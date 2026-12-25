// One talk kept in a record, run to its confirmation by the one rule of
// the engine (talks.ts). The opener refused the work; the other seat
// answers; the opener's next verdict on that work is its confirmation,
// with no message after it. Three refusals go to the manager above
// both, whose ruling both confirm. Every word is a seat's own call: an
// empty one is asked for again and nothing is filled in; a call that
// fails, or a no after the ruling, leaves the talk as it is, to be taken
// up again.
import type { MarketingTalkChannel } from "@payroll/contract";
import {
  marketingTalkActed, marketingTalkAgain, marketingTalkAnswer,
  marketingTalkConfirm, marketingTalkDue,
  marketingTalkOpen, marketingTalkRule, marketingTalkWaits,
  type MarketingTalk, type MarketingTalkMove,
} from "@payroll/engine/marketing";
import { ownWords } from "./own-words";

export type TalkStart = { id: string; client: string;
  channel: MarketingTalkChannel; opener: string; to: string;
  /** What the opener refused, in its words. */
  question: string; };

/** A seat's answer to a ruling: only `confirmed: true` closes. */
export type TalkReceipt = { confirmed: boolean; words: string };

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
  /** The manager above both decides, after three rounds, and says
   * whether the work stands. A plain string says neither: for callers
   * not yet moved to the flag. */
  rule(t: MarketingTalk): Promise<string | { words: string;
    stands?: boolean | undefined }>;
  /** The maker acts on a ruling that does not stand, and says how. */
  act?(ruling: string, t: MarketingTalk): Promise<string>;
  /** One side, shown the ruling, confirms having it. */
  have(who: string, t: MarketingTalk): Promise<TalkReceipt>;
};

const open = (t: MarketingTalk) =>
  t.state !== "confirmed" || marketingTalkDue(t);
/** The talk that still holds the record's work, if any. */
export const unconfirmed = (talks: MarketingTalk[] | undefined) =>
  talks?.find(open);

const cut = (text: string, most: number) => text.trim().slice(0, most);

/** One seat's sentence, asked for again while it is empty. */
const sentence = (who: string, call: () => Promise<string>) =>
  ownWords(call, (s) => s, who).then((s) => cut(s, 600));

async function move(t: MarketingTalk, seats: TalkSeats, at: string):
  Promise<MarketingTalkMove> {
  if (marketingTalkDue(t)) {
    if (!seats.act) throw new Error(`no seat can act on the ruling`);
    const act = seats.act;
    return marketingTalkActed(t, { words: await sentence(t.to,
      () => act(t.answer!, t)) }, at);
  }
  const who = marketingTalkWaits(t)[0]!;
  const ruled = (t.turns ?? []).some((x) => x.kind === "ruling");
  if (t.ruler && !ruled) {
    const got = await ownWords(async () => {
      const r = await seats.rule(t);
      return typeof r === "string" ? { words: r } : r;
    }, (r) => r.words, t.ruler);
    return marketingTalkRule(t, t.ruler, cut(got.words, 600), at,
      got.stands);
  }
  if (t.ruler) {
    const got = await ownWords(() => seats.have(who, t), (r) => r.words,
      who);
    if (got.confirmed !== true) {
      throw new Error(`${who} has not confirmed the ruling: ${got.words}`);
    }
    return marketingTalkConfirm(t, who, cut(got.words, 600), at);
  }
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
  let i = talks.findIndex(open);
  if (i < 0) {
    const question = cut(start.question, 400);
    if (!question) {
      throw new Error(`${start.opener} gave no words of its own`);
    }
    i = talks.push(marketingTalkOpen({ ...start,
      id: `${start.id}/${talks.length + 1}`, question }, at())) - 1;
    await keep?.();
  }
  while (open(talks[i]!)) {
    const t = talks[i]!;
    let m: MarketingTalkMove;
    try {
      m = await move(t, seats, at());
    } catch (e) {
      throw new Error(`talk ${t.id} is not confirmed, it waits for ${
        marketingTalkWaits(t).join(" and ")}: ${(e as Error).message}`);
    }
    if (!m.ok) throw new Error(`talk ${t.id}: ${m.why}`);
    talks[i] = m.talk;
    await keep?.();
  }
  return talks[i]!;
}
