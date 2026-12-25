// The talks of the floor judges (channel `floor-judge`, engine
// talk-verdict.ts). The piece the maker hands over is the first answer;
// the creative director's verdict confirms it or asks again, and the
// mended piece, judged again, is the next answer. Give the same shelf to
// the next round's judging, or the talk cannot be carried.
import {
  marketingTalkJudged, marketingTalkMemory, type MarketingTalk,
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
  /** Set where a talk is held outside this call: several runs, one
   * verdict. */
  waits?: boolean;
  talks?: MarketingTalkShelf | undefined;
  /** Rules a talk that goes up; without it the talk stays open. */
  seats?: MarketingTalkSeats | undefined;
};

/** True where a talk on this matter is not ended: the judge's reply
 * then carries `words`, and is asked again without them. */
export async function marketingFloorTalkWaits(d: MarketingJudgeTalkDeps,
  id: string): Promise<boolean> {
  if (d.waits !== undefined) return d.waits;
  const t = await d.talks?.get(id);
  return t !== undefined && t.state !== "confirmed" && t.ruler === undefined;
}

/** The line that asks a blind judge for its words. */
export const MARKETING_JUDGE_WORDS = 'Add to the same JSON object a key '
  + '"words": one sentence, in your words, on what tells the best and the '
  + "weakest piece apart, by letter.";

/** The judge's own words in a reply, or null where it gave none. */
export function marketingJudgeWords(text: string): string | null {
  const m = /\{[\s\S]*\}/.exec(text);
  const w = m ? (JSON.parse(m[0]) as { words?: unknown }).words : undefined;
  return typeof w === "string" && w.trim() !== "" ? w.trim() : null;
}

/** `open`: what is still wrong, null when content, undefined when this
 * verdict says nothing about the maker's work. `words` are the judge's
 * own, `made` the maker's on the piece; neither is written here. */
export async function marketingFloorTalk(d: MarketingJudgeTalkDeps,
  i: { id: string; maker: string; open: string | null | undefined;
    words?: string | undefined; made?: string | undefined;
    version: string; at: string }): Promise<MarketingTalk | undefined> {
  if (i.open === undefined) return d.talks?.get(i.id);
  return marketingTalkJudged(d.talks ?? marketingTalkMemory(), {
    id: i.id, client: "mubinflow-floor", channel: "floor-judge",
    opener: MARKETING_FLOOR_JUDGE, answerer: i.maker, open: i.open,
    at: i.at, words: i.words, mended: i.made, handed: i.made,
    ...(i.made === undefined
      ? { event: `the piece, ${i.version}, was made` } : {}) }, d.seats);
}
