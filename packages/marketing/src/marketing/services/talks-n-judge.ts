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
  talks?: MarketingTalkShelf | undefined;
  /** Rules a talk that goes up; without it the talk stays open. */
  seats?: MarketingTalkSeats | undefined;
};

/** `open`: what is still wrong, null when content, undefined when this
 * verdict says nothing about the maker's work. */
export async function marketingFloorTalk(d: MarketingJudgeTalkDeps,
  i: { id: string; maker: string; open: string | null | undefined;
    version: string; at: string }): Promise<MarketingTalk | undefined> {
  if (i.open === undefined) return d.talks?.get(i.id);
  return marketingTalkJudged(d.talks ?? marketingTalkMemory(), {
    id: i.id, client: "mubinflow-floor", channel: "floor-judge",
    opener: MARKETING_FLOOR_JUDGE, answerer: i.maker, open: i.open,
    at: i.at, mended: `the mended piece, ${i.version}`,
    handed: `the piece, ${i.version}` }, d.seats);
}
