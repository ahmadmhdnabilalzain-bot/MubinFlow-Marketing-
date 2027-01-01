// The talks of the floor judges (channel `floor-judge`, engine
// talk-verdict.ts). The piece the maker hands over is the first answer;
// the creative director's verdict confirms it or asks again, and the
// mended piece, judged again, is the next answer. Give the same shelf to
// the next round's judging, or the talk cannot be carried.
import { aloneOf, saidWords } from "../../../../../tools/lib/strict-answer.mjs";
import {
  marketingTalkCalls, marketingTalkJudged, marketingTalkLine,
  marketingTalkMemory, marketingTalkMute, type MarketingTalk,
  type MarketingTalkSeats, type MarketingTalkShelf,
} from "@payroll/engine/marketing";
import { marketingKeyedId } from "./common";

export const MARKETING_FLOOR_JUDGE = "creative-director";

/** The talk's id from its matter: in words where it fits the record,
 * else by its hash, never cut short (two matters must not meet). */
export function marketingFloorTalkId(...parts: string[]): string {
  const words = parts.join(":");
  return words.length <= 120 ? words : marketingKeyedId("talk", ...parts);
}

export type MarketingJudgeTalkDeps = {
  talks?: MarketingTalkShelf | undefined;
  /** Rules a talk that goes up; without it the talk stays open. */
  seats?: MarketingTalkSeats | undefined;
};

/** The line that asks a blind judge for its words. */
export const MARKETING_JUDGE_WORDS = 'Add to the same JSON object a key '
  + '"words": in your words, all that tells the best and the '
  + "weakest piece apart, by letter: each point, in full.";

/** The judge's own words in a reply, or null where it gave none. */
export function marketingJudgeWords(text: string): string | null {
  return saidWords(aloneOf(text)?.["words"])?.trim() ?? null;
}

/** True where the last call of `who` brought no ruling: one such call is
 * enough to wait for the clock. A call that failed is no silence. */
const unheard = (t: MarketingTalk, who: string) =>
  marketingTalkCalls(t).findLast((c) => c.by === who)?.end === "silent";

/** `open`: what is still wrong, null when content, undefined when this
 * verdict says nothing about the maker's work. `words` are the judge's
 * own, `made` the maker's on the piece; neither is written here. */
export async function marketingFloorTalk(d: MarketingJudgeTalkDeps,
  i: { id: string; maker: string; open: string | null | undefined;
    words?: string | undefined; made?: string | undefined;
    version: string; at: string }): Promise<MarketingTalk | undefined> {
  const shelf = d.talks ?? marketingTalkMemory();
  // the piece's talks are a line: the newest is the one in hand
  const newest = async () => (await marketingTalkLine(shelf, i.id)).at(-1);
  if (i.open === undefined) return d.talks ? newest() : undefined;
  const verdict = {
    id: i.id, client: "mubinflow-floor", channel: "floor-judge",
    opener: MARKETING_FLOOR_JUDGE, answerer: i.maker,
    open: i.open === null ? null : i.words ?? "",
    ...(i.open === null ? {} : { found: i.open }), at: i.at,
    words: i.words, mended: i.made, handed: i.made,
    ...(i.made === undefined
      ? { event: `the piece, ${i.version}, was made` } : {}) } as const;
  try {
    return await marketingTalkJudged(shelf, verdict, d.seats);
  } catch (e) {
    // a silent manager loses no verdict: the talk is held for the clock
    const t = await newest();
    if (!t?.ruler || !unheard(t, t.ruler)) throw e;
    const held = marketingTalkMute(t, t.ruler, i.at);
    await shelf.put(held);
    return held;
  }
}
