// One talk kept in a record, run to its confirmation by the one rule of
// the engine (talks.ts). The opener refused the work; the other seat
// answers; the opener's next verdict on that work is its confirmation,
// with no message after it. Three refusals go to the manager above
// both, whose ruling both confirm. Every word is a seat's own call: a
// call that fails leaves the talk as it is, to be taken up again.
import type { MarketingTalkChannel } from "@payroll/contract";
import {
  marketingTalkAgain, marketingTalkAnswer, marketingTalkConfirm,
  marketingTalkOpen, marketingTalkRule, marketingTalkWaits,
  type MarketingTalk, type MarketingTalkMove,
} from "@payroll/engine/marketing";

export type TalkStart = { id: string; client: string;
  channel: MarketingTalkChannel; opener: string; to: string;
  /** What the opener refused, in its words. */
  question: string; };

export type TalkSeats = {
  /** The opener reads the answered work: settled, or what is open. */
  read(t: MarketingTalk): Promise<{ settled: boolean; words: string }>;
  /** The other seat answers what is open and redoes the work. */
  again(open: string, t: MarketingTalk): Promise<string>;
  /** The manager above both decides, after three rounds. */
  rule(t: MarketingTalk): Promise<string>;
  /** One side, shown the ruling, confirms having it. */
  have(who: string, t: MarketingTalk): Promise<string>;
};

/** The talk that still holds the record's work, if any. */
export const unconfirmed = (talks: MarketingTalk[] | undefined) =>
  talks?.find((t) => t.state !== "confirmed");

const cut = (text: string, most: number) =>
  text.trim().slice(0, most) || "(no words)";

async function move(t: MarketingTalk, seats: TalkSeats, at: string):
  Promise<MarketingTalkMove> {
  const who = marketingTalkWaits(t)[0]!;
  const ruled = (t.turns ?? []).some((x) => x.kind === "ruling");
  if (t.ruler && !ruled) {
    return marketingTalkRule(t, t.ruler, cut(await seats.rule(t), 600), at);
  }
  if (t.ruler) {
    return marketingTalkConfirm(t, who, cut(await seats.have(who, t), 600),
      at);
  }
  if (t.state === "open") {
    const open = t.turns!.at(-1)!.text;
    return marketingTalkAnswer(t, t.to,
      cut(await seats.again(open, t), 600), at);
  }
  const v = await seats.read(t);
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
    i = talks.push(marketingTalkOpen({ ...start,
      id: `${start.id}/${talks.length + 1}`,
      question: cut(start.question, 400) }, at())) - 1;
    await keep?.();
  }
  while (talks[i]!.state !== "confirmed") {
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
